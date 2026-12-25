# Offene Punkte (Technik und Betrieb)

Was technisch oder organisatorisch noch offen ist, bevor die Seite mit der Redaktionsoberfläche produktiv gehen kann. Erledigtes steht im [Änderungsprotokoll](./AENDERUNGSPROTOKOLL.md), Redaktionelles in [`REDAKTION-TODO.md`](./REDAKTION-TODO.md).

Stand: 2026-12-17

## Stand der Anforderungen (M1–M10, S1–S4)

Abgleich mit der Muss-/Soll-Anforderungsliste des Referenz-CMS-Lastenhefts.

| # | Anforderung | Status |
|---|---|---|
| M1 | Login E-Mail/Passwort, ohne Git/GitHub | ✅ Erledigt (`cms/src/collections/Users.ts`) |
| M2 | Rollen Autor/Redaktion/Admin | ✅ Erledigt (Leserechte am 2026-09-18 korrigiert, siehe Änderungsprotokoll) |
| M3 | Deutsche UI + Rich-Text-Editor | ✅ Erledigt (`cms/src/payload.config.ts` i18n, `cms/src/lib/editorConfig.ts`) |
| M4 | Bild/PDF-Upload, Verkleinerung, Pflicht-Alt-Text | ✅ Erledigt (Größenvarianten als WebP) |
| M5 | Entwurf→Freigabe→Veröffentlichung + zeitgesteuert | ⚠️ Umgesetzt, aber mit zwei [Freigabe-Lücken](#freigabe-lücken-im-cms) (`freigabeStatus`, `cms/src/jobs/schedulePublish.ts`) |
| M6 | Beitrag/Termin mit festen Feldern + Verknüpfung | ⚠️ Teilweise: Das Titelbild erscheint nur als `og:image`, nicht im Artikel ([Titelbild im Artikel anzeigen](#titelbild-im-artikel-anzeigen)) |
| M7 | Statische, cookiefreie Seite, kein React, CSP `script-src 'self'` | ⚠️ Teilweise: Vorlagen für Caddy und nginx liegen im Repo, ausrollbar erst nach der [Hosting-Entscheidung](#hosting-und-webserver) |
| M8 | EU-Hosting, keine Daten an US-Dienste | ⚠️ Teilweise: [Hosting](#hosting-und-webserver) und [Mailversand](#mailversand-für-cms-und-rebuild-webhook) offen |
| M9 | Änderungen innerhalb weniger Minuten live | ❌ Umgesetzt, im Container aber nicht funktionsfähig ([Rebuild-Webhook](#rebuild-webhook-im-container-nicht-funktionsfähig)) |
| M10 | Tägliche Backups, dokumentierte Wiederherstellung, Export als MD/JSON | ⏸ Zurückgestellt bis zum Hosting. Export geprüft. Backup ungetestet, erzeugt vermutlich [leere Datenbank-Dumps](#backup-erzeugt-vermutlich-leere-datenbank-dumps); Wiederherstellung nicht beschrieben; [Offsite-Anbieter](#offsite-backup) offen |
| S1 | Vorschau vor Veröffentlichung | ✅ Erledigt (`cms/src/components/VorschauView.tsx`) |
| S2 | Versionsverlauf mit Wiederherstellung | ✅ Erledigt (`versions.maxPerDoc`, `cms/src/hooks/restrictVersionRestore.ts`) |
| S3 | Redaktions-Übersicht | ✅ Erledigt (`cms/src/components/RedaktionsUebersicht.tsx`) |
| S4 | Pflege durch Docker-Einsteiger ohne Framework-Tiefe | ✅ Erledigt (Datenbank-Migrationen laufen beim Containerstart, im Container geprüft) |

## Entscheidungen des Betreibers

### Öffentliche Domain zeigt auf die noindex-Vorschau

Seit dem Umzug leitet `stoppramstein.de` (auch `www`) per 302 auf die Team-Vorschau `stoppramstein.statichost.page` um, damit die Seite überhaupt online ist ([`DEPLOYMENT.md`](./DEPLOYMENT.md#betriebsstand)). Die Vorschau sendet absichtlich `X-Robots-Tag: noindex, nofollow` (`scripts/write-preview-headers.mjs`). Folge: Suchmaschinen nehmen die öffentliche Seite nicht auf bzw. entfernen sie. Außerdem ist die Vorschau ohne Anmeldung erreichbar (geprüft am 2026-12-17).

Zu entscheiden:

1. **Eigene Produktions-Site bei statichost.eu bis zum endgültigen Hosting:** zweiter Build ohne `X-Robots-Tag`, aber mit CSP und Sicherheits-Headern. Dazu braucht es einen zweiten Modus in `scripts/write-preview-headers.mjs` und eine zweite Site bei statichost.eu. Die Domain zeigt dann dorthin, die Vorschau bleibt `noindex`. Änderung an Deployment-Konfiguration und Domain, nur mit Freigabe.
2. **So lassen, bis das endgültige Hosting steht.** Die Seite bleibt bis dahin nicht indexiert.

Unabhängig davon: Soll die Vorschau einen Passwortschutz bekommen (Einstellung bei statichost.eu)?

### Hosting und Webserver

Welcher Hosting-Anbieter und welcher Webserver (Caddy oder nginx) produktiv laufen, ist offen. Erst danach lässt sich die passende Vorlage aus `deploy/` mit echter Domain und TLS ausrollen, und erst dann sendet der Server den CSP-Header `script-src 'self'` (M7). Anleitung: [`DEPLOYMENT.md`](./DEPLOYMENT.md).

### Mailversand für CMS und Rebuild-Webhook

Payload hat keinen E-Mail-Adapter (`cms/src/payload.config.ts`). „Passwort vergessen?“ verschickt deshalb keine Mail; Admin setzt Passwörter von Hand (so steht es in `docs/INHALTE-PFLEGEN.md`). `SMTP_*` aus `cms/.env.example` nutzt nur der Rebuild-Webhook für Fehlermeldungen. Zu entscheiden: ein DSGVO-konformer Versanddienst in der EU (M8) und ob Payload Mails verschicken soll; das bräuchte zusätzlich den Payload-Adapter `@payloadcms/email-nodemailer` als neue Abhängigkeit.

### Offsite-Backup

Zurückgestellt bis zum Hosting, wie das ganze Backup. `cms/backup/backup.sh` kopiert die Archive per `rclone`, sobald `OFFSITE_RCLONE_REMOTE` und `secrets/rclone.conf` gesetzt sind. Offen ist, welcher zweite, räumlich getrennte Anbieter in der EU genutzt wird. Vorher müssen die beiden Backup-Punkte unten behoben und eine Wiederherstellung einmal real durchgespielt sein.

### Meldeweg für Sicherheitsvorfälle

`guidelines.md` §14.10 beschreibt den Ablauf bei Sicherheitsvorfällen, aber nicht, wohin eine Meldung geht. Zu entscheiden ist ein vertraulicher Meldeweg, z. B. GitHub Private Vulnerability Reporting (in den Repo-Einstellungen einzuschalten) oder eine eigene Kontaktadresse, außerdem wer Meldungen bearbeitet. Danach eine `SECURITY.md` im Repo-Wurzelverzeichnis anlegen und in §14.10 verlinken.

### Speicherdauer und Anonymisierung der Server-Logs

Hängt an der [Hosting-Entscheidung](#hosting-und-webserver). Festzulegen sind die Speicherdauer der Zugriffs- und Fehlerlogs und ob IP-Adressen gekürzt oder anonymisiert werden (`guidelines.md` §14.11). Danach den Platzhalter in `src/content/seiten/datenschutz.md` („[Bitte ergänzen]: Name des Hosting-Anbieters und Speicherdauer der Server-Logs“) füllen und die Log-Einstellung in die Vorlagen unter `deploy/` übernehmen.

## Offene technische Punkte

### Befristete Regel-Ausnahmen (Audit 2026-12)

`scripts/regel-ausnahmen.json` nimmt die folgenden bekannten Verstöße von den automatischen Prüfungen aus (`guidelines.md` §12.3). Jedes Paket des Audit-Plans entfernt seine Ausnahmen; eine Ausnahme, die nichts mehr unterdrückt, lässt `npm run verify` scheitern.

- **Audit-Paket P4: Startseite ohne h1.** `/` hat keine Hauptüberschrift (§8.2).
- **Audit-Paket P4: Karussell ohne reduzierte Bewegung.** `public/scripts/homepage.js` wechselt Slides per `setInterval` auch bei `prefers-reduced-motion` und hat keinen Pause-Knopf (§7.3, §8.6). Autoplay bleibt; ergänzt werden Pause/Play, Pause bei Fokus und kein Autoplay bei reduzierter Bewegung.
- **Audit-Paket P4: Button-Überschreibungen mit `!`.** `src/pages/mitmachen/index.astro` überschreibt zwei Buttons mit Tailwind-`!`-Klassen (§7.4). Abhilfe: passende Varianten in `src/components/ui/Button.astro`.
- **Audit-Paket P5: Pagefind auf jeder Seite.** `pagefind-ui.js` (rund 125 KB) wird auf jeder Seite synchron geladen, aber nie eingebunden (§9.4). Die Suche zieht auf eine eigene Seite `/suche/`.
- **Audit-Paket P6: Bildmaße und Bildformate.** Neun Bilder ohne `width`/`height` (§9.1), ein JPG über 200 KB ohne WebP/AVIF (§9.2). Abhilfe mit dem vorhandenen `sharp`.
- **Audit-Paket P6: Kernargument-Übersicht ohne Quelle.** `src/content/warum-ramstein/index.md` hat keine Quellen (§4.2), wird aber nirgends gerendert. Inhalt mit `src/pages/warum-ramstein/index.astro` abgleichen, dann entfernen oder rendern.
- **Betreiberentscheidung: Platzhalter in der Datenschutzerklärung.** `/datenschutz/` zeigt zweimal „[Bitte ergänzen]“ (§4.4), bis Hosting-Anbieter und Speicherdauer der Logs feststehen (siehe [Speicherdauer und Anonymisierung der Server-Logs](#speicherdauer-und-anonymisierung-der-server-logs)).

### Freigabe-Lücken im CMS

Audit-Paket P1, vom Betreiber zur Behebung freigegeben:

- **Anlegen:** Das Statusfeld (`cms/src/fields/statusField.ts`) hat nur `access.update`, kein `access.create`. Mit der Rolle Autor lässt sich ein Beitrag direkt als „Veröffentlicht“ anlegen.
- **Zeitsteuerung:** `publishAt` ist für alle Rollen schreibbar, und „Zur Freigabe“ setzt Autor selbst. `cms/src/jobs/schedulePublish.ts` veröffentlicht danach ohne Prüfung.
- **Build-Nutzer:** Der API-Key des Astro-Builds gehört einem Nutzer mit Rolle Autor. Er kann damit auch anlegen und hochladen, wegen der ersten Lücke sogar veröffentlicht.

Bewusst offen bleibt (Betreiberentscheidung): Autor korrigiert eigene veröffentlichte Beiträge ohne erneute Freigabe. Bis P1 regelt `docs/INHALTE-PFLEGEN.md` die beiden Lücken als Anweisung.

Ebenfalls P1: Der Slug ist auch nach der Veröffentlichung frei änderbar; das bricht veröffentlichte Adressen (`guidelines.md` §17.8).

### Statusänderung zählt erst nach „Änderungen veröffentlichen“

Beim Speichern als Entwurf (auch Autosave) schreibt Payload nur eine Version, den Hauptdatensatz nur bei „Änderungen veröffentlichen“ (Update-Operation im Payload-Quelltext). Redaktions-Übersicht (`cms/src/components/uebersichtDaten.ts`) und Zeitsteuerung lesen den Hauptdatensatz. Ein auf „Zur Freigabe“ gestellter, nur automatisch gespeicherter Beitrag erscheint deshalb nicht unter „Warten auf Freigabe“, und eine nur so eingetragene Veröffentlichungszeit greift nicht. *Aus dem Quelltext abgeleitet, nicht in der Oberfläche geprüft.* `docs/INHALTE-PFLEGEN.md` verlangt deshalb nach jeder Statusänderung den Klick. Ob Übersicht und Job stattdessen den Entwurfsstand lesen sollen (`draft: true`), ist mit P1 zu entscheiden; beim Job hieße das, auch ungeprüfte Entwurfsstände zu veröffentlichen.

### CMS-Felder ohne Wirkung auf der Website

- **Kategorie** (Nachricht/Analyse) ist Pflicht, wird aber nirgends ausgewertet; alle Beiträge erscheinen unter `/analysen/`.
- **Verwandte Beiträge** (`relatedSlugs`) wird geladen und an `src/layouts/ArticleLayout.astro` übergeben, dort aber nicht angezeigt.
- **Titelbild:** siehe [Titelbild im Artikel anzeigen](#titelbild-im-artikel-anzeigen).

Ob die Felder angezeigt oder entfernt werden, entscheidet die Redaktion ([`REDAKTION-TODO.md`](./REDAKTION-TODO.md#offene-entscheidungen)). Umsetzung danach in Audit-Paket P4 oder P6.

### Weiterleitungen für alte URLs fehlen

`guidelines.md` §17.8 verlangt, dass alte URLs erhalten bleiben. Es gibt aber weder eine Weiterleitungstabelle noch eine Umleitung von `www.stoppramstein.de` auf `stoppramstein.de` (`astro.config.mjs`: `site: 'https://stoppramstein.de'`, die alte Seite lief unter `www`). Beides fehlt in `deploy/Caddyfile.example` und `deploy/nginx.conf.example`.

Bisher bekannt sind nur die 21 migrierten Seiten aus den Zeilen „Original URL“ in `stoppramstein_content/`. Vorschlag für die Ziele:

| Alte URL | Vorgeschlagenes Ziel | Anmerkung |
|---|---|---|
| `/`, `/fakten/`, `/presse/`, `/kontakt/`, `/ueber-uns/`, `/impressum/` | gleicher Pfad | Nur die `www`-Umleitung nötig |
| `/warum-stopp-air-base-ramstein/` | `/warum-ramstein/` | |
| `/aufruf` | `/mitmachen/aufruf/` | |
| `/spenden/` | `/mitmachen/spenden/` | |
| `/werde-mitglied-foerderverein` | `/mitmachen/mitglied-werden/` | |
| `/hilf-uns-bei-der-organisation/` | `/mitmachen/ehrenamt/` | Inhalt verglichen (2026-12-22), Zusage „wir melden uns“ übernommen |
| `/der-griff-nach-groenland/` | `/analysen/der-griff-nach-groenland/` | Slug laut Fixture, im CMS prüfen |
| `/was-hat-der-us-voelkerrechtsbruch-gegenueber-venezuela-mit-der-air-base-ramstein-zu-tun/` | `/analysen/venezuela-ramstein/` | Slug laut Fixture, im CMS prüfen |
| `/friedenswoche-2026-20-bis-28-juni/`, `/event/friedenswoche-2026-20-bis-28-juni/` | `/aktionen/friedenswoche-2026/` | Slug laut Fixture, im CMS prüfen |
| `/event/` | `/aktionen/` | |
| `/aufruf-zur-demo-am-14-februar-2026-in-muenchen/`, `/nachrichten/`, `/newsletter`, `/infomaterial/`, `/impressionen-2025/` | offen | Entscheidung der Redaktion, siehe [`REDAKTION-TODO.md`](./REDAKTION-TODO.md) |

**Vollständiges Inventar steht aus.** Die alte WordPress-Seite ist nicht mehr per URL erreichbar. Ihre Daten liegen aber noch auf dem alten Strato-Webspace: `wordpress_backup.zip` (Oktober 2026) und der Datenbank-Dump `ramstein.sql` (Februar 2022). Daraus sind noch zu ermitteln:

- alle veröffentlichten Seiten, Beiträge und Events (`wp_posts`)
- die Permalink-Struktur (`wp_options`)
- Kategorie- und Schlagwort-Archive
- vorhandene Weiterleitungen (`.htaccess`, ggf. Redirect-Plugin)
- alle hochgeladenen Dateien unter `/wp-content/uploads/…`, z. B. PDFs, auf die von außen verlinkt wird

Personenbezogene Daten aus dem Dump (Nutzer, Kommentare, E-Mail- und IP-Adressen) werden dafür nicht gebraucht und nicht ins Repo übernommen. Ergebnis: eine eigene Datei `docs/WEITERLEITUNGEN.md`, die diese Tabelle ersetzt. Zu prüfen ist außerdem, ob Caddy fehlende Schrägstriche selbst per Weiterleitung ergänzt. Die nginx-Vorlage hat dafür eine eigene Regel.

### Automatisierte Tests: Playwright und axe-core fehlen

`guidelines.md` §18.1 sieht funktionale Tests (Playwright), automatische Accessibility-Prüfungen (axe-core) und Screenshot-Vergleiche bei 390, 768 und 1280 px vor. Nichts davon ist eingerichtet. Zu tun:

- `@playwright/test` und `@axe-core/playwright` als devDependencies, exakt gepinnt (§2.2).
- Tests gegen `npm run preview`: Navigation inkl. mobilem Menü, Suche, 404-Seite, axe-core auf allen Seiten.
- Einen CI-Job in `.github/workflows/ci.yml` für Funktions- und Accessibility-Tests. Screenshots bleiben lokal.
- Die Befehle in `README.md`, „Befehle“, und in §18.1 eintragen.

### SEO-Metadaten unvollständig

Lücken gegenüber `guidelines.md` §17:

- `og:type` ist in `src/layouts/BaseLayout.astro` immer `website`, auch bei Artikeln und Analysen (Soll: `article` mit Veröffentlichungsdatum).
- Es gibt keine strukturierten Daten (JSON-LD für `Organization`, `Article`, `Event`).
- Die Sitemap filtert Seiten mit `noIndex` nicht heraus (`astro.config.mjs`, kein `filter`). Bisher setzt nur die 404-Seite `noIndex`, die nicht in der Sitemap steht; `npm run check-dist` meldet jede `noIndex`-Seite in der Sitemap (§17.3).

### HSTS und Permissions-Policy fehlen in den Header-Vorlagen

`deploy/Caddyfile.example`, `deploy/nginx.conf.example` und `scripts/write-preview-headers.mjs` setzen CSP, `X-Content-Type-Options`, `X-Frame-Options` und `Referrer-Policy`. `Strict-Transport-Security` und `Permissions-Policy` fehlen (`guidelines.md` §14.9). HSTS erst setzen, wenn TLS auf der endgültigen Domain stabil läuft, weil Browser es sich merken.

### Backup erzeugt vermutlich leere Datenbank-Dumps

`cms/backup/backup.sh:11` ruft `pg_dump -h postgres -U payload payload | gzip` ohne Passwort auf. `cms/.env.example` enthält nur `DATABASE_URI`, kein `PGPASSWORD`. Ohne Passwort scheitert `pg_dump`. Weil `set -o pipefail` fehlt, endet die Pipeline trotzdem mit Erfolg (Exit-Code von `gzip`), und es entsteht eine leere `db-*.sql.gz`. *Ergibt sich aus dem Code, nicht im Container geprüft.* Naheliegender Fix: `pg_dump "$DATABASE_URI"` und `set -o pipefail`. Das setzt voraus, dass der Cron-Job die Umgebung sieht (nächster Punkt).

### Offsite-Kopie läuft vermutlich nie

Der Backup-Container startet `crond` (dcron) mit `cms/backup/crontab`. Cron-Jobs erben die Umgebungsvariablen des Containers in der Regel nicht. Dann ist `OFFSITE_RCLONE_REMOTE` (aus `env_file: .env`) im Job leer, und `backup.sh` überspringt die Offsite-Kopie mit „Keine Offsite-Kopie konfiguriert“. *Nicht verifiziert.* Abhilfe wäre ein Cron, der die Umgebung weitergibt (z. B. supercronic, das auch ohne root läuft und damit den Semgrep-Fund zum Backup-Dockerfile behebt).

### Rebuild-Webhook im Container nicht funktionsfähig

Audit-Paket P2. *Aus Code und Compose-Datei abgeleitet, nicht im Container geprüft.*

- `cms/webhook/rebuild-server.mjs` verschiebt `dist/` mit `rename()` von `/site/dist` nach `/releases/<Zeitstempel>`. Laut `cms/docker-compose.yml` ist `/site` ein Bind-Mount und `/releases` ein eigenes Volume. `rename()` funktioniert unter Linux nicht über Mounts hinweg (`EXDEV`): Der Build liefe durch, die neue Fassung ginge nie online.
- Der Dienst `rebuild-webhook` bekommt kein `PAYLOAD_URL`. Der Build nähme die Fixtures statt der CMS-Inhalte.
- Der Symlink `current` liegt im Volume `releases`, die Webserver-Vorlagen liefern `/var/www/stoppramstein` aus.
- Löschen löst keinen Rebuild aus (`triggerRebuild` hängt nur an `afterChange`). Ein gelöschter Beitrag bliebe bis zum nächsten Build online. `docs/INHALTE-PFLEGEN.md` sagt deshalb: zurückziehen statt löschen.
- Ein Upload von Hand ohne `PAYLOAD_URL` ersetzt CMS-Inhalte durch die Fixtures (in `docs/DEPLOYMENT.md` beschrieben).

### Zurückgestellte Semgrep-Findings in cms

GitHub Code Scanning zeigt vier Funde in `cms/`, die bewusst noch offen sind:

- `cms/backup/Dockerfile` und `cms/webhook/Dockerfile`: Container laufen als root (kein `USER`). Für den Webhook muss dann der Bind-Mount `../:/site` für UID 1000 beschreibbar sein.
- `cms/webhook/rebuild-server.mjs:43`, `spawn` mit `shell`: Fehlalarm. Die Shell ist nur unter Windows aktiv, die Argumente sind feste Literale.
- `cms/src/components/VorschauView.tsx:234`, `dangerouslySetInnerHTML`: Fehlalarm. Payload escaped Text (`escapeHTML`) und bereinigt Link-URLs (`sanitizeUrl`), der Editor lässt kein HTML zu (`cms/src/lib/editorConfig.ts`).

Die Alerts #5–#7 zu `scripts/check-links.mjs` sind mit dessen Ersatz durch `scripts/check-dist.mjs` geschlossen. Alert #16 (`path-join-resolve-traversal` in `scripts/lib/regelwerk.mjs`) entstand dabei, weil GitHub den `nosemgrep`-Kommentar nicht berücksichtigt. `repoPath()` normalisiert Pfade inzwischen ohne `path.resolve`; der Alert sollte sich beim nächsten Scan von `master` schließen.

### Abhängigkeiten

- **Bekannte Sicherheitslücken (`npm audit`, Stand 2026-12-24):**
  - Root-Projekt: keine.
  - `cms/`: eine mittlere, `esbuild` ≤ 0.24.2 (GHSA-67mh-4wv8-2f99) über `drizzle-kit` → `@esbuild-kit/esm-loader`. Auch das neueste `drizzle-kit` hängt noch an diesem veralteten Paket. Die Lücke betrifft nur den Entwicklungsserver `esbuild serve`, den `drizzle-kit` nicht startet. Erledigt sich mit einem `drizzle-kit` ohne `@esbuild-kit`.
- **Overrides:** Wo das Elternpaket die reparierte Version einer indirekten Abhängigkeit nicht zulässt, erzwingt `overrides` sie (Begründung im Änderungsprotokoll, 2026-12-24). Bei jedem Update des Elternpakets prüfen, ob der Override noch nötig ist, und ihn dann entfernen:
  - `package.json`: `css-select` und `css-what` unter `svgo` (bis `svgo` selbst `css-select` 7 nutzt).
  - `cms/package.json`: `dompurify` (bis `monaco-editor` ≥ 3.5.2 verlangt), `happy-dom` (bis `@payloadcms/richtext-lexical` ein `@lexical/headless` mit `happy-dom` 21 nutzt).
- **Offene Dependabot-PRs:**
  - #17 Tailwind 4: Major-Update mit Migrationsaufwand. Tailwind 4 setzt Safari 16.4+, Chrome 111+ und Firefox 128+ voraus. Für `tailwindcss` selbst gibt es keinen Alert.
  - #19 TypeScript 7: Major-Update.
  - Bei beiden schlägt `npm run check-docs` fehl, bis die Hauptversion in der Doku nachgezogen ist (`guidelines.md` §2.2).
- **Payload-Pakete:** `payload` und alle `@payloadcms/*` brauchen dieselbe Version. Dependabot-Security-Updates heben nur Pakete mit Advisory. Wird der CI-Job „CMS“ bei so einem PR rot, die übrigen `@payloadcms/*` von Hand nachziehen.
- **Semgrep-Image:** `semgrep/semgrep:<version>@sha256:…` in `.github/workflows/security.yml` deckt Dependabot nicht ab. Es muss von Hand aktualisiert werden.

### Abstandssystem (Stufe 2 der Typografie)

Schriften, Textrollen und Zeilenlänge sind verbindlich (`guidelines.md` §7.5 bis §7.7). Die Abstände folgen noch keinem Raster: In Vorlagen kommen fast alle Tailwind-Stufen vor, in Style-Blöcken auch 2, 6, 10, 14 und 18 px. Geplant als eigener Pull Request: ein 8-px-Raster (4 px nur für feine Abstände), benannte Abstände für Seitenrand, Abschnitte, Blöcke, Karten und Titel sowie eine neue Regel für Abstände in `guidelines.md` mit Prüfung in `scripts/check-source.mjs`.

### Titelbild im Artikel anzeigen

Das Titelbild aus dem CMS liegt als `data.image` vor (`src/lib/payload-loader.ts`) und wird bisher nur als `ogImage` genutzt (`src/layouts/ArticleLayout.astro`). Sobald die Redaktion die Platzierung entschieden hat ([`REDAKTION-TODO.md`](./REDAKTION-TODO.md)), muss es im Layout gerendert werden.

### Fixture-Inhalte beim CMS-Start übernehmen

Solange das CMS nicht online ist, baut die Seite aus `src/content/_fixtures/` (heute zwei Beiträge, zwei Termine, darunter `friedenswelle-2026`). Neue Einträge kommen per Pull Request dazu (`CONTRIBUTING.md`). Nichts davon liest das CMS: `npm run seed` (`cms/scripts/seed-import.ts`) liest die früheren Ordner „analysen“ und „aktionen“ unter `src/content/`, die es nicht mehr gibt, und entfällt mit Audit-Paket P6. Jeder Fixture-Eintrag muss deshalb vor dem ersten Build mit `PAYLOAD_URL` im CMS angelegt werden, mit **demselben Slug**, sonst gibt seine Adresse 404. Vergangene Termine mit Status „Abgeschlossen“. Das Header-Bild der Friedenswelle hängt über den Slug an `src/data/termin-hero.ts` und muss nicht als Titelbild hochgeladen werden.

### Nicht automatisch getestet

- Der Payload-Loader mit echtem `PAYLOAD_URL`. CI und lokale Prüfungen nutzen die Fixtures unter `src/content/_fixtures/`.
- Das CMS gegen eine echte Datenbank (Migrationen, Admin-Oberfläche). Der CI-Job „CMS“ installiert, prüft Typen und baut, braucht aber keine Datenbank.
- Der Rebuild-Webhook und das Backup im Container.

### Screenshot in der Doku

`docs/screenshot.png` ist ein manueller Screenshot der Startseite (übernommen aus `screenshots/Screenshot 2026-09-16 182321.png`). Bei Layout-Änderungen an der Startseite aktualisieren.

## Bewusste Einschränkungen

Diese Punkte sind so gewollt oder vorerst hingenommen:

- **Migrationen nur im Docker-Image:** Die automatische Migration (`PAYLOAD_AUTO_MIGRATE=true`, `prodMigrations` in `cms/src/payload.config.ts`) läuft nur im Image. Trifft sie auf eine per Dev-„Push“ veränderte Datenbank (Markierung `dev`, `batch -1`), stellt Payload eine interaktive Rückfrage, und ohne Terminal hängt der Server. Produktiv daher nur eine frische oder ausschließlich per Migration gepflegte Datenbank verwenden (siehe [`cms/README.md`](../cms/README.md)).
- **Build-Nutzer liest mehr als nötig:** Der API-Key des Astro-Builds kann die komplette Medienliste (auch Metadaten reiner Entwurfsbilder) und die Nutzerliste lesen. Der Loader braucht davon nur Bilder veröffentlichter Dokumente und die Autorennamen. Eine feinere Regel wäre deutlich aufwendiger, der Key ist ein Server-Geheimnis.
- **Keine öffentliche Vorschau-URL:** Die Vorschau gibt es nur in der angemeldeten Redaktionsoberfläche. Ein teilbarer Link bräuchte SSR auf der öffentlichen Seite oder ein Token-Cookie, beides widerspricht der statischen, cookiefreien Architektur.
- **Vorschau nicht pixelgenau:** Header und Footer der öffentlichen Seite fehlen, und Fira Sans und Vollkorn sind in `cms/` nicht selbst gehostet (es greift die Ersatzschrift des Systems). Für Text, Bilder, Quellen und Verknüpfungen reicht das.
- **Medien ohne Versionen:** `Media` hat keine `versions`. Werden sie eingeschaltet, muss `canReadVersions` (oder eine Admin-Variante) auch dort an `access.readVersions` hängen.
- **Übersetzungsfehler in Payload:** Die deutsche Oberfläche zeigt in der Versionsliste „Sortieren nach {{label}}“, ein nicht aufgelöster Platzhalter in Payload selbst.
