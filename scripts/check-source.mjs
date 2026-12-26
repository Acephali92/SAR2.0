#!/usr/bin/env node
/*
 * Prüft Quelltext, Inhalte und Konfiguration im Repository gegen guidelines.md.
 *
 * Jede Prüfung in PRUEFUNGEN gehört zu genau einer Regel (Unterabschnitt in guidelines.md).
 * Meldungen nennen Regel und Datei:Zeile. Bewusste Ausnahmen: scripts/regel-ausnahmen.json.
 *
 * Usage: node scripts/check-source.mjs   (Teil von npm run verify)
 */

import { basename, dirname, extname } from 'path';
import {
  backticked,
  createReporter,
  exists,
  guidelineSections,
  indexedFiles,
  isIgnored,
  isMain,
  lineAt,
  lines,
  markdownTable,
  readJson,
  readText,
  trackedFiles,
  withoutInlineCode,
} from './lib/regelwerk.mjs';

const files = () => trackedFiles().filter((f) => !f.startsWith('stoppramstein_content/'));
const under = (prefix, ...exts) => files().filter((f) => f.startsWith(prefix) && (exts.length === 0 || exts.includes(extname(f))));
const section = (id) => {
  const found = guidelineSections().find((s) => s.id === id);
  if (!found) throw new Error(`guidelines.md: Abschnitt ${id} fehlt`);
  return found;
};

