# Architektur

Technischer Überblick über SAR2.0: Datenfluss, Komponenten-Hierarchie, Content-Collection-Schema und Verzeichnisstruktur.

## Tech-Stack

| Layer | Technologie | Version | Zweck |
|-------|-------------|---------|-------|
| Framework | Astro | 7.x | Statische Seitengenerierung, kein JS by default |
| Content | Astro Content Collections | — | Typsicheres Markdown mit Zod-Validierung (`z` aus `astro/zod`) |
| Styling | Tailwind CSS | 3.x | Utility-first CSS, eingebunden über `postcss.config.mjs` (mit `autoprefixer`) |
| Typsicherheit | TypeScript | 5.x | Strict Mode |
| Suche | Pagefind | 1.x | Statischer, clientseitiger Suchindex |
| Bildoptimierung | sharp | 0.35.x | Für `scripts/generate-assets.mjs` |
| Redaktion (Build-Zeit-Quelle) | Payload CMS + PostgreSQL | 3.x | Eigenständiges Projekt in `cms/`, siehe Abschnitt "CMS-Integration" unten |

Die Tabelle nennt nur Hauptversionen. Die exakten Versionen stehen ausschließlich in `package.json` bzw. `cms/package.json` und den Lock-Dateien, die Node.js-Mindestversion in deren `engines.node` (siehe [`guidelines.md`](../guidelines.md) §2.2). `npm run check-docs` prüft, dass diese Tabelle dazu passt.

