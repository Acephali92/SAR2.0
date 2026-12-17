/*
 * Gemeinsame Grundlage der Prüfskripte (check-docs, check-source, check-dist, check-audit)
 *
 * - ROOT, repoPath(): Pfade bleiben im Repository
 * - trackedFiles(): alle Dateien, die Git kennt oder die neu und nicht ignoriert sind
 * - ausnahmen(): die einzige Liste bewusster Ausnahmen, scripts/regel-ausnahmen.json
 * - createReporter(): sammelt Verstöße mit Regel-ID und Ort, wendet Ausnahmen an und meldet
 *   Ausnahmen, die nicht mehr gebraucht werden
 *
 * Jede Regel steht in guidelines.md als Unterabschnitt („### X.Y Titel“) mit einer Zeile
 * „**Prüfung:** automatisch – `scripts/check-….mjs`“. Ein Skript, das eine Regel prüft, trägt
 * sie in seiner Liste PRUEFUNGEN als regel-Eintrag mit der Abschnittsnummer. Andere Dateien
 * (Workflows, Schema) markieren sie mit einem Kommentar „Regel“ plus Abschnittsnummer.
 * check-docs gleicht beide Richtungen ab.
 */

import { execFileSync } from 'child_process';
import { existsSync, readFileSync } from 'fs';
import { dirname, posix, resolve, sep } from 'path';
import { fileURLToPath } from 'url';

export const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..', '..');
export const AUSNAHMEN_DATEI = 'scripts/regel-ausnahmen.json';

// Repo-relativer Pfad → absoluter Pfad. Pfade kommen aus Konstanten der Prüfskripte, aus
// `git ls-files` oder aus Links in dist/. Normalisiert ohne path.resolve/join: „..“ am Anfang,
// absolute Pfade und Laufwerksbuchstaben werden abgewiesen, der Pfad bleibt im Repository.
export function repoPath(path) {
  const rel = posix.normalize(String(path).replaceAll('\\', '/'));
  if (rel === '..' || rel.startsWith('../') || posix.isAbsolute(rel) || /^[A-Za-z]:/.test(rel)) {
    throw new Error(`${path} liegt außerhalb des Repositorys`);
  }
  return rel === '.' ? ROOT : `${ROOT}${sep}${rel.split('/').join(sep)}`;
}

export const exists = (path) => existsSync(repoPath(path));
export const readText = (path) => readFileSync(repoPath(path), 'utf8');
export const readJson = (path) => JSON.parse(readText(path));

let fileCache;
// Getrackte und neue, nicht ignorierte Dateien, relativ zum Repository, mit „/“ als Trenner.
// Gelöschte, aber noch nicht committete Dateien fallen heraus.
export function trackedFiles() {
  if (!fileCache) {
    const out = execFileSync('git', ['ls-files', '--cached', '--others', '--exclude-standard', '-z'], {
      cwd: ROOT,
      encoding: 'utf8',
      maxBuffer: 64 * 1024 * 1024,
    });
    fileCache = out.split('\0').filter((file) => file && existsSync(repoPath(file)));
  }
  return fileCache;
}

// Nur Dateien, die Git tatsächlich im Index hat (für „nie getrackt“-Regeln)
export function indexedFiles() {
  const out = execFileSync('git', ['ls-files', '--cached', '-z'], { cwd: ROOT, encoding: 'utf8', maxBuffer: 64 * 1024 * 1024 });
  return out.split('\0').filter(Boolean);
}

export function isIgnored(path) {
  try {
    execFileSync('git', ['check-ignore', '-q', '--no-index', path], { cwd: ROOT });
    return true;
  } catch {
    return false;
  }
}

// Zeilennummer (ab 1) zu einer Zeichenposition
export function lineAt(text, index) {
  let line = 1;
  for (let i = 0; i < index && i < text.length; i++) if (text.charCodeAt(i) === 10) line++;
  return line;
}

