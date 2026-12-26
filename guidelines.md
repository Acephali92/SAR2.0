# Regelwerk – Website „Stopp Air Base Ramstein“

Verbindliche Regeln für Code, Inhalte und Betrieb der öffentlichen Website (`src/`, `public/`, `dist/`) und, wo genannt, für das Redaktionssystem in `cms/`. Wie die Seite aufgebaut ist, beschreibt `docs/ARCHITEKTUR.md`; dieses Dokument sagt, was gelten muss.

---

## 1. Wie dieses Regelwerk funktioniert

Jeder Unterabschnitt mit Nummer (z. B. „14.6“) ist **eine Regel**. Andere Dokumente und Kommentare im Code verweisen mit dieser Nummer darauf („guidelines.md §14.6“). Nummern bleiben stabil; eine gestrichene Regel hinterlässt eine Lücke, die nicht neu belegt wird.

Jede Regel endet mit genau einer Zeile **Prüfung:**. Sie sagt, wer oder was die Regel durchsetzt:

| Angabe | Bedeutung |
|--------|-----------|
| `automatisch – <Datei>` | Die genannte Datei prüft die Regel. Sie läuft in `npm run verify` oder in der CI und lässt sie bei einem Verstoß scheitern. Die Datei trägt die Regelnummer als Markierung. |
| `geplant – <Werkzeug> (Pn)` | Eine automatische Prüfung kommt mit Paket Pn des laufenden Audits (`docs/OFFENE-PUNKTE.md`). Bis dahin gilt die Regel trotzdem und wird im Review geprüft. |
| `manuell – <wer, wann>` | Die Regel lässt sich nicht sinnvoll maschinell prüfen. Die Angabe nennt, wer sie wann prüft. |
| `entfällt (<Grund>)` | Der Abschnitt beschreibt, regelt aber nichts Prüfbares. |

Mehrere Angaben werden mit „;“ getrennt. `scripts/check-docs.mjs` stellt sicher, dass jede automatische Angabe stimmt: Die genannte Datei existiert und markiert die Regel, und jede markierte Prüfung im Code gehört zu einer Regel, die diese Datei nennt.

**Ausnahmen** stehen ausschließlich in `scripts/regel-ausnahmen.json`, je Eintrag mit Regel, Ort, Begründung und einem Verweis auf das Dokument, in dem die Behebung geplant ist. Wird eine Ausnahme nicht mehr gebraucht, schlägt die Prüfung fehl, bis der Eintrag entfernt ist (§12.3).

**Meldungen** der Prüfskripte nennen immer Regel und Ort, z. B. `§7.4  src/layouts/EventLayout.astro:116`.

---

## 2. Technik

### 2.1 Statische Ausgabe

Die öffentliche Seite ist eine statische Website: Astro 7.x erzeugt beim Build HTML, CSS und wenige Skripte in `dist/`. Zur Laufzeit gibt es keinen Server-Code, keine Datenbank und keinen Zugriff auf das CMS. `astro.config.mjs` setzt `output: 'static'` und keinen Adapter.

Stack: Astro 7.x, Tailwind CSS 3.x, TypeScript 5.x im strikten Modus, Pagefind 1.x für die Suche, selbst gehostete Schriften (Fira Sans, Vollkorn, Knewave, Permanent Marker; §7.5) und Inline-SVG für Icons. Das Redaktionssystem (Payload CMS 3.x mit PostgreSQL) ist ein eigenständiges Projekt in `cms/` und liefert Inhalte nur zur Build-Zeit.

**Prüfung:** automatisch – `scripts/check-source.mjs`

### 2.2 Versionen: eine Quelle je Angabe

Jede Versionsangabe hat genau eine Quelle. Alles andere nennt höchstens die Hauptversion.

| Angabe | Einzige Quelle |
|--------|----------------|
| Abhängigkeiten der Website | `package.json` + `package-lock.json` |
| Abhängigkeiten des CMS | `cms/package.json` + `cms/package-lock.json`. Caret-Bereiche, weil alle `@payloadcms/*` dieselbe Version wie `payload` brauchen; reproduzierbar über die Lock-Datei und `npm ci`. |
| Node.js-Mindestversion | `engines.node` in `package.json` bzw. `cms/package.json` |
| Node.js für Entwicklung, CI und Container | `.nvmrc` (nur die Hauptversion) |

In der Dokumentation:

- nur Hauptversionen: „Astro 7“, „Tailwind CSS 3.x“, in Tabellen „7.x“. Bei 0.x-Paketen gilt die zweite Stelle als Hauptversion („0.5.x“).
- die Node.js-Mindestversion genau wie in `engines.node`: „Node.js ≥ 22.23.4“.
- Nach einem Major-Update schlägt die Prüfung fehl, bis die Doku angepasst ist. Das ist gewollt.

Geprüft werden `README.md`, `CLAUDE.md`, `CONTRIBUTING.md`, dieses Dokument, `docs/ARCHITEKTUR.md`, `docs/DEPLOYMENT.md`, `docs/INHALTE-PFLEGEN.md` und `cms/README.md`. Nicht geprüft werden `docs/AENDERUNGSPROTOKOLL.md` (dort sind alte Versionen richtig) sowie `docs/OFFENE-PUNKTE.md` und `docs/REDAKTION-TODO.md` (nennen Künftiges).

**Prüfung:** automatisch – `scripts/check-docs.mjs`

### 2.3 Node.js und npm

- `engines.node` ist mindestens so hoch wie die Anforderung jeder direkten Abhängigkeit (Astro 7 verlangt derzeit Node.js ≥ 22.23.4).
- `.nvmrc`, `node-version` in den Workflows, `FROM node:…` in den Dockerfiles unter `cms/` und `image: node:…` in `statichost.yml` nennen dieselbe Hauptversion.
- Paketmanager ist npm. Lock-Dateien anderer Paketmanager gehören nicht ins Repository.

**Prüfung:** automatisch – `scripts/check-docs.mjs`, `scripts/check-source.mjs`

---

## 3. Dateien

### 3.1 Benennung

| Was | Form | Beispiel |
|-----|------|----------|
| Ordner unter `src/` | kebab-case; Astro-Routen in eckigen Klammern; `_fixtures` für Testdaten | `warum-ramstein/`, `[...slug].astro` |
| Komponenten und Layouts | PascalCase | `EventCard.astro` |
| Seiten unter `src/pages/` | kebab-case | `mitglied-werden.astro` |
| TypeScript, JavaScript, CSS, JSON, Markdown | kebab-case, deutsche Slugs bei Inhalten | `payload-loader.ts`, `drohnenkrieg.md` |
| Skripte unter `public/scripts/` | kebab-case | `video-consent.js` |

**Prüfung:** automatisch – `scripts/check-source.mjs`

### 3.2 Erzeugte Dateien gehören nicht ins Repository

Nie getrackt: Build-Ausgaben (`dist/`, `.astro/`, `cms/.next/`), installierte Pakete (`node_modules/`), zur Build-Zeit gespiegelte CMS-Bilder (`public/media/cms/`), Logdateien und Systemdateien (`.DS_Store`, `Thumbs.db`). `.gitignore` deckt sie ab. Geheimnisse regelt §14.4.

**Prüfung:** automatisch – `scripts/check-source.mjs`

---

## 4. Inhalte

### 4.1 Schema ist Pflicht