// Kommentare aus JavaScript/TypeScript entfernen, Zeilenumbrüche bleiben für Zeilennummern erhalten
const stripJsComments = (code) =>
  code
    .replace(/\/\*[\s\S]*?\*\//g, (m) => m.replace(/[^\n]/g, ' '))
    .replace(/(^|[^:'"\\])\/\/.*$/gm, '$1');

// requestAnimationFrame-Schleife: Die Funktion X ruft requestAnimationFrame(X) in sich selbst auf.
// (Ein einzelner Aufruf zum Drosseln von Scroll-Ereignissen bewegt nichts.)
function animationLoop(code) {
  const definitionen = new Map();
  for (const def of code.matchAll(/(?:function\s+([A-Za-z_$][\w$]*)\s*\(|(?:const|let|var)\s+([A-Za-z_$][\w$]*)\s*=)[^{;]*{/g)) {
    definitionen.set(def[1] ?? def[2], def);
  }
  for (const call of code.matchAll(/requestAnimationFrame\(\s*([A-Za-z_$][\w$]*)\s*\)/g)) {
    const def = definitionen.get(call[1]);
    if (!def) continue;
    let depth = 1;
    let i = def.index + def[0].length;
    while (i < code.length && depth > 0) {
      if (code[i] === '{') depth++;
      else if (code[i] === '}') depth--;
      i++;
    }
    if (call.index > def.index && call.index < i) return call;
  }
  return null;
}

// Frontmatter-Block (zwischen den ersten beiden ---) einer .astro- oder .md-Datei
const frontmatter = (text) => /^---\n([\s\S]*?)\n---/.exec(text)?.[1] ?? '';

// Alle Treffer einer Regex mit Zeilennummer
function* matches(text, regex) {
  for (const m of text.matchAll(regex)) yield { match: m, zeile: lineAt(text, m.index) };
}

// Nur das CSS einer Datei: bei .astro der Inhalt der <style>-Blöcke, bei .css die ganze Datei.
// Kommentare und alles außerhalb der Blöcke werden zu Leerzeichen, Zeilennummern bleiben gleich.
const leer = (s) => s.replace(/[^\n]/g, ' ');
function cssOf(f) {
  const text = readText(f);
  let css = text;
  if (f.endsWith('.astro')) {
    css = leer(text);
    for (const m of text.matchAll(/<style\b[^>]*>([\s\S]*?)<\/style>/g)) {
      const start = m.index + m[0].indexOf('>') + 1;
      css = css.slice(0, start) + m[1] + css.slice(start + m[1].length);
    }
  }
  return css.replace(/\/\*[\s\S]*?\*\//g, leer);
}

// Deklarationen „eigenschaft: wert“ im CSS einer Datei, ohne @font-face-Regeln
function* deklarationen(f, eigenschaften) {
  const css = cssOf(f).replace(/@font-face\s*{[^}]*}/g, leer);
  for (const { match, zeile } of matches(css, /(?<![\w-])([a-z-]+)\s*:\s*([^;{}]+)/g)) {
    if (eigenschaften.includes(match[1])) yield { eigenschaft: match[1], wert: match[2].trim(), zeile };
  }
}

// Dateien, in denen Tailwind-Klassen stehen können (Vorlagen, Klassenlisten in TS, Skripte, @apply)
const klassenDateien = () => under('src/', '.astro', '.ts', '.css').concat(under('public/scripts/', '.js'));
const stilDateien = () => under('src/', '.astro', '.css');

const KEBAB = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const PASCAL = /^[A-Z][A-Za-z0-9]*$/;

export const PRUEFUNGEN = [
  {
    regel: '§2.1',
    titel: 'Statische Ausgabe',
    run(report) {
      const config = readText('astro.config.mjs');
      if (!/output:\s*'static'/.test(config)) report('§2.1', 'astro.config.mjs', "output: 'static' fehlt. Die öffentliche Seite ist rein statisch.");
      for (const { zeile } of matches(config, /\badapter\s*:/g)) report('§2.1', 'astro.config.mjs', 'Ein Server-Adapter widerspricht der statischen Ausgabe.', zeile);
    },
  },
  {
    regel: '§2.3',
    titel: 'Nur npm als Paketmanager',
    run(report) {
      for (const f of files()) {
        if (/(^|\/)(yarn\.lock|pnpm-lock\.yaml|bun\.lockb?|npm-shrinkwrap\.json)$/.test(f)) report('§2.3', f, 'Fremde Lock-Datei. Das Projekt nutzt nur npm (package-lock.json).');
      }
      for (const lock of ['package-lock.json', 'cms/package-lock.json']) {
        if (!exists(lock)) report('§2.3', lock, 'package-lock.json fehlt. npm ci braucht sie für reproduzierbare Installationen.');
      }
    },
  },
  {
    regel: '§3.1',
    titel: 'Benennung',
    run(report) {
      for (const f of under('src/').concat(under('public/scripts/'))) {
        const parts = f.split('/');
        // Ordner: kebab-case; Ausnahmen: _fixtures (Testdaten), Astro-Routen [..]
        for (const dir of parts.slice(1, -1)) {
          if (!KEBAB.test(dir) && dir !== '_fixtures' && !/^\[.+\]$/.test(dir)) report('§3.1', f, `Ordner „${dir}“ ist nicht kebab-case.`);
        }
        const name = basename(f);
        const stem = name.replace(/\.[^.]+$/, '');
        const ext = extname(name);
        if (ext === '.astro' && /^src\/(components|layouts)\//.test(f)) {
          if (!PASCAL.test(stem)) report('§3.1', f, 'Komponenten und Layouts heißen in PascalCase (z. B. EventCard.astro).');
        } else if (ext === '.astro' && f.startsWith('src/pages/')) {
          if (!KEBAB.test(stem) && !/^\[.+\]$/.test(stem) && stem !== '404') report('§3.1', f, 'Seiten heißen in kebab-case, Routen in [eckigen Klammern].');
        } else if (['.ts', '.js', '.mjs', '.md', '.json', '.css'].includes(ext)) {
          const base = stem.replace(/\.config$/, '');
          if (!KEBAB.test(base)) report('§3.1', f, 'Datei heißt nicht in kebab-case.');
        }
      }
    },
  },
  {
    regel: '§3.2',
    titel: 'Erzeugte Dateien nie im Repository',
    run(report) {
      const verboten = /^(dist|node_modules|\.astro|cms\/node_modules|cms\/\.next|public\/media\/cms)\/|(^|\/)(\.DS_Store|Thumbs\.db)$|\.log$/;
      for (const f of indexedFiles()) if (verboten.test(f)) report('§3.2', f, 'Erzeugte Datei ist getrackt. Mit git rm --cached entfernen.');
      for (const probe of ['dist/index.html', 'node_modules/x/index.js', '.astro/types.d.ts', 'public/media/cms/bild.jpg', 'cms/.next/x', 'cms/node_modules/x']) {
        if (!isIgnored(probe)) report('§3.2', '.gitignore', `${probe} wäre nicht ignoriert.`);
      }
    },
  },
  {
    regel: '§4.1',
    titel: 'Beschreibung höchstens 160 Zeichen im Schema',
    run(report) {
      const text = readText('src/content.config.ts');
      for (const { match, zeile } of matches(text, /^\s*description:\s*z\.string\(\)(.*)$/gm)) {
        if (!/\.max\(160\b/.test(match[1])) report('§4.1', 'src/content.config.ts', 'description braucht .max(160).', zeile);
      }
    },
  },
  {
    regel: '§4.2',
    titel: 'Kernargumente mit Quellen',
    run(report) {
      for (const f of under('src/content/warum-ramstein/', '.md')) {
        const fm = frontmatter(readText(f));
        const block = /^sources:\s*\n((?:[ \t]+.*\n?)*)/m.exec(fm)?.[1] ?? '';
        if (!/^\s*-\s*label:/m.test(block)) report('§4.2', f, 'Kernargument ohne Quelle (sources: mit mindestens einem Eintrag).');
      }
    },
  },
  {
    regel: '§4.3',
    titel: 'Keine Gender-Kurzformen',
    run(report) {
      // Doppelpunkt, Sternchen, Unterstrich, Mediopunkt; Binnen-I
      const KURZFORM = /\b[A-ZÄÖÜ][\p{L}]*[:*_·](?:in|innen)\b|\b[A-ZÄÖÜ][a-zäöüß]+(?:In|Innen)\b/gu;
      const ERLAUBT = new Set(['LinkedIn']);
      const kandidaten = files().filter(
        (f) =>
          /\.(md|astro|json|ts|tsx|js|mjs)$/.test(f) &&
          !/(^|\/)package(-lock)?\.json$/.test(f) &&
          !f.startsWith('scripts/') &&
          (f.startsWith('src/') || f.startsWith('public/scripts/') || f.startsWith('docs/') || f.startsWith('cms/src/') || !f.includes('/') || f === 'cms/README.md'),
      );
      for (const f of kandidaten) {
        const markdown = f.endsWith('.md');
        for (const { line, text } of lines(readText(f), { skipCodeBlocks: markdown })) {
          const sichtbar = markdown ? withoutInlineCode(text) : text;
          for (const m of sichtbar.matchAll(KURZFORM)) {
            if (!ERLAUBT.has(m[0])) report('§4.3', f, `„${m[0]}“: Gender-Kurzform. Neutrales Kollektivum oder generische Form verwenden.`, line);
          }
        }
      }
    },
  },
  {
    regel: '§4.5',
    titel: 'Kein Roh-HTML in Markdown',
    run(report) {
      const ROH = /<(script|iframe|style|object|embed|form)\b|\bstyle\s*=|\bon[a-z]+\s*=\s*["']|javascript:/gi;
      for (const f of under('src/content/', '.md')) {
        for (const { line, text } of lines(readText(f), { skipCodeBlocks: true })) {
          for (const m of withoutInlineCode(text).matchAll(ROH)) report('§4.5', f, `„${m[0]}“: Roh-HTML ist in Markdown nicht erlaubt.`, line);
        }
      }
    },
  },
  {
    regel: '§5.1',
    titel: 'Layouts nehmen title und description',
    run(report) {
      for (const f of under('src/layouts/', '.astro')) {
        const props = /interface Props\s*{([\s\S]*?)\n}/.exec(frontmatter(readText(f)))?.[1] ?? '';
        const PFLICHT = { title: /^\s*title:\s*string;/m, description: /^\s*description:\s*string;/m };
        for (const [feld, regex] of Object.entries(PFLICHT)) {
          if (!regex.test(props)) report('§5.1', f, `interface Props braucht das Pflichtfeld „${feld}: string;“.`);
        }
      }
    },
  },
  {
    regel: '§5.2',
    titel: 'Datenzugriff nur in Seiten und src/lib',
    run(report) {
      for (const f of under('src/', '.astro', '.ts')) {
        if (f.startsWith('src/pages/') || f.startsWith('src/lib/') || f === 'src/content.config.ts') continue;
        const text = readText(f);
        for (const { zeile } of matches(text, /from\s+['"]astro:content['"]/g)) report('§5.2', f, 'astro:content nur in src/pages/ und src/lib/ verwenden; Daten als Props übergeben.', zeile);
      }
    },
  },
  {
    regel: '§6.1',
    titel: 'Komponentenkopf',
    run(report) {
      for (const f of under('src/components/', '.astro').concat(under('src/layouts/', '.astro'))) {
        const fm = frontmatter(readText(f));
        if (!/@component\s+\S/.test(fm)) report('§6.1', f, 'Kommentar mit @component und @description am Anfang fehlt.');
        if (/Astro\.props/.test(fm) && !/interface Props\b/.test(fm)) report('§6.1', f, 'Nutzt Astro.props ohne interface Props.');
      }
    },
  },
  {
    regel: '§6.2',
    titel: 'JavaScript nur als Datei',
    run(report) {
      for (const f of under('src/', '.astro')) {
        const text = readText(f);
        for (const { match, zeile } of matches(text, /<script\b([^>]*)>/g)) {
          const attrs = match[1];
          if (/type=["']application\/ld\+json["']/.test(attrs)) continue;
          if (!/\bsrc=["']\/(scripts|pagefind)\//.test(attrs)) report('§6.2', f, 'Skripte als Datei unter public/scripts/ ablegen und per src einbinden.', zeile);
        }
      }
    },
  },
  {
    regel: '§6.3',
    titel: 'Keine Framework-Komponenten',
    run(report) {
      for (const f of under('src/', '.jsx', '.tsx', '.vue', '.svelte')) report('§6.3', f, 'Framework-Komponente. Die öffentliche Seite nutzt nur .astro.');
    },
  },
  {
    regel: '§7.1',
    titel: 'Farben nur aus der Tailwind-Konfiguration',
    run(report) {
      const BELIEBIG = /\b[a-z][a-z-]*-\[(?:#[0-9a-fA-F]{3,8}|rgba?\(|hsla?\(|color:)[^\]]*\]/g;
      for (const f of under('src/', '.astro', '.ts').concat(under('public/scripts/', '.js'))) {
        const text = readText(f);
        for (const { match, zeile } of matches(text, BELIEBIG)) report('§7.1', f, `„${match[0]}“: Farbe als Token in tailwind.config.mjs und src/styles/global.css anlegen.`, zeile);
      }
    },
  },
  {
    regel: '§7.2',
    titel: 'Nur Hellmodus',
    run(report) {
      for (const f of under('src/', '.astro', '.ts', '.css').concat(under('public/scripts/', '.js'), ['tailwind.config.mjs'])) {
        const text = readText(f);
        for (const { zeile } of matches(text, /(?<![\w-])dark:|prefers-color-scheme|darkMode/g)) report('§7.2', f, 'Dunkelmodus ist nicht vorgesehen.', zeile);
      }
    },
  },
  {
    regel: '§7.3',
    titel: 'Bewegung abschaltbar',
    run(report) {
      const css = readText('src/styles/global.css');
      if (!/@media \(prefers-reduced-motion: reduce\)[\s\S]*?animation-duration[\s\S]*?transition-duration/.test(css)) {
        report('§7.3', 'src/styles/global.css', 'Globaler prefers-reduced-motion-Block mit animation-duration und transition-duration fehlt.');
      }
      for (const f of under('public/scripts/', '.js')) {
        const code = stripJsComments(readText(f));
        if (/prefers-reduced-motion/.test(code)) continue;
        const bewegt = /\bsetInterval\s*\(|\.animate\s*\(|behavior:\s*['"]smooth/.exec(code) ?? animationLoop(code);
        if (bewegt) report('§7.3', f, `„${bewegt[0].trim()}“ bewegt Inhalte ohne Abfrage von prefers-reduced-motion.`, lineAt(code, bewegt.index));
      }
    },
  },
  {
    regel: '§7.4',
    titel: 'Kein statisches style, !important nur für reduzierte Bewegung',
    run(report) {
      for (const f of under('src/', '.astro')) {
        const text = readText(f);
        for (const { zeile } of matches(text, /\sstyle=["']/g)) report('§7.4', f, 'Statisches style="…". Tailwind-Klasse oder CSS-Klasse verwenden; nur style={…} für berechnete Werte.', zeile);
        for (const { match, zeile } of matches(text, /\bclass=["']([^"']*)["']/g)) {
          for (const token of match[1].split(/\s+/)) if (/(^|:)!\w/.test(token)) report('§7.4', f, `„${token}“: Wichtig-Modifikator von Tailwind ist !important.`, zeile);
        }
      }
      for (const f of under('src/', '.css', '.astro')) {
        let text = readText(f);
        // Inhalt der reduced-motion-Blöcke ausblenden (Klammern zählen), Zeilen bleiben erhalten
        for (const m of text.matchAll(/@media\s*\(prefers-reduced-motion:\s*reduce\)\s*{/g)) {
          let depth = 1;
          let i = m.index + m[0].length;
          while (i < text.length && depth > 0) {
            if (text[i] === '{') depth++;
            else if (text[i] === '}') depth--;
            i++;
          }
          text = text.slice(0, m.index) + text.slice(m.index, i).replace(/[^\n]/g, ' ') + text.slice(i);
        }
        for (const { zeile } of matches(text, /!important/g)) report('§7.4', f, '!important ist nur im prefers-reduced-motion-Block erlaubt.', zeile);
      }
    },
  },
  {
    regel: '§7.5',
    titel: 'Schriften und Schnitte',
    run(report) {
      const GEWICHT_VERBOTEN = /(?<![\w-])font-(thin|extralight|light|medium|bold|black)(?![\w-])/g;
      const GEWICHT = /(?<![\w-])font-(normal|semibold|extrabold)(?![\w-])/;
      const AKZENT = /(?<![\w-])font-(parole|notiz)(?![\w-])/;
      for (const f of klassenDateien()) {
        const text = readText(f);
        for (const { match, zeile } of matches(text, GEWICHT_VERBOTEN)) {
          report('§7.5', f, `„${match[0]}“: Für diese Stärke gibt es keine Schriftdatei. font-normal, font-semibold oder font-extrabold verwenden.`, zeile);
        }
        for (const { line, text: zeile } of lines(text)) {
          if (AKZENT.test(zeile) && GEWICHT.test(zeile)) report('§7.5', f, 'font-parole und font-notiz haben nur einen Schnitt und stehen ohne Gewichtsklasse.', line);
        }
      }
      for (const f of stilDateien()) {
        for (const { eigenschaft, wert, zeile } of deklarationen(f, ['font-weight', 'font-family', 'font'])) {
          if (eigenschaft === 'font') report('§7.5', f, 'Kurzform „font:“ umgeht Schriftrollen und Textrollen. Einzelne Eigenschaften mit Variablen setzen.', zeile);
          else if (eigenschaft === 'font-weight' && !/^(400|600|800|inherit|var\(--[\w-]+\))$/.test(wert)) {
            report('§7.5', f, `font-weight: ${wert}. Erlaubt sind 400, 600, 800, inherit oder eine Variable.`, zeile);
          } else if (eigenschaft === 'font-family' && !/^(var\(--font-[\w-]+\)|inherit)$/.test(wert)) {
            report('§7.5', f, `font-family: ${wert}. Schriftfamilien nur über var(--font-…) aus src/styles/global.css.`, zeile);
          }
        }
      }
    },
  },
  {
    regel: '§7.6',
    titel: 'Textrollen',
    run(report) {
      const KLASSE = /(?<![\w-])(text-(?:xs|sm|base|lg|[2-9]?xl)|leading-[\w.[\]/-]+|tracking-[\w.[\]/-]+)(?![\w-])/g;
      const BELIEBIG = /(?<![\w-])text-\[([^\]]+)\]/g;
      for (const f of klassenDateien()) {
        const text = readText(f);
        for (const { match, zeile } of matches(text, KLASSE)) {
          report('§7.6', f, `„${match[1]}“: Größe, Zeilenhöhe und Laufweite kommen aus der Textrolle (text-display bis text-kennzahl).`, zeile);
        }
        for (const { match, zeile } of matches(text, BELIEBIG)) {
          if (/^(#|rgba?\(|hsla?\(|color:)/.test(match[1])) continue; // beliebige Farbe: §7.1
          report('§7.6', f, `„${match[0]}“: beliebige Schriftgröße. Eine Textrolle verwenden.`, zeile);
        }
      }
      const ERLAUBT = {
        'font-size': [/^(var\(--text-[\w-]+\)|[\d.]+(em|%)|inherit)$/, 'var(--text-…), em, % oder inherit'],
        'line-height': [/^(var\(--[\w-]+\)|1|normal|inherit)$/, 'eine Variable, 1, normal oder inherit'],
        'letter-spacing': [/^(var\(--[\w-]+\)|0|normal|inherit)$/, 'eine Variable, 0, normal oder inherit'],
      };
      for (const f of stilDateien()) {
        for (const { eigenschaft, wert, zeile } of deklarationen(f, Object.keys(ERLAUBT))) {
          const [regex, text] = ERLAUBT[eigenschaft];
          if (!regex.test(wert)) report('§7.6', f, `${eigenschaft}: ${wert}. Erlaubt ist ${text}.`, zeile);
        }
      }
      // Kleinste Schrift 12 px: Untergrenze jeder Rolle in global.css
      const css = cssOf('src/styles/global.css');
      for (const { match, zeile } of matches(css, /--text-([\w-]+):\s*([^;]+);/g)) {
        if (/-(zeile|gewicht|laufweite)$/.test(match[1]) || /^var\(/.test(match[2].trim())) continue;
        const min = /^(?:clamp\(\s*)?([\d.]+)(rem|px)\b/.exec(match[2].trim());
        if (!min) report('§7.6', 'src/styles/global.css', `--text-${match[1]}: Untergrenze nicht in rem oder px lesbar.`, zeile);
        else if (Number(min[1]) * (min[2] === 'rem' ? 16 : 1) < 12) report('§7.6', 'src/styles/global.css', `--text-${match[1]}: kleiner als 12 px.`, zeile);
      }
    },
  },
  {
    regel: '§7.7',
    titel: 'Zeilenlänge',
    run(report) {
      for (const f of klassenDateien()) {
        const text = readText(f);
        for (const { match, zeile } of matches(text, /(?<![\w-])max-w-prose(?![\w-])|(?<![\w-])[\w-]+-\[[\d.]+ch\]/g)) {
          report('§7.7', f, `„${match[0]}“: Zeilenlänge über lesetext oder max-w-zeile (em), nicht in ch.`, zeile);
        }
      }
      for (const f of stilDateien()) {
        for (const { eigenschaft, wert, zeile } of deklarationen(f, ['max-width', 'width', 'min-width', 'max-inline-size', 'inline-size'])) {
          if (/(^|[\s(,])[\d.]+ch\b/.test(wert)) report('§7.7', f, `${eigenschaft}: ${wert}. Zeilenlänge über var(--zeilenlaenge) in em, nicht in ch.`, zeile);
        }
      }
      const css = cssOf('src/styles/global.css');
      const werte = [...matches(css, /--zeilenlaenge:\s*([^;]+);/g)];
      if (werte.length === 0) report('§7.7', 'src/styles/global.css', '--zeilenlaenge fehlt.');
      for (const { match, zeile } of werte) {
        if (!/^[\d.]+em$/.test(match[1].trim())) report('§7.7', 'src/styles/global.css', `--zeilenlaenge: ${match[1].trim()}. Die Zeilenlänge steht in em.`, zeile);
      }
    },
  },
  {
    regel: '§7.8',
    titel: 'Abstände im 8-px-Raster',
    run(report) {
      // Abstandsklasse mit Varianten (md:, hover:) und Minus: Gruppe 1 Utility, Gruppe 2 Wert
      const KLASSE = /(?<![\w./:[-])(?:[a-z0-9-]+:)*-?(m[trblxyse]?|p[trblxyse]?|gap(?:-[xy])?|space-[xy])-(\[[^\]\s]*\]|[\w.]+)(?![\w[\]-])/g;
      const STUFE = /^(0|px|1|2|3|4|6|8|12|16|24|32|auto|rand|abschnitt|block|karten|titel)$/;
      const BILDPOLSTER = /^p[tby]?$/; // Polster in vw für Bilder mit festem Seitenverhältnis (§7.8)
      const CONTAINER = /(?<![\w-])container(?![\w-])/;
      const RANDKLASSE = /(?<![\w./:[-])(?:[a-z0-9-]+:)*p[xlrse]?-[\w.[\]]+/g;
      for (const f of klassenDateien()) {
        const text = readText(f);
        for (const { match, zeile } of matches(text, KLASSE)) {
          const [token, utility, wert] = match;
          if (STUFE.test(wert)) continue;
          if (/^\[[\d.]+vw\]$/.test(wert) && BILDPOLSTER.test(utility)) continue;
          report('§7.8', f, `„${token}“: Abstand außerhalb des 8-px-Rasters. Erlaubt sind 0, px, 1, 2, 3, 4, 6, 8, 12, 16, 24, 32, auto und rand, abschnitt, block, karten, titel.`, zeile);
        }
        for (const { line, text: zeile } of lines(text)) {
          if (!CONTAINER.test(zeile)) continue;
          for (const m of zeile.matchAll(RANDKLASSE)) {
            report('§7.8', f, `„${m[0]}“ am Container: .container setzt den Seitenrand selbst (var(--abstand-rand)).`, line);
          }
        }
      }
      const SEITEN = ['', '-top', '-right', '-bottom', '-left', '-block', '-block-start', '-block-end', '-inline', '-inline-start', '-inline-end'];
      const EIGENSCHAFTEN = ['margin', 'padding'].flatMap((e) => SEITEN.map((s) => e + s)).concat(['gap', 'row-gap', 'column-gap']);
      const WERT = /^(0|auto|inherit|-?1px|var\(--[\w-]+\)|-?(0\.25|0\.5|0\.75|1|1\.5|2|3|4|6|8)rem)$/;
      for (const f of stilDateien()) {
        for (const { eigenschaft, wert, zeile } of deklarationen(f, EIGENSCHAFTEN)) {
          if (wert.split(/\s+/).some((teil) => !WERT.test(teil))) {
            report('§7.8', f, `${eigenschaft}: ${wert}. Erlaubt sind 0, auto, inherit, ±1px, eine Variable oder 0.25 bis 8rem im 8-px-Raster.`, zeile);
          }
        }
        for (const { match, zeile } of matches(cssOf(f), /--abstand-([\w-]+):\s*([^;]+);/g)) {
          if (!WERT.test(match[2].trim())) report('§7.8', f, `--abstand-${match[1]}: ${match[2].trim()}. Benannte Abstände stehen als Rasterstufe in rem.`, zeile);
        }
      }
    },
  },
  {
    regel: '§10.1',
    titel: 'Nur erlaubte direkte Abhängigkeiten, exakt gepinnt',
    run(report) {
      const pkg = readJson('package.json');
      const tabelle = markdownTable(section('§10.1').text);
      const erlaubt = new Map();
      for (const row of tabelle) {
        for (const name of backticked(row['Paket'])) erlaubt.set(name, { abschnitt: backticked(row['Abschnitt'])[0], status: row['Status'] });
      }
      for (const abschnitt of ['dependencies', 'devDependencies']) {
        for (const [name, version] of Object.entries(pkg[abschnitt] ?? {})) {
          const eintrag = erlaubt.get(name);
          if (!eintrag) report('§10.1', 'package.json', `${name} steht nicht in der Liste guidelines.md §10.1.`);
          else if (eintrag.abschnitt !== abschnitt) report('§10.1', 'package.json', `${name} gehört laut §10.1 nach ${eintrag.abschnitt}, steht aber in ${abschnitt}.`);
          else if (!/^vorhanden/.test(eintrag.status)) report('§10.1', 'package.json', `${name} ist installiert, §10.1 führt es als „${eintrag.status}“. Status auf „vorhanden“ setzen.`);
          if (!/^\d+\.\d+\.\d+$/.test(version)) report('§10.1', 'package.json', `${name}@${version}: exakt pinnen (ohne ^ oder ~).`);
        }
      }
      for (const [name, { abschnitt, status }] of erlaubt) {
        if (/^vorhanden/.test(status) && !pkg[abschnitt]?.[name]) report('§10.1', 'guidelines.md', `${name} steht in §10.1 als „vorhanden“, fehlt aber in package.json (${abschnitt}).`);
      }
    },
  },
  {
    regel: '§10.2',
    titel: 'Verbotene Pakete, auch indirekt',
    run(report) {
      const muster = markdownTable(section('§10.2').text).flatMap((row) => backticked(row['Pakete']));
      if (muster.length === 0) throw new Error('guidelines.md §10.2: keine Pakete in der Tabelle gefunden');
      // „@radix-ui/*“ gilt für alle Pakete mit diesem Anfang, sonst exakter Name
      const verboten = (name) => muster.some((m) => (m.endsWith('*') ? name.startsWith(m.slice(0, -1)) : name === m));
      const lock = readJson('package-lock.json');
      const gefunden = new Set();
      for (const key of Object.keys(lock.packages ?? {})) {
        const name = key.replace(/^.*node_modules\//, '');
        if (key && verboten(name) && !gefunden.has(name)) {
          gefunden.add(name);
          report('§10.2', 'package-lock.json', `${name} ist verboten (guidelines.md §10.2), auch als indirekte Abhängigkeit. Pfad: ${key}`);
        }
      }
    },
  },
  {
    regel: '§10.3',
    titel: 'Lizenzen direkter Abhängigkeiten',
    run(report) {
      const pkg = readJson('package.json');
      const lock = readJson('package-lock.json');
      const FREI = new Set(['MIT', 'Apache-2.0', 'ISC', 'BSD-2-Clause', 'BSD-3-Clause', '0BSD']);
      for (const abschnitt of ['dependencies', 'devDependencies']) {
        for (const name of Object.keys(pkg[abschnitt] ?? {})) {
          const lizenz = lock.packages?.[`node_modules/${name}`]?.license ?? 'unbekannt';
          const ok = FREI.has(lizenz) || (abschnitt === 'devDependencies' && lizenz === 'MPL-2.0');
          if (!ok) report('§10.3', 'package.json', `${name}: Lizenz „${lizenz}“ ist für ${abschnitt} nicht freigegeben.`);
        }
      }
    },
  },
  {
    regel: '§14.1',
    titel: 'Sicherheitsheader in allen Vorlagen gleich',
    run(report) {
      const quellen = {
        'deploy/Caddyfile.example': (t) => [...t.matchAll(/^\s*(Content-Security-Policy|X-Content-Type-Options|X-Frame-Options|Referrer-Policy|Permissions-Policy|Strict-Transport-Security)\s+"?([^"\n]*?)"?\s*$/gm)],
        'deploy/nginx.conf.example': (t) => [...t.matchAll(/^\s*add_header\s+(Content-Security-Policy|X-Content-Type-Options|X-Frame-Options|Referrer-Policy|Permissions-Policy|Strict-Transport-Security)\s+"?([^"\n]*?)"?\s+always;/gm)],
        'scripts/write-preview-headers.mjs': (t) => {
          const csp = /const CSP = "([^"]+)"/.exec(t)?.[1];
          return [...t.matchAll(/'(X-Content-Type-Options|X-Frame-Options|Referrer-Policy|Permissions-Policy|Strict-Transport-Security): ([^']+)'/g)].concat(csp ? [[null, 'Content-Security-Policy', csp]] : []);
        },
      };
      const sets = Object.entries(quellen).map(([file, parse]) => [file, new Map(parse(readText(file)).map((m) => [m[1], m[2].trim()]))]);
      const [refFile, ref] = sets[0];
      const csp = ref.get('Content-Security-Policy') ?? '';
      if (!/(^|;\s*)script-src 'self'(;|$)/.test(csp)) report('§14.1', refFile, "CSP braucht script-src 'self' ohne weitere Quellen.");
      if (!/(^|;\s*)default-src 'self'(;|$)/.test(csp)) report('§14.1', refFile, "CSP braucht default-src 'self'.");
      for (const pflicht of ['Content-Security-Policy', 'X-Content-Type-Options', 'X-Frame-Options', 'Referrer-Policy']) {
        for (const [file, headers] of sets) if (!headers.has(pflicht)) report('§14.1', file, `Header ${pflicht} fehlt.`);
      }
      for (const [file, headers] of sets.slice(1)) {
        for (const [name, wert] of ref) {
          if (headers.has(name) && headers.get(name) !== wert) report('§14.1', file, `${name} weicht von ${refFile} ab: „${headers.get(name)}“ statt „${wert}“.`);
        }
        for (const name of headers.keys()) if (!ref.has(name)) report('§14.1', file, `${name} fehlt in ${refFile}.`);
      }
    },
  },
  {
    regel: '§14.4',
    titel: 'Keine Geheimnisse im Repository',
    run(report) {
      for (const f of indexedFiles()) {
        const name = basename(f);
        const env = /^\.env(\..+)?$/.test(name) && !name.endsWith('.example');
        const secret = f.startsWith('cms/secrets/') && name !== '.gitkeep';
        const key = /\.(pem|key|p12|pfx)$|^id_(rsa|ed25519|ecdsa)|^rclone\.conf$/.test(name);
        if (env || secret || key) report('§14.4', f, 'Datei mit möglichen Geheimnissen ist getrackt. Geheimnis widerrufen, Datei entfernen (guidelines.md §14.10).');
      }
      for (const probe of ['.env', '.env.local', 'cms/.env', 'cms/secrets/postgres_password.txt', 'cms/secrets/rclone.conf']) {
        if (!isIgnored(probe)) report('§14.4', dirname(probe) === '.' ? '.gitignore' : 'cms/.gitignore', `${probe} wäre nicht ignoriert.`);
      }
      const docker = readText('cms/.dockerignore').split('\n').map((l) => l.trim());
      for (const pflicht of ['.env', 'secrets', 'backup', 'webhook']) {
        if (!docker.includes(pflicht)) report('§14.4', 'cms/.dockerignore', `„${pflicht}“ fehlt. Sonst landet es im Build-Kontext des CMS-Images.`);
      }
    },
  },
  {
    regel: '§14.6',
    titel: 'Video-Anbieter: Skript-Liste gleich frame-src',
    run(report) {
      const skript = readText('public/scripts/video-consent.js');
      const liste = /ALLOWED_EMBED_PREFIXES\s*=\s*\[([^\]]*)\]/.exec(skript)?.[1] ?? '';
      const imSkript = new Set([...liste.matchAll(/'([^']+)'/g)].map((m) => new URL(m[1]).origin));
      for (const file of ['deploy/Caddyfile.example', 'deploy/nginx.conf.example', 'scripts/write-preview-headers.mjs']) {
        const frameSrc = /frame-src ([^;"]+)/.exec(readText(file))?.[1]?.trim().split(/\s+/) ?? [];
        const inCsp = new Set(frameSrc);
        for (const origin of imSkript) if (!inCsp.has(origin)) report('§14.6', file, `${origin} steht in video-consent.js, fehlt aber in frame-src.`);
        for (const origin of inCsp) if (!imSkript.has(origin)) report('§14.6', file, `frame-src erlaubt ${origin}, video-consent.js kennt den Anbieter nicht.`);
      }
    },
  },
  {
    regel: '§14.7',
    titel: 'set:html nur für SVG-Konstanten und CMS-HTML',
    run(report) {
      for (const f of under('src/', '.astro')) {
        const text = readText(f);
        for (const { match, zeile } of matches(text, /set:html=\{([^}]*)\}/g)) {
          const tagStart = text.lastIndexOf('<', match.index);
          const tag = /^<([A-Za-z][\w.]*)/.exec(text.slice(tagStart))?.[1];
          const cmsHtml = tag === 'Fragment' && match[1].trim() === 'entry.rendered?.html' && f.startsWith('src/pages/');
          if (tag !== 'svg' && !cmsHtml) report('§14.7', f, `set:html an <${tag}> mit „${match[1]}“. Erlaubt: an <svg> mit eigener Konstante oder <Fragment set:html={entry.rendered?.html} /> in Seiten.`, zeile);
        }
      }
    },
  },
  {
    regel: '§14.11',
    titel: 'Nichts im Browser speichern',
    run(report) {
      for (const f of under('public/scripts/', '.js').concat(under('src/', '.astro', '.ts'))) {
        const code = stripJsComments(readText(f));
        for (const { match, zeile } of matches(code, /\b(localStorage|sessionStorage|indexedDB|document\.cookie|sendBeacon)\b/g)) {
          report('§14.11', f, `${match[1]}: Die öffentliche Seite speichert nichts im Browser und sendet nichts zurück.`, zeile);
        }
      }
    },
  },
  {
    regel: '§17.4',
    titel: 'Robots: keine Sperre in der Produktion',
    run(report) {
      for (const file of ['deploy/Caddyfile.example', 'deploy/nginx.conf.example']) {
        for (const { zeile } of matches(readText(file), /X-Robots-Tag|noindex/gi)) report('§17.4', file, 'Produktionsvorlagen dürfen die Indexierung nicht sperren.', zeile);
      }
      const scripts = JSON.stringify(readJson('package.json').scripts ?? {});
      if (scripts.includes('write-preview-headers')) report('§17.4', 'package.json', 'write-preview-headers.mjs darf nur aus statichost.yml laufen (setzt noindex).');
      const site = /site:\s*'([^']+)'/.exec(readText('astro.config.mjs'))?.[1];
      const robots = readText('public/robots.txt');
      if (!robots.includes(`Sitemap: ${site}/sitemap-index.xml`)) report('§17.4', 'public/robots.txt', `Zeile „Sitemap: ${site}/sitemap-index.xml“ fehlt.`);
      if (/^Disallow:\s*\/\s*$/m.test(robots)) report('§17.4', 'public/robots.txt', 'Disallow: / sperrt die ganze Seite.');
    },
  },
  {
    regel: '§17.7',
    titel: '404 in den Server-Vorlagen',
    run(report) {
      if (!/handle_errors\s*{[\s\S]*?rewrite \* \/404\.html/.test(readText('deploy/Caddyfile.example'))) report('§17.7', 'deploy/Caddyfile.example', 'handle_errors mit rewrite * /404.html fehlt.');
      if (!/error_page 404 \/404\.html;/.test(readText('deploy/nginx.conf.example'))) report('§17.7', 'deploy/nginx.conf.example', 'error_page 404 /404.html; fehlt.');
    },
  },
  {
    regel: '§17.9',
    titel: 'Eine Adresse je Inhalt: Schrägstrich am Ende',
    run(report) {
      if (!/trailingSlash:\s*'always'/.test(readText('astro.config.mjs'))) report('§17.9', 'astro.config.mjs', "trailingSlash: 'always' fehlt.");
      if (!/return 301 \$1\/;/.test(readText('deploy/nginx.conf.example'))) report('§17.9', 'deploy/nginx.conf.example', 'Weiterleitung auf die Adresse mit Schrägstrich fehlt.');
    },
  },
];

if (isMain(import.meta.url)) {
  const reporter = createReporter('check-source', PRUEFUNGEN);
  reporter.run();
  reporter.finish(`${PRUEFUNGEN.length} Regeln geprüft, keine Verstöße.`);
}