// Zeilen mit Nummer, optional ohne Inhalt von ```-Codeblöcken
export function lines(text, { skipCodeBlocks = false } = {}) {
  const result = [];
  let inCode = false;
  text.split('\n').forEach((content, index) => {
    if (skipCodeBlocks && /^\s*(```|~~~)/.test(content)) {
      inCode = !inCode;
      return;
    }
    if (!inCode || !skipCodeBlocks) result.push({ line: index + 1, text: content });
  });
  return result;
}

// Inline-Code in Backticks entfernen (Regelbeispiele in der Doku sind keine Verstöße)
export const withoutInlineCode = (text) => text.replace(/`[^`\n]*`/g, '``');

export function ausnahmen() {
  if (!exists(AUSNAHMEN_DATEI)) return [];
  const list = readJson(AUSNAHMEN_DATEI);
  if (!Array.isArray(list)) throw new Error(`${AUSNAHMEN_DATEI} muss eine Liste sein`);
  return list;
}

/*
 * Reporter für ein Prüfskript. Setzt Regel §12.3 durch: Ausnahmen, die nichts mehr unterdrücken, sind Fehler.
 *
 * pruefungen: die Liste PRUEFUNGEN des Skripts ({ regel, titel, run }).
 * report(regel, ort, meldung, zeile?): ort ist ein Repo-Pfad, eine Seitenadresse („/fakten/“),
 * eine Ressource („/images/slide1.jpg“) oder eine Advisory-ID. Passt eine Ausnahme mit
 * derselben Regel und demselben Ort, wird die Meldung unterdrückt.
 * Am Ende gelten Ausnahmen zu Regeln dieses Skripts, die nichts unterdrückt haben, als veraltet
 * (Fehler; mit veralteteAlsFehler: false nur ein Hinweis, z. B. beim Build mit echten CMS-Daten).
 */
export function createReporter(skript, pruefungen, { veralteteAlsFehler = true } = {}) {
  const regeln = new Set(pruefungen.map((p) => p.regel));
  const relevant = ausnahmen()
    .map((eintrag, index) => ({ ...eintrag, index, benutzt: false }))
    .filter((eintrag) => regeln.has(eintrag.regel));
  const fehler = [];

  function report(regel, ort, meldung, zeile) {
    if (!regeln.has(regel)) throw new Error(`${skript}: Regel ${regel} fehlt in PRUEFUNGEN`);
    const ausnahme = relevant.find((e) => e.regel === regel && e.ort === ort);
    if (ausnahme) {
      ausnahme.benutzt = true;
      return;
    }
    fehler.push({ regel, ort: zeile ? `${ort}:${zeile}` : ort, meldung });
  }

  function run(context) {
    for (const pruefung of pruefungen) pruefung.run(report, context);
  }

  function finish(erfolg) {
    for (const ausnahme of relevant) {
      if (!ausnahme.benutzt && !veralteteAlsFehler) {
        console.warn(`${skript}: Hinweis: Ausnahme ${ausnahme.regel} für „${ausnahme.ort}“ greift bei diesen Daten nicht.`);
      } else if (!ausnahme.benutzt) {
        fehler.push({
          regel: ausnahme.regel,
          ort: `${AUSNAHMEN_DATEI} (Eintrag ${ausnahme.index + 1})`,
          meldung: `Ausnahme für „${ausnahme.ort}“ wird nicht mehr gebraucht. Eintrag entfernen.`,
        });
      }
    }
    if (fehler.length === 0) {
      console.log(`${skript}: ${erfolg}`);
      return;
    }
    fehler.sort((a, b) => a.regel.localeCompare(b.regel, 'de', { numeric: true }) || a.ort.localeCompare(b.ort));
    console.error(`${skript}: ${fehler.length} Verstoß/Verstöße gegen guidelines.md\n`);
    for (const { regel, ort, meldung } of fehler) console.error(`  ${regel}  ${ort}\n        ${meldung}`);
    console.error(`\nRegel nachlesen: guidelines.md, Abschnitt mit derselben Nummer. Bewusste Ausnahmen nur in ${AUSNAHMEN_DATEI}.`);
    process.exitCode = 1;
  }

  return { report, run, finish };
}

/*
 * Unterabschnitte von guidelines.md: [{ id: '§14.6', titel, zeile, text }]
 * Eine Überschrift „### 14.6 Titel“ beginnt einen Unterabschnitt, „##“ oder „###“ beendet ihn.
 */
export function guidelineSections(text = readText('guidelines.md')) {
  const sections = [];
  let current = null;
  text.split('\n').forEach((content, index) => {
    const sub = /^###\s+(\d+\.\d+)\s+(.+)$/.exec(content);
    if (sub || /^##?\s/.test(content)) {
      current = sub ? { id: `§${sub[1]}`, titel: sub[2].trim(), zeile: index + 1, lines: [] } : null;
      if (current) sections.push(current);
      return;
    }
    if (current) current.lines.push({ line: index + 1, text: content });
  });
  return sections.map(({ lines: sectionLines, ...rest }) => ({ ...rest, lines: sectionLines, text: sectionLines.map((l) => l.text).join('\n') }));
}

// Zeilen einer Markdown-Tabelle als Objekte, Schlüssel = Spaltenkopf ohne Formatierung
export function markdownTable(text) {
  const rows = text.split('\n').filter((l) => l.trim().startsWith('|'));
  if (rows.length < 2) return [];
  const cells = (row) => row.trim().replace(/^\||\|$/g, '').split('|').map((c) => c.trim());
  const head = cells(rows[0]).map((h) => h.replace(/[*`]/g, ''));
  return rows.slice(2).map((row) => Object.fromEntries(cells(row).map((c, i) => [head[i], c])));
}

// Alle `Backtick`-Inhalte einer Zelle
export const backticked = (cell = '') => [...cell.matchAll(/`([^`]+)`/g)].map((m) => m[1]);

// true, wenn die Datei direkt mit node gestartet wurde (nicht per import aus check-docs)
export const isMain = (metaUrl) => process.argv[1] && resolve(process.argv[1]) === fileURLToPath(metaUrl);
