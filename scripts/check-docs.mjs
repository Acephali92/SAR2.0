#!/usr/bin/env node
/*
 * Prüft die Dokumentation gegen den Code und das Regelwerk gegen die Prüfungen.
 *
 *   §2.2  Versionsangaben: nur Hauptversionen, passend zu package.json/cms/package.json
 *   §2.3  Node.js: engines, .nvmrc, CI, Dockerfiles und statichost.yml passen zusammen
 *   §12.1 Doku beschreibt Vorhandenes: Pfade, Dateinamen, npm-Befehle, Links und Abschnitte, Umgebungsvariablen
 *   §12.2 Jede Regel hat genau eine Prüfangabe, jede Prüfung gehört zu einer Regel, §-Verweise gültig
 *   §12.3 Jede Ausnahme in scripts/regel-ausnahmen.json ist vollständig und belegt
 *
 * Ersetzt check-doc-versions.mjs. Usage: node scripts/check-docs.mjs   (Teil von npm run verify)
 */

import { dirname, posix } from 'path';
import {
  AUSNAHMEN_DATEI,
  ausnahmen,
  backticked,
  createReporter,
  exists,
  guidelineSections,
  isMain,
  lines,
  readJson,
  readText,
  trackedFiles,
  withoutInlineCode,
} from './lib/regelwerk.mjs';

// Dokumente, die den aktuellen Stand beschreiben. Nicht geprüft werden historische und planende
// Dokumente: docs/AENDERUNGSPROTOKOLL.md (alte Versionen, alte Pfade sind dort richtig),
// docs/OFFENE-PUNKTE.md und docs/REDAKTION-TODO.md (nennen Künftiges).
export const DOCS = [
  'README.md',
  'CLAUDE.md',
  'CONTRIBUTING.md',
  'guidelines.md',
  'docs/ARCHITEKTUR.md',
  'docs/DEPLOYMENT.md',
  'docs/INHALTE-PFLEGEN.md',
  'cms/README.md',
];
const HISTORISCH = ['docs/AENDERUNGSPROTOKOLL.md'];
const DOCKERFILES = ['cms/Dockerfile', 'cms/webhook/Dockerfile', 'cms/backup/Dockerfile'];

const projects = {
  root: { manifest: 'package.json', lock: 'package-lock.json' },
  cms: { manifest: 'cms/package.json', lock: 'cms/package-lock.json' },
};
const pkg = (project) => readJson(projects[project].manifest);
const lock = (project) => readJson(projects[project].lock);

// ---------- §2.2 Versionen ----------