Alle Inhalte haben ein Zod-Schema in `src/content.config.ts`. Ein Inhalt, der das Schema verletzt, lässt den Build scheitern. Jede Collection verlangt `title` und `description`; `description` hat höchstens 160 Zeichen (auch für Beiträge und Termine aus dem CMS, dort begrenzt zusätzlich das Eingabefeld).

**Prüfung:** automatisch – `src/content.config.ts`, `scripts/check-source.mjs`

### 4.2 Quellen

- Jedes Kernargument unter `src/content/warum-ramstein/` nennt im Frontmatter mindestens eine Quelle (`sources`).
- Analysen aus dem CMS nennen mindestens eine Quelle; Quellenadressen beginnen mit `https://` oder `http://`.
- Belege stehen an der Aussage und gesammelt im Quellenblock am Ende.
- In Kernargumenten verweist ein nummerierter Beleg der Form `[[n]](#quelle-n)` auf Eintrag n im Quellenblock. `sources` steht dann in der Reihenfolge der ersten Nennung.
- Ein Kernargument kann im Frontmatter den Block `dossier` tragen: Übersicht „Auf einen Blick“ und aufklappbare Vertiefungen (`src/lib/dossier.ts`). Die Tafeln fassen nur zusammen, was der Text der Seite belegt, mit denselben Belegnummern. Der Build bricht ab, wenn eine Belegnummer fehlt, ein Fazit nicht wörtlich im Text steht, eine Zahl im Text nicht vorkommt oder eine Überschrift bzw. Textstelle fehlt.

**Prüfung:** automatisch – `scripts/check-source.mjs`, `src/content.config.ts`, `src/lib/dossier.ts`; geplant – Validierung im CMS (P1)

### 4.3 Keine Gender-Kurzformen

Keine Formen mit Doppelpunkt, Sternchen, Unterstrich, Mediopunkt oder Binnen-I (`Autor:in`, `Nutzer*innen`, `Leser_innen`, `MitarbeiterInnen`), weder in Inhalten noch in Oberflächentexten noch in Dokumentation. Stattdessen ein neutrales Kollektivum („Redaktion“, „Ordnerdienst“) oder die generische Form („Autor“, „Teilnehmer“). Beispiele in Backticks, wie in diesem Absatz, sind erlaubt. Wörtliche Zitate fremder Texte sind eine dokumentierte Ausnahme.

Geprüft werden `src/`, `public/scripts/`, `cms/src/`, `docs/`, die Markdown-Dateien im Hauptordner und `cms/README.md`.

**Prüfung:** automatisch – `scripts/check-source.mjs`; geplant – Validierung beim Speichern im CMS (P1)

### 4.4 Keine Platzhalter

Keine ausgelieferte Seite zeigt Platzhalter wie „Lorem ipsum“, „[Bitte ergänzen]“, „Platzhalter“, „TODO“, „FIXME“ oder „XXX“. Fehlende Angaben stehen in `docs/REDAKTION-TODO.md`, nicht auf der Seite.

**Prüfung:** automatisch – `scripts/check-dist.mjs`

### 4.5 Kein Roh-HTML in Markdown

Markdown unter `src/content/` enthält kein `<script>`, `<iframe>`, `<style>`, `<object>`, `<embed>`, `<form>`, kein `style=`, keine `on…=`-Attribute und keine `javascript:`-Adressen. Aus `stoppramstein_content/` werden Texte übernommen, keine HTML-Fragmente von WordPress.

**Prüfung:** automatisch – `scripts/check-source.mjs`

### 4.6 Fakten sind belegt, nichts ist erfunden

Keine erfundenen Fakten, Zahlen, Zitate, Quellen oder Personen. Jede Tatsachenbehauptung ist belegt. Was sich nicht belegen lässt, wird nicht veröffentlicht, sondern in `docs/REDAKTION-TODO.md` notiert. Sprache der Seite ist Deutsch; der Ton ist sachlich und belegorientiert.

**Prüfung:** manuell – Review jedes Pull Requests mit Inhaltsänderungen; im CMS die Redaktion vor der Freigabe

---

## 5. Layouts

### 5.1 Jedes Layout nimmt Titel und Beschreibung

Jedes Layout in `src/layouts/` deklariert in `interface Props` die Pflichtfelder `title: string;` und `description: string;`. Daraus entstehen `<title>` und `meta description` (§17.1).

**Prüfung:** automatisch – `scripts/check-source.mjs`

### 5.2 Daten nur in Seiten und `src/lib/` laden

`astro:content` (`getCollection`, `getEntry`, `render`) wird nur in `src/pages/` und `src/lib/` verwendet. Layouts und Komponenten bekommen Daten als Props. So bleibt nachvollziehbar, welche Seite welche Inhalte lädt.

**Prüfung:** automatisch – `scripts/check-source.mjs`

### 5.3 Einheitlicher Seitenrahmen

Jede Seite enthält genau einmal die Hauptnavigation (`<nav aria-label="Hauptnavigation">` aus `src/components/global/Header.astro`), genau einmal `<main id="main-content">` und genau einmal den Seiten-Footer (`data-site-footer` aus `src/components/global/Footer.astro`). Inhalte gleichen Typs nutzen dasselbe Layout.

**Prüfung:** automatisch – `scripts/check-dist.mjs`

---

## 6. Komponenten und Skripte

### 6.1 Komponentenkopf

Jede Komponente und jedes Layout beginnt im Frontmatter mit einem Kommentar mit `@component` (Name) und `@description` (Zweck in einem Satz). Wer `Astro.props` nutzt, deklariert die Props in `interface Props`.

```astro
---
/**
 * @component EventCard
 * @description Karte für einen Termin in Listen.
 */
interface Props {
  title: string;
  href: string;
}
---
```

**Prüfung:** automatisch – `scripts/check-source.mjs`

### 6.2 JavaScript nur als eigene Datei

- Skripte liegen als Dateien unter `public/scripts/` und werden mit `<script type="module" src="/scripts/…">` eingebunden. Ausnahme: die Pagefind-Dateien unter `/pagefind/`.
- Im ausgelieferten HTML gibt es keine Inline-Skripte, keine Event-Attribute (`onclick=` usw.) und keine `javascript:`-Adressen. Grund: Die CSP erlaubt nur `script-src 'self'` (§14.1). Erlaubt ist `<script type="application/ld+json">`, weil es nicht ausgeführt wird.

**Prüfung:** automatisch – `scripts/check-source.mjs`, `scripts/check-dist.mjs`

### 6.3 Keine JavaScript-Frameworks

Die öffentliche Seite besteht aus `.astro`-Komponenten. Keine `.jsx`-, `.tsx`-, `.vue`- oder `.svelte`-Dateien unter `src/`, keine Framework-Pakete (§10.2). Das CMS in `cms/` ist davon ausgenommen; es läuft nie im öffentlichen Build.

**Prüfung:** automatisch – `scripts/check-source.mjs`

---

## 7. Gestaltung

### 7.1 Farben nur aus der Tailwind-Konfiguration

Farben stehen als CSS-Variablen in `src/styles/global.css` und als Tokens in `tailwind.config.mjs`. Klassen mit beliebigen Farbwerten (`bg-[#12043a]`, `text-[rgb(…)]`, `[color:…]`) sind nicht erlaubt; eine neue Farbe wird zuerst als Token angelegt. Beliebige Maße (`max-w-[42rem]`) bleiben erlaubt.

**Prüfung:** automatisch – `scripts/check-source.mjs`

### 7.2 Nur Hellmodus

