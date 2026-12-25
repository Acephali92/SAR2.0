#!/usr/bin/env node
/*
 * Prüft die Build-Ausgabe dist/ gegen guidelines.md: Links, Skripte und CSP, fremde Ressourcen,
 * SEO-Metadaten, statisch prüfbare Barrierefreiheit, Bilder und Skriptbudget.
 * Ersetzt check-links.mjs und check-csp.mjs (ein HTML-Durchlauf).
 *
 * Orte in Meldungen und Ausnahmen: Seitenadresse („/fakten/“, „/404.html“) oder
 * Ressource („/images/slide1.jpg“). Bewusste Ausnahmen: scripts/regel-ausnahmen.json.
 *
 * Usage: node scripts/check-dist.mjs   (nach npm run build, Teil von npm run verify)
 */

import { readdirSync, readFileSync, statSync, existsSync } from 'fs';
import { basename, dirname, relative, sep } from 'path';
import { brotliDecompressSync } from 'zlib';
import { ausnahmen, createReporter, guidelineSections, backticked, markdownTable, isMain, readText, repoPath } from './lib/regelwerk.mjs';

const DIST = repoPath('dist');
const SITE = /site:\s*'([^']+)'/.exec(readText('astro.config.mjs'))[1];
const ORIGIN = new URL(SITE).origin;

// ---------- Einlesen ----------

// Alle Dateien unter dist/ als absolute Pfade (readdirSync liefert Pfade relativ zu dist/)
function walk() {
  return readdirSync(DIST, { recursive: true, encoding: 'utf8' })
    .map((rel) => repoPath(`dist/${rel.split(sep).join('/')}`))
    .filter((file) => statSync(file).isFile());
}

// dist/fakten/index.html → /fakten/ ; dist/404.html → /404.html
const urlOf = (file) => {
  const rel = '/' + relative(DIST, file).split(sep).join('/');
  return rel.endsWith('/index.html') ? rel.slice(0, -'index.html'.length) : rel;
};

// Datei in dist/ zu einer internen Adresse (ohne Query/Fragment), oder null
function fileFor(pathname) {
  let decoded;
  try {
    decoded = decodeURIComponent(pathname);
  } catch {
    return null;
  }
  let target;
  try {
    target = repoPath(`dist/${decoded}`); // repoPath hält den Pfad im Repository
  } catch {
    return null;
  }
  if (target !== DIST && !target.startsWith(DIST + sep)) return null;
  for (const candidate of [target, `${target}${sep}index.html`]) {
    if (existsSync(candidate) && statSync(candidate).isFile()) return candidate;
  }
  return null;
}

