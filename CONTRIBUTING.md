# Mitwirken

Schön, dass du bei der Website von „Stopp Air Base Ramstein“ mithelfen möchtest! Dieses Dokument richtet sich an alle Ehrenamtlichen — ganz gleich, ob du schon mit Astro/Tailwind gearbeitet hast oder zum ersten Mal hier bist. Es gibt für praktisch jede Art von Mitarbeit einen passenden, einfachen Einstieg, auch ganz ohne Programmierkenntnisse.

## Welcher Weg passt zu mir?

- Du möchtest **eine Nachricht, Analyse oder einen Termin veröffentlichen** (z. B. eine Ankündigung zur nächsten Aktion)? → Redaktionsoberfläche nutzen, siehe „Beiträge/Termine pflegen" unten. Kein Git, kein Code, keine technischen Vorkenntnisse nötig.
- Du möchtest **einen bestehenden Text ändern**, der nicht über die Redaktionsoberfläche läuft (z. B. eine Argumentseite unter „Warum Ramstein" oder eine Mitmachen-Seite)? → „Andere Inhalte ändern" unten. Braucht einen GitHub-Account, aber keine Programmierkenntnisse.
- Du möchtest **am Code der Website arbeiten** (Layout, Design, neue Funktionen)? → „Code ändern" unten. Setzt Grundkenntnisse in Astro/Tailwind bzw. TypeScript voraus.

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
- [`guidelines.md`](./guidelines.md) — ausführliche Projektregeln
- [`docs/INHALTE-PFLEGEN.md`](./docs/INHALTE-PFLEGEN.md) — falls du nur Inhalte (Texte, Artikel, Termine) bearbeitest, nicht Code

## Drei Arten von Beiträgen

### Beiträge/Termine pflegen (kein Git, kein Code)

Nachrichten, Analysen und Termine werden über die Redaktionsoberfläche (Payload CMS) unter `redaktion.stoppramstein.de` gepflegt — kein GitHub-Account, keine Pull Requests nötig. Siehe [`docs/INHALTE-PFLEGEN.md`](./docs/INHALTE-PFLEGEN.md), Teil B, für Login, Rich-Text-Editor und den Entwurf→Freigabe→Veröffentlichung-Ablauf.

### Andere Inhalte ändern (Git, aber kein Code)

Warum-Ramstein-Argumente, Mitmachen-Seiten und rechtliche Seiten bleiben Markdown-Dateien im Repo. Bearbeite die passende `.md`-Datei unter `src/content/<collection>/`. Siehe [`docs/INHALTE-PFLEGEN.md`](./docs/INHALTE-PFLEGEN.md), Teil A, für die Pflichtfelder pro Collection. Wichtig:
- Alle Fakten brauchen eine Quelle (`sources`-Feld) — keine Zahlen oder Aussagen erfinden.
- Unbelegte Aussagen in [`docs/REDAKTION-TODO.md`](./docs/REDAKTION-TODO.md) eintragen statt löschen oder frei erfinden.
- `stoppramstein_content/` ist nur Referenzmaterial (migrierte alte Seite) — dort nichts ändern.

### Code ändern

- Kein React/Vue/Preact, keine UI-Libraries (shadcn, radix, …), kein Tracking, keine externen CDNs, keine Cookies (siehe `CLAUDE.md`) — gilt für die öffentliche Astro-Seite. Das CMS in `cms/` ist ein eigenständiges, intern gehostetes Next.js/React-Projekt mit eigenen Regeln (siehe `docs/ARCHITEKTUR.md`).
- Farben/Abstände/Schriften über die bestehenden Tailwind-Tokens (`tailwind.config.mjs` → `src/styles/global.css`) verwenden, keine neuen willkürlichen Hex-Werte in Klassen wie `bg-[#...]`.
- Inline-`<script>`-Tags vermeiden (Production-CSP ist `script-src 'self'`).
- Kein Roh-HTML per `set:html` aus neuen Quellen ohne Begründung im PR, keine Geheimnisse im Repo (`guidelines.md` §14).
- Neue Seiten: erst Zweck, Zielgruppe, Navigation und URL klären, dann gestalten (`guidelines.md` §16).
- Veröffentlichte URLs nicht ändern. Wenn es doch sein muss, gehört eine 301-Weiterleitung in denselben PR (`guidelines.md` §17.8).

**Am CMS (`cms/`) arbeiten:** eigenes, von der Astro-Seite unabhängiges npm-Projekt.

```bash
cd cms
cp .env.example .env    # lokale Werte eintragen
npm install
docker compose up -d postgres   # nur die Datenbank lokal starten
npm run dev              # Payload-Admin unter http://localhost:3000/admin
```

Der Astro-Dev-Server (`npm run dev` im Root) braucht ein erreichbares Payload, um Beiträge/Termine live zu laden — ohne laufendes `cms/` fällt er automatisch auf eine committete Fixture zurück (`src/content/_fixtures/`), reicht für reine Frontend-Arbeit.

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