Die Seite hat nur ein helles Farbschema. Keine `dark:`-Klassen, kein `prefers-color-scheme`, keine `darkMode`-Einstellung. Ein Dunkelmodus bräuchte zuerst eigene Tokens.

**Prüfung:** automatisch – `scripts/check-source.mjs`

### 7.3 Bewegung lässt sich abschalten

- `src/styles/global.css` enthält den globalen Block `@media (prefers-reduced-motion: reduce)`, der Animationen und Übergänge auf nahezu null setzt.
- Jedes Skript, das Inhalte von sich aus bewegt (`setInterval`, `element.animate()`, weiches Scrollen, `requestAnimationFrame`-Schleife), fragt `prefers-reduced-motion` ab und bewegt dann nichts automatisch.

**Prüfung:** automatisch – `scripts/check-source.mjs`

### 7.4 Verbotene Muster

- kein statisches `style="…"` in `.astro`-Dateien; erlaubt ist `style={…}` für berechnete Werte.
- `!important` (auch als Tailwind-Präfix `!`) nur im `prefers-reduced-motion`-Block.
- keine CSS-in-JS-Bibliotheken (§10.2).

**Prüfung:** automatisch – `scripts/check-source.mjs`

### 7.5 Schriften und Schnitte

Die Seite hat vier Schriftfamilien, alle selbst gehostet (§9.5):

| Familie | Klasse | Wofür | Schnitte |
|---------|--------|-------|----------|
| Fira Sans | `font-sans` (Standard) | Oberfläche, Überschriften der Kampagnenseiten, Kennzahlen | 400, 400 kursiv, 600, 800 |
| Vollkorn | `font-serif` | Titel, Einleitung und Lesetext der Lese-Seiten | 400, 400 kursiv, 600 |
| Knewave | `font-parole` | kurze aktivistische Akzente | 400 |
| Permanent Marker | `font-notiz` | handschriftliche Randnotizen | 400 |

- **Zwei Stimmen:** `src/layouts/BaseLayout.astro` nimmt `stimme="kampagne"` (Standard) oder `stimme="lesen"`. Lese-Seiten sind Seiten, deren Hauptinhalt langer Text ist: Analysen, Argumente und Dossiers (`ArgumentLayout.astro`), Artikel (`ArticleLayout.astro`), `/fakten/`, Über uns, Presse, Kontakt, Impressum und Datenschutz. Auf ihnen setzt `.stimme-lesen` Titel, Einleitung und Lesetext in Vollkorn.
- **Schnitte:** Gewichtsklassen gibt es nur als `font-normal`, `font-semibold` und `font-extrabold`. In Style-Blöcken steht `font-weight` nur als 400, 600, 800, `inherit` oder Variable. Für andere Stärken gibt es keine Datei; der Browser würde sie künstlich erzeugen oder auf einen anderen Schnitt ausweichen.
- **Parole und Notiz** stehen ohne Gewichtsklasse und nie auf Lese-Seiten.
- Code, IBAN und BIC nutzen die Monospace-Schrift des Systems (`font-mono`), ohne eigene Datei.

**Prüfung:** automatisch – `scripts/check-source.mjs` (Klassen und Style-Blöcke), `scripts/check-dist.mjs` (Parole und Notiz auf Lese-Seiten)

### 7.6 Textrollen

Schriftgröße, Zeilenhöhe, Laufweite und Schnitt kommen aus einer Textrolle. Die Werte stehen einmal als Variablen in `src/styles/global.css`; `tailwind.config.mjs` macht daraus die Klassen `text-display` bis `text-kennzahl`. Die Größen wachsen per `clamp()` zwischen 390 und 1280 px Fensterbreite. „Lesen“ meint Werte der Stimme `lesen` (§7.5).

| Rolle | Klasse | Wofür | Größe in px, 390 → 1280 | Zeilenhöhe | Schnitt |
|-------|--------|-------|-------------------------|------------|---------|
| Display | `text-display` | Plakatzeile im Hero der Kampagnenseiten, in Versalien | 40 → 72 | 0,95 | 800 |
| H1 | `h1`, `text-h1` | Seitentitel | 36 → 56 | 1,1 | 800, Lesen 400 |
| H2 | `h2`, `text-h2` | Abschnittstitel | 28 → 44, Lesen 26 → 36 | 1,15, Lesen 1,2 | 600, Lesen 400 |
| H3 | `h3` bis `h6`, `text-h3` | Zwischentitel, Kartentitel | 20 → 24, Lesen 18 → 20 | 1,3 | 600 |
| Lead | `text-lead` | Einleitung unter einem Titel | 18 → 24, Lesen 20 → 24 | 1,5 | 400 |
| Body | Standard, `text-body` | Fließtext | 16 → 18, Lesetext Lesen 18 → 20 | 1,6, Lesetext Lesen 1,65 | 400 |
| UI | `text-ui` | Navigation, Knöpfe, Formulare | 15 → 16 | 1,4 | 400 oder 600 |
| Caption | `text-caption` | Bildunterschriften | 14 | 1,45 | 400 |
| Meta | `text-meta` | Datum, Quellen, Inhaltsverzeichnis | 13 → 14 | 1,4 | 400 |
| Label | `text-label` | Dachzeile, Kapitelnummer, in Versalien mit 0,16 em Laufweite | 12 | 1,3 | 600 |
| Kennzahl | `text-kennzahl` | Zahlenkästen | 32 → 48 | 1 | 800, Lesen 600 |

- Größe, Zeilenhöhe und Laufweite ändern sich nur über die Rolle. `text-xs` bis `text-9xl`, `text-[…]` mit einem Maß, `leading-*` und `tracking-*` gibt es nicht.
- In Style-Blöcken steht `font-size` als `var(--text-…)`, relativ in `em` oder `%` oder als `inherit`; `line-height` als Variable, `1`, `normal` oder `inherit`; `letter-spacing` als Variable, `0`, `normal` oder `inherit`.
- Die Laufweite ist 0, außer bei Label.
- Keine Schrift ist kleiner als 12 px. Die kleinste Rolle ist Label mit 12 px; relative Größen in `em` oder `%` unterschreiten das nicht.
- Fett im Text (`strong`, `b`) ist 600.

**Prüfung:** automatisch – `scripts/check-source.mjs`; manuell – Review: relative Größen in `em` oder `%` nicht unter 12 px

### 7.7 Zeilenlänge

Langer Text hat 65 bis 75 Zeichen pro Zeile.

- Fließtext, der über ein paar Zeilen hinausgeht, steht in einem Element mit der Klasse `lesetext` oder trägt `max-w-zeile`. Eigene Klassen in Style-Blöcken setzen `max-width: var(--zeilenlaenge)`.
- `--zeilenlaenge` steht in `em`, damit die Zeichenzahl bei jeder Schriftgröße gleich bleibt: 35 em für Fira Sans, 33 em für Vollkorn auf Lese-Seiten. Im Browser gemessen ergibt das im Median 66 bis 72 Zeichen pro Zeile.
- Keine Breiten in `ch` und kein `max-w-prose`: Die Null ist breiter als ein mittlerer Buchstabe, `65ch` ergibt 77 bis 88 Zeichen.
- Bilder, Tabellen und Grafiken dürfen breiter sein als der Text.

**Prüfung:** automatisch – `scripts/check-source.mjs` (Einheiten), `scripts/check-dist.mjs` (Absätze ab 300 Zeichen); manuell – Messung im Browser bei neuen Layouts (Zeichen pro Zeile bei 768 und 1280 px)