const ATTR = /([^\s"'<>\/=]+)(?:\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'=<>`]+)))?/g;
function parseAttrs(source) {
  const attrs = {};
  for (const m of source.matchAll(ATTR)) attrs[m[1].toLowerCase()] = decode(m[2] ?? m[3] ?? m[4] ?? '');
  return attrs;
}
const decode = (s) =>
  s.replace(/&quot;/g, '"').replace(/&#39;|&#x27;/g, "'").replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&');

// Kommentare, Skripte, Styles und Templates entfernen (nicht sichtbar, kein DOM für Links)
const visibleHtml = (html) =>
  html
    .replace(/<!--[\s\S]*?-->/g, '')
    .replace(/<(script|style|template|noscript)\b[\s\S]*?<\/\1>/gi, '');
const textOf = (fragment) => decode(fragment.replace(/<[^>]+>/g, ' ')).replace(/\s+/g, ' ').trim();

function tags(html, name) {
  return [...html.matchAll(/<([a-z][a-z0-9-]*)\b([^>]*)>/gi)]
    .filter((m) => m[1].toLowerCase() === name)
    .map((m) => ({ attrs: parseAttrs(m[2]), raw: m[0], index: m.index }));
}

function loadPages() {
  return walk()
    .filter((f) => f.endsWith('.html'))
    .map((file) => {
      const html = readFileSync(file, 'utf8');
      const visible = visibleHtml(html);
      const head = /<head\b[^>]*>([\s\S]*?)<\/head>/i.exec(html)?.[1] ?? '';
      const meta = (key, value) => tags(head, 'meta').filter((t) => t.attrs[key] === value).map((t) => t.attrs.content);
      const robots = meta('name', 'robots').join(',');
      const page = {
        file,
        url: urlOf(file),
        html,
        visible,
        head,
        title: textOf(/<title>([\s\S]*?)<\/title>/i.exec(head)?.[1] ?? ''),
        titleCount: (head.match(/<title>/gi) ?? []).length,
        description: meta('name', 'description'),
        canonical: tags(head, 'link').filter((t) => t.attrs.rel === 'canonical').map((t) => t.attrs.href),
        og: (p) => meta('property', p),
        noindex: /noindex/i.test(robots),
        ids: new Set([...visible.matchAll(/\s(?:id|name)=["']([^"']+)["']/g)].map((m) => decode(m[1]))),
        anchors: [...visible.matchAll(/<a\b([^>]*)>([\s\S]*?)<\/a>/gi)].map((m) => ({ attrs: parseAttrs(m[1]), inner: m[2] })),
      };
      return page;
    })
    .sort((a, b) => a.url.localeCompare(b.url));
}

const isExternal = (url) => /^(https?:)?\/\//i.test(url);
const isSpecial = (url) => /^(mailto:|tel:|data:|#)/i.test(url);
const sizeOf = (pathname) => {
  const file = fileFor(pathname);
  return file ? statSync(file).size : 0;
};

let pagesCache;
const pages = () => (pagesCache ??= loadPages());
const indexable = () => pages().filter((p) => !p.noindex);
const byUrl = () => new Map(pages().map((p) => [p.url, p]));

// Alle Ressourcenverweise einer Seite: [{ tag, attr, url }]
function resources(page) {
  const out = [];
  const push = (tag, attr, url) => url && out.push({ tag, attr, url });
  for (const name of ['img', 'source', 'video', 'audio', 'track', 'script', 'iframe', 'embed', 'input']) {
    for (const t of tags(page.html, name)) {
      push(name, 'src', t.attrs.src);
      push(name, 'poster', t.attrs.poster);
      for (const part of (t.attrs.srcset ?? '').split(',')) push(name, 'srcset', part.trim().split(/\s+/)[0]);
    }
  }
  for (const t of tags(page.html, 'object')) push('object', 'data', t.attrs.data);
  for (const t of tags(page.html, 'link')) {
    if (/\b(stylesheet|preload|modulepreload|icon|apple-touch-icon|manifest|prefetch)\b/i.test(t.attrs.rel ?? '')) push('link', 'href', t.attrs.href);
  }
  return out;
}

// Gesamtes CSS des Builds: Dateien unter dist/ und <style>-Blöcke der Seiten
let cssCache;
const allCss = () =>
  (cssCache ??= walk()
    .filter((f) => f.endsWith('.css'))
    .map((f) => readFileSync(f, 'utf8'))
    .concat(pages().flatMap((p) => [...p.html.matchAll(/<style\b[^>]*>([\s\S]*?)<\/style>/gi)].map((m) => m[1])))
    .join('\n'));

// Klassen, deren CSS-Regel die Zeilenlänge begrenzt (max-width: var(--zeilenlaenge)), z. B. lesetext,
// max-w-zeile oder tafel-text. Maßgeblich ist der letzte Teil jedes Selektors.
function zeilenKlassen() {
  const klassen = new Set();
  for (const m of allCss().matchAll(/([^{}]+)\{([^{}]*)\}/g)) {
    if (!/max-width:\s*var\(--zeilenlaenge\)/.test(m[2])) continue;
    for (const selektor of m[1].split(',')) {
      const letzter = selektor.trim().split(/[\s>+~]+/).pop() ?? '';
      for (const k of letzter.matchAll(/\.((?:\\.|[\w-])+)/g)) klassen.add(k[1].replace(/\\(.)/g, '$1'));
    }
  }
  return klassen;
}

// Jedes <p> eines HTML-Abschnitts mit sichtbarem Text und den Klassen aller Vorfahren (inklusive sich selbst)
const LEERE_ELEMENTE = new Set(['area', 'base', 'br', 'col', 'embed', 'hr', 'img', 'input', 'link', 'meta', 'source', 'track', 'wbr']);
function* absaetze(html) {
  const stapel = [];
  for (const m of html.matchAll(/<(\/?)([a-z][a-z0-9-]*)\b([^>]*?)(\/?)>/gi)) {
    const [, zu, roh, attrs, selbst] = m;
    const name = roh.toLowerCase();
    if (!zu) {
      if (!LEERE_ELEMENTE.has(name) && !selbst) stapel.push({ name, klassen: (parseAttrs(attrs).class ?? '').split(/\s+/).filter(Boolean), start: m.index + m[0].length });
      continue;
    }
    let i = stapel.length - 1;
    while (i >= 0 && stapel[i].name !== name) i--;
    if (i < 0) continue;
    if (name === 'p') yield { text: textOf(html.slice(stapel[i].start, m.index)), klassen: stapel.slice(0, i + 1).flatMap((e) => e.klassen) };
    stapel.length = i;
  }
}

// usWeightClass und Kursiv-Bit aus der OS/2-Tabelle einer WOFF2-Datei. Die Tabellen liegen hintereinander
// in einem Brotli-Strom; OS/2 wird nie transformiert (WOFF2-Spezifikation, Abschnitt 5).
function woff2Os2(buf) {
  if (buf.toString('latin1', 0, 4) !== 'wOF2') throw new Error('keine WOFF2-Datei');
  if (buf.toString('latin1', 4, 8) === 'ttcf') throw new Error('Schriftsammlungen werden nicht unterstützt');
  const anzahl = buf.readUInt16BE(12);
  const komprimiert = buf.readUInt32BE(20);
  let pos = 48;
  const base128 = () => {
    let wert = 0;
    for (let i = 0; i < 5; i++) {
      const b = buf[pos++];
      wert = wert * 128 + (b & 0x7f);
      if (!(b & 0x80)) return wert;
    }
    throw new Error('UIntBase128 zu lang');
  };
  const tabellen = [];
  for (let i = 0; i < anzahl; i++) {
    const flags = buf[pos++];
    const index = flags & 0x3f;
    const version = flags >> 6;
    const tag = index === 63 ? buf.toString('latin1', pos, (pos += 4)) : ({ 6: 'OS/2', 10: 'glyf', 11: 'loca' }[index] ?? `#${index}`);
    const laenge = base128();
    // glyf und loca sind mit Version 0 transformiert, alle anderen mit Version ungleich 0
    const transformiert = tag === 'glyf' || tag === 'loca' ? version !== 3 : version !== 0;
    tabellen.push({ tag, laenge: transformiert ? base128() : laenge });
  }
  const daten = brotliDecompressSync(buf.subarray(pos, pos + komprimiert));
  let offset = 0;
  for (const t of tabellen) {
    if (t.tag === 'OS/2') return { gewicht: daten.readUInt16BE(offset + 4), kursiv: Boolean(daten.readUInt16BE(offset + 62) & 1) };
    offset += t.laenge;
  }
  throw new Error('OS/2-Tabelle fehlt');
}

// ---------- Prüfungen ----------

const ZIELGRUPPEN_ABSCHNITT = '§16.1';
const LINKTEXT_VERBOTEN = new Set(['hier', 'mehr', 'klicken', 'hier klicken', 'weiterlesen', 'link', 'mehr lesen', 'dieser link']);
const PLATZHALTER = /lorem ipsum|\[bitte ergänzen\]|platzhalter|\btodo\b|\bxxx\b|\bfixme\b/gi;
const RASTER = /\.(jpe?g|png|webp|avif|gif)$/i;
const BILDGRENZE = 200 * 1024;
const JS_BUDGET = 50 * 1024;
const LANGER_ABSATZ = 300;

export const PRUEFUNGEN = [
  {
    regel: '§4.4',
    titel: 'Keine Platzhalter auf ausgelieferten Seiten',
    run(report) {
      for (const page of pages()) {
        const text = textOf(page.visible.replace(/<head\b[\s\S]*?<\/head>/i, ''));
        const found = new Set([...text.matchAll(PLATZHALTER)].map((m) => m[0]));
        for (const word of found) report('§4.4', page.url, `Platzhalter „${word}“ ist auf der Seite sichtbar.`);
      }
    },
  },
  {
    regel: '§5.3',
    titel: 'Header-Navigation, Hauptbereich und Footer genau einmal',
    run(report) {
      for (const page of pages()) {
        const count = (re) => (page.visible.match(re) ?? []).length;
        if (count(/<nav\b[^>]*aria-label="Hauptnavigation"/g) !== 1) report('§5.3', page.url, 'Hauptnavigation (nav aria-label="Hauptnavigation") nicht genau einmal.');
        if (count(/<footer\b[^>]*data-site-footer/g) !== 1) report('§5.3', page.url, 'Seiten-Footer (data-site-footer) nicht genau einmal.');
        if (count(/<main\b[^>]*\bid="main-content"/g) !== 1 || count(/<main\b/g) !== 1) report('§5.3', page.url, '<main id="main-content"> nicht genau einmal.');
      }
    },
  },
  {
    regel: '§6.2',
    titel: 'Kein Inline-JavaScript',
    run(report) {
      const NICHT_AUSFUEHRBAR = ['application/ld+json', 'application/json', 'importmap', 'speculationrules'];
      for (const page of pages()) {
        for (const m of page.html.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/gi)) {
          const attrs = parseAttrs(m[1]);
          if (attrs.src) continue;
          if (NICHT_AUSFUEHRBAR.includes((attrs.type ?? '').toLowerCase())) continue;
          if (m[2].trim()) report('§6.2', page.url, `Inline-Skript „${m[2].trim().slice(0, 60)}…“ verstößt gegen script-src 'self'.`);
        }
        for (const m of page.visible.matchAll(/<[a-z][\w-]*\b[^>]*\s(on[a-z]+)\s*=/gi)) report('§6.2', page.url, `Event-Attribut ${m[1]}= verstößt gegen script-src 'self'.`);
        for (const m of page.visible.matchAll(/\s(?:href|src|action|formaction)\s*=\s*["']\s*javascript:/gi)) report('§6.2', page.url, `javascript:-Adresse „${m[0].trim()}“.`);
      }
    },
  },
  {
    regel: '§7.5',
    titel: 'Parole und Notiz nicht auf Lese-Seiten',
    run(report) {
      for (const page of pages()) {
        const body = tags(page.html, 'body')[0];
        if (!(body?.attrs.class ?? '').split(/\s+/).includes('stimme-lesen')) continue;
        const gefunden = new Set();
        for (const m of page.visible.matchAll(/\sclass="([^"]*)"/g)) {
          for (const k of m[1].split(/\s+/)) if (/^(?:[\w-]+:)*font-(parole|notiz)$/.test(k)) gefunden.add(k);
        }
        for (const k of gefunden) report('§7.5', page.url, `${k} auf einer Lese-Seite (stimme="lesen").`);
      }
    },
  },
  {
    regel: '§7.7',
    titel: 'Lange Absätze mit begrenzter Zeilenlänge',
    run(report) {
      const begrenzt = zeilenKlassen();
      for (const k of ['lesetext', 'max-w-zeile']) if (!begrenzt.has(k)) report('§7.7', '/', `Keine CSS-Regel setzt .${k} auf max-width: var(--zeilenlaenge).`);
      for (const page of pages()) {
        const main = /<main\b[\s\S]*<\/main>/i.exec(page.visible)?.[0] ?? '';
        for (const { text, klassen } of absaetze(main)) {
          if (text.length < LANGER_ABSATZ || klassen.some((k) => begrenzt.has(k))) continue;
          report('§7.7', page.url, `Absatz mit ${text.length} Zeichen ohne begrenzte Zeilenlänge (lesetext oder max-w-zeile): „${text.slice(0, 50)}…“`);
        }
      }
    },
  },
  {
    regel: '§8.2',
    titel: 'Überschriften und Tabellen',
    run(report) {
      for (const page of pages()) {
        const levels = [...page.visible.matchAll(/<h([1-6])\b/gi)].map((m) => Number(m[1]));
        const h1 = levels.filter((l) => l === 1).length;
        if (h1 !== 1) report('§8.2', page.url, `${h1} <h1> statt genau einem.`);
        levels.forEach((level, i) => {
          if (i > 0 && level > levels[i - 1] + 1) report('§8.2', page.url, `Überschriftenebene springt von h${levels[i - 1]} auf h${level}.`);
        });
        for (const m of page.visible.matchAll(/<table\b[\s\S]*?<\/table>/gi)) {
          if (!/<caption\b/i.test(m[0])) report('§8.2', page.url, 'Tabelle ohne <caption>.');
          for (const th of tags(m[0], 'th')) if (!th.attrs.scope) report('§8.2', page.url, '<th> ohne scope.');
        }
      }
    },
  },
  {
    regel: '§8.3',
    titel: 'Alternativtexte',
    run(report) {
      for (const page of pages()) {
        for (const img of tags(page.visible, 'img')) if (!('alt' in img.attrs)) report('§8.3', page.url, `<img src="${img.attrs.src}"> ohne alt (dekorativ: alt="").`);
        for (const svg of tags(page.visible, 'svg')) {
          const a = svg.attrs;
          if (a['aria-hidden'] !== 'true' && a.role !== 'img' && !a['aria-label'] && !a['aria-labelledby']) {
            // nur melden, wenn das SVG keinen <title> hat
            const end = page.visible.indexOf('</svg>', svg.index);
            if (!/<title>/i.test(page.visible.slice(svg.index, end))) report('§8.3', page.url, '<svg> ohne aria-hidden="true" oder Beschriftung (role="img" + aria-label).');
          }
        }
      }
    },
  },
  {
    regel: '§8.4',
    titel: 'Skip-Link und Sprache',
    run(report) {
      for (const page of pages()) {
        if (!/<html\b[^>]*\blang="de"/i.test(page.html)) report('§8.4', page.url, '<html lang="de"> fehlt.');
        const first = page.anchors[0];
        if (!first || first.attrs.href !== '#main-content') report('§8.4', page.url, 'Der erste Link ist nicht der Skip-Link auf #main-content.');
        if (!page.ids.has('main-content')) report('§8.4', page.url, 'Ziel id="main-content" fehlt.');
      }
    },
  },
  {
    regel: '§8.5',
    titel: 'aria-hidden nie an bedienbaren Elementen',
    run(report) {
      for (const page of pages()) {
        for (const m of page.visible.matchAll(/<(a|button|input|select|textarea|summary|[a-z]+(?=[^>]*\stabindex="(?!-1)))\b([^>]*)>/gi)) {
          const attrs = parseAttrs(m[2]);
          if (attrs['aria-hidden'] === 'true' && (m[1].toLowerCase() !== 'a' || attrs.href)) report('§8.5', page.url, `<${m[1]}> ist bedienbar und trägt aria-hidden="true".`);
        }
      }
    },
  },
  {
    regel: '§9.1',
    titel: 'Bildmaße',
    run(report) {
      const gemeldet = new Set();
      for (const page of pages()) {
        for (const img of tags(page.visible, 'img')) {
          const src = img.attrs.src ?? '';
          if (!RASTER.test(src.split('?')[0]) || (img.attrs.width && img.attrs.height) || gemeldet.has(src)) continue;
          gemeldet.add(src);
          report('§9.1', src, `<img> ohne width und height (zuerst auf ${page.url}).`);
        }
      }
    },
  },
  {
    regel: '§9.2',
    titel: 'Große Rasterbilder nur mit WebP/AVIF',
    run(report) {
      const gemeldet = new Set();
      for (const page of pages()) {
        for (const m of page.visible.matchAll(/<img\b[^>]*>/gi)) {
          const src = parseAttrs(m[0].slice(4, -1)).src ?? '';
          if (!/\.(jpe?g|png)$/i.test(src) || isExternal(src) || gemeldet.has(src)) continue;
          if (sizeOf(src) <= BILDGRENZE) continue;
          const vorher = page.visible.slice(Math.max(0, page.visible.lastIndexOf('<picture', m.index)), m.index);
          const modern = /<picture\b/i.test(vorher) && !/<\/picture>/i.test(vorher) && /type="image\/(webp|avif)"/i.test(vorher);
          if (modern) continue;
          gemeldet.add(src);
          report('§9.2', src, `${Math.round(sizeOf(src) / 1024)} KB ohne WebP/AVIF-Alternative (zuerst auf ${page.url}).`);
        }
      }
    },
  },
  {
    regel: '§9.4',
    titel: 'Skripte blockieren nicht, Budget je Seite',
    run(report) {
      // Ein Skript mit Ausnahme für §9.4 (z. B. Pagefind bis P5) zählt nicht zum Budget.
      // Neue Skripte zählen weiter; eine Ausnahme für ganze Seiten gibt es nicht.
      const ausgenommen = new Set(ausnahmen().filter((e) => e.regel === '§9.4').map((e) => e.ort));
      const blockierend = new Set();
      for (const page of pages()) {
        let summe = 0;
        const gesehen = new Set();
        const add = (pathname) => {
          if (gesehen.has(pathname)) return;
          gesehen.add(pathname);
          const file = fileFor(pathname);
          if (!file) return;
          summe += statSync(file).size;
          const code = readFileSync(file, 'utf8');
          for (const m of code.matchAll(/(?:\bfrom\s*|\bimport\s*\(?\s*)["']((?:\.{1,2})?\/[^"']+\.m?js)["']/g)) {
            add(new URL(m[1], `${ORIGIN}${pathname}`).pathname);
          }
        };
        for (const s of tags(page.html, 'script')) {
          const { src, type } = s.attrs;
          if (!src || isExternal(src)) continue;
          if (type !== 'module' && !('defer' in s.attrs) && !('async' in s.attrs) && !blockierend.has(src)) {
            blockierend.add(src);
            report('§9.4', src, `Klassisches Skript ohne defer/type="module" blockiert das Rendern (zuerst auf ${page.url}).`);
          }
          if (!ausgenommen.has(src.split('?')[0])) add(src.split('?')[0]);
        }
        if (summe > JS_BUDGET) report('§9.4', page.url, `${Math.round(summe / 1024)} KB JavaScript, Budget ${JS_BUDGET / 1024} KB.`);
      }
    },
  },
  {
    regel: '§9.5',
    titel: 'Schriften selbst gehostet als WOFF2 mit font-display: swap',
    run(report) {
      for (const file of walk().filter((f) => f.endsWith('.css'))) {
        const css = readFileSync(file, 'utf8');
        const ort = urlOf(file);
        for (const m of css.matchAll(/@font-face\s*{([^}]*)}/g)) {
          const body = m[1];
          if (!/font-display:\s*swap/.test(body)) report('§9.5', ort, '@font-face ohne font-display: swap.');
          const familie = /font-family:\s*["']?([^;"'}]+)/.exec(body)?.[1]?.trim() ?? '?';
          const gewichtText = (/font-weight:\s*([^;}]+)/.exec(body)?.[1] ?? '400').trim();
          const gewicht = { normal: 400, bold: 700 }[gewichtText] ?? Number(gewichtText);
          const kursiv = /font-style:\s*(italic|oblique)/.test(body);
          for (const u of body.matchAll(/url\(\s*["']?([^"')]+)["']?\s*\)/g)) {
            if (isExternal(u[1])) report('§9.5', ort, `Schrift von fremdem Server: ${u[1]}`);
            else if (!/\.woff2$/.test(u[1])) report('§9.5', ort, `Schrift nicht als WOFF2: ${u[1]}`);
            else {
              const pfad = new URL(u[1], `${ORIGIN}${ort}`).pathname;
              const datei = fileFor(pfad);
              if (!datei) {
                report('§9.5', ort, `Schriftdatei fehlt: ${pfad}`);
                continue;
              }
              let os2;
              try {
                os2 = woff2Os2(readFileSync(datei));
              } catch (fehler) {
                report('§9.5', pfad, `OS/2-Tabelle nicht lesbar: ${fehler.message}`);
                continue;
              }
              if (os2.gewicht !== gewicht) report('§9.5', pfad, `${familie}: @font-face sagt font-weight ${gewichtText}, die Datei hat usWeightClass ${os2.gewicht}.`);
              if (os2.kursiv !== kursiv) report('§9.5', pfad, `${familie}: @font-face sagt ${kursiv ? 'kursiv' : 'nicht kursiv'}, die Datei ist ${os2.kursiv ? 'kursiv' : 'nicht kursiv'}.`);
              const praefix = basename(datei).split('-')[0];
              const lizenzen = `${dirname(datei)}${sep}lizenzen`;
              const vorhanden = existsSync(lizenzen) ? readdirSync(lizenzen) : [];
              if (!vorhanden.some((n) => n.startsWith(`${praefix}-`))) report('§9.5', pfad, `Lizenz fehlt: keine Datei ${praefix}-… in ${urlOf(lizenzen)}/.`);
            }
          }
        }
      }
    },
  },
  {
    regel: '§14.2',
    titel: 'Neue Fenster nur mit noopener noreferrer',
    run(report) {
      for (const page of pages()) {
        for (const a of page.anchors) {
          if (a.attrs.target !== '_blank') continue;
          const rel = (a.attrs.rel ?? '').split(/\s+/);
          if (!rel.includes('noopener') || !rel.includes('noreferrer')) report('§14.2', page.url, `target="_blank" ohne rel="noopener noreferrer": ${a.attrs.href}`);
        }
      }
    },
  },
  {
    regel: '§14.3',
    titel: 'Keine Formulare an fremde Server',
    run(report) {
      for (const page of pages()) {
        for (const form of tags(page.visible, 'form')) {
          const action = form.attrs.action ?? '';
          if (isExternal(action) && new URL(action, ORIGIN).origin !== ORIGIN) report('§14.3', page.url, `Formular sendet an ${action}.`);
          if ((form.attrs.method ?? 'get').toLowerCase() !== 'get') report('§14.3', page.url, 'Formular mit method="post": Die Seite nimmt keine Eingaben an.');
        }
      }
    },
  },
  {
    regel: '§14.6',
    titel: 'Nichts von fremden Servern laden',
    run(report) {
      for (const page of pages()) {
        for (const { tag, attr, url } of resources(page)) {
          if (isExternal(url) && new URL(url, ORIGIN).origin !== ORIGIN) report('§14.6', page.url, `<${tag} ${attr}="${url}"> lädt von einem fremden Server.`);
          if (/\/api\/media\//.test(url)) report('§14.6', page.url, `<${tag} ${attr}="${url}"> verweist zur Laufzeit auf das CMS.`);
        }
        for (const t of tags(page.visible, 'iframe')) report('§14.6', page.url, `Statisches <iframe src="${t.attrs.src}">. Videos nur über VideoConsent.astro.`);
        for (const t of tags(page.visible, 'object').concat(tags(page.visible, 'embed'))) report('§14.6', page.url, `<${t.raw.slice(1, 7).trim()}> bettet fremde Inhalte ein.`);
      }
      for (const file of walk().filter((f) => f.endsWith('.css'))) {
        for (const m of readFileSync(file, 'utf8').matchAll(/url\(\s*["']?((?:https?:)?\/\/[^"')]+)/g)) report('§14.6', urlOf(file), `CSS lädt ${m[1]}.`);
        for (const m of readFileSync(file, 'utf8').matchAll(/@import\s+(?:url\()?["']?((?:https?:)?\/\/[^"')\s]+)/g)) report('§14.6', urlOf(file), `CSS importiert ${m[1]}.`);
      }
    },
  },
  {
    regel: '§16.1',
    titel: 'Einstieg jeder Zielgruppe von der Startseite erreichbar',
    run(report) {
      const section = guidelineSections().find((s) => s.id === ZIELGRUPPEN_ABSCHNITT);
      const einstiege = new Set(markdownTable(section?.text ?? '').flatMap((row) => backticked(row['Einstieg'])).filter((p) => p.startsWith('/')));
      if (einstiege.size === 0) throw new Error('guidelines.md §16.1: keine Einstiege in der Tabelle');
      const start = byUrl().get('/');
      const verlinkt = new Set(start.anchors.map((a) => a.attrs.href));
      for (const pfad of einstiege) {
        if (!byUrl().has(pfad)) report('§16.1', pfad, 'Einstieg aus guidelines.md §16.1 existiert nicht.');
        else if (!verlinkt.has(pfad)) report('§16.1', pfad, 'Einstieg ist von der Startseite (inkl. Navigation) nicht verlinkt.');
      }
    },
  },
  {
    regel: '§16.4',
    titel: 'Linktexte nennen das Ziel',
    run(report) {
      for (const page of pages()) {
        for (const a of page.anchors) {
          const text = (a.attrs['aria-label'] ?? textOf(a.inner)).toLowerCase().replace(/[.:…»›→]+$/g, '').trim();
          if (LINKTEXT_VERBOTEN.has(text)) report('§16.4', page.url, `Linktext „${text}“ sagt nicht, wohin der Link führt (${a.attrs.href}).`);
        }
      }
    },
  },
  {
    regel: '§17.1',
    titel: 'Title und Description',
    run(report) {
      const titles = new Map();
      const descriptions = new Map();
      for (const page of pages()) {
        if (page.titleCount !== 1 || !page.title) report('§17.1', page.url, '<title> fehlt oder ist mehrfach vorhanden.');
        else if (page.title.length > 70) report('§17.1', page.url, `Title hat ${page.title.length} Zeichen, höchstens 70: „${page.title}“.`);
        if (page.description.length !== 1 || !page.description[0]) report('§17.1', page.url, 'meta description fehlt oder ist mehrfach vorhanden.');
        else if (page.description[0].length > 160) report('§17.1', page.url, `Description hat ${page.description[0].length} Zeichen, höchstens 160.`);
        if (page.title) titles.set(page.title, [...(titles.get(page.title) ?? []), page.url]);
        if (page.description[0]) descriptions.set(page.description[0], [...(descriptions.get(page.description[0]) ?? []), page.url]);
      }
      for (const [title, urls] of titles) if (urls.length > 1) for (const url of urls) report('§17.1', url, `Title „${title}“ auch auf ${urls.filter((u) => u !== url).join(', ')}.`);
      for (const [, urls] of descriptions) if (urls.length > 1) for (const url of urls) report('§17.1', url, `Gleiche Description wie ${urls.filter((u) => u !== url).join(', ')}.`);
    },
  },
  {
    regel: '§17.2',
    titel: 'Canonical',
    run(report) {
      for (const page of pages()) {
        if (page.noindex) {
          if (page.canonical.length) report('§17.2', page.url, 'noindex-Seite mit Canonical.');
          continue;
        }
        const expected = `${SITE}${page.url}`;
        if (page.canonical.length !== 1) report('§17.2', page.url, `${page.canonical.length} Canonical-Links statt genau einem.`);
        else if (page.canonical[0] !== expected) report('§17.2', page.url, `Canonical „${page.canonical[0]}“, erwartet „${expected}“.`);
        if (page.og('og:url')[0] !== page.canonical[0]) report('§17.2', page.url, 'og:url weicht vom Canonical ab.');
      }
    },
  },
  {
    regel: '§17.3',
    titel: 'Sitemap',
    run(report) {
      const index = readFileSync(repoPath('dist/sitemap-index.xml'), 'utf8');
      const sitemapUrls = new Set();
      for (const m of index.matchAll(/<loc>([^<]+)<\/loc>/g)) {
        const file = fileFor(new URL(m[1]).pathname);
        if (!file) {
          report('§17.3', '/sitemap-index.xml', `Teil-Sitemap ${m[1]} fehlt.`);
          continue;
        }
        for (const u of readFileSync(file, 'utf8').matchAll(/<loc>([^<]+)<\/loc>/g)) sitemapUrls.add(u[1]);
      }
      const erwartet = new Set(indexable().map((p) => `${SITE}${p.url}`));
      for (const url of sitemapUrls) if (!erwartet.has(url)) report('§17.3', new URL(url).pathname, 'Steht in der Sitemap, ist aber keine indexierbare Seite.');
      for (const url of erwartet) if (!sitemapUrls.has(url)) report('§17.3', new URL(url).pathname, 'Indexierbare Seite fehlt in der Sitemap.');
    },
  },
  {
    regel: '§17.5',
    titel: 'Open Graph',
    run(report) {
      for (const page of indexable()) {
        for (const prop of ['og:title', 'og:description', 'og:image', 'og:locale', 'og:site_name', 'og:type']) {
          if (page.og(prop).length !== 1) report('§17.5', page.url, `${prop} fehlt oder ist mehrfach vorhanden.`);
        }
        const image = page.og('og:image')[0];
        if (image) {
          if (!image.startsWith(`${SITE}/`)) report('§17.5', page.url, `og:image „${image}“ ist keine absolute Adresse auf ${SITE}.`);
          else if (!fileFor(new URL(image).pathname)) report('§17.5', page.url, `og:image ${image} existiert nicht in dist/.`);
        }
        if (page.og('og:locale')[0] && page.og('og:locale')[0] !== 'de_DE') report('§17.5', page.url, 'og:locale ist nicht de_DE.');
      }
    },
  },
  {
    regel: '§17.7',
    titel: '404-Seite',
    run(report) {
      const page = byUrl().get('/404.html');
      if (!page) return report('§17.7', '/404.html', 'dist/404.html fehlt.');
      if (!page.noindex) report('§17.7', '/404.html', 'Die 404-Seite braucht <meta name="robots" content="noindex…">.');
      const start = byUrl().get('/');
      const nav = /<nav\b[^>]*aria-label="Hauptnavigation"[\s\S]*?<\/nav>/i.exec(start?.visible ?? '')?.[0] ?? '';
      const rubriken = new Set([...nav.matchAll(/href="(\/[^/"]+\/)"/g)].map((m) => m[1]));
      const main = /<main\b[\s\S]*?<\/main>/i.exec(page.visible)?.[0] ?? '';
      const links = new Set([...main.matchAll(/href="([^"]+)"/g)].map((m) => m[1]));
      for (const ziel of ['/', '/kontakt/', ...rubriken]) if (!links.has(ziel)) report('§17.7', '/404.html', `Hauptbereich verlinkt ${ziel} nicht.`);
    },
  },
  {
    regel: '§17.10',
    titel: 'Interne Links',
    run(report) {
      const eingehend = new Map(pages().map((p) => [p.url, 0]));
      for (const page of pages()) {
        const urls = new Set();
        for (const m of page.html.matchAll(/\s(?:href|src)=["']([^"']+)["']/g)) urls.add(decode(m[1]));
        for (const r of resources(page)) urls.add(r.url);
        for (const og of page.og('og:image')) urls.add(og);
        for (const raw of urls) {
          if (isSpecial(raw) && !raw.startsWith('#')) continue;
          let url;
          try {
            url = new URL(raw, `${ORIGIN}${page.url}`);
          } catch {
            report('§17.10', page.url, `Ungültige Adresse „${raw}“.`);
            continue;
          }
          if (url.origin !== ORIGIN) continue;
          const file = fileFor(url.pathname);
          if (!file) {
            report('§17.10', page.url, `Link „${raw}“ führt ins Leere.`);
            continue;
          }
          const target = byUrl().get(urlOf(file));
          if (target && !url.pathname.endsWith('/') && file.endsWith('index.html')) report('§17.10', page.url, `Link „${raw}“ ohne Schrägstrich am Ende (Umweg über eine Weiterleitung).`);
          if (target && url.hash && !target.ids.has(decodeURIComponent(url.hash.slice(1)))) report('§17.10', page.url, `Sprungziel „${url.hash}“ fehlt auf ${target.url}.`);
          if (target && target.url !== page.url) eingehend.set(target.url, eingehend.get(target.url) + 1);
        }
      }
      for (const page of indexable()) if (page.url !== '/' && eingehend.get(page.url) === 0) report('§17.10', page.url, 'Waisenseite: Keine andere Seite verlinkt sie.');
    },
  },
];

if (isMain(import.meta.url)) {
  if (!existsSync(DIST)) {
    console.error('check-dist: dist/ fehlt. Zuerst npm run build ausführen.');
    process.exit(1);
  }
  // Ausnahmen beziehen sich auf den Build aus den Fixtures. Mit echten CMS-Daten (PAYLOAD_URL)
  // können seitenbezogene Ausnahmen leer laufen, das ist dann kein Fehler.
  const reporter = createReporter('check-dist', PRUEFUNGEN, { veralteteAlsFehler: !process.env.PAYLOAD_URL });
  reporter.run();
  reporter.finish(`${pages().length} Seiten, ${PRUEFUNGEN.length} Regeln geprüft, keine Verstöße.`);
}
