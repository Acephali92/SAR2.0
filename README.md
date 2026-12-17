# Stopp Air Base Ramstein

Statische Website der Friedensinitiative „Stopp Air Base Ramstein“ ([stoppramstein.de](https://stoppramstein.de)) — Dokumentationsarchiv und Kampagnenplattform für die Schließung der US Air Base Ramstein.

![Screenshot der Startseite](docs/screenshot.png)

![CI](https://github.com/Acephali92/SAR2.0/actions/workflows/ci.yml/badge.svg)
![Astro](https://img.shields.io/badge/Astro-BC52EE?style=flat-square&logo=astro&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?style=flat-square&logo=typescript&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-06B6D4?style=flat-square&logo=tailwindcss&logoColor=white)

## Status

Online als Team-Vorschau auf statichost.eu; `stoppramstein.de` leitet vorübergehend dorthin um. Die Vorschau ist für Suchmaschinen gesperrt (`noindex`). Enthalten sind die Argumente unter „Warum Ramstein“, Analysen, Aktionen, die Mitmach-Seiten (Spenden, Mitgliedschaft, Ehrenamt, Aufruf) sowie Fakten, Presse, Über uns, Kontakt, Impressum und Datenschutz. Beiträge und Termine kommen noch aus Fixture-Dateien im Repository, weil das CMS nicht gehostet ist. Details: [`docs/DEPLOYMENT.md`](docs/DEPLOYMENT.md#betriebsstand). Offene Punkte für die Redaktion: [`docs/REDAKTION-TODO.md`](docs/REDAKTION-TODO.md). Offene Punkte zu Technik und Betrieb: [`docs/OFFENE-PUNKTE.md`](docs/OFFENE-PUNKTE.md).

## Schnellstart

```bash
git clone https://github.com/Acephali92/SAR2.0.git
cd SAR2.0
npm install
npm run dev
```

Dev-Server: `http://localhost:4321`. Voraussetzung: Node.js ≥ 22.23.4 (empfohlen: die Version aus `.nvmrc`, mit nvm per `nvm use`).

## Befehle

| Befehl | Zweck |
|--------|-------|
| `npm run dev` | Entwicklungsserver |
| `npm run build` | Produktions-Build nach `dist/` (inkl. Pagefind-Suchindex) |
| `npm run preview` | Produktions-Build lokal ansehen |
| `npm run typecheck` | TypeScript-/Schema-Prüfung |
| `npm run check-docs` | Doku und Regelwerk prüfen: Versionen, Pfade, Befehle, Umgebungsvariablen, Regel ↔ Prüfung, Ausnahmen |
| `npm run check-source` | Quelltext, Inhalte und Konfiguration gegen `guidelines.md` prüfen |
| `npm run check-dist` | Build-Ausgabe prüfen: Links, CSP, SEO, statische Barrierefreiheit, Bilder, Skripte (nach `npm run build`) |
| `npm run check-audit` | Bekannte Sicherheitslücken in Website und CMS (braucht Netz, läuft in der CI) |
| `npm run verify` | check-docs + check-source + typecheck + build + check-dist — **vor jedem Commit ausführen** |

Jede Meldung der Prüfskripte nennt die Regel (z. B. `§7.4`) und den Ort. Die Regel steht unter derselben Nummer in [`guidelines.md`](guidelines.md); bewusste Ausnahmen nur in `scripts/regel-ausnahmen.json`.

## Stack

Astro 7.x (statische Ausgabe) · Tailwind CSS 3.x · Astro Content Collections mit Zod-Validierung · Pagefind-Suche · TypeScript (strict). Details: [`docs/ARCHITEKTUR.md`](docs/ARCHITEKTUR.md). Exakte Versionen stehen nur in `package.json`, siehe [`guidelines.md`](guidelines.md) §2.2.

Beiträge (Nachrichten/Analysen) und Termine sollen über eine selbst gehostete Redaktionsoberfläche gepflegt werden (Payload CMS 3 + PostgreSQL, eigenständiges Projekt in `cms/`, noch nicht in Betrieb). Sie fließen nur zur Build-Zeit in die statische Seite ein; die Website bleibt vollständig statisch und funktioniert auch bei einem CMS-Ausfall weiter. CMS-Befehle laufen in `cms/` bzw. mit `npm --prefix cms run <script>`, siehe [`cms/README.md`](cms/README.md#scripts).

## Dokumentation

| Dokument | Inhalt |
|----------|--------|
| [`CLAUDE.md`](CLAUDE.md) | Verbindliche Kurzregeln für Code-Änderungen (Stack, Verbote, CSP) |
| [`guidelines.md`](guidelines.md) | Alle Projektregeln, jede mit ihrer Prüfung |
| [`docs/ARCHITEKTUR.md`](docs/ARCHITEKTUR.md) | Datenfluss, Komponenten, Content-Schema, Verzeichnisstruktur (mit Diagrammen) |
| [`docs/DEPLOYMENT.md`](docs/DEPLOYMENT.md) | Betriebsstand, Build und Deploy, Team-Vorschau, CMS-Betrieb, Rebuild, Server-Vorlagen |
| [`docs/INHALTE-PFLEGEN.md`](docs/INHALTE-PFLEGEN.md) | Anleitung für alle, die Beiträge und Termine schreiben, prüfen und veröffentlichen |
| [`docs/REDAKTION-TODO.md`](docs/REDAKTION-TODO.md) | Für die Redaktion: unbelegte Aussagen, inhaltliche Lücken, offene redaktionelle Entscheidungen |
| [`docs/OFFENE-PUNKTE.md`](docs/OFFENE-PUNKTE.md) | Technik und Betrieb: Anforderungsstatus, Betreiber-Entscheidungen, offene technische Punkte, bewusste Einschränkungen |
| [`docs/AENDERUNGSPROTOKOLL.md`](docs/AENDERUNGSPROTOKOLL.md) | Erledigte Fehlerbehebungen, Sicherheitsfixes und Umbauten |
| [`CONTRIBUTING.md`](CONTRIBUTING.md) | Setup und Ablauf für Ehrenamtliche: feste Seiten ändern, Code ändern, Pull Requests |
| [`cms/README.md`](cms/README.md) | Redaktionsoberfläche (Payload CMS 3): lokales Setup, Datenmodell, Scripts, Troubleshooting |

## Lizenz / Kontakt

Kontakt: `info@stoppramstein.de`. Rechtliche Angaben: [`/impressum/`](https://stoppramstein.de/impressum/).