### 7.8 Abstände

Außen- und Innenabstände folgen einem 8-px-Raster: 0, 1 px, 8, 16, 24, 32, 48, 64, 96 und 128 px. In Tailwind sind das die Stufen `0`, `px`, `2`, `4`, `6`, `8`, `12`, `16`, `24` und `32`. Die Zwischenstufen 4 und 12 px (`1`, `3`) sind feinen Abständen vorbehalten: Badges, Icons neben Text, Listenpunkte, Code.

Wiederkehrende Abstände haben einen Namen. Die Werte stehen einmal als Variablen in `src/styles/global.css` und wachsen mit der Fensterbreite; `tailwind.config.mjs` macht daraus Klassen wie `px-rand`, `py-abschnitt`, `mt-block`, `gap-karten` und `mb-titel`.

| Name | Variable | Wofür | Wert in px, bis 767 / ab 768 / ab 1024 |
|------|----------|-------|----------------------------------------|
| `rand` | `--abstand-rand` | Inhalt ↔ Seitenrand | 16 / 24 / 24 |
| `abschnitt` | `--abstand-abschnitt` | zwischen Abschnitten einer Seite | 48 / 64 / 96 |
| `block` | `--abstand-block` | zwischen Blöcken eines Abschnitts, Text ↔ Bild | 32 / 48 / 48 |
| `karten` | `--abstand-karten` | zwischen Karten eines Rasters | 16 / 24 / 24 |
| `titel` | `--abstand-titel` | Überschrift → Einleitung | 16 / 16 / 16 |

- **Seitenrand:** `.container` setzt den Rand selbst. Ein Container trägt kein `px-*`; andere Seitenbreiten (Kopfzeile, Layouts mit eigener Breite) nutzen `px-rand` bzw. `var(--abstand-rand)`.
- **Lesetext** (`.lesetext`, §7.7): Absätze, Listen und Zitate haben 24 px Abstand; vor H2 stehen 48 px, ab 768 px 64 px, danach 16 px; vor H3 32 px, danach 8 px.
- **Tailwind-Klassen** für Abstände (`m*`, `p*`, `gap*`, `space-*`) nutzen nur die Stufen des Rasters, `auto` und die Namen. Beliebige Werte in eckigen Klammern gibt es nicht. Einzige Ausnahme sind Polster in `vw` (`pt-[42vw]`), die Platz für ein Bild mit festem Seitenverhältnis freihalten (Bildabschluss in `MitmachenAbschluss.astro`): Sie wachsen mit der Bildbreite und gehören deshalb nicht zum Raster.
- **Style-Blöcke** setzen `margin`, `padding`, `gap`, `row-gap` und `column-gap` nur auf `0`, `auto`, `inherit`, ±1 px, eine Variable oder eine Rasterstufe in `rem` (0,25 bis 8 rem, also 4 bis 128 px).
- Nicht zum Raster gehören Größen (`w-*`, `h-*`, `top`, `bottom`), `scroll-margin` und Rahmen.

**Prüfung:** automatisch – `scripts/check-source.mjs`; manuell – Vergleich im Browser bei neuen Layouts (Abstände bei 390, 768 und 1280 px)

---

## 8. Barrierefreiheit

### 8.1 Mindeststandard WCAG 2.1 AA

Jede Seite erfüllt WCAG 2.1 Stufe AA: Kontrast mindestens 4,5:1 für Fließtext und 3:1 für großen Text, sichtbarer Fokus, keine axe-Verstöße bei 390, 768 und 1280 px Breite.

**Prüfung:** geplant – Playwright mit axe-core (P3); manuell – Stichprobe mit Screenreader vor größeren Releases

### 8.2 Semantisches HTML

- genau ein `<h1>` je Seite, keine übersprungenen Überschriftenebenen (auf `h2` folgt nicht direkt `h4`).
- Tabellen haben `<caption>`, jede `<th>` hat `scope`.
- Landmarken (`header`, `nav`, `main`, `footer`, `aside`, `article`) und Listen (`ul`, `ol`, `dl`) werden ihrer Bedeutung nach verwendet.

**Prüfung:** automatisch – `scripts/check-dist.mjs`

### 8.3 Alternativtexte

Jedes `<img>` hat `alt`; rein dekorative Bilder `alt=""`. Jedes `<svg>` ist entweder dekorativ (`aria-hidden="true"`) oder beschriftet (`role="img"` mit `aria-label`, oder `<title>`).

**Prüfung:** automatisch – `scripts/check-dist.mjs`

### 8.4 Skip-Link und Sprache

Der erste Link jeder Seite springt zu `#main-content`, und das Ziel existiert. `<html lang="de">` ist gesetzt.

**Prüfung:** automatisch – `scripts/check-dist.mjs`

### 8.5 ARIA

Native HTML-Elemente haben Vorrang vor ARIA. `aria-hidden="true"` steht nie an einem bedienbaren Element (Link mit `href`, Button, Formularfeld, `tabindex` ≥ 0).

**Prüfung:** automatisch – `scripts/check-dist.mjs`

### 8.6 Tastatur und Fokus

Alles, was mit der Maus geht, geht auch mit der Tastatur: Navigation, mobiles Menü, Karussell, Suche, Zwei-Klick-Video. Der Fokus ist sichtbar, die Reihenfolge folgt dem Lesefluss, geöffnete Menüs schließen mit Escape. Automatisch ablaufende Inhalte (Karussell) lassen sich anhalten (WCAG 2.2.2).

**Prüfung:** geplant – Playwright-Tests (P3); manuell – vollständige Tastaturbedienung bei neuen interaktiven Komponenten

---

## 9. Performance

### 9.1 Bildmaße

Jedes Rasterbild (`.jpg`, `.png`, `.webp`, `.avif`, `.gif`) in einem `<img>` hat `width` und `height`. Das verhindert Layoutsprünge.

**Prüfung:** automatisch – `scripts/check-dist.mjs`

### 9.2 Große Bilder in modernen Formaten

Ein JPG oder PNG über 200 KB wird nur innerhalb von `<picture>` mit einer WebP- oder AVIF-Quelle ausgeliefert.

**Prüfung:** automatisch – `scripts/check-dist.mjs`

### 9.3 Lighthouse-Ziele

Ziele: Performance ≥ 90, Barrierefreiheit ≥ 95, Best Practices ≥ 95, SEO ≥ 95. Gemessen werden außerdem Largest Contentful Paint (< 2,5 s), Cumulative Layout Shift (< 0,1) und Total Blocking Time (< 200 ms), mobil mit Standarddrosselung. Ergebnis mit Datum und Seite im Pull Request nennen.

**Prüfung:** manuell – vor größeren Releases und nach Layout-Umbauten

### 9.4 Skripte blockieren nicht

- Jedes Skript wird als `type="module"` oder mit `defer`/`async` geladen.
- Eine Seite lädt höchstens 50 KB eigenes JavaScript (Summe der Dateien inklusive statischer Importe, unkomprimiert). Ausgenommen ist eine künftige Suchseite, die Pagefind lädt.

**Prüfung:** automatisch – `scripts/check-dist.mjs`

### 9.5 Schriften

Schriften liegen unter `public/fonts/`, nur als WOFF2, jede `@font-face`-Regel setzt `font-display: swap`. Keine Schriften von fremden Servern.