const TOOLS = [
  { name: 'Astro', aliases: ['Astro'], version: () => dep('root', 'astro') },
  { name: 'Tailwind CSS', aliases: ['Tailwind CSS', 'Tailwind'], version: () => dep('root', 'tailwindcss') },
  { name: '@tailwindcss/typography', aliases: ['@tailwindcss/typography'], version: () => dep('root', '@tailwindcss/typography') },
  { name: 'TypeScript', aliases: ['TypeScript'], version: () => dep('root', 'typescript') },
  { name: 'Pagefind', aliases: ['Pagefind'], version: () => dep('root', 'pagefind') },
  { name: 'sharp', aliases: ['sharp'], version: () => dep('root', 'sharp') },
  { name: 'Vite', aliases: ['Vite'], version: () => lock('root').packages['node_modules/vite'].version, source: 'package-lock.json (über Astro)' },
  { name: 'Payload CMS', aliases: ['Payload CMS', 'Payload'], version: () => dep('cms', 'payload'), source: 'cms/package.json' },
  { name: 'Next.js', aliases: ['Next.js'], version: () => dep('cms', 'next'), source: 'cms/package.json' },
];
// Dieselben Namen wie die aliases oben, längere Varianten zuerst.
// „Astro 7“, „Astro 7.x“, „Astro-7-Standard“, „Payload-Stand (3.89)“; nicht „@astrojs“
const PROSE_REGEX = /(?<![\w@/.-])(@tailwindcss\/typography|Tailwind CSS|Payload CMS|TypeScript|Tailwind|Pagefind|Next\.js|Payload|Astro|sharp|Vite)(?:[ -]|-Stand \(|-Version \(| \()(\d+(?:\.\d+)*(?:\.x)?)(?![\d.])/g;
const CELL_REGEX = /^(?:@tailwindcss\/typography|Tailwind CSS|Payload CMS|TypeScript|Tailwind|Pagefind|Next\.js|Payload|Astro|sharp|Vite)$/;
const VERSION_CELL = /^\d+(?:\.\d+)*(?:\.x)?$/;
const NODE_REGEX = /\bNode\.js\s*(≥|>=)?\s*(\d+(?:\.\d+)*)(?:\.x)?/g;

function dep(project, name) {
  const p = pkg(project);
  const range = p.dependencies?.[name] ?? p.devDependencies?.[name];
  if (!range) throw new Error(`${name} fehlt in ${projects[project].manifest}`);
  return range.replace(/^[\^~]/, '');
}
const majorLine = (version) => {
  const [major, minor] = version.split('.');
  return major === '0' ? `0.${minor}` : major;
};
const toolFor = (name) => TOOLS.find((t) => t.aliases.includes(name));
const trimZeros = (version) => version.replace(/(\.0)+$/, '');

function engineMinimum(project) {
  const match = /^>=\s*(\d+(?:\.\d+)*)$/.exec(pkg(project).engines?.node ?? '');
  if (!match) throw new Error(`engines.node in ${projects[project].manifest} muss die Form ">=X.Y.Z" haben`);
  return match[1];
}

function checkVersions(report) {
  const toolVersion = (file, line, tool, written) => {
    const expected = majorLine(tool.version());
    const source = tool.source ?? 'package.json';
    const bare = written.replace(/\.x$/, '');
    if (/^\d+\.\d+\.\d+/.test(bare) || (bare.split('.').length > expected.split('.').length && bare.startsWith(`${expected}.`))) {
      report('§2.2', file, `„${tool.name} ${written}“ ist zu genau. In der Doku nur „${expected}“ bzw. „${expected}.x“, exakt steht die Version in ${source}.`, line);
    } else if (bare !== expected) {
      report('§2.2', file, `„${tool.name} ${written}“ passt nicht zu ${source} (${tool.version()}). Erwartet: „${expected}“ bzw. „${expected}.x“.`, line);
    }
  };
  for (const file of DOCS) {
    const project = file.startsWith('cms/') ? 'cms' : 'root';
    const minimum = engineMinimum(project);
    for (const { line, text } of lines(readText(file))) {
      for (const [, name, written] of text.matchAll(PROSE_REGEX)) toolVersion(file, line, toolFor(name), written);
      if (text.trimStart().startsWith('|')) {
        const cells = text.split('|').map((cell) => cell.replace(/[`*]/g, '').trim());
        cells.forEach((cell, at) => {
          if (!CELL_REGEX.test(cell)) return;
          const version = cells.slice(at + 1).find((c) => VERSION_CELL.test(c));
          if (version) toolVersion(file, line, toolFor(cell), version);
        });
      }
      for (const [, atLeast, written] of text.matchAll(NODE_REGEX)) {
        if (atLeast && trimZeros(written) !== trimZeros(minimum)) {
          report('§2.2', file, `„Node.js ≥ ${written}“ passt nicht zu engines.node in ${projects[project].manifest}. Erwartet: „Node.js ≥ ${trimZeros(minimum)}“.`, line);
        } else if (!atLeast && written.split('.')[0] !== minimum.split('.')[0]) {
          report('§2.2', file, `„Node.js ${written}“ passt nicht zu engines.node in ${projects[project].manifest} (>=${minimum}).`, line);
        }
      }
    }
  }
}

// ---------- §2.3 Node.js ----------

// Erfüllt Node-Version `version` (X.Y.Z) eine engines-Angabe wie ">=20.9.0", "^18 || >=20"?
function satisfies(version, range) {
  const [a, b, c] = version.split('.').map(Number);
  const cmp = (v) => {
    const [x = 0, y = 0, z = 0] = v.split('.').map(Number);
    return a - x || b - y || c - z;
  };
  return range.split('||').some((alt) =>
    alt
      .trim()
      .split(/\s+/)
      .filter(Boolean)
      .every((part) => {
        const m = /^(>=|>|<=|<|\^|~|=)?v?(\d+(?:\.\d+){0,2})(?:\.x)?$/.exec(part);
        if (!m) return true; // unbekannte Form: nicht beanstanden
        const [, op = '=', v] = m;
        const major = Number(v.split('.')[0]);
        if (op === '>=') return cmp(v) >= 0;
        if (op === '>') return cmp(v) > 0;
        if (op === '<=') return cmp(v) <= 0;
        if (op === '<') return cmp(v) < 0;
        if (op === '^') return a === major && cmp(v) >= 0;
        if (op === '~') return a === major && cmp(v) >= 0;
        return v.split('.').length === 1 ? a === major : cmp(v) === 0;
      }),
  );
}

function checkNode(report) {
  const nvmrc = readText('.nvmrc').trim();
  if (!/^\d+$/.test(nvmrc)) report('§2.3', '.nvmrc', `Enthält „${nvmrc}“, erwartet wird nur die Hauptversion (z. B. „22“).`, 1);
  for (const project of Object.keys(projects)) {
    const minimum = engineMinimum(project);
    const { manifest } = projects[project];
    if (minimum.split('.')[0] !== nvmrc) report('§2.3', manifest, `engines.node (>=${minimum}) passt nicht zu .nvmrc (${nvmrc}).`);
    const p = pkg(project);
    const l = lock(project);
    for (const name of Object.keys({ ...p.dependencies, ...p.devDependencies })) {
      const range = l.packages?.[`node_modules/${name}`]?.engines?.node;
      if (range && !satisfies(minimum, range)) report('§2.3', manifest, `engines.node >=${minimum} ist zu niedrig: ${name} verlangt Node.js ${range}.`);
    }
  }
  const workflows = trackedFiles().filter((f) => /^\.github\/workflows\/.+\.ya?ml$/.test(f));
  const pins = [
    ...workflows.map((file) => ({ file, regex: /node-version:\s*['"]?(\d+)/ })),
    ...DOCKERFILES.map((file) => ({ file, regex: /^FROM\s+node:(\d+)/ })),
    { file: 'statichost.yml', regex: /^image:\s*node:(\d+)/ },
  ];
  for (const { file, regex } of pins) {
    if (!exists(file)) {
      report('§2.3', file, 'Datei fehlt. Liste in scripts/check-docs.mjs anpassen.');
      continue;
    }
    for (const { line, text } of lines(readText(file))) {
      const m = regex.exec(text);
      if (m && m[1] !== nvmrc) report('§2.3', file, `Node.js ${m[1]} passt nicht zu .nvmrc (${nvmrc}).`, line);
    }
  }
}

// ---------- §12.1 Doku beschreibt Vorhandenes ----------

const DATEIENDUNG = /\.(md|mjs|js|ts|tsx|astro|json|ya?ml|css|sh|example|conf|txt|html|xml|csv|py)$/;
// Pfade, die zur Laufzeit oder beim Build entstehen, oder nur auf dem Server liegen
const ERZEUGT = /^(dist|node_modules|\.astro|\.next|public\/media\/cms|cms\/\.next|cms\/node_modules|cms\/uploads|cms\/exports|uploads|exports|\/var\/|\/etc\/|\/root\/|~\/|\/data\/|\/site|\/releases|\/backups)|(^|\/)\.env$|^cms\/secrets\/[^.]|^secrets\/[^.]|docker-compose\.override\.yml$|payload-types\.ts$|next-env\.d\.ts$/;

// Nur Pfade mit Ordner, deren erster Teil im Repository (bzw. relativ zum Dokument) existiert.
// So bleiben Modulnamen (`astro/zod`), Branch-Namen (`feat/suche`) und Seitenadressen außen vor.
function looksLikePath(token) {
  if (/\s|^https?:|^[@$<~]|[*{}[\]|=,;'"<>]|^\//.test(token)) return false;
  return /^[\w.-]+(\/[\w.@()\[\]-]*)+$/.test(token);
}

function checkDocContent(report) {
  const alle = new Set(trackedFiles());
  const ordner = new Set();
  for (const f of alle) {
    const parts = f.split('/');
    for (let i = 1; i < parts.length; i++) ordner.add(parts.slice(0, i).join('/'));
  }
  const vorhanden = (p) => alle.has(p) || ordner.has(p.replace(/\/$/, ''));
  const scripts = { root: Object.keys(pkg('root').scripts ?? {}), cms: Object.keys(pkg('cms').scripts ?? {}) };

  const oberste = new Set([...alle].map((f) => f.split('/')[0]));
  const dateinamen = new Set([...alle].map((f) => f.split('/').pop()));
  for (const file of DOCS) {
    const basis = dirname(file) === '.' ? '' : `${dirname(file)}/`;
    for (const { line, text } of lines(readText(file), { skipCodeBlocks: true })) {
      for (const token of backticked(text)) {
        const clean = token.replace(/:\d+(-\d+)?$/, '').replace(/#.*$/, '');
        // Dateiname ohne Ordner („check-links.mjs“): muss irgendwo im Repository liegen
        if (/^[\w.-]+\.(mjs|js|ts|tsx|astro|sh|py)$/.test(clean) && !ERZEUGT.test(clean) && !dateinamen.has(clean)) {
          report('§12.1', file, `\`${token}\` gibt es nirgends im Repository.`, line);
        }
        // Skriptname ohne „npm run“ („check-csp“)
        if (/^check-[a-z-]+$/.test(clean) && !scripts.root.includes(clean)) {
          report('§12.1', file, `\`${token}\`: Skript gibt es nicht in package.json.`, line);
        }
        if (!looksLikePath(clean)) continue;
        // „../docs/x.md“ relativ zum Dokument, sonst relativ zum Hauptordner (in cms/README.md auch zu cms/)
        const kandidaten = /^\.\.?\//.test(clean)
          ? [posix.normalize(`${basis}${clean}`)]
          : [clean, ...(basis === 'cms/' ? [`cms/${clean}`] : [])];
        if (kandidaten.some((k) => ERZEUGT.test(k))) continue;
        if (!kandidaten.some((k) => oberste.has(k.split('/')[0]) || k.startsWith(basis || '\0'))) continue;
        if (!kandidaten.some(vorhanden)) report('§12.1', file, `\`${token}\` existiert nicht im Repository.`, line);
      }
      for (const m of text.matchAll(/npm run ([\w:-]+)/g)) {
        if (!scripts.root.includes(m[1]) && !scripts.cms.includes(m[1])) report('§12.1', file, `„npm run ${m[1]}“: Skript gibt es weder in package.json noch in cms/package.json.`, line);
      }
    }
  }

  checkLinks(report, vorhanden);

  // Umgebungsvariablen: cms/.env.example ⇔ cms/README.md, Code liest nur Dokumentiertes
  const envExample = [...readText('cms/.env.example').matchAll(/^([A-Z][A-Z0-9_]+)=/gm)].map((m) => m[1]);
  const readmeTokens = lines(readText('cms/README.md'), { skipCodeBlocks: true }).flatMap((l) => backticked(l.text));
  const dokumentiert = (name) => readmeTokens.some((t) => t === name || (t.endsWith('*') && name.startsWith(t.slice(0, -1))));
  for (const name of envExample) if (!dokumentiert(name)) report('§12.1', 'cms/README.md', `${name} steht in cms/.env.example, fehlt aber in der Variablen-Tabelle.`);
  const leser = trackedFiles().filter((f) => /^(cms\/(src|webhook|backup)|src\/lib)\/.+\.(ts|tsx|mjs|js|sh)$/.test(f) || /^cms\/(docker-compose\.yml|Dockerfile)$/.test(f));
  const benutzt = leser.map(readText).join('\n');
  // In Compose-Datei oder Dockerfile gesetzt zählt als dokumentierte Konfiguration
  const gesetzt = ['cms/docker-compose.yml', ...DOCKERFILES].map(readText).join('\n');
  const woerter = (text) => new Set(text.split(/[^A-Za-z0-9_]+/));
  const benutztWoerter = woerter(benutzt);
  const gesetztWoerter = woerter(gesetzt);
  for (const name of envExample) if (!benutztWoerter.has(name)) report('§12.1', 'cms/.env.example', `${name} wird von keinem Code und keiner Compose-Datei gelesen.`);
  const docsText = DOCS.map(readText).join('\n');
  for (const f of trackedFiles().filter((x) => /^(src|scripts|cms\/src|cms\/webhook)\/.+\.(ts|mjs|js|astro)$/.test(x))) {
    const code = readText(f);
    // Kopfkommentar der lesenden Datei zählt als Beschreibung
    const kommentarWoerter = woerter(code.split('\n').filter((l) => /^\s*(\/\/|\*|\/\*)/.test(l)).join('\n'));
    for (const m of code.matchAll(/(?:process\.env|import\.meta\.env)\.([A-Z][A-Z0-9_]+)/g)) {
      const name = m[1];
      if (['NODE_ENV', 'DEV', 'PROD', 'MODE', 'BASE_URL', 'SITE'].includes(name)) continue;
      const beschrieben = docsText.includes(`\`${name}\``) || envExample.includes(name) || gesetztWoerter.has(name) || kommentarWoerter.has(name);
      if (!beschrieben) report('§12.1', f, `Umgebungsvariable ${name} ist weder in einem Dokument noch in cms/.env.example, Compose-Datei, Dockerfile oder im Kommentar der Datei beschrieben.`);
    }
  }
}

// Markdown-Links: Datei vorhanden, #Abschnitt vorhanden. Auch in den planenden Dokumenten,
// denn ein Link auf eine Datei oder Überschrift beschreibt den heutigen Stand.
const LINK_DOCS = [...DOCS, 'docs/OFFENE-PUNKTE.md', 'docs/REDAKTION-TODO.md'];

// Anker wie GitHub: Kleinbuchstaben, Satzzeichen entfernt, jedes Leerzeichen ein Bindestrich,
// Wiederholungen mit -1, -2 …
function anker(file) {
  const gezaehlt = new Map();
  const ergebnis = new Set();
  for (const { text } of lines(readText(file), { skipCodeBlocks: true })) {
    const m = /^#{1,6}\s+(.+?)\s*#*\s*$/.exec(text);
    if (!m) continue;
    const basis = m[1]
      .replace(/\[([^\]]*)\]\([^)]*\)/g, '$1')
      .toLowerCase()
      .replace(/[^\p{L}\p{M}\p{N}\p{Pc} -]/gu, '')
      .replace(/ /g, '-');
    const n = gezaehlt.get(basis) ?? 0;
    gezaehlt.set(basis, n + 1);
    ergebnis.add(n === 0 ? basis : `${basis}-${n}`);
  }
  return ergebnis;
}

function checkLinks(report, vorhanden) {
  const ankerCache = new Map();
  const ankerVon = (f) => ankerCache.get(f) ?? ankerCache.set(f, anker(f)).get(f);
  for (const file of LINK_DOCS) {
    const basis = dirname(file) === '.' ? '' : `${dirname(file)}/`;
    for (const { line, text } of lines(readText(file), { skipCodeBlocks: true })) {
      for (const m of withoutInlineCode(text).matchAll(/\]\(([^)\s]+)\)/g)) {
        const ziel = m[1];
        if (/^([a-z]+:|\/)/i.test(ziel)) continue; // externe Adresse oder Seitenadresse
        const [pfadTeil, abschnitt] = ziel.split('#');
        const pfad = pfadTeil ? posix.normalize(`${basis}${pfadTeil}`).replace(/\/$/, '') : file;
        if (pfadTeil && !vorhanden(pfad)) {
          report('§12.1', file, `Link auf \`${ziel}\`: ${pfad} existiert nicht.`, line);
          continue;
        }
        if (abschnitt && pfad.endsWith('.md') && !ankerVon(pfad).has(decodeURIComponent(abschnitt))) {
          report('§12.1', file, `Link auf \`${ziel}\`: Abschnitt #${abschnitt} gibt es in ${pfad} nicht.`, line);
        }
      }
    }
  }
}