Selbst gehostete Schriften: Fira Sans, Vollkorn, Knewave und Permanent Marker unter `public/fonts/` (siehe Abschnitt [Typografie](#typografie)). Keine Google Fonts, keine externen CDNs (siehe CLAUDE.md).

Zwei bewusste Einstellungen in `astro.config.mjs`:
- **`compressHTML: true`:** Der Astro-7-Standard (`'jsx'`) würde Leerzeichen zwischen Inline-Elementen entfernen.
- **`vite.build.cssTarget`:** Das CSS wird für Chrome 87, Firefox 78, Safari 14 und Edge 88 erzeugt, statt für den Vite-8-Standard (Chrome 111, Firefox 114, Safari 16.4). Gebündeltes JavaScript gibt es nicht: Alle Skripte liegen als Dateien unter `public/scripts/` und werden unverändert ausgeliefert.

**Wichtige Grenze:** `cms/` ist eine eigenständige Next.js/React-Anwendung für die Redaktion. Sie wird **nie** in den öffentlichen Astro-Build eingebunden und soll ausschließlich unter einer eigenen Subdomain laufen (`redaktion.stoppramstein.de`, noch nicht gehostet, siehe [DEPLOYMENT.md](./DEPLOYMENT.md#betriebsstand)). Das "keine JS-Frameworks"-Verbot aus `CLAUDE.md` bezieht sich auf die öffentliche Seite (`dist/`) — nicht auf dieses interne Redaktionswerkzeug.

## Pfad-Aliase

Definiert in `tsconfig.json`:

| Alias | Zielt auf |
|-------|-----------|
| `@/*` | `src/*` |
| `@components/*` | `src/components/*` |
| `@layouts/*` | `src/layouts/*` |
| `@content/*` | `src/content/*` |
| `@styles/*` | `src/styles/*` |
| `@utils/*` | `src/utils/*` (Ordner existiert aktuell nicht — reservierter Alias, noch ungenutzt) |

## Datenfluss beim Build

```mermaid
flowchart TD
    subgraph BUILD["Build Process (npm run build)"]
        A[Markdown Content<br/>src/content/warum-ramstein, mitmachen, seiten] --> B[Astro Content Collections]
        P[Payload CMS<br/>redaktion.stoppramstein.de] -->|mit PAYLOAD_URL: REST-API, nur veröffentlicht| PL[payload-loader.ts]
        FX[Fixtures<br/>src/content/_fixtures/] -->|ohne PAYLOAD_URL| PL
        PL --> B
        B --> C[Zod Schema Validation]
        C --> D[Astro Build Engine]
        E[Astro Components<br/>src/pages/, src/layouts/] --> D
        F[Tailwind CSS<br/>src/styles/] --> D
        G[Static Assets<br/>public/] --> D
    end

    subgraph OUTPUT["Static Output (dist/)"]
        D --> H[HTML Pages]
        D --> I[CSS Bundle]
        D --> J[Static Assets]
        H --> K[Pagefind Indexer]
        K --> L[Search Index]
    end

    subgraph SERVE["Production Server"]
        H --> M[Static File Server<br/>Caddy/nginx]
        I --> M
        J --> M
        L --> M
        M --> N[Client Browser]
    end
```

Der Payload-Fetch passiert **ausschließlich zur Build-Zeit** (im `payload-loader.ts`, siehe Abschnitt "CMS-Integration"). Die ausgelieferte Website braucht Payload nie zur Laufzeit — fällt das CMS nach einem erfolgreichen Build aus, liefert `dist/` unverändert weiter aus.

## Layouts und Komponenten

```mermaid
flowchart TD
    BASE[BaseLayout.astro<br/>HTML-Gerüst, head, Meta-Daten, Skip-Link]
    PAGE[PageLayout.astro<br/>Header, main, Footer]
    ART[ArticleLayout.astro<br/>Beiträge, Inhaltsverzeichnis]
    EVT[EventLayout.astro<br/>Termine]
    ARG[ArgumentLayout.astro<br/>Warum Ramstein]
    EINFACH[Startseite, Übersichten, Fakten,<br/>Impressum, Kontakt, 404 …]
    EIGEN[mitmachen/index, aufruf,<br/>mitglied-werden, spenden, ehrenamt]

    BASE --> PAGE --> EINFACH
    BASE --> ART
    BASE --> EVT
    BASE --> ARG
    BASE --> EIGEN
```

Alle Layouts bauen direkt auf `BaseLayout.astro` auf. Header und Footer (`src/components/global/`) binden `PageLayout.astro`, die drei Fachlayouts und die fünf Mitmachen-Seiten jeweils selbst ein; `npm run check-dist` prüft, dass jede Seite beide genau einmal hat (`guidelines.md` §5.3).

`ArgumentLayout.astro` erzeugt das Inhaltsverzeichnis beim Build aus den Überschriften; `public/scripts/argument-toc.js` hebt nur das aktuelle Kapitel hervor. Trägt ein Kernargument den Frontmatter-Block `dossier`, prüft die Route `src/pages/warum-ramstein/[...slug].astro` ihn gegen den Text (`pruefeDossier`). Das Layout zeigt dann die Übersicht „Auf einen Blick“, nummeriert die Kapitel und lädt `public/scripts/argument-vertiefung.js`: Es klappt die im Block genannten Passagen zu `<details>` zusammen, ohne JavaScript bleibt der Text offen. `public/scripts/beleg-vorschau.js` zeigt auf allen Kernargumenten beim Klick auf einen Beleg `[n]` die Quelle als Popover, ohne Popover-API bleibt der Sprung ins Quellenverzeichnis.

Komponenten unter `src/components/`:

| Ordner | In Gebrauch | Ungenutzt (Audit-Paket P6) |
|---|---|---|
| `global/` | Header, Footer | – |
| `ui/` | Button | Card, Badge |
| `content/` | EventCard, VideoConsent, AufrufBilanz, NeuerAufrufKarte; Bausteine der Mitmachen-Seiten: MitmachenHero (optional mit stummem Hintergrundvideo aus `public/videos/`, `public/scripts/hero-video.js`; dasselbe Skript steuert das Video auf Slide 2 der Startseite und im Hero von `/mitmachen/aufruf/`), HeroVideoKnopf (Knopf „Video anhalten“), MitmachenAbschluss, HeroBrotkrumen, KontaktKarte (Knöpfe, Links und Icons dazu in `src/lib/mitmachen-ui.ts`); unter `dossier/` die Übersicht „Auf einen Blick“ der Kernargumente: DossierUeberblick, DossierTafel, Belege und die Grafiken DossierOrte, DossierBalken, DossierFristen, DossierVergleich, DossierZeitleiste (Schema und Build-Prüfung in `src/lib/dossier.ts`) | Callout, PersonCard, SourceLink |

## Typografie

Die Regeln stehen in `guidelines.md` §7.5 (Schriften und Schnitte), §7.6 (Textrollen), §7.7 (Zeilenlänge) und §9.5 (Schriftdateien).

- **Schriften:** Fira Sans für die Oberfläche, Vollkorn für den Lesetext, Knewave und Permanent Marker für Akzente. Alle liegen als WOFF2 unter `public/fonts/`, Fira Sans und Vollkorn auf lateinische Zeichen zugeschnitten. Herkunft, Lizenzen und Bearbeitung: `public/fonts/lizenzen/LIESMICH.txt`.
- **Zwei Stimmen:** `BaseLayout.astro` nimmt die Prop `stimme` (`kampagne` oder `lesen`, durchgereicht von `PageLayout.astro`). `lesen` setzt die Klasse `stimme-lesen` am `<body>`. Sie stellt Titel, Einleitung und Lesetext auf Vollkorn um und passt deren Größen an. Vorgeladen werden Fira Sans 400 und 600, dazu Fira Sans 800 auf Kampagnenseiten oder Vollkorn 400 auf Lese-Seiten.
- **Textrollen:** Für jede Rolle stehen in `src/styles/global.css` die Variablen `--text-<rolle>` und `--text-<rolle>-zeile`, bei einigen auch `-gewicht` oder `-laufweite`. `tailwind.config.mjs` ersetzt die Tailwind-Größen (`theme.fontSize`) durch die Rollen (`text-display` bis `text-kennzahl`) und die Stärken (`theme.fontWeight`) durch `normal`, `semibold` und `extrabold`. `h1` bis `h6` bekommen ihre Rolle in der Basisebene von `global.css`.
- **Lesetext:** `.lesetext` in `global.css` setzt Schrift, Größe und Zeilenlänge (`--zeilenlaenge`, in em) sowie die Abstände der direkten Kinder: Absätze, Listen, Zwischentitel, Zitate. Markdown-Inhalte stehen in einem Element mit `lesetext`. Einzelne Absätze außerhalb davon begrenzt `max-w-zeile`.

## Abstände

Die Regel steht in `guidelines.md` §7.8: ein 8-px-Raster, 4 und 12 px nur für feine Abstände.

- **Benannte Abstände:** `src/styles/global.css` setzt `--abstand-rand`, `--abstand-abschnitt`, `--abstand-block`, `--abstand-karten` und `--abstand-titel` und erhöht sie ab 768 und 1024 px Fensterbreite. `tailwind.config.mjs` macht daraus Abstandsklassen (`px-rand`, `py-abschnitt`, `mt-block`, `gap-karten`, `mb-titel`). Die Standardstufen von Tailwind bleiben erhalten, weil Größen wie `w-5` sie brauchen. Welche Stufen für Abstände erlaubt sind, prüft `scripts/check-source.mjs`.
- **Seitenrand:** `.container` in `global.css` setzt den Rand mit `var(--abstand-rand)`. Vorlagen setzen am Container kein eigenes `px-*`. Die Kopfzeile, `ArgumentLayout.astro` und `/fakten/` haben eigene Breiten und nutzen denselben Abstand.
- **Abschnitte:** Bänder über die volle Breite (eigener Hintergrund, Kampagnenseiten) haben oben und unten `abschnitt`, am `<section>` oder an dessen Container. Abschnitte innerhalb einer Textspalte (Über uns, Aktionen, Warum Ramstein) stehen 48 oder 64 px auseinander, wie die Zwischentitel im Lesetext. Kartenraster nutzen `gap-karten`; die Einleitung unter einem Titel folgt mit `mb-titel`.

## Request-Flow (statische Seite)

```mermaid
sequenceDiagram
    participant B as Browser
    participant S as Webserver

    B->>S: GET /warum-ramstein/drohnenkrieg/
    S->>B: HTML (fertig gebaut, kleines CSS inline)
    B->>S: GET /_astro/*.css
    S->>B: CSS
    B->>S: GET /fonts/*.woff2
    S->>B: Schriften
    B->>S: GET /scripts/*.js (nur Seiten mit Interaktion)
    S->>B: Skript
    B->>S: GET /pagefind/pagefind-ui.js
    S->>B: Such-Oberfläche (rund 125 KB, auf jeder Seite)
```

Die Pagefind-Oberfläche wird derzeit auf jeder Seite geladen, aber nirgends eingebunden; eine Suche gibt es für Besucher noch nicht. Sie zieht mit Audit-Paket P5 auf eine eigene Seite `/suche/` (siehe [OFFENE-PUNKTE.md](./OFFENE-PUNKTE.md#befristete-regel-ausnahmen-audit-2026-12)).

## Content Collections

Alle Collections und ihre Felder stehen in **`src/content.config.ts`**, der einzigen Quelle dafür. Astro lädt genau diese eine Datei; eine zweite unter `src/content/` würde ignoriert, es gibt kein Zusammenführen. Passen die Daten nicht zum Zod-Schema, bricht der Build mit Datei und Feld ab.

| Collection | Quelle | Loader | Adresse |
|---|---|---|---|
| `warum-ramstein` | `src/content/warum-ramstein/*.md` | `glob()` | `/warum-ramstein/<datei>/` |
| `mitmachen` | `src/content/mitmachen/*.md` | `glob()` | `/mitmachen/<datei>/` |
| `seiten` | `src/content/seiten/*.md` | `glob()` | eigene Seiten unter `src/pages/` |
| `beitraege` | Payload oder Fixture | `payloadLoader()` (`src/lib/payload-loader.ts`) | `/analysen/<slug>/` |
| `termine` | Payload oder Fixture | `payloadLoader()` | `/aktionen/<slug>/` |

Die Markdown-Collections teilen ein Basis-Schema (`baseSchema`) mit `draft`-Feld. `beitraege` und `termine` haben kein `draft`; sichtbar ist dort nur, was im CMS veröffentlicht ist (siehe [CMS-Integration](#cms-integration-payload-cms-3)). Beitrag und Termin verweisen über Slug-Listen aufeinander (`terminSlugs`, `beitragSlugs`), gepflegt wird die Verknüpfung nur am Beitrag.

## Datenverarbeitung (Art. 13 DSGVO)

```mermaid
flowchart LR
    subgraph CLIENT["Client Browser"]
        A[User Request]
    end

    subgraph SERVER["Static Server (EU)"]
        B[HTML/CSS/Assets]
    end

    subgraph LOGS["Server Logs"]
        C[IP Address<br/>Timestamp<br/>Requested Path]
    end

    A -->|HTTPS| B
    B -->|Response| A
    A -.->|Standard HTTP Logs| C

    style LOGS fill:#fff3cd,stroke:#856404
```

Die Website sammelt keine Nutzerdaten über Standard-HTTP-Server-Logs hinaus: keine Cookies, keine Analytics, keine Third-Party-Tracker, keine serverseitige Formularverarbeitung (Kontakt läuft über `mailto:`-Links). Details: `/datenschutz/`.

Cookiefrei heißt aber nicht automatisch datenschutzkonform (`guidelines.md` §14.11):

- **Server-Logs:** IP-Adresse, Zeitpunkt, Pfad und User-Agent sind personenbezogene Daten. Speicherdauer und eine Kürzung oder Anonymisierung der IP-Adressen hängen vom Hosting-Anbieter ab und sind noch offen (siehe [OFFENE-PUNKTE.md](./OFFENE-PUNKTE.md#speicherdauer-und-anonymisierung-der-server-logs)). Danach müssen sie in `src/content/seiten/datenschutz.md` stehen.
- **Externe Ressourcen und Einbettungen:** Die Seite lädt beim Aufruf nichts von fremden Servern, die CSP erzwingt das. Videos, Karten oder Social-Media-Beiträge werden verlinkt statt eingebettet.
- **Zwei-Klick-Video:** Einzige Ausnahme ist der Dokumentarfilm am Ende der Startseite (`src/components/content/VideoConsent.astro`, `public/scripts/video-consent.js`). Erst nach einem Klick auf das selbst gehostete Vorschaubild lädt der Browser den Player von Odysee (USA). Dabei gehen IP-Adresse, Browserangaben und die Domain der Seite an Odysee. Der Player lädt seinerseits Google Tag Manager, Google Analytics, DoubleClick und Sentry (geprüft am 2026-11-10). Die CSP erlaubt dafür nur `frame-src https://odysee.com`. Gespeichert wird nichts. Beschrieben in der Datenschutzerklärung, Abschnitt 5.
- **Redaktionsoberfläche:** Das CMS setzt für den Login ein Sitzungs-Cookie, nur für die Redaktion. Payload selbst verschickt keine Mails (kein E-Mail-Adapter). Nur der Rebuild-Webhook schickt bei einem Fehlschlag eine Mail, über einen SMTP-Anbieter, der noch auszuwählen ist.
- **Neue Datenverarbeitung** wird vor dem Einsatz hier und in der Datenschutzerklärung nachgezogen.

## Verzeichnisstruktur

```
SAR2.0/
├── src/
│   ├── content.config.ts     # Schema aller Collections (einzige Quelle)
│   ├── content/              # Markdown-Collections, _fixtures/ für Beiträge und Termine ohne CMS
│   ├── data/                 # Feste Daten mit einer einzigen Quelle (z. B. aufrufe.ts)
│   ├── lib/                  # payload-loader.ts, termine.ts
│   ├── pages/                # Datei-basiertes Routing
│   ├── layouts/              # siehe „Layouts und Komponenten“
│   ├── components/           # global/, ui/, content/
│   └── styles/global.css     # Tailwind-Direktiven und Design-Tokens als CSS-Variablen
├── public/                   # Schriften, Bilder, scripts/ (alle Seitenskripte)
├── scripts/                  # Prüfskripte check-*.mjs, lib/regelwerk.mjs, regel-ausnahmen.json, Hilfsskripte
├── deploy/                   # Vorlagen für Caddy und nginx
├── cms/                      # Payload CMS 3 + PostgreSQL, eigenständiges npm-Projekt
├── docs/                     # Diese Dokumentation
├── tools/                    # scraper.py (einmaliges Migrationswerkzeug)
├── stoppramstein_content/    # Migrierte WordPress-Inhalte, nur lesen
├── astro.config.mjs, tailwind.config.mjs, tsconfig.json
└── guidelines.md, CLAUDE.md  # Projektregeln
```

Erzeugt und nicht im Repository: `dist/` (Build), `public/media/cms/` (beim Build heruntergeladene CMS-Bilder), `node_modules/`.

## CMS-Integration (Payload CMS 3)

`cms/` ist ein vollständig eigenständiges npm-Projekt (eigene `package.json`/`package-lock.json`, **kein** npm-Workspace mit dem Astro-Root) — Astro- und Payload-Abhängigkeiten werden bewusst getrennt aktualisiert. Der Astro-Root bekommt dadurch nie ein Payload-Paket als Abhängigkeit. Aufbau, Setup, Umgebungsvariablen und Datenmodell im Detail: [`cms/README.md`](../cms/README.md).

**Datenmodell (M2, M5, M6):** Rollen `autor` (eigene Entwürfe) / `redaktion` (freigeben, veröffentlichen) / `admin` auf der `users`-Collection. Redaktioneller Status `entwurf → zur_freigabe → veroeffentlicht` als eigenes Feld (Payloads natives `drafts`/`versions` läuft zusätzlich als Revisionssicherung, ersetzt aber nicht den 3-stufigen Freigabeprozess). `beitraege.verknuepfterTermin` (relationship) und `termine.verknuepfteBeitraege` (join-Feld, spiegelt automatisch) bilden die Beitrag↔Termin-Verknüpfung aus M6 — gepflegt wird nur die Beitragsseite.

**Rich Text (M3):** Lexical (Payloads eingebauter Rich-Text-Editor) mit bewusster Feature-Allowlist (Überschriften, Listen, Links, Zitate, Bilder) — **keine** HTML-Block-/Embed-Features, damit strukturell kein `<script>`/Inline-HTML eingeschleust werden kann. Konvertierung zu HTML passiert server-seitig in `cms/` (`lexicalToHtml.ts`, per `afterRead`-Hook als `renderedHtml`-Feld); der Astro-Loader konsumiert nur den fertigen String.

**Bilder (M4, CSP):** Die Produktions-CSP ist `img-src 'self' data:` — Bilder dürfen also nicht direkt von der CMS-Domain eingebunden werden. `payload-loader.ts` lädt referenzierte Medien deshalb **während des Builds** herunter nach `public/media/cms/` und verweist im Content-Layer-Datensatz auf den lokalen Pfad. Bilder funktionieren dadurch auch, wenn das CMS nach dem Build offline ist.

**Astro-Anbindung:** `src/lib/payload-loader.ts` fetcht bei gesetztem `PAYLOAD_URL` live von Payloads REST-API (nur `freigabeStatus: veroeffentlicht`, `publishedAt <= jetzt`) — Nichterreichbarkeit lässt den Build laut fehlschlagen. Unabhängig vom Filter des Loaders erzwingt die API selbst für anonyme und API-Key-Zugriffe `freigabeStatus = veroeffentlicht` **und** `_status = published` (`cms/src/access/readPublishedOrSession.ts`) — der Build kann also auch mit geänderter Query keine Entwürfe erhalten. Bilder lädt der Loader mit dem API-Key herunter, weil die Mediathek anonym gesperrt ist. Ohne `PAYLOAD_URL` (lokal ohne laufendes `cms/`, und in CI) wird stattdessen `src/content/_fixtures/{beitraege,termine}.json` gelesen, damit `npm run verify` auch ohne Docker/Postgres lauffähig bleibt.

**Redaktionelle Vorschau — Grenze zur öffentlichen Seite:** Beiträge und Termine haben in der Admin-Oberfläche einen Vorschau-Knopf (`collection.admin.preview`), der auf eine eigene Admin-Route `redaktion.stoppramstein.de/admin/vorschau/:collection/:id` zeigt (`cms/src/components/VorschauView.tsx`, registriert über `admin.components.views`). Diese Ansicht liest das Dokument per Local API **inklusive Entwurfsstand** (`draft: true`) und rendert es in einem schlichten Artikel-/Event-Layout, das Typografie und Abstände der öffentlichen Seite grob nachbildet.

Die Grenze ist strikt: stoppramstein.de bleibt `output: 'static'` und sieht Entwürfe **nie**. Es gibt keine öffentliche Vorschau-URL, keinen Astro-Adapter, keinen Server-Mode, kein Preview-Cookie und keinen Entwurfs-Pfad in `payload-loader.ts` — der Loader fragt weiterhin ausschließlich `freigabeStatus: veroeffentlicht` ab. Die Vorschau existiert vollständig innerhalb von `cms/` und verlangt eine Anmeldung.

> ⚠️ **Sicherheitsrelevant, mit Payload 3 verifiziert (bei Einführung der Vorschau):** Payload hängt Custom-Admin-Views **nicht** automatisch hinter den Login-Redirect — `isCustomAdminView` in `@payloadcms/next` nimmt jede unter `admin.components.views` registrierte Route ausdrücklich von der Auth-Prüfung aus. `VorschauView.tsx` prüft `req.user` deshalb selbst und zeigt ohne Session die Nicht-gefunden-Seite statt des Entwurfsinhalts; der Aufruf eines fremden Dokuments mit der Rolle Autor endet in einem echten HTTP 404. Wer künftig weitere Custom-Views ergänzt, muss diese Prüfung ebenfalls selbst mitbringen.

**Versionsrechte:** `versions.drafts` läuft auf beiden CMS-Collections. Wer welche Version lesen und zurückholen darf, regeln `cms/src/access/canReadVersions.ts` (gebunden an `access.readVersions`) und der `beforeChange`-Hook `cms/src/hooks/restrictVersionRestore.ts`. Der Hook ist nötig, weil Payload kein eigenes Zugriffsrecht fürs Wiederherstellen kennt: die `restoreVersion`-Operation prüft nur `access.update`. Details siehe [`cms/README.md`](../cms/README.md).

**Automatischer Rebuild (M9) und Backups (M10):** siehe [DEPLOYMENT.md](./DEPLOYMENT.md).

## Migrationswerkzeug

`tools/scraper.py` extrahiert Inhalte von der alten WordPress-Seite nach `stoppramstein_content/`. Einmaliges Werkzeug, nicht Teil des Build-Prozesses. Ausführung: `cd tools && pip install -r requirements.txt && python scraper.py`.