- Stärke (`font-weight`) und Stil (`font-style`) jeder `@font-face`-Regel passen zur Datei, also zu `usWeightClass` und Kursiv-Bit in deren OS/2-Tabelle. So fällt eine Datei mit falschem Schnitt auf.
- Für jede Schriftfamilie liegt die Lizenz in `public/fonts/lizenzen/` (Dateiname beginnt wie die Schriftdatei, z. B. `FiraSans-OFL.txt`). Herkunft und Bearbeitung stehen in `public/fonts/lizenzen/LIESMICH.txt`.

**Prüfung:** automatisch – `scripts/check-dist.mjs`

---

## 10. Abhängigkeiten

### 10.1 Erlaubte direkte Abhängigkeiten

Die Website hat nur diese direkten Abhängigkeiten, exakt gepinnt (ohne `^` oder `~`). Ein neues Paket wird zuerst hier eingetragen (§10.3). Die Spalte „Abschnitt“ gibt an, wo es in `package.json` steht.

| Paket | Zweck | Abschnitt | Status |
|-------|-------|-----------|--------|
| `astro` | Framework | `dependencies` | vorhanden |
| `@astrojs/check` | Typ- und Schemaprüfung (`npm run typecheck`) | `dependencies` | vorhanden |
| `@astrojs/sitemap` | Sitemap | `dependencies` | vorhanden |
| `typescript` | Typprüfung, von `@astrojs/check` genutzt | `dependencies` | vorhanden |
| `tailwindcss` | CSS-Framework | `dependencies` | vorhanden |
| `autoprefixer` | PostCSS-Plugin für Tailwind CSS 3 | `dependencies` | vorhanden |
| `pagefind` | Statischer Suchindex | `devDependencies` | vorhanden |
| `sharp` | Bildverarbeitung (Favicons, Bildformate) | `devDependencies` | vorhanden |
| `@playwright/test` | Browsertests | `devDependencies` | geplant (P3) |
| `@axe-core/playwright` | Barrierefreiheitstests | `devDependencies` | geplant (P3) |

**Prüfung:** automatisch – `scripts/check-source.mjs`

### 10.2 Verbotene Pakete

Diese Pakete dürfen auch nicht als indirekte Abhängigkeit in `package-lock.json` stehen. `*` steht für beliebige Zeichen. Das CMS in `cms/` ist ausgenommen.

| Kategorie | Pakete | Grund |
|-----------|--------|-------|
| JavaScript-Frameworks | `react`, `react-dom`, `preact`, `vue`, `svelte`, `solid-js`, `lit`, `alpinejs`, `jquery`, `@astrojs/react`, `@astrojs/preact`, `@astrojs/vue`, `@astrojs/svelte`, `@astrojs/solid-js`, `@astrojs/alpinejs` | Für statische Inhalte unnötig |
| UI-Bibliotheken | `shadcn`, `@shadcn/*`, `@radix-ui/*`, `@headlessui/*` | Überdimensioniert, bringen Frameworks mit |
| CSS-in-JS | `styled-components`, `@emotion/*` | Laufzeitkosten |
| Zustandsverwaltung | `redux`, `@reduxjs/*`, `zustand` | Kein Zustand im Browser |
| Analyse und Tracking | `@vercel/analytics`, `@vercel/speed-insights`, `posthog-js`, `react-ga`, `react-ga4`, `@google-analytics/*` | Datenschutz |
| Animation | `framer-motion`, `motion`, `gsap`, `animejs`, `lottie-web` | Unnötige Komplexität |

**Prüfung:** automatisch – `scripts/check-source.mjs`

### 10.3 Neue Abhängigkeiten prüfen

Vor jeder neuen Abhängigkeit:

1. Gibt es eine Lösung mit dem, was schon da ist? Dann keine neue Abhängigkeit.
2. Lizenz: `dependencies` nur MIT, Apache-2.0, ISC, BSD-2-Clause, BSD-3-Clause oder 0BSD; `devDependencies` zusätzlich MPL-2.0 (betrifft axe-core).
3. Eintrag in §10.1, Begründung und Größe im Pull Request.
4. Keine verbotenen Pakete, auch nicht indirekt (§10.2).

**Prüfung:** automatisch – `scripts/check-source.mjs`; manuell – Review des Pull Requests (Begründung, indirekte Lizenzen)

---

## 11. Befehle

Alle Befehle stehen in `package.json` (Website) und `cms/package.json` (CMS). Eine Übersicht mit Zweck steht nur in `README.md`, Abschnitt „Befehle“. Vor jedem Commit läuft `npm run verify`.

---

## 12. Dokumentation

### 12.1 Doku beschreibt, was es gibt

- Dateipfade in Backticks existieren im Repository. Ein Dateiname ohne Ordner (z. B. `check-docs.mjs`) existiert irgendwo im Repository.
- Jedes `npm run …` gibt es in `package.json` oder `cms/package.json`, ebenso jeder Skriptname `check-…` in Backticks.
- Markdown-Links auf Repo-Dateien zeigen auf eine vorhandene Datei, Links mit `#Abschnitt` auf eine vorhandene Überschrift. Das gilt auch für `docs/OFFENE-PUNKTE.md` und `docs/REDAKTION-TODO.md`.
- Jede Variable aus `cms/.env.example` ist in `cms/README.md` beschrieben und wird von Code oder Compose-Datei gelesen. Jede Umgebungsvariable, die der Code liest, ist in einem Dokument beschrieben.
- Geplantes steht in `docs/OFFENE-PUNKTE.md`, erledigte Änderungen in `docs/AENDERUNGSPROTOKOLL.md`.

**Prüfung:** automatisch – `scripts/check-docs.mjs`

### 12.2 Jede Regel ist geprüft oder als manuell ausgewiesen

- Jeder nummerierte Unterabschnitt dieses Dokuments hat genau eine Zeile **Prüfung:** (§1).
- Jede automatische Angabe nennt eine existierende Datei mit der Markierung der Regel, und jede Markierung im Code gehört zu einer Regel, die diese Datei nennt.
- Jeder Verweis „§N“ oder „§N.M“ in Doku und Code zeigt auf einen vorhandenen Abschnitt.

**Prüfung:** automatisch – `scripts/check-docs.mjs`

### 12.3 Ausnahmen sind begründet und befristet

Jede Ausnahme in `scripts/regel-ausnahmen.json` nennt `regel`, `ort` (Repo-Pfad, Seitenadresse, Ressource oder Advisory-ID), `begruendung`, `verweis` (Dokument) und `stichwort` (steht in diesem Dokument und beschreibt die Behebung). Ausnahmen gibt es nur für automatisch geprüfte Regeln. Eine Ausnahme, die nichts mehr unterdrückt, ist ein Fehler.

**Prüfung:** automatisch – `scripts/check-docs.mjs` (Felder und Verweise), `scripts/lib/regelwerk.mjs` (nicht mehr gebrauchte Ausnahmen, in jedem Prüfskript)

---

## 13. Git

### 13.1 Commit-Nachrichten

Commit-Nachrichten folgen Conventional Commits: `typ(bereich): beschreibung` mit den Typen `feat`, `fix`, `docs`, `chore`, `ci`, `refactor`, `test`, `perf`, `style`, `build`, `revert`. Der Bereich ist optional, `!` markiert eine inkompatible Änderung. Merge-Commits sind ausgenommen.

```
feat: Suchseite unter /suche/
fix(cms): Autor darf publishAt nicht setzen
docs: Regelwerk mit Prüfangaben
```

**Prüfung:** automatisch – `.github/workflows/ci.yml`