// ---------- §12.2 Regeln und Prüfungen ----------

const MARKER_DATEIEN = /\.(mjs|js|ts|astro|ya?ml|json)$/;
const markerIn = (text) => new Set([...text.matchAll(/(?:\bRegel |\bregel: ')(§\d+\.\d+)/g)].map((m) => m[1]));

// „**Prüfung:** automatisch – `a`, `b`; geplant – e2e (P3); manuell – Review“
export function parsePruefung(line) {
  const body = line.replace(/^\*\*Prüfung:\*\*\s*/, '');
  return body.split(/;\s+(?=(?:automatisch|geplant|manuell|entfällt)\b)/).map((teil) => {
    const m = /^(automatisch|geplant|manuell|entfällt)\b\s*(?:–\s*)?(.*)$/.exec(teil.trim());
    return m ? { art: m[1], rest: m[2], dateien: backticked(m[2]) } : { art: null, rest: teil };
  });
}

function checkRules(report) {
  const sections = guidelineSections();
  const ids = new Set(sections.map((s) => s.id));
  const hauptabschnitte = new Set([...readText('guidelines.md').matchAll(/^##\s+(\d+)\.?\s/gm)].map((m) => `§${m[1]}`));
  const automatisch = new Map(); // datei → Set(regel)

  for (const s of sections) {
    const zeilen = s.lines.filter((l) => l.text.startsWith('**Prüfung:**'));
    if (zeilen.length !== 1) {
      report('§12.2', 'guidelines.md', `${s.id} „${s.titel}“ hat ${zeilen.length} Zeilen „**Prüfung:**“ statt genau einer.`, s.zeile);
      continue;
    }
    for (const teil of parsePruefung(zeilen[0].text)) {
      if (!teil.art) report('§12.2', 'guidelines.md', `${s.id}: Prüfangabe „${teil.rest}“ beginnt nicht mit automatisch, geplant, manuell oder entfällt.`, zeilen[0].line);
      else if (teil.art === 'automatisch') {
        if (teil.dateien.length === 0) report('§12.2', 'guidelines.md', `${s.id}: „automatisch“ ohne Datei in Backticks.`, zeilen[0].line);
        for (const datei of teil.dateien) {
          if (!exists(datei)) {
            report('§12.2', 'guidelines.md', `${s.id}: Prüfdatei ${datei} existiert nicht.`, zeilen[0].line);
            continue;
          }
          if (!automatisch.has(datei)) automatisch.set(datei, new Set());
          automatisch.get(datei).add(s.id);
          if (!markerIn(readText(datei)).has(s.id)) report('§12.2', datei, `guidelines.md nennt diese Datei als Prüfung für ${s.id}, die Datei trägt aber keine Markierung „regel: '${s.id}'“ bzw. „Regel ${s.id}“.`);
        }
      } else if (teil.art === 'geplant' && !/\(P\d+\)/.test(teil.rest)) {
        report('§12.2', 'guidelines.md', `${s.id}: „geplant“ braucht das Paket in Klammern, z. B. (P3).`, zeilen[0].line);
      } else if (teil.art === 'entfällt' && !/^\(.+\)/.test(teil.rest)) {
        report('§12.2', 'guidelines.md', `${s.id}: „entfällt“ braucht eine Begründung in Klammern.`, zeilen[0].line);
      }
    }
  }

  // Rückrichtung: jede Markierung gehört zu einer Regel, die diese Datei als Prüfung nennt
  for (const f of trackedFiles().filter((x) => MARKER_DATEIEN.test(x) && !x.startsWith('stoppramstein_content/') && !/package(-lock)?\.json$/.test(x) && x !== AUSNAHMEN_DATEI)) {
    for (const id of markerIn(readText(f))) {
      if (!ids.has(id)) report('§12.2', f, `Markierung für ${id}, aber guidelines.md hat keinen Abschnitt ${id}.`);
      else if (!automatisch.get(f)?.has(id)) report('§12.2', f, `Prüft ${id}, guidelines.md ${id} nennt die Datei aber nicht unter „automatisch“.`);
    }
  }

  // §-Verweise in Doku und Code müssen auf vorhandene Abschnitte zeigen
  const verweisDateien = trackedFiles().filter(
    (f) => /\.(md|mjs|js|ts|astro|ya?ml)$/.test(f) && !f.startsWith('stoppramstein_content/') && !f.startsWith('src/content/seiten/') && !HISTORISCH.includes(f),
  );
  for (const f of verweisDateien) {
    for (const { line, text } of lines(readText(f))) {
      for (const m of text.matchAll(/§(\d+(?:\.\d+)?)(?![\d.]*\d)/g)) {
        const id = `§${m[1]}`;
        if (!ids.has(id) && !hauptabschnitte.has(id)) report('§12.2', f, `Verweis ${id} zeigt auf keinen Abschnitt in guidelines.md.`, line);
      }
    }
  }
}

// ---------- §12.3 Ausnahmen ----------

function checkExceptions(report) {
  const sections = new Map(guidelineSections().map((s) => [s.id, s]));
  ausnahmen().forEach((e, i) => {
    const ort = `${AUSNAHMEN_DATEI} (Eintrag ${i + 1})`;
    for (const feld of ['regel', 'ort', 'begruendung', 'verweis', 'stichwort']) {
      if (typeof e[feld] !== 'string' || !e[feld].trim()) report('§12.3', ort, `Feld „${feld}“ fehlt oder ist leer.`);
    }
    const s = sections.get(e.regel);
    if (!s) report('§12.3', ort, `Regel ${e.regel} gibt es in guidelines.md nicht.`);
    else if (!/\*\*Prüfung:\*\*.*automatisch/.test(s.text)) report('§12.3', ort, `${e.regel} wird nicht automatisch geprüft, eine Ausnahme ist sinnlos.`);
    if (e.verweis && !exists(e.verweis)) report('§12.3', ort, `Verweis ${e.verweis} existiert nicht.`);
    else if (e.verweis && e.stichwort && !readText(e.verweis).includes(e.stichwort)) report('§12.3', ort, `${e.verweis} enthält das Stichwort „${e.stichwort}“ nicht.`);
  });
  const doppelt = new Set();
  for (const e of ausnahmen()) {
    const key = `${e.regel} ${e.ort}`;
    if (doppelt.has(key)) report('§12.3', AUSNAHMEN_DATEI, `Doppelte Ausnahme ${key}.`);
    doppelt.add(key);
  }
}

export const PRUEFUNGEN = [
  { regel: '§2.2', titel: 'Versionsangaben', run: checkVersions },
  { regel: '§2.3', titel: 'Node.js-Versionen', run: checkNode },
  { regel: '§12.1', titel: 'Doku beschreibt Vorhandenes', run: checkDocContent },
  { regel: '§12.2', titel: 'Regeln und Prüfungen', run: checkRules },
  { regel: '§12.3', titel: 'Ausnahmen', run: checkExceptions },
];

if (isMain(import.meta.url)) {
  const reporter = createReporter('check-docs', PRUEFUNGEN);
  reporter.run();
  reporter.finish(`${DOCS.length} Dokumente, Regelwerk und Ausnahmen sind konsistent.`);
}
