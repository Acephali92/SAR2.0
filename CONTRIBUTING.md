# Mitwirken

Schön, dass du bei der Website von „Stopp Air Base Ramstein“ mithelfen möchtest! Dieses Dokument richtet sich an alle Ehrenamtlichen — ganz gleich, ob du schon mit Astro/Tailwind gearbeitet hast oder zum ersten Mal hier bist. Es gibt für praktisch jede Art von Mitarbeit einen passenden, einfachen Einstieg, auch ganz ohne Programmierkenntnisse.

## Welcher Weg passt zu mir?

- Du möchtest **eine Nachricht, Analyse oder einen Termin veröffentlichen**? → Redaktionsoberfläche, Anleitung in [`docs/INHALTE-PFLEGEN.md`](./docs/INHALTE-PFLEGEN.md). Kein Git, kein Code. Die Oberfläche ist noch nicht in Betrieb; bis dahin stellt das Technikteam Beiträge und Termine ein (siehe [Beiträge und Termine ohne CMS](#beiträge-und-termine-ohne-cms)).
- Du möchtest **eine feste Seite ändern** (Argumente unter „Warum Ramstein“, Mitmachen-Seiten, Impressum, Datenschutz …)? → [Feste Seiten ändern](#feste-seiten-ändern). Braucht einen GitHub-Account, aber keine Programmierkenntnisse.
- Du möchtest **am Code der Website arbeiten** (Layout, Design, neue Funktionen)? → [Code ändern](#code-ändern). Setzt Grundkenntnisse in Astro/Tailwind bzw. TypeScript voraus.

Im Zweifel: einfach fragen, wir helfen gerne beim Einordnen.

## Setup

```bash
git clone https://github.com/Acephali92/SAR2.0.git
cd SAR2.0
npm install
npm run dev
```

Dev-Server läuft unter `http://localhost:4321`. Voraussetzung: Node.js ≥ 22.23.4. Am einfachsten nimmst du die Version aus `.nvmrc`, mit nvm per `nvm use`.

## Bevor du beiträgst

Lies zuerst:
- [`CLAUDE.md`](./CLAUDE.md) — verbindliche Kurzregeln (Stack, Verbote, Content Security Policy)
- [`guidelines.md`](./guidelines.md) — alle Projektregeln, jede mit ihrer Prüfung

## Feste Seiten ändern

Argumente (`src/content/warum-ramstein/`), Mitmachen-Seiten (`src/content/mitmachen/`) und Seiten wie Impressum, Kontakt oder Datenschutz (`src/content/seiten/`) sind Markdown-Dateien im Repository. Jede beginnt mit einem Block aus Feldern (Frontmatter), darunter steht der Text.

1. Datei bearbeiten oder neu anlegen. Dateinamen in Kleinbuchstaben mit Bindestrichen, z. B. `src/content/warum-ramstein/<slug>.md`. Der Dateiname ist der letzte Teil der Adresse.
2. Welche Felder Pflicht sind und welche Werte erlaubt sind, steht nur an einer Stelle: im Schema in `src/content.config.ts`. Fehlt ein Pflichtfeld oder ist eine `description` länger als 160 Zeichen, bricht der Build mit einer Meldung ab, die Datei und Feld nennt.
3. `npm run dev` für die Vorschau, `npm run verify` vor dem Commit.
4. Pull Request stellen und Quellen für neue Fakten darin verlinken.

Quellen stehen im Feld `sources`. Bei den Argumenten unter „Warum Ramstein“ ist mindestens eine Pflicht (`guidelines.md` §4.2):

```yaml
sources:
  - label: "Urheber, Titel"
    url: "https://example.org/originalquelle"
```

Für Titel, Beschreibung, Belege, Linktexte, Gendersprache und Einbettungen gelten dieselben Schreibregeln wie im CMS ([`docs/INHALTE-PFLEGEN.md`](./docs/INHALTE-PFLEGEN.md), Abschnitt 6). Zusätzlich:

- Ist eine Aussage nicht belegbar, trage sie in [`docs/REDAKTION-TODO.md`](./docs/REDAKTION-TODO.md) ein, statt sie unbelegt zu veröffentlichen oder zu erfinden.
- Eine veröffentlichte Datei nicht umbenennen oder löschen, ohne im selben PR eine Weiterleitung einzurichten (`guidelines.md` §17.8).
- Die Mitgliedsseite ist eine Ausnahme: `src/pages/mitmachen/mitglied-werden.astro` hat eine eigene Gestaltung. Aus `src/content/mitmachen/mitglied-werden.md` kommen nur Titel, Beschreibung, `contactEmail` und der Abschnitt „Gut zu wissen“ (der Text unter dem Frontmatter). Alle übrigen Texte stehen oben in der `.astro`-Datei.
- `stoppramstein_content/` enthält die migrierten Inhalte der alten WordPress-Seite. Nur als Quelle lesen, nie verändern.

## Beiträge und Termine ohne CMS

Solange die Redaktionsoberfläche nicht in Betrieb ist, baut die Website Beiträge und Termine aus `src/content/_fixtures/beitraege.json` und `src/content/_fixtures/termine.json`. Neue Einträge dort folgen dem Format der vorhandenen und dem Schema in `src/content.config.ts`. Der Text steht als fertiges HTML im Feld `renderedHtml`; nur einfache Auszeichnung wie im CMS-Editor verwenden (Absätze, Zwischenüberschriften `h2`/`h3`, Listen, Zitate, Links, fett, kursiv), keine Skripte, Stile oder Einbettungen. Jeder Eintrag hier muss beim Start des CMS dort angelegt werden (siehe [`docs/OFFENE-PUNKTE.md`](./docs/OFFENE-PUNKTE.md#fixture-inhalte-beim-cms-start-übernehmen)).

## Code ändern

- Kein React/Vue/Preact, keine UI-Libraries (shadcn, radix, …), kein Tracking, keine externen CDNs, keine Cookies (siehe `CLAUDE.md`) — gilt für die öffentliche Astro-Seite. Das CMS in `cms/` ist ein eigenständiges, intern gehostetes Next.js/React-Projekt mit eigenen Regeln (siehe `docs/ARCHITEKTUR.md`).
- Farben nur über die Tailwind-Tokens (`tailwind.config.mjs` → `src/styles/global.css`), keine Farbwerte in Klassen wie `bg-[#...]` (`guidelines.md` §7.1).
- Inline-`<script>`-Tags vermeiden (Production-CSP ist `script-src 'self'`).
- `set:html` nur für eigene SVG-Konstanten und das HTML aus dem CMS (`guidelines.md` §14.7), keine Geheimnisse im Repo (§14.4).
- Neue Seiten: erst Zweck, Zielgruppe, Navigation und URL klären, dann gestalten (`guidelines.md` §16).
- Veröffentlichte URLs nicht ändern. Wenn es doch sein muss, gehört eine 301-Weiterleitung in denselben PR (`guidelines.md` §17.8).

**Am CMS (`cms/`) arbeiten:** eigenes, von der Astro-Seite unabhängiges npm-Projekt. Einrichtung und lokaler Start: [`cms/README.md`](./cms/README.md#schnellstart-lokale-entwicklung).

Der Astro-Dev-Server (`npm run dev` im Root) lädt Beiträge und Termine nur dann aus dem CMS, wenn `PAYLOAD_URL` und `PAYLOAD_API_TOKEN` gesetzt sind. Ohne `PAYLOAD_URL` nimmt er die Fixtures unter `src/content/_fixtures/`; das reicht für reine Frontend-Arbeit.

## Branch- und Commit-Konventionen

- Feature-Branches: `feat/<kurzname>`, `fix/<kurzname>`, `chore/<kurzname>`
- Commit-Messages im [Conventional-Commits](https://www.conventionalcommits.org/)-Format:

```
feat: add ArticleLayout with sidebar ToC
fix: correct font loading order
docs: update README with architecture section
chore: update dependencies
```

## Vor jedem Commit

```bash
npm run verify
```

Muss fehlerfrei durchlaufen. `verify` prüft Doku und Regelwerk (`check-docs`), Quelltext und Inhalte (`check-source`), Typen, den Build und die Build-Ausgabe (`check-dist`). Jede Meldung nennt die Regel (z. B. `§7.4`) und den Ort; die Regel steht unter derselben Nummer in [`guidelines.md`](./guidelines.md). Eine bewusste Ausnahme gehört mit Begründung in `scripts/regel-ausnahmen.json` (§12.3), nie in den Code.

## Pull Requests

- Kurze, klare Beschreibung: was wurde geändert und warum.
- Bei Content-PRs: Quellen für neue Fakten verlinken.
- Die automatischen Prüfungen (siehe unten) müssen grün sein. `master` ist per Ruleset geschützt: Gemergt wird nur über einen Pull Request, wenn „Verify“, „CMS“ und „Semgrep“ grün sind.
- Fertig ist ein PR erst, wenn er die Definition of Done erfüllt ([`guidelines.md`](./guidelines.md) §18.2). Dazu gehört, dass Barrierefreiheit und bestehende URLs nicht schlechter werden. Manuelle Prüfungen (z. B. Screenshots bei Layout-Änderungen) mit Ergebnis in der PR-Beschreibung nennen.

## Automatische Prüfungen

Bei jedem Push und Pull Request laufen:

- **Verify** (`.github/workflows/ci.yml`): `npm run verify` für die öffentliche Seite.
- **CMS** (`.github/workflows/ci.yml`): `npm ci`, `tsc --noEmit` und `next build` in `cms/`. Eine Datenbank wird dafür nicht gebraucht.
- **Audit** (`.github/workflows/ci.yml`): `npm audit` für Website und CMS über `scripts/check-audit.mjs`. Scheitert bei jeder hohen oder kritischen Sicherheitslücke ohne dokumentierte Ausnahme (`guidelines.md` §14.5).
- **Commits** (`.github/workflows/ci.yml`, nur bei Pull Requests): Commit-Nachrichten nach Conventional Commits (§13.1).
- **Semgrep** (`.github/workflows/security.yml`): Sicherheitsscan mit den Regelsätzen `p/default` und `p/secrets`, ohne Semgrep-Konto. Ein Pull Request scheitert nur, wenn er neue Findings bringt. Alle Ergebnisse erscheinen im Repo unter *Security → Code scanning*.

Dependabot (`.github/dependabot.yml`) schlägt Updates als Pull Requests vor:
- **Versions-Updates:** wöchentlich und gebündelt, frühestens 7 Tage nach einem Release. Major-Updates kommen als eigene PRs und brauchen meist eine Migration.
- **Sicherheitsupdates:** kommen sofort, für `cms/` ausschließlich diese.
- **Payload:** `payload` und alle `@payloadcms/*` müssen dieselbe Version haben. Wird der CMS-Check bei einem Dependabot-PR rot, die übrigen `@payloadcms/*` von Hand nachziehen.

Was davon automatisch läuft und was von Hand geprüft wird (Accessibility, Screenshots, Lighthouse, Security-Header), steht in [`guidelines.md`](./guidelines.md) §18.1.

Offene technische Punkte stehen in [`docs/OFFENE-PUNKTE.md`](./docs/OFFENE-PUNKTE.md), erledigte im [Änderungsprotokoll](./docs/AENDERUNGSPROTOKOLL.md).