### 13.2 Änderungen nur über Pull Requests

`master` lässt sich nur über Pull Requests ändern, und nur, wenn die CI-Prüfungen grün sind (Ruleset in den GitHub-Einstellungen, ohne Umgehung). Feature-Branches heißen nach dem Commit-Typ, z. B. `feat/suche`, `fix/webhook-exdev`. Jeder Pull Request nutzt die Vorlage `.github/pull_request_template.md`.

**Prüfung:** manuell – Admin prüft das Ruleset, wenn sich Namen von CI-Jobs ändern

---

## 14. Sicherheit und Datenschutz

Sicherheit und Datenschutz sind Eigenschaften der ganzen Seite, nicht nur der HTTP-Header.

### 14.1 Content Security Policy und Sicherheitsheader

Der Webserver setzt für jede Antwort `Content-Security-Policy`, `X-Content-Type-Options: nosniff`, `X-Frame-Options: DENY` und `Referrer-Policy: strict-origin-when-cross-origin`. Die CSP enthält `default-src 'self'` und `script-src 'self'` ohne weitere Quellen. Die Werte stehen in drei Vorlagen und sind dort identisch: `deploy/Caddyfile.example`, `deploy/nginx.conf.example` und `scripts/write-preview-headers.mjs` (Team-Vorschau).

**Prüfung:** automatisch – `scripts/check-source.mjs`

### 14.2 Externe Links

Externe Links sind erlaubt, weil sie erst beim Klick eine Verbindung aufbauen. Öffnet ein Link ein neues Fenster (`target="_blank"`), trägt er `rel="noopener noreferrer"`.

**Prüfung:** automatisch – `scripts/check-dist.mjs`

### 14.3 Keine Eingaben an fremde Server

Die Seite nimmt keine Daten entgegen. Formulare senden nie an fremde Server und nie per `POST`; Kontakt und Newsletter laufen über `mailto:`-Links. Erlaubt ist ein Suchformular mit `method="get"` auf eine eigene Seite.

**Prüfung:** automatisch – `scripts/check-dist.mjs`

### 14.4 Keine Geheimnisse im Repository

- Passwörter, API-Keys, Tokens, `PAYLOAD_SECRET`, Datenbank-Adressen mit Passwort und Backup-Zugangsdaten (`rclone.conf`) stehen nie im Repository, sondern nur auf dem Server: in `.env`-Dateien oder unter `cms/secrets/`. Im Repository liegen nur Vorlagen ohne echte Werte (`cms/.env.example`).
- `.gitignore` und `cms/.gitignore` ignorieren diese Orte; `cms/.dockerignore` hält `.env`, `secrets`, `backup` und `webhook` aus dem Build-Kontext des CMS-Images.
- Ein committetes oder gepushtes Geheimnis gilt als offengelegt: sofort beim Anbieter widerrufen, dann nach §14.10 behandeln. Allein aus der Git-Historie entfernen reicht nicht.

**Prüfung:** automatisch – `scripts/check-source.mjs`, `.github/workflows/security.yml`

### 14.5 Abhängigkeiten auf Sicherheitslücken prüfen

- Dependabot schlägt Sicherheits- und Versionsupdates vor; Semgrep prüft den Code (`.github/workflows/security.yml`).
- Die CI lässt keine bekannte Sicherheitslücke der Stufe „hoch“ oder „kritisch“ zu (`npm audit` für Website und CMS). Eine Lücke, die nachweislich nicht ausnutzbar ist, steht mit Begründung als Ausnahme in `scripts/regel-ausnahmen.json` und in `docs/OFFENE-PUNKTE.md`.
- Jede Abhängigkeit ist Angriffsfläche; neue nur nach §10.3.

**Prüfung:** automatisch – `scripts/check-audit.mjs`, `.github/workflows/ci.yml`

### 14.6 Nichts von fremden Servern laden

- Die öffentliche Seite lädt nichts von fremden Servern: keine Skripte, Stylesheets, Schriften, Bilder, Videos, iFrames, `object` oder `embed`, auch nicht über CSS. Sie verweist zur Laufzeit nicht auf das CMS (`/api/media/`); `src/lib/payload-loader.ts` spiegelt Bilder beim Build.
- **Einzige Ausnahme: Zwei-Klick-Video.** Ein fremder Player wird als iFrame erst nach einem Klick auf das selbst gehostete Vorschaubild geladen (`src/components/content/VideoConsent.astro`, `public/scripts/video-consent.js`). Ein statisches `<iframe>` gibt es nicht. Die erlaubten Anbieter in `ALLOWED_EMBED_PREFIXES` des Skripts und in `frame-src` der CSP (§14.1) sind dieselben; derzeit nur `https://odysee.com`. Ein neuer Anbieter braucht eine Begründung im Pull Request und einen Abschnitt in der Datenschutzerklärung (§14.11).

**Prüfung:** automatisch – `scripts/check-dist.mjs`, `scripts/check-source.mjs`

### 14.7 Kein ungeprüftes HTML

`set:html` ist nur an zwei Stellen erlaubt:

1. an einem `<svg>`-Element mit einer eigenen SVG-Konstante aus dem Code;
2. als `<Fragment set:html={entry.rendered?.html} />` in Seiten unter `src/pages/` für das HTML aus dem CMS. Dieses HTML erzeugt `cms/src/lib/lexicalToHtml.ts`; es escaped Text, bereinigt Link-Adressen und lässt kein Roh-HTML zu. Ohne `PAYLOAD_URL` kommt es stattdessen von Hand geschrieben aus `src/content/_fixtures/` und wird im Pull Request geprüft; `scripts/check-dist.mjs` weist Skripte, Event-Handler, `javascript:`-Adressen und fremde Ressourcen in der Ausgabe ab (§6.2, §14.6).

Jede weitere Quelle braucht eine Begründung im Pull Request (woher kommt das HTML, wer kann es ändern?) und eine Erweiterung dieser Regel. Lieber eine Komponente bauen als HTML-Strings zusammensetzen.

**Prüfung:** automatisch – `scripts/check-source.mjs`

### 14.8 Keine offenen Weiterleitungen

Weiterleitungen stehen als feste Paare (alte Adresse → neue Adresse) in der Server-Konfiguration. Kein Ziel wird aus Query-Parametern, Pfadteilen oder anderen Eingaben übernommen. Ziele sind interne Pfade; externe Ziele nur im Einzelfall mit Begründung im Pull Request.

**Prüfung:** geplant – Prüfskript für Weiterleitungen (P7)

### 14.9 Header der Live-Seite prüfen

Nach jedem Deployment, nach jeder Änderung der Server-Konfiguration und mindestens vierteljährlich werden die Header der Live-Seite mit §14.1 verglichen, auch für `/404.html`, `/_astro/` und `/pagefind/`. Ablauf: `docs/DEPLOYMENT.md`.

**Prüfung:** manuell – wer deployt, nach jedem Deployment

### 14.10 Sicherheitsvorfälle

Ein Sicherheitsvorfall ist jede Lücke, die ausgenutzt wurde oder ausgenutzt werden könnte: ein offengelegtes Geheimnis, Zugriff auf unveröffentlichte Inhalte, eine kompromittierte Abhängigkeit, eine veränderte Seite.

