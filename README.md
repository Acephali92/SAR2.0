# Stopp Air Base Ramstein

[![CI](https://github.com/Acephali92/SAR2.0/actions/workflows/ci.yml/badge.svg?branch=master)](https://github.com/Acephali92/SAR2.0/actions/workflows/ci.yml)
[![Security](https://github.com/Acephali92/SAR2.0/actions/workflows/security.yml/badge.svg?branch=master)](https://github.com/Acephali92/SAR2.0/actions/workflows/security.yml)

Neue Website der Friedensinitiative „Stopp Air Base Ramstein“. Sie sammelt belegte Argumente für die Schließung der US Air Base Ramstein, kündigt Aktionen an und zeigt Wege zum Mitmachen. Die Seite ist statisch, setzt keine Cookies und kommt ohne Tracking aus.

**Ansehen:** [stoppramstein.statichost.page](https://stoppramstein.statichost.page/)

![Startseite der Website](docs/screenshot.png)

## Status

Stand: Dezember 2026

| Bereich | Stand |
|---|---|
| Website | Online als Team-Vorschau, gebaut aus `master`. `stoppramstein.de` leitet vorübergehend dorthin um. |
| Suchmaschinen | Gesperrt (`noindex`), bis das endgültige Hosting feststeht. |
| Beiträge und Termine | Kommen aus Dateien im Repository (`src/content/_fixtures/`). |
| Redaktionsoberfläche (CMS) | Entwickelt in `cms/`, noch nicht in Betrieb. |
| Suche | Der Index wird gebaut, ein Suchfeld gibt es noch nicht. |

Einzelheiten: [Betriebsstand](docs/DEPLOYMENT.md#betriebsstand). Was noch fehlt: [offene Punkte zu Technik und Betrieb](docs/OFFENE-PUNKTE.md) und [offene Punkte der Redaktion](docs/REDAKTION-TODO.md).

## Was möchtest du tun?

| Ich möchte … | Hier geht es weiter |
|---|---|
| einen Beitrag oder Termin schreiben | [Beiträge und Termine pflegen](docs/INHALTE-PFLEGEN.md). Bis das CMS läuft, trägt das Technikteam die Texte ein: [so geht es](CONTRIBUTING.md#beiträge-und-termine-ohne-cms). |
| den Text einer festen Seite ändern | [Feste Seiten ändern](CONTRIBUTING.md#feste-seiten-ändern) |
| am Code arbeiten | [Schnellstart](#schnellstart), dann [Code ändern](CONTRIBUTING.md#code-ändern) und das [Regelwerk](guidelines.md) |
| verstehen, wie alles zusammenhängt | [Architektur](docs/ARCHITEKTUR.md) |
| die Seite veröffentlichen oder betreiben | [Deployment](docs/DEPLOYMENT.md) |
| am CMS arbeiten | [CMS-Anleitung](cms/README.md) |
| nachlesen, was sich geändert hat | [Änderungsprotokoll](docs/AENDERUNGSPROTOKOLL.md) |

KI-Assistenten lesen zuerst [`CLAUDE.md`](CLAUDE.md), die Kurzfassung des Regelwerks.

## Schnellstart

Voraussetzungen: Git und Node.js ≥ 22.23.4. Mit nvm wählt `nvm use` die passende Version aus `.nvmrc`.

```bash
git clone https://github.com/Acephali92/SAR2.0.git
cd SAR2.0
npm ci
npm run dev
```

Die Seite läuft dann unter `http://localhost:4321`. Ein CMS brauchst du dafür nicht: Die Meldung `PAYLOAD_URL nicht gesetzt` ist normal, Beiträge und Termine kommen aus den Dateien im Repository.

## Befehle

| Befehl | Zweck |
|--------|-------|
| `npm run dev` | Entwicklungsserver starten |
| `npm run build` | Seite nach `dist/` bauen, inklusive Suchindex |
| `npm run preview` | Gebaute Seite lokal ansehen |
| `npm run verify` | **Vor jedem Commit:** führt die nächsten vier Prüfungen und den Build aus |
| `npm run check-docs` | Doku gegen den Code prüfen: Versionen, Pfade, Befehle, Links, Regeln |
| `npm run check-source` | Quelltext, Inhalte und Konfiguration gegen das Regelwerk prüfen |
| `npm run typecheck` | TypeScript und Content-Schemas prüfen |
| `npm run check-dist` | Gebaute Seite prüfen: Links, CSP, SEO, Barrierefreiheit, Bilder (nach `npm run build`) |
| `npm run check-audit` | Bekannte Sicherheitslücken in Website und CMS suchen (braucht Netz, läuft in der CI) |

Befehle für das CMS laufen in `cms/`, siehe [CMS-Skripte](cms/README.md#scripts).

Eine Meldung wie `§7.4` nennt die verletzte Regel. Sie steht unter derselben Nummer in [`guidelines.md`](guidelines.md).

`master` lässt sich nur über Pull Requests ändern. Wie das geht, steht unter [Pull Requests](CONTRIBUTING.md#pull-requests).

## Aufbau

| Ordner | Inhalt |
|---|---|
| `src/`, `public/` | Website: Astro 7.x, Tailwind CSS 3.x, TypeScript |
| `src/content/` | Texte der festen Seiten als Markdown |
| `cms/` | Redaktionsoberfläche: Payload CMS 3 mit PostgreSQL, eigenes npm-Projekt |
| `scripts/` | Prüfskripte |
| `deploy/` | Vorlagen für den Webserver |
| `docs/` | Dokumentation |
| `stoppramstein_content/` | Texte der alten Website, nur lesen |

Website und CMS sind getrennt. Die Website holt veröffentlichte Beiträge und Termine nur beim Bauen ab und läuft deshalb auch weiter, wenn das CMS ausfällt.

## Kontakt und Lizenz

Kontakt: `info@stoppramstein.de` · [Impressum](https://stoppramstein.de/impressum/)

Für Code und Inhalte ist noch keine Lizenz festgelegt. Bitte frag nach, bevor du etwas daraus weiterverwendest.