1. **Melden:** sofort und vertraulich, nicht in einem öffentlichen Issue. Der Meldeweg ist noch festzulegen (`docs/OFFENE-PUNKTE.md`).
2. **Eindämmen:** Geheimnis widerrufen, Konto sperren, CMS vom Netz nehmen oder letzte saubere Fassung von `dist/` ausliefern, bevor die Ursache geklärt ist.
3. **Beheben:** Ursache finden und beheben, mit Nachweis (Test oder reproduzierbare Prüfung).
4. **Informieren:** Betroffene informieren. Bei personenbezogenen Daten prüft der Betreiber die Meldepflicht an die Aufsichtsbehörde (Art. 33 DSGVO, binnen 72 Stunden) und die Benachrichtigung Betroffener (Art. 34 DSGVO).
5. **Dokumentieren:** Eintrag in `docs/AENDERUNGSPROTOKOLL.md` mit Problem, Zeitraum, Ursache, Fix und Nachweis.

**Prüfung:** manuell – bei jedem Vorfall, durch die Person, die ihn bearbeitet

### 14.11 Datenschutz

- Die öffentliche Seite setzt keine Cookies und speichert nichts im Browser: kein `localStorage`, `sessionStorage`, `indexedDB`, `document.cookie`, kein `sendBeacon`.
- Cookiefrei ist nicht automatisch datenschutzkonform. Server-Logs (IP-Adresse, Zeit, Pfad, User-Agent) werden nur so lange wie nötig gespeichert, IP-Adressen möglichst gekürzt; Anbieter und Speicherdauer stehen in `src/content/seiten/datenschutz.md`.
- Videos, Karten und Social-Media-Beiträge werden verlinkt, nicht eingebettet. Einzige Ausnahme ist das Zwei-Klick-Video (§14.6), Rechtsgrundlage ist die Einwilligung durch den Klick.
- Das CMS setzt nur für die Redaktion ein Sitzungs-Cookie und lädt nichts von externen Diensten.
- Jede neue Verarbeitung personenbezogener Daten (neuer Dienst, neues Formular, neue Log-Auswertung) wird vor dem Einsatz in `src/content/seiten/datenschutz.md` und in `docs/ARCHITEKTUR.md` nachgetragen.

**Prüfung:** automatisch – `scripts/check-source.mjs`; manuell – Review jedes Pull Requests, der eine Datenverarbeitung hinzufügt

---

## 15. Betrieb

Hosting, Veröffentlichung, Server-Vorlagen und Wiederherstellung beschreibt `docs/DEPLOYMENT.md`. Die Regeln dafür stehen in §14 (Sicherheit) und §17 (Adressen, Weiterleitungen, Indexierung).

---

## 16. Nutzerführung und Informationsarchitektur

### 16.1 Zielgruppen und ihre Einstiege

Jede Zielgruppe findet ihren Einstieg auf der Startseite oder in der Hauptnavigation, ohne Umweg. Die Tabelle beschreibt Annahmen über Nutzungssituationen, keine erhobenen Daten; sie wird angepasst, sobald Rückmeldungen vorliegen. Jede Adresse in der Spalte „Einstieg“ muss existieren und von der Startseite verlinkt sein.

| Zielgruppe | Typische Frage | Einstieg |
|------------|----------------|----------|
| Interessierte Bürger | Worum geht es, und warum betrifft mich das? | `/warum-ramstein/` |
| Friedensaktivisten | Was steht an, wie kann ich helfen? | `/aktionen/`, `/mitmachen/` |
| Journalisten | Welche Fakten sind belegt, wen frage ich? | `/presse/`, `/fakten/` |
| Wissenschaftler | Worauf stützt sich die Aussage, wie zitiere ich sie? | `/analysen/`, `/fakten/` |
| Politiker und Entscheidungsträger | Was wird konkret gefordert und warum? | `/warum-ramstein/`, `/ueber-uns/` |
| Teilnehmer des Friedenscamps | Wann, wo, wie komme ich hin? | `/aktionen/` |

**Prüfung:** automatisch – `scripts/check-dist.mjs`

### 16.2 Seiten sind auf ihren Zweck ausgerichtet

1. Jede Seite verfolgt einen Zweck, den Titel und Einleitung in einem Satz nennen. Lässt er sich nicht in einem Satz sagen, wird die Seite geteilt.
2. Bei 390 px Breite stehen Hauptüberschrift und, falls vorhanden, die primäre Handlung im ersten Bildschirm; bei Terminen auch Datum und Ort.
3. Kein horizontales Scrollen bei 390, 768 und 1280 px; kein Inhalt und keine Funktion nur auf einer Gerätegröße.
4. Erst die Kernaussage, dann die Details. Kurze Absätze, sprechende Zwischenüberschriften, Fachbegriffe bei der ersten Nennung erklärt.
5. Höchstens eine primäre Handlung je Abschnitt, mit einem Verb, das sagt, was passiert („Jetzt spenden“). Keine Pop-ups, Overlays oder Countdowns als Druckmittel.

**Prüfung:** geplant – Playwright-Tests für Punkt 2 und 3 (P3); manuell – Review neuer Seiten für Punkt 1, 4 und 5

### 16.3 Struktur vor Gestaltung

Neue Seiten und Umbauten beginnen mit der Struktur: Zweck, Zielgruppe (§16.1), Platz in der Navigation, Adresse (§17.8) und Gliederung. Erst danach folgt die Gestaltung. Eine Seite ist ohne CSS in sinnvoller Reihenfolge lesbar, und die Überschriften allein ergeben eine verständliche Gliederung (§8.2). Eine Designänderung, die Navigation, Reihenfolge oder Benennung ändert, ist eine Strukturänderung und wird als solche begründet.

**Prüfung:** manuell – Review jedes Pull Requests mit neuer Seite oder geänderter Navigation

### 16.4 Linktexte nennen das Ziel

Linktexte sagen, wohin der Link führt („Völkerrechtliche Bewertung“), nicht nur „hier“, „mehr“, „klicken“, „weiterlesen“ oder „Link“. Bei Icon-Links übernimmt `aria-label` diese Aufgabe.

**Prüfung:** automatisch – `scripts/check-dist.mjs`

---

## 17. Auffindbarkeit und stabile Adressen

Ziel ist Zitierfähigkeit: Wer die Seite zitiert hat, findet den Inhalt unter derselben Adresse wieder.

### 17.1 Title und Description

- `<title>`: `{Seitentitel} — Stopp Air Base Ramstein`, auf der Startseite nur der Name. Erzeugt in `src/layouts/BaseLayout.astro`. Höchstens 70 Zeichen inklusive Zusatz, eindeutig auf der ganzen Seite.
- `meta description`: ein bis zwei vollständige Sätze, höchstens 160 Zeichen, eindeutig, nicht der erste Absatz kopiert.

**Prüfung:** automatisch – `scripts/check-dist.mjs`

### 17.2 Canonical

Jede indexierbare Seite hat genau einen `<link rel="canonical">`: die absolute Adresse auf `https://stoppramstein.de` mit Schrägstrich am Ende, gleich der eigenen Adresse und gleich `og:url`. Seiten mit `noindex` (z. B. die 404-Seite) haben keinen Canonical.

**Prüfung:** automatisch – `scripts/check-dist.mjs`

### 17.3 Sitemap

`@astrojs/sitemap` erzeugt `sitemap-index.xml`. Sie enthält genau die indexierbaren Seiten, keine `noindex`-Seite und keine Fehlerseite.

**Prüfung:** automatisch – `scripts/check-dist.mjs`

### 17.4 Robots

`public/robots.txt` erlaubt alles und nennt die Sitemap. Inhalte werden nicht über `robots.txt` versteckt, sondern über `noindex` oder gar nicht veröffentlicht. Die Produktionsvorlagen unter `deploy/` setzen kein `X-Robots-Tag`. Nur die Team-Vorschau setzt `noindex` (`scripts/write-preview-headers.mjs`, aufgerufen allein aus `statichost.yml`, nie aus `package.json`).

**Prüfung:** automatisch – `scripts/check-source.mjs`

### 17.5 Open Graph

Jede indexierbare Seite hat genau einmal `og:title`, `og:description`, `og:type`, `og:image`, `og:locale` (`de_DE`) und `og:site_name`. `og:image` ist eine absolute Adresse auf der eigenen Domain und existiert. Fallback ist `/images/og-default.jpg`, bei CMS-Beiträgen das Titelbild. Artikel und Termine setzen `og:type` `article` mit Veröffentlichungsdatum.

**Prüfung:** automatisch – `scripts/check-dist.mjs`; geplant – `og:type article` und Datum (P4)

### 17.6 Strukturierte Daten

JSON-LD (schema.org) nur dort, wo es den sichtbaren Inhalt korrekt beschreibt: `Organization` auf der Startseite, `Article` für Beiträge, `Event` für Termine. Eingebunden als `<script type="application/ld+json">`, das mit `script-src 'self'` vereinbar ist.

**Prüfung:** geplant – Prüfung von Typ und Pflichtfeldern in `scripts/check-dist.mjs` (P4)

### 17.7 Statuscodes und 404-Seite

- Vorhandene Seiten antworten mit 200, verschobene mit 301 (§17.8), fehlende mit 404. Kein „Soft 404“: Eine fehlende Seite liefert nie 200 und leitet nie auf die Startseite um.
- `src/pages/404.astro` wird zu `dist/404.html`; beide Server-Vorlagen liefern sie für fehlende Pfade aus.
- Die 404-Seite ist `noindex` und verlinkt im Hauptbereich die Startseite, den Kontakt und jede Hauptrubrik der Navigation.

**Prüfung:** automatisch – `scripts/check-dist.mjs`, `scripts/check-source.mjs`; manuell – Statuscode nach dem Deployment (`docs/DEPLOYMENT.md`)

### 17.8 Stabile Adressen

- Veröffentlichte Adressen sind dauerhaft. Ein Slug ändert sich nach der Veröffentlichung nicht, auch nicht bei Titeländerungen.
- Jede geänderte oder entfallene Adresse bekommt eine 301-Weiterleitung auf die inhaltlich passende Seite, ersatzweise auf die nächsthöhere Rubrik, nie pauschal auf die Startseite. Gibt es den Inhalt nicht mehr, ist 404 bzw. 410 richtig. Weiterleitungen werden nie entfernt.
- Alte WordPress-Adressen (`www.stoppramstein.de`) werden abgebildet; Quelle ist die Zeile „Original URL“ in jeder Datei unter `stoppramstein_content/`.
- Wer eine Seitenquelle unter `src/pages/` oder `src/content/` umbenennt oder löscht, ergänzt im selben Pull Request die Weiterleitung.

**Prüfung:** geplant – Sperre des Slugs im CMS nach der Veröffentlichung (P1) und CI-Prüfung umbenannter Seiten (P7); manuell – Review jedes Pull Requests, der Seiten umbenennt oder löscht

### 17.9 Eine Adresse je Inhalt

Jeder Inhalt ist nur unter einer Adresse erreichbar: mit Schrägstrich am Ende (`trailingSlash: 'always'` in `astro.config.mjs`, Weiterleitung in `deploy/nginx.conf.example`), ohne `www`, nur über `https`. Texte werden nicht auf mehrere Seiten kopiert; gefilterte oder sortierte Listen erzeugen keine eigenen indexierbaren Adressen.

**Prüfung:** automatisch – `scripts/check-source.mjs`; geplant – Weiterleitung von `www` und `http` in den Vorlagen (P7)

### 17.10 Interne Links

- Interne Links lösen auf eine vorhandene Datei auf und zeigen direkt auf die kanonische Form (mit Schrägstrich), nicht auf eine Weiterleitung.
- Sprungziele (`#abschnitt`) existieren auf der Zielseite.
- Keine Waisenseiten: Jede indexierbare Seite außer der Startseite wird von mindestens einer anderen Seite verlinkt.
- Analysen verlinken mindestens ein passendes Kernargument oder die Faktenseite.

**Prüfung:** automatisch – `scripts/check-dist.mjs`; manuell – Review der Verlinkung neuer Analysen

---

## 18. Qualitätssicherung

### 18.1 Prüfebenen

| Ebene | Was | Wo | Wann |
|-------|-----|----|------|
| Doku und Regelwerk | Versionen, Pfade, Befehle, Variablen, Regeln ↔ Prüfungen, Ausnahmen | `scripts/check-docs.mjs` | `npm run verify`, CI |
| Quelltext und Konfiguration | Abhängigkeiten, Benennung, Inhalte, Gestaltung, Sicherheit | `scripts/check-source.mjs` | `npm run verify`, CI |
| Typen und Schemas | TypeScript, Content-Schemas | `npm run typecheck`, Build | `npm run verify`, CI |
| Build-Ausgabe | Links, CSP, SEO, statische Barrierefreiheit, Bilder, Skripte | `scripts/check-dist.mjs` | `npm run verify`, CI, vor jeder Veröffentlichung durch den Rebuild-Webhook |
| Sicherheit | Sicherheitslücken in Abhängigkeiten, Geheimnisse, Code-Muster | `scripts/check-audit.mjs`, Semgrep | CI |
| Commits | Conventional Commits | `.github/workflows/ci.yml` | CI bei Pull Requests |
| Browser | Barrierefreiheit (axe), Tastatur, Ansichten | Playwright | geplant (P3) |
| Manuell | Lighthouse (§9.3), Header der Live-Seite (§14.9), Screenreader, Inhalte (§4.6) | Menschen | siehe Regel |

Nicht automatisch getestet sind bisher die Redaktionsoberfläche und der Payload-Loader gegen eine echte Datenbank (`docs/OFFENE-PUNKTE.md`).

**Prüfung:** entfällt (Übersicht; die Prüfungen stehen bei den einzelnen Regeln)

### 18.2 Definition of Done

Eine Aufgabe ist abgeschlossen, wenn:

- die Implementierung vollständig ist: keine Platzhalter, keine auskommentierten Reste. Was bewusst offen bleibt, steht in `docs/OFFENE-PUNKTE.md` bzw. `docs/REDAKTION-TODO.md`.
- `npm run verify` fehlerfrei durchläuft, dazu die Prüfungen aus §18.1, die die Änderung berührt (bei CMS-Änderungen `cd cms && npx tsc --noEmit && npm run build`).
- bestehende Funktionen und Adressen weiter funktionieren (§17.8).
- die Barrierefreiheit nicht schlechter geworden ist (§8).
- Regelwerk, `README.md`, `CONTRIBUTING.md` und `docs/` den neuen Stand beschreiben.
- Commits §13.1 folgen und der Pull Request sagt, was sich ändert und warum. Fehlerbehebungen und größere Umbauten bekommen einen Eintrag in `docs/AENDERUNGSPROTOKOLL.md` (Problem, Fix, Nachweis).

Die Checkliste steht in `.github/pull_request_template.md`.

**Prüfung:** manuell – wer den Pull Request erstellt, hakt die Vorlage ab; Review bestätigt
