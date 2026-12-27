# Änderungsprotokoll

Erledigte Fehlerbehebungen, Sicherheitsfixes und größere Umbauten. Neueste zuerst. Jeder Eintrag nennt Problem, Fix und Nachweis. Details stehen in den verlinkten Pull Requests bzw. Commits. Was noch offen ist, steht in [`OFFENE-PUNKTE.md`](./OFFENE-PUNKTE.md).

## 2026-12-26

### Bilder und Video aus dem Film vom Demo-Tag 2023

Die Slides 2–4 der Startseite und die Karten Drohnenkrieg und Völkerrecht auf `/warum-ramstein/` zeigten alte WordPress-Bilder: 1600 × 490 px, ohne Bildmaße und mit einer §9.1-Ausnahme. Der Hero von `/mitmachen/aufruf/` zeigte ein Fremdfoto unter CC BY-NC 2.0, dessen vollständiger Nachweis noch fehlte.

- *Fix:* Standbilder und ein kurzes Video aus dem Film „STOPP AIRBASE RAMSTEIN 24. Juni 2023“ (Die entfesselte Kamera – Dominik Stapf). Jeweils volles Bild 1920 × 1080, unbearbeitet, per Schärfemessung gewählt, ohne Metadaten.
  - Startseite: Slide 2 Zug mit dem Transparent „STOPP RAMSTEIN“ am Feld, Slide 3 Menge unter blauem Himmel, Slide 4 Herzgirlande „Weltfrieden“/„Freude“ (`public/images/d23-*`, 960 und 1920 px, WebP und JPEG in `<picture>`). Mobil ist Slide 2 nach rechts verschoben, damit „RAMSTEIN“ im Bild bleibt.
  - Video `public/videos/d23-demozug-1280.mp4`: Zug am Feld, Menge unter Himmel, Ortsschild Ramstein. Die Schleife dauert 7,4 s (1280 × 720 px, 25 fps, H.264, 1,4 MB, ohne Ton). Jede Einstellung läuft in Originalgeschwindigkeit, mit je 1 s Überblendung; das Ende blendet in den Anfang. Das erste Bild ist das Standbild von Slide 2. Es läuft auf Slide 2 und im Hero von `/mitmachen/aufruf/`, dort an Stelle des Drohnenfotos.
  - `/warum-ramstein/`: Schild „Keinen Drohnenkrieg!“ mit Kampagnenlogo und Ortsschild „Stadt Ramstein-Miesenbach, Stadtteil Ramstein“ über dem Zug (960 px, mit Bildmaßen).
- *Skript:* `public/scripts/hero-video.js` steuert jetzt mehrere Videos, je Wurzel `[data-hero-video-root]`. Im Karussell spielt das Video nur im aktiven Slide; im inaktiven pausiert es, und die Leiste ist verborgen. Alle bisherigen Regeln bleiben: ab 1024 px, nicht bei „Bewegung reduzieren“ und nicht im Datensparmodus, `preload="none"`, Knopf „Video anhalten“. Der Knopf ist als `HeroVideoKnopf.astro` herausgezogen und wird auch in `MitmachenHero` genutzt.
- *Aufruf-Hero:* Der Verlauf von links hat jetzt die Stärke von `MitmachenHero`. Mit dem helleren Farbvideo fiel der Lead sonst bei 1920 × 1080 auf 3,4:1. Kleinster Kontrast über die ganze Schleife: Überschrift 6,2:1, Lead 6,0:1 (1920 × 1080); bei 1280 und 1440 px über 7,6:1. Mit dem Drohnenfoto waren es 3,8:1 und 5,2:1.
- *Aufgeräumt:* `public/images/aufruf-hero-*` sind entfernt, weil keine Seite sie mehr einbindet. Ohne Seite fehlte der Nachweis, den die Lizenz verlangt. Die §9.1-Ausnahmen für `slide2.jpg` bis `slide5.jpg` entfallen.
- *Rechte:* Die Nutzung ist erlaubt (Auskunft 2026-12-26). Der Nachweis „Video: …“ bzw. „Bild: Dominik Stapf (Die entfesselte Kamera)“ ist immer sichtbar, ohne Link. Fahnen und Parolen anderer Gruppen sowie Kinder oder Einzelporträts als Hauptmotiv sind ausgeschlossen. Deshalb fehlt auch das gewünschte Schild „MORD STREAM“: An beiden Stellen im Film sind Kinder bzw. Porträts das Hauptmotiv.
- *Offen:* Erlaubnis schriftlich ablegen, Form des Nachweises mit dem Urheber klären, siehe `docs/REDAKTION-TODO.md`.
- *Nachweis:*
  - Vergleich mit `origin/master` in Headless-Firefox bei 390, 1280 und 1920 px: alle vier Slides, Aufruf-Hero und Karten.
  - Verhalten über WebDriver geprüft: Bei 1280 px spielt das Video nur im aktiven Slide 2 und pausiert nach einem Wechsel. Der Knopf hält es mit Maus und Eingabetaste an und startet es wieder. Angehalten bleibt es auch nach einem Wechsel und der Rückkehr angehalten. Im Aufruf pausiert es beim Wegscrollen. Bei schmalem Fenster und mit „Bewegung reduzieren“ wird keine mp4 geladen. Die Videos auf Spenden, Ehrenamt und Mitglied werden laufen unverändert.
  - `npm run verify` ist grün.

## 2026-12-25

### Abstände im 8-px-Raster mit benannten Abständen

Die Abstände folgten keinem System. Die neue Prüfung findet auf dem Stand 026c613 243 Verstöße:
- 143 Tailwind-Klassen außerhalb des Rasters, unter anderem 35-mal die Stufe `5`, 24-mal `10`, je 15-mal `0.5` und `1.5` und 14-mal `20`;
- 52 Deklarationen in Style-Blöcken mit 2, 6, 10, 14, 18, 20 oder 40 px;
- 48 eigene Randpolster an Containern.

Alle 34 Container setzten `px-4` selbst, nur 11 davon `md:px-6`. Auf den Mitmachen-Seiten war der Seitenrand bei 768 px deshalb 16 statt 24 px. Abschnitte hatten mobil 64 bis 80 px Polster, Kartenraster je nach Seite 16 bis 32 px Abstand.

- *Raster:* 0, 1 px, 8, 16, 24, 32, 48, 64, 96 und 128 px; 4 und 12 px nur für feine Abstände. Zwischenwerte kamen auf die benachbarte Stufe, die am Ort passt. Abstände zwischen Abschnitten, Blöcken und Karten kamen auf die benannten Abstände.
- *Benannte Abstände:* `rand`, `abschnitt`, `block`, `karten` und `titel` als Variablen in `src/styles/global.css`, mit Werten je Fensterbreite, und als Klassen in `tailwind.config.mjs`. `.container` setzt den Seitenrand selbst; die Kopfzeile, `ArgumentLayout.astro` und `/fakten/` nutzen denselben Wert.
- *Aufgeräumt:* Die ungenutzten Tailwind-Stufen `18`, `88` und `128` sind entfernt. Der Menüknopf ist 48 statt 44 px groß. Die beiden Knopfarten in `src/lib/mitmachen-ui.ts` haben denselben 2-px-Rahmen und sind dadurch gleich hoch.
- *Regel:* `guidelines.md` §7.8 ist neu. `scripts/check-source.mjs` prüft Abstandsklassen, Container, Style-Blöcke und die benannten Abstände. Polster in `vw`, die Platz für ein Bild freihalten, sind Teil der Regel und keine Ausnahme.
- *Nachweis:*
  - Lokaler Vergleich mit 026c613 auf 13 Seiten bei 390, 768 und 1280 px in Headless-Firefox:
    - Startseite und Mitmachen-Seiten mobil 172 bis 276 px kürzer, bei 768 px 185 bis 406 px;
    - Lese-Seiten bis zu 172 px länger, vor allem durch die Quellenlisten (Dossier);
    - kein waagerechtes Scrollen;
    - Hauptknopf weiter im ersten Bildschirm;
    - das seitliche Inhaltsverzeichnis der Kernargumente passt bei 900 px Fensterhöhe jetzt ganz ins Fenster.
  - CSS 16,7 → 16,0 KB (gzip).
  - Gegenproben schlagen an: `mt-5`, `md:gap-10`, `p-[14px]`, `-mt-7`, `mt-[30vw]`, `py-5` in einer Klassenliste, `px-4` an einem Container, `padding: 1.25rem`, `gap: 0.625rem 1rem` und `--abstand-rand: 1.25rem`.

### Schriften und Textrollen: Fira Sans und Vollkorn statt IBM Plex

`IBMPlexSans-SemiBold.woff2` und `IBMPlexSerif-SemiBold.woff2` enthielten den Schnitt Light (`usWeightClass` 300). Alles, was halbfett sein sollte, erschien deshalb dünner als der Fließtext. Dazu kamen 16 Größenklassen, rund 20 feste Schriftgrößen in Style-Blöcken (bis hinunter zu 11 px), 7 verschiedene Laufweiten, vier parallele Lesetext-Systeme und Zeilen mit bis zu 88 Zeichen. Die Schriften hat der Betreiber in einer lokalen Werkbank auf der echten Seite gewählt.

- *Schriften:* Fira Sans 400, 400 kursiv, 600 und 800 für die Oberfläche, Vollkorn 400, 400 kursiv und 600 für den Lesetext, beide unter der SIL Open Font License. Die Dateien sind auf lateinische Zeichen zugeschnitten, ohne Hinting; Fira Sans zusätzlich ohne Mediävalziffern. Je Schnitt sind es 18 bis 20 KB. Die Plex-Dateien sind entfernt; Herkunft und Lizenzen stehen in `public/fonts/lizenzen/`.
- *Zwei Stimmen:* Neue Prop `stimme` an `BaseLayout.astro`. Lese-Seiten setzen Titel, Einleitung und Lesetext in Vollkorn, Kampagnenseiten bleiben in Fira Sans. Vorgeladen werden nur die Schnitte der jeweiligen Stimme.
- *Textrollen:* Elf Rollen von Display bis Kennzahl. Sie stehen als Variablen in `src/styles/global.css` und sind die einzigen Schriftgrößen in `tailwind.config.mjs`; als Stärken gibt es nur 400, 600 und 800. Rund 45 Vorlagen sind umgestellt.
- *Lesetext:* `.lesetext` ersetzt `.prose-custom`, die Grundregeln von `.prose-argument` und `.prose-dossier` sowie das Plugin `@tailwindcss/typography`. Das Plugin ist deinstalliert und mit ihm der Override für `postcss-selector-parser`. Die Zeilenlänge beträgt 35 em in Fira Sans und 33 em in Vollkorn.
- *Regeln:* `guidelines.md` §7.5 bis §7.7 sind neu, §9.5 ist erweitert.
  - `scripts/check-source.mjs` prüft Klassen und Style-Blöcke.
  - `scripts/check-dist.mjs` prüft lange Absätze und Parole/Notiz auf Lese-Seiten.
  - `scripts/check-dist.mjs` vergleicht außerdem Stärke und Stil jeder Schriftdatei (OS/2-Tabelle) mit ihrer `@font-face`-Regel und prüft, ob die Lizenz vorhanden ist.
- *CMS-Vorschau:* `cms/src/components/VorschauView.module.css` nutzt dieselben Schriftnamen und Lesetext-Werte wie die Lese-Seiten.
- *Nachweis:*
  - Lokaler Vergleich mit dem Stand 1d95d17 auf 10 Seiten bei 390, 768 und 1280 px, mit Messungen in Headless-Firefox:
    - Lesetext im Median 66 bis 72 Zeichen pro Zeile, 90 % der Zeilen höchstens 75;
    - kein waagerechtes Scrollen;
    - Schriftlast Kampagnenseiten 47,8 → 55,5 KB, Lese-Seiten 47,8 → 63,4 KB, Startseite 76,4 → 75,2 KB.
  - Gegenproben schlagen an: verbotene Klassen und Werte in Vorlagen und Style-Blöcken, `font-weight: 700` in `@font-face`, eine fehlende Lizenz, ein langer Absatz ohne `lesetext` und `font-notiz` auf einer Lese-Seite.
  - Die neue Schriftprüfung liest in der alten Plex-SemiBold-Datei `usWeightClass` 300.

## 2026-12-24

### /warum-ramstein/deutschland/ als Dossier mit zwei Ebenen umgebaut

Seit der Neufassung hat die Seite zwölf Kapitel und 34 Quellen, aber nur eine lange Textwand. Ohne JavaScript stand im Inhaltsverzeichnis aller Kernargumente nur „Wird geladen...“. Listen in den Kernargumenten hatten keine Aufzählungszeichen und keine Nummern, weil der Tailwind-Preflight `list-style` entfernt.

- *Umbau:* Text und Quellen sind unverändert. Neu ist der Frontmatter-Block `dossier`. Daraus entsteht die Übersicht „Auf einen Blick“ mit sechs Tafeln. Jede Tafel hat belegte Aussagen, eine schematische Grafik (Orte ohne Karte, Balken, Vergleich, Zeitleiste, Fristen) und einen Link ins Kapitel. Die Kapitel tragen die Nummern I–XII, ruhig gestaltet wie auf `/fakten/`. Vier Passagen mit Einzelheiten lassen sich aufklappen (Streitpunkte 1990, Beihilfe und Präzedenzfall 1958, die drei Urteile, Vertragswortlaut). Ein Klick auf einen Beleg `[n]` zeigt die Quelle als Vorschau.
- *Prüfung beim Build:* `src/lib/dossier.ts` bricht den Build ab, wenn eine Belegnummer fehlt, eine Überschrift oder Textstelle fehlt, ein Fazit nicht wörtlich im Text steht oder eine Zahl der Tafeln im Text nicht vorkommt (`guidelines.md` §4.2).
- *Für alle Kernargumente:* Das Inhaltsverzeichnis entsteht beim Build, die Listen haben wieder Aufzählungszeichen, die Beleg-Vorschau gilt überall.
- *Nachweis:* Ein Skript vergleicht mit master: Markdown-Text und `sources` sind byte-gleich. Absichtlich falsche Textstelle, falsches Fazit, erfundene Zahl und Belegnummer 35 brechen den Build ab. 30 Interaktionsprüfungen in Headless-Firefox bestehen: Tastatur, Escape, Fokus, Hash in zugeklappte Passage, Drucken, ohne JavaScript. Bei 390, 768 und 1280 px gibt es kein horizontales Scrollen. Die anderen drei Kernargumente unterscheiden sich vom Stand vorher nur in den Aufzählungszeichen (Pixelvergleich). Eigenes JavaScript zusammen 10 KB. Lighthouse ist offen.

### Sicherheitslücken in Abhängigkeiten behoben statt ausgenommen

Der CI-Job „Audit“ war seit dem 23.12. auf master rot. Zwei neue hohe Advisories zu `domutils` (GHSA-42h4-gpjh-8xhf, GHSA-67qx-9g9r-35qr) kamen über `astro` → `svgo` → `css-select` 6. Die Ausnahme für `ws` (GHSA-37g9-w4hg-h9qr) unterdrückte nichts mehr, seit Dependabot `ws` angehoben hatte. Die übrigen sieben hohen Advisories im CMS standen nur als Ausnahme in `scripts/regel-ausnahmen.json`. Payload empfiehlt zudem dringend Updates: 3.93 und 3.94.2 enthalten laut Release-Notes „vital security updates“, 3.97 „critical security fixes“.

- *Website:* `overrides` in `package.json` setzen unter `svgo` `css-select` 7.0.0 (bringt `domutils` 4.1.2) und `css-what` 8.1.0. `svgo` 4.1.0, die neueste Version, verlangt noch `css-select` 6. Die Brüche in `css-select` 7 und `css-what` 8 (nur ESM, entfernte veraltete Exporte, Node.js ≥ 20.19) betreffen die von `svgo` genutzten Funktionen `is`, `selectAll`, `selectOne` und `parse` nicht. Astro lädt `svgo` ohnehin nur mit `svgoOptimizer` in der Konfiguration, die Seite nutzt das nicht. `postcss-selector-parser` steht auf 6.1.6 statt 6.0.10, das `@tailwindcss/typography` fest vorgibt (drei mittlere bzw. niedrige Advisories).
- *CMS:* `payload` und alle `@payloadcms/*` von 3.91.0 auf 3.97.0 (behebt `undici`). `react`/`react-dom` 19.3.1, weil Payload 3.97 sie voraussetzt. `engines.node` ist `>=22.23.5`, die Untergrenze von Payload 3.97 (auch in `cms/README.md`). `overrides` für `dompurify` 3.5.2 (auch das neueste `monaco-editor` pinnt 3.4.17) und `happy-dom` 21.0.4 (`@lexical/headless` 0.50 verlangt `^20`). Der Bruch in `happy-dom` 21 ist der Sicherheitsfix selbst: CSS- und iFrame-Laden ist standardmäßig aus, Lexical braucht beides nicht, und `@lexical/headless` 0.54 verlangt selbst `^21.0.4`.
- *Migration:* `cms/src/migrations/20261224_130645_users_reset_password_requested_at.ts` ergänzt die Spalte `users.reset_password_requested_at`. Payload nutzt sie seit 3.90/3.91 für die Begrenzung von „Passwort vergessen“. Die Erstmigration entstand mit 3.89, die Dependabot-Updates im Oktober zogen keine Migration nach. Eine frisch migrierte Datenbank hätte die Spalte nicht gehabt.
- *Ausnahmen:* Alle acht §14.5-Einträge aus `scripts/regel-ausnahmen.json` entfernt.
- *Offen:* `esbuild` ≤ 0.24.2 (mittel) über `drizzle-kit`, ohne Fix upstream. Die Overrides müssen bei Updates der Elternpakete überprüft werden. Beides steht in `docs/OFFENE-PUNKTE.md` unter „Abhängigkeiten“. Die neue Migration ist nicht gegen eine echte Datenbank gelaufen.
- *Nachweis:* `node scripts/check-audit.mjs` ohne Verstoß, `npm audit` Website 0, CMS nur die eine mittlere. Website: `npm run verify` grün; das gebaute CSS ist byte-gleich, und `svgo` liefert mit `css-select` 7 für Test-SVGs mit Selektoren dieselbe Ausgabe wie vorher. CMS: `npm ci`, `npx tsc --noEmit` und `npm run build` grün; `npx payload migrate:create --skip-empty` findet nach der neuen Migration keine Schemaänderung mehr.

### /warum-ramstein/deutschland/ mit Primärquellen neu geschrieben

Die Seite enthielt unbelegte Aussagen: „etwa 50.000 US-Amerikaner“, Raketenabwehr, wirtschaftliche Abhängigkeit, Atomwaffen in Büchel als Tatsache. Als Quellen nannte sie nur zwei Startseiten (bundestag.de, deutschlandfunk.de).

- *Fix:* Neu geschrieben nach einem Entwurf des Betreibers, jede Aussage gegen Primärquellen geprüft: Drucksachen, Gutachten der Wissenschaftlichen Dienste, Gerichtsentscheidungen, BGBl.-Scan, amtliche Seiten. Es gibt 34 Quellen, neuer Titel „Deutschlands Mitverantwortung für Ramstein“, die URL bleibt. Neu sind die Abschnitte zum Zwei-plus-Vier-Vertrag und seinen Kontroversen, zum US-Klinikum Weilerbach (Bundesanteil 2011 127 Mio. €, heute ca. 266 Mio. €, Patienten laut Bund und Land die US-Streitkräfte und ihre Angehörigen, die Bundesregierung war an der Entscheidung nicht beteiligt) und zum Iran-Krieg 2026. Forderung 5 ist verschärft (Nutzungsverbot für völkerrechtswidrige Angriffe nach dem Vorbild Spaniens).
- *Korrekturen am Entwurf:*
  - „Von deutschem Boden nur Frieden“ steht im Zwei-plus-Vier-Vertrag, nicht im Grundgesetz.
  - Das Zitat aus Nr. 3 der Vereinbarung von 1990 ist am Scan berichtigt (es fehlte „durch Anzeige an die Vertragsparteien“).
  - Das BVerfG hat die Schutzpflicht gegenüber Menschen im Ausland anerkannt, nicht verneint.
  - Die Aufhebung des OVG-Urteils durch das BVerwG (2020) ist ergänzt.
  - Miesau ist „eines der größten“ Depots außerhalb der USA, nicht das größte weltweit.
  - Aussagen ohne prüfbare Quelle sind gestrichen.
- *Belege:* Die Seite verweist mit nummerierten Belegen `[n]` auf den Quellenblock. `ArgumentLayout.astro` gibt dafür jedem Eintrag das Sprungziel `#quelle-n` (mit Abstand zum Kopf und Hervorhebung beim Sprung). Das gilt für alle Kernargumente, sichtbar ändert sich dort nichts. Die Form steht in `guidelines.md` §4.2.
- *Offen:* Behandlung Deutscher in Weilerbach, Angaben aus dem Aufruf ohne Beleg, die veraltete Völkerrecht-Seite. Alles steht in `docs/REDAKTION-TODO.md`.
- *Nachweis:* Verweisprüfung (34 Quellen, 71 Verweise, jede Quelle zitiert, Reihenfolge der ersten Nennung); `npm run verify` ist grün; Sichtprüfung bei 390 und 1280 px.

## 2026-12-23

### Bilder aus dem Friedenscamp-Video, Luftbild auf /warum-ramstein/

Mitglied werden hatte kein Hintergrundvideo, Spenden und Ehrenamt endeten ohne Abschlussfoto. `/warum-ramstein/` und Slide 1 der Startseite zeigten die alten `slide*.jpg` ohne Bildmaße.

- *Fix:* Aus dem Kampagnenvideo „Friedenscamps Stopp Air Base Ramstein“ (1080p) Standbilder und eine Hero-Sequenz erzeugt. Der Ausschnitt liegt über dem eingebrannten Quellen-Hinweis (1824 × 1026 px), leicht entrauscht, nicht hochgerechnet, ohne Metadaten.
  - `/mitmachen/mitglied-werden/`: Hintergrundvideo „Gemeinschaft im Camp“ mit drei Einstellungen (gemeinsam bohren, Zuhören im Zelt, Material tragen), 11,6 s Schleife, 1280 × 720 px, H.264, 2,0 MB, ohne Ton (`public/videos/fc24-gemeinschaft-1280.mp4`). Das erste Bild des Videos ist das neue Hero-Foto und Vorschaubild beim Teilen (`fc24-gemeinschaft-poster-*`).
  - Abschlussfotos: das Camp zur blauen Stunde auf Spenden (`fc24-camp-nacht-*`), zwei Helfer beim Einschlagen eines Pfostens auf Ehrenamt (`fc24-pfosten-einschlagen-*`).
  - Startseite, Slide 1: Hangar aus dem Vorspann (`ramstein-hangar-1824.jpg`, mit Bildmaßen).
  - `/warum-ramstein/`: Karten Deutschland (zweisprachiges Verkehrsschild) und Umwelt (Tiefflug), dazu der Wegweiser „Airbase“ mit Ortsschild Ramstein-Miesenbach im Kasten „Unsere Forderung“, der dafür ab 768 px zweispaltig ist.
- *Luftbild:* Der Hero von `/warum-ramstein/` zeigt die Air Base aus einem Flugzeugfenster (`public/images/ramstein-luftbild-*`, 960 und 1920 px, JPG und WebP).
- *Text:* Der Abschluss von `/mitmachen/spenden/` wirbt direkter und kommt ohne Doppelpunkt aus.
- *Rechte:* Das Video ist eine eigene Aufnahme der Kampagne und frei nutzbar. Die erkennbaren Personen sind Teil einer Versammlung (Auskunft 2026-12-23). Das Luftbild ist eine Fremdaufnahme: Die Nutzung ist erlaubt, der Urheber möchte nicht genannt werden, und das Bild wurde vor der Lieferung in Canva per KI hochgerechnet bzw. bearbeitet (Auskunft 2026-12-23).
- *Offen:* Schriftliche Erlaubnis für das Luftbild, und die Abschlussfotos haben 1824 px statt der gewünschten 2400 px. Beides steht in `docs/REDAKTION-TODO.md`.
- *Nachweis:* Sichtprüfung bei 390, 1280 und 1920 px; `npm run verify` ist grün.

### Drohnen-Begleiter durch feste Illustrationen ersetzt, weitere Illustrationen

Die Drohne, die auf `/fakten/` per Skript neben den Kapiteln I–III mitflog (PR #58), erschien erst ab 1536 px Fensterbreite und nur mit JavaScript. Auf üblichen Bildschirmen war sie nie zu sehen.

- *Fix:* Begleiter vollständig entfernt (`public/scripts/fakten-drone.js`, Markup, CSS, `public/images/drohne-*`). Stattdessen drei feste Grafiken ohne Animation, auf allen Breiten sichtbar und dekorativ (`alt=""`): die Drohne von unten neben dem Titel von Kapitel I (gespiegelt, Nase zum Text), die Draufsicht im Kopf von `/warum-ramstein/drohnenkrieg/` (neues optionales Feld je Kategorie in `ArgumentLayout.astro`, in Graustufen) und eine Landebahn als einmalige Zäsur zwischen Kapitel II und III sowie auf der 404-Seite. Drohne und Landebahn stehen nie zusammen, weil die Drohnen nicht in Ramstein starten. Mit sharp beschnitten, 1x/2x als Paletten-PNG und AVIF (`public/images/illu-*`, je unter 20 KB).
- *Weitere Illustrationen:* Verkehrszeichen „Flugbetrieb“ im Kopf von Kapitel IV auf `/fakten/` (Transportflüge, Fluglärm, Kerosinablass); GHS-Piktogramm „umweltgefährlich“ im Kopf von `/warum-ramstein/umwelt/`; eine Demo-Menge mit Megafon auf `/mitmachen/`, die auf der dunklen Fläche des Zitats steht (in slate-900 eingefärbt, geht nahtlos in die Fläche über; die Welle entfällt dort, weil die Grafik eine gerade Standfläche hat); ein Protestschild „STOP WAR“ im Kasten „Eigene Aktion organisieren?“ auf `/aktionen/`. Jede Grafik steht genau einmal. Das gelieferte Biohazard-Zeichen wird nicht verwendet, weil es für biologische und nicht für chemische Gefahren steht.
- *Offen:* Canva-Lizenz prüfen, siehe `docs/REDAKTION-TODO.md`.
- *Nachweis:* Sichtprüfung bei 390, 768, 1280 und 1920 px; `npm run verify` ist grün.

### Logo im Footer

Der Footer begann mit der Textüberschrift „Stopp Air Base Ramstein“ und zeigte kein Logo.

- *Fix:* Die Schwarz-Weiß-Fassung des Kampagnenlogos mit Spiegelung steht jetzt als Überschrift der ersten Spalte (Alternativtext „Stopp Air Base Ramstein“). Die gelieferte SVG enthielt nur ein 2000-px-PNG mit Graustufen-Maske. Mit sharp freigestellt, beschnitten und als Paletten-PNG mit 160 und 320 px erzeugt (`public/images/logo-schwarz-weiss-*.png`, 14 und 38 KB). Die Fassung taugt nur für hellen Grund, weil Schild und Taube nicht deckend sind. Der Header behält das bunte Logo.
- *Nachweis:* Sichtprüfung bei 390 und 1280 px; `npm run verify` ist grün.

### Hero-Fotos für Spenden und Ehrenamt

Die Heroes von `/mitmachen/spenden/` und `/mitmachen/ehrenamt/` zeigten bis zur Lieferung der Fotos die fotofreie Fassung.

- *Fix:* Zwei Fotos der Kampagne eingebaut: Transparent „Friedenscamp“ (Spenden) und gemeinsames Essen im Zelt (Ehrenamt, von 4:3 auf 16:9 zugeschnitten). Mit sharp zu 960 und 1920 px als JPG und WebP erzeugt, Metadaten entfernt (`public/images/spenden-hero-*`, `ehrenamt-hero-*`). Das Hero-Foto dient auch als Vorschaubild beim Teilen (`ogImage`). Die Abschlussfotos fehlen noch.
- *Rechte:* Beide Fotos hat der Betreiber selbst aufgenommen. Die erkennbaren Personen haben zugestimmt (Auskunft 2026-12-23, `docs/REDAKTION-TODO.md`).
- *Nachweis:* Sichtprüfung bei 390, 1280 und 1920 px; `npm run verify` ist grün.

### Spenden-Video durch eigene Aufnahme der Kundgebung ersetzt

Das Demo-Video im Spenden-Hero stammte aus einer 480p-Fassung und wirkte am Desktop zu unscharf.

- *Fix:* Ersetzt durch eine 4K-Aufnahme der Kampagne von der Kundgebung am Friedenscamp. Drei Einstellungen (Schild „STOPPT NATO-KRIEGE!“, Weg zur Kundgebung, Kundgebung mit Friedenscamp-Banner) gehen mit Überblendungen ineinander über, das Ende blendet in den Anfang. 13,8 s, 1280 × 720 px, 3,4 MB. Neuer Dateiname `public/videos/spenden-hero-kundgebung.mp4`, damit kein Browser das alte Video aus dem Cache zeigt. Der Nachweis für DauerwelleDemoReport entfällt.
- *Offen:* Zustimmung der Rednerin, siehe `docs/REDAKTION-TODO.md`.
- *Nachweis:* In Firefox über WebDriver BiDi bei 1280 px geprüft; `npm run verify` ist grün.

### Hintergrundvideos für Spenden und Ehrenamt

`MitmachenHero` kann über dem Foto ein stummes, selbst gehostetes Video in Dauerschleife zeigen (Eigenschaft `video`, Typ `MitmachenVideo` in `src/lib/mitmachen-ui.ts`). Spenden und Ehrenamt nutzen das.

- *Fix:* `public/scripts/hero-video.js` startet das Video nur ab 1024 px Breite, ohne „Bewegung reduzieren“ und ohne Datensparmodus. Sonst wird es nicht geladen (`preload="none"`) und das Foto bleibt stehen. Ein Knopf „Video anhalten“ erscheint, sobald das Video läuft (WCAG 2.2.2), daneben bei fremden Aufnahmen der Urheber. Außerhalb des sichtbaren Bereichs pausiert das Video. Keine fremden Server, die CSP bleibt unverändert.
- *Videos:*
  - Spenden: Demonstrationszug aus dem Livestream von DauerwelleDemoReport (zur Verfügung gestellt, Auskunft 2026-12-23). Kanallogo abgeschnitten, Nachweis mit Link sichtbar. Stabilisiert, 12 s, 854 × 416 px, 1,4 MB.
  - Ehrenamt: Zeltaufbau beim Friedenscamp, Aufnahme der Kampagne. Gespiegelt, damit die Helfer links neben dem Text stehen, verlangsamt, 7 s, 1280 × 720 px, 0,9 MB.
  - Beide als nahtlose Schleife (das Ende blendet in einer Sekunde in den Anfang über), H.264 ohne Ton und ohne Metadaten. Die Bearbeitung steht bei `heroVideo` in der jeweiligen Seite.
- *Offen:* Erlaubnis bzw. Zustimmung schriftlich festhalten, siehe `docs/REDAKTION-TODO.md`.
- *Nachweis:* In Firefox über WebDriver BiDi geprüft: Bei 1024 und 1280 px laufen beide Videos an, der Knopf hält sie an und startet sie wieder, beim Wegscrollen pausieren sie. Bei 390 px und mit „Bewegung reduzieren“ bleiben sie aus, Knopf und Nachweis sind verborgen. `npm run verify` ist grün.

## 2026-12-22

### Spenden und Ehrenamt als eigene Landingpages, gemeinsame Bausteine für alle Mitmachen-Seiten

`/mitmachen/spenden/` und `/mitmachen/ehrenamt/` liefen noch über das generische `MitmachenLayout`. Das Layout brachte unscharfe Farbkreise, ein Kreuzmuster und Rose/Emerald-Akzente mit, also Dekoration statt der Gestaltung von „Aufruf“ und „Mitglied werden“. Die Inhalte waren ein Prosa-Block mit mehreren unbelegten Aussagen: „ausschließlich durch Spenden … ohne staatliche Förderung oder Konzerngelder“, „Rechtliche Unterstützung“, „Internationale Vernetzung“, „hunderte Menschen“. Dazu kam ein Zitat mit Gender-Kurzform („Jede*r“), das `check-source` nicht erkannte.

- *Fix:*
  - Eigene Routen `src/pages/mitmachen/spenden.astro` und `ehrenamt.astro`, Aufbau wie die Mitgliedsseite. Die URLs bleiben gleich.
  - Spenden: Hero → Was Ihre Spende bewirkt → So spenden Sie (Schritte, dunkler Kasten mit Kontodaten, Kopierknöpfen und GiroCode) → Gut zu wissen → Abschluss → Kontakt.
  - Ehrenamt: Hero → Wo Sie mithelfen können (drei Bereiche) → So steigen Sie ein (Schritte, vorbereitete E-Mail mit drei Fragen) → Wer wir sind → Abschluss → Kontakt.
  - Gemeinsame Bausteine für alle vier Mitmachen-Seiten: `MitmachenHero`, `MitmachenAbschluss`, `HeroBrotkrumen` und `KontaktKarte` in `src/components/content/`, dazu Knöpfe, Links, Icons und Vertrauensleiste in `src/lib/mitmachen-ui.ts`. `aufruf.astro` und `mitglied-werden.astro` nutzen sie; ihre Ausgabe ist bis auf Kommentare und einen umschließenden Container unverändert (HTML-Vergleich vor/nach).
  - Hero und Abschluss haben eine fotofreie Fassung im Plakatstil. Sie gilt, bis die Fotos geliefert sind (`docs/REDAKTION-TODO.md`).
  - Kontodaten in `src/data/spendenkonto.ts` als einziger Quelle. Der GiroCode `public/images/girocode-spenden.svg` (EPC-QR) wurde einmalig außerhalb des Projekts erzeugt, es gibt keine neue Abhängigkeit.
  - Kopierknöpfe über `public/scripts/copy-text.js`. Ohne JavaScript bleiben sie ausgeblendet, die Rückmeldung kommt auch über `aria-live`.
  - Entfernt: `src/layouts/MitmachenLayout.astro`, `src/pages/mitmachen/[...slug].astro` (hätte keine Einträge mehr) und die nur dort genutzte Klasse `.pattern-plus`.
- *Inhalt:*
  - Belegte Texte der alten Seiten übernommen: Spendenkonto, Spendenquittung, 300-Euro-Regel, „Jeder Euro zählt“, Verwendung der Spenden, „wir melden uns“, Orga-Team und Grundprinzipien.
  - Die Ehrenamt-Aufgaben hat der Betreiber am 2026-12-22 als zutreffend bestätigt, „hunderte Teilnehmer“ steht ohne Zahl.
  - Spenden nur per Überweisung, kein PayPal (Entscheidung 2026-12-22).
- *Nachweis:*
  - GiroCode gerendert und mit jsqr ausgelesen: Die Nutzlast ist byteweise identisch mit den Kontodaten. IBAN-Prüfziffer mod 97 = 1.
  - `npm run verify` ist grün.

## 2026-12-17

### Doku auf den Ist-Stand, Redaktionsanleitung neu (Audit, Paket P0b)

Die Doku beschrieb Wunsch statt Wirklichkeit:
- Die Website galt als „live“, tatsächlich leitet `stoppramstein.de` auf die Team-Vorschau mit `noindex` um.
- Die Vorschau galt als passwortgeschützt, ist es aber nicht.
- Der Rebuild galt als funktionierend, Backup und Wiederherstellung als einsatzbereit.
- Ein Passwort-Reset per Mail wurde versprochen, aber Payload hat keinen E-Mail-Adapter.
- `docs/INHALTE-PFLEGEN.md` behauptete, nach „Zur Freigabe“ könne nur die Redaktion ändern. Dazu behauptete sie, die Zeitsteuerung setze eine Freigabe voraus, und das CMS prüfe die Länge der Beschreibung nicht. Alle drei Aussagen sind falsch.
- Die Anleitung erwähnte nicht, dass Statusänderungen erst mit „Änderungen veröffentlichen“ in Übersicht und Zeitsteuerung ankommen.
- `cms/README.md` nannte die entfernten Skripte `check-links`/`check-csp` und einen Schnellstart, der so nicht startet (Datenbank-Host `postgres` statt `localhost`, fehlende Secret-Datei).
- `docs/ARCHITEKTUR.md` beschrieb die Layouts falsch (alle hängen direkt an `BaseLayout`), Skripte als „inline“ und eine nicht vorhandene `/styles.css`.

- *Fix:*
  - `docs/INHALTE-PFLEGEN.md` ist jetzt nur noch eine Anleitung für die Menschen, die Beiträge und Termine schreiben und veröffentlichen. Sie enthält keine Dateipfade und keine Befehle, jede Aussage ist mit dem CMS-Code abgeglichen. Der Markdown-Teil steht jetzt in `CONTRIBUTING.md`, „Feste Seiten ändern“, mit `src/content.config.ts` als einziger Quelle für Felder. Neu dort: „Beiträge und Termine ohne CMS“.
  - `docs/DEPLOYMENT.md` beginnt mit dem Betriebsstand. Die doppelten Server-Blöcke sind durch Verweise auf `deploy/` ersetzt. Rebuild, Backup und Wiederherstellung sind als nicht funktionsfähig, zurückgestellt bzw. nicht beschrieben gekennzeichnet. Ein Upload von Hand ohne `PAYLOAD_URL` ist als Risiko benannt.
  - `README.md`, `docs/ARCHITEKTUR.md`, `cms/README.md`, `cms/.env.example`, `docs/OFFENE-PUNKTE.md` und `docs/REDAKTION-TODO.md` sind auf den Ist-Stand gebracht. Neue offene Punkte:
    - noindex-Domain (Betreiberentscheidung)
    - Freigabe-Lücken
    - Status erst nach dem Veröffentlichen wirksam
    - wirkungslose CMS-Felder
    - Löschen ohne Rebuild
    - Seed-Skript ohne Quellordner
  - `check-docs` (§12.1) prüft zusätzlich Dateinamen ohne Ordner, Skriptnamen `check-…` sowie Markdown-Links und `#Abschnitte`, auch in `docs/OFFENE-PUNKTE.md` und `docs/REDAKTION-TODO.md`. §14.7 nennt die Fixtures als zweite HTML-Quelle.
  - `scripts/lib/regelwerk.mjs`: `repoPath()` normalisiert ohne `path.resolve`. GitHub hatte den `nosemgrep`-Kommentar ignoriert (Code-Scanning-Alert #16).
- *Nachweis:*
  - `npm run verify` ist grün.
  - Für jede neue Doku-Prüfung wurde ein absichtlicher Fehler eingebaut: falscher Abschnitt, fehlende Datei, gelöschter Skriptname. Jeder scheitert mit §12.1.
  - Den Betriebsstand hat eine HTTP-Abfrage von außen bestätigt: 302 auf die Vorschau, `X-Robots-Tag` gesetzt, Vorschau ohne Anmeldung erreichbar.
  - Das Verhalten von Payload beim Speichern als Entwurf ist aus dem installierten Quelltext abgeleitet, nicht in der Oberfläche geprüft.

### Regelwerk, das der Code prüft (Audit, Paket P0a)

`guidelines.md` war größtenteils Englisch, mischte Regeln mit Beschreibungen und erledigten Plänen, und die meisten Regeln prüfte nichts. Einige ließen sich so nicht einhalten („No arbitrary values“), andere widersprachen dem Code (Header und Footer „nur aus PageLayout“, Ordnerbaum mit `src/utils/`). Gendersprache, beliebige Farbwerte, ein statisches `style=` und fehlende `rel="noreferrer"` standen unbemerkt im Code. `cms/.gitignore` schloss `cms/secrets/rclone.conf` nicht aus, und `cms/secrets/` lag im Build-Kontext des CMS-Images. `engines.node` erlaubte Node.js 22.12, Astro 7 verlangt 22.23.4.

- *Fix:*
  - `guidelines.md` neu auf Deutsch. Jeder nummerierte Unterabschnitt ist eine Regel mit genau einer Zeile „Prüfung:“ (automatisch, geplant, manuell oder entfällt). Referenzierte Nummern (§2.2, §14.1–§14.11, §17.7, §17.8, §18.2 usw.) behalten ihre Bedeutung.
  - Neue Prüfskripte mit gemeinsamer Grundlage `scripts/lib/regelwerk.mjs`: `check-docs` (ersetzt `check-doc-versions`), `check-source` (neu), `check-dist` (ersetzt `check-links` und `check-csp`), `check-audit` (nur CI). Jede Meldung nennt Regel und Ort. `npm run verify` = check-docs, check-source, typecheck, build, check-dist.
  - Bewusste Ausnahmen nur noch in `scripts/regel-ausnahmen.json`, jede mit Begründung und Verweis; nicht mehr gebrauchte Ausnahmen lassen die Prüfung scheitern. Stand: 28 befristete Ausnahmen, aufgeschlüsselt in `docs/OFFENE-PUNKTE.md`, „Befristete Regel-Ausnahmen (Audit 2026-12)“.
  - CI: neue Jobs „Audit“ (`npm audit` für Website und CMS) und „Commits“ (Conventional Commits); Semgrep zusätzlich mit `p/secrets`; `permissions: contents: read`. Die Namen der Pflicht-Checks im Ruleset sind unverändert. Neu ist `.github/pull_request_template.md` mit der Definition of Done.
  - Behobene Verstöße: Gender-Kurzformen in `src/content/mitmachen/ehrenamt.md` und `src/content/_fixtures/termine.json`; Verlauf der Terminseiten über die Tokens `event-night`/`event-night-mid` statt `[#…]`; Gittermuster in `MitmachenLayout.astro` als Klasse `.pattern-plus`; 21 Quellenlinks auf `/fakten/` mit `noreferrer`; `aria-hidden` an 27 dekorativen SVGs; `set:html` in `ArgumentLayout.astro` direkt am `<svg>`; 404-Seite mit `noindex`, ohne Canonical, mit allen Hauptrubriken; `description` ≤ 160 Zeichen auch für Beiträge und Termine im Schema.
  - `cms/.gitignore`: `secrets/*` außer `.gitkeep`. `cms/.dockerignore`: `secrets`, `backup`, `webhook`. `engines.node` `>=22.23.4`. Ungenutztes `NEXT_PUBLIC_SERVER_URL` aus `cms/.env.example` entfernt. Der Rebuild-Webhook ruft `npm run check-dist` statt der entfernten Skripte.
- *Nachweis:* `npm run verify` ist grün. Jede automatische Regel wurde einmal mit einem absichtlich eingebauten Verstoß geprüft (54 Fälle, lokal, nicht committet): Jede Prüfung scheitert mit Regel-ID und Ort, auch bei einer nicht mehr gebrauchten Ausnahme. Semgrep (`p/default`, `p/secrets`) ohne Funde in den neuen Skripten. `check-audit` lokal: acht hohe Advisories im CMS, als befristete Ausnahmen dokumentiert.

## 2026-12-06

### Mitmachen-Seite: Plakatstil statt Fotos und Dekoration

Die erste Fassung vom selben Tag (PR #60, Eintrag unten) zeigte zwei Pressefotos im Hero und vor dem Kontaktbereich. Sie wirkte nicht stimmig, und die Bildrechte sind nicht sicher geklärt. Die Fotos sind deshalb wieder entfernt. Die Seite trug außerdem generische Dekoration (bunte Unschärfe-Kreise, Gittermuster, Türkis-Smaragd-Verlauf, Stern-Pille, Icon-Kacheln, Zitat-Icon) statt der Gestaltung der Kampagne.

- *Fix:*
  - `public/images/mitmachen-*.jpg` gelöscht, die Einträge dazu in `docs/REDAKTION-TODO.md` entfernt.
  - Hero im Plakatstil der Startseite: Überschrift in Versalien und `font-black`, roter Balken (`bg-brand-red`), Dachzeile als schlichte Versalzeile. Ab `lg` steht rechts, durch eine Linie abgesetzt, die Zahl der Unterschriften als großes Element, darunter „500+“ und „10+“, ausgezeichnet als `<dl>`. Die Welle bleibt.
  - Abschluss: Zitat und Kontakt bilden einen gemeinsamen dunklen Block, den oben die gespiegelte Hero-Welle eröffnet. Das Zitat steht in Versalien mit rotem Balken, Wortlaut unverändert, nur das schließende Anführungszeichen ist jetzt typografisch („…“). Der runde Icon-Kreis im Kontaktbereich entfällt.
  - Entfernt ist auch der Inline-`style` des Gittermusters (§7.4).
- *Nachweis:* `npm run verify` ist grün. Firefox (headless) bei 390, 768, 1024, 1280 und 1440 px: Überschrift ohne Umbruch in der ersten Zeile, Kennzahlen ohne Überschneidung, Wellen sauber, kein Überlauf.

### Mitmachen-Seite: Fotos im Hero und vor dem Kontaktbereich, Überschriften lesbar

`/mitmachen/` zeigte keine Menschen aus der Bewegung, nur Text, Karten und Kennzahlen. Drei Überschriften auf dunklem Grund waren kaum oder gar nicht lesbar. Die Basisregel für `h1`–`h6` in `src/styles/global.css` färbt Überschriften in `slate-900`, und „Werden Sie Teil“ (Hero), „Direkt loslegen?“ (auf `sky-600`) und „Haben Sie Fragen?“ (auf `slate-900`) setzten keine eigene Farbe.

- *Fix:*
  - Die drei Überschriften bekommen `text-white`.
  - Hero ab `lg` zweispaltig: links Text und Kennzahlen, rechts das Demonstrationsfoto (Michael B. Keller / Stars and Stripes, Nachweis unter dem Bild). Das Foto ist unbeschnitten, ohne Filter und ohne farbigen Schein. Seine Ränder laufen per `mask-image` weich ins Dunkelblau aus, links nur schmal, weil dort das Transparent „Stopp Ramstein“ beginnt. Unter `lg` steht das Foto unter den Kennzahlen, damit die Kernaussage bei 390 px oben bleibt. Die Welle bleibt unverändert.
  - Die Kennzahlen stehen ab `lg` in drei Spalten, Icon über Zahl. Die Schriftgrößen ab `lg` sind an die fluide Skala in `tailwind.config.mjs` angepasst (`text-5xl` erreicht dort 64 px).
  - Vor dem Kontaktbereich verbindet das Foto der Menschenkette (Ortsschild Ramstein-Miesenbach) den weißen Zitatbereich mit dem dunklen Kontaktbereich. Es ist höchstens 1024 px breit, unbeschnitten und liegt zur Hälfte auf der dunklen Fläche. Deren Oberkante greift die Welle des Hero gespiegelt auf. Das Zitat bleibt wortgleich. Der Bildnachweis folgt, sobald der Urheber bestätigt ist (`docs/REDAKTION-TODO.md`).
  - Die Bilder sind die unveränderten Original-JPEGs (910×568 bzw. 819×460) mit festen Maßen: Hero `eager` mit `fetchpriority="high"`, Menschenkette `lazy`. Eine WebP-Fassung wäre nur mit zweiter verlustbehafteter Kompression kleiner gewesen (q75: etwa −20 %, q80: etwa −6 %). Ein Vollbreitenband ist mit den kleinen Originalen nicht scharf möglich.
- *Nachweis:* `npm run verify` ist grün. Firefox (headless) bei 390, 768, 1024, 1280 und 1440 px, vorher und nachher verglichen: Transparent und Ortsschild vollständig, keine Überläufe, Welle intakt.

## 2026-12-05

### Neuer Aufruf „Ramstein schließen“ und Bilanz des ersten Aufrufs

Vorstand und Datenschutzbeauftragter haben beschlossen: Die Seite weist ausdrücklich auf den neuen Aufruf „Ramstein schließen“ (Oktober 2026) auf ramsteinschliessen.de hin. Der erste Aufruf „Kampagne Stopp Ramstein: Kein Drohnenkrieg!“ gilt als erfolgreich abgeschlossen. Von ihm wird nur das Ergebnis veröffentlicht, keine Namen. Bisher stand die veraltete Zahl 24.978 ohne Quelle an drei Stellen.

- *Fix:*
  - `src/data/aufrufe.ts` ist die einzige Quelle für Zahlen und Texte: 25.305 bestätigte Unterschriften vom 30.07.2015 bis 21.09.2026, 59 Erstunterzeichnende, Summen je Jahr, Angaben und vollständiger Wortlaut des neuen Aufrufs.
  - `/mitmachen/aufruf/` hat eine eigene Route (`src/pages/mitmachen/aufruf.astro`), `[...slug].astro` lässt den Eintrag aus, die URL bleibt gleich. Aufbau: Hero zum neuen Aufruf mit Teaser zur Bilanz → neuer Aufruf im vollständigen Wortlaut (Forderung hervorgehoben, Quelle mit Abrufdatum, Sprunglink aus dem Hero) → Bilanz → Wortlaut des ersten Aufrufs als Archiv (`<details>`) → Abschluss → Kontakt.
  - Neue Komponenten: `AufrufBilanz.astro` (Varianten `band` und `section`, Jahresverlauf als CSS-Balken mit Tabelle, ohne JavaScript) und `NeuerAufrufKarte.astro`.
  - Hero-Foto: Kampfdrohne (Defence Images, CC BY-NC 2.0, Nachweis im Hero). Mit sharp in Graustufen gebracht und abgedunkelt; ab 1280 px eine 2:1-Fassung mit der Drohne rechts und einem Verlauf ins Dunkle links (`aufruf-hero-wide-*`), darunter der 16:9-Ausschnitt über dem Text (`aufruf-hero-*`). Der Hinweis auf die Bilanz steht als Streifen am unteren Rand des Hero.
  - Startseite: Erfolgsband direkt unter dem Slider. Das erste Slide wirbt für den neuen Aufruf.
  - `/mitmachen/`: Kennzahl 25.305. Der Button „Aufruf unterzeichnen“ zeigte noch auf `mailto:` und führt jetzt zu `/mitmachen/aufruf/`.
  - `MitmachenLayout`: Die nicht mehr gerenderte `petition`-Konfiguration liest die Zahl ebenfalls aus `aufrufe.ts`.
- *Inhalt:* `src/content/mitmachen/aufruf.md` enthält jetzt den unveränderten Originaltext aus `stoppramstein_content/aufruf.md` statt der überarbeiteten Fassung.
- *Datenschutz:* Es gibt keine Namen und keinen Import aus den Rohdaten. Die Summen je Jahr wurden einmalig lokal gezählt (Summe 25.305).
- *Nachweis:* `npm run verify` ist grün. Im Build steht 24.978 nirgends mehr. Firefox (headless) bei 390 und 1440 px: keine Überläufe, Bilanz ab `lg` zweispaltig. Die Balkenfarbe amber-600 auf slate-900 hat der Palettenvalidator (Helligkeit, Kontrast) bestanden.

## 2026-11-20

### Mitgliedsseite als eigene Landingpage

`/mitmachen/mitglied-werden/` lief über das gemeinsame `MitmachenLayout`. Die Seite hatte folgende Schwächen:

- Der Hero war stark abgedunkelt.
- Der Hauptbutton war `bg-sky-500` mit weißer Schrift. Der Kontrast lag bei etwa 2,8:1 und unter WCAG AA.
- Am Seitenende standen ein Kreuzmuster, ein Zitat und ein zweiter, konkurrierender Button.
- Mehrere Angaben waren nicht belegt.

- *Fix:* Die Seite hat jetzt eine eigene Route, `src/pages/mitmachen/mitglied-werden.astro`. `[...slug].astro` lässt den Eintrag aus, die URL bleibt gleich. Titel, Description, E-Mail und der Abschnitt „Gut zu wissen“ kommen weiter aus `src/content/mitmachen/mitglied-werden.md`.
  - Neuer Aufbau: Hero mit Kampagnenfoto → Warum Mitgliedschaft (Kontinuität, Unabhängigkeit, Gemeinschaft) → So werden Sie Mitglied (Schritte und Jahresbeitrag) → Abschluss mit Lagerfeuer-Foto → Kontakt.
  - Alle Hauptbuttons sind `bg-brand-red` (Kontrast etwa 4,8:1).
  - Die Fotos liegen als WebP/JPG in zwei Breiten in `public/images/mitglied-werden-*`.
  - `MitmachenLayout` und die anderen drei Mitmachen-Seiten sind unverändert.
- *Inhalt:*
  - Der Beitrag (120 €/Jahr, ermäßigt 60 €) folgt dem Antrag von 05/2023. Die Bestätigung durch den Verein steht aus.
  - Gestrichen wurden die unbelegte Angabe „Höhe selbst bestimmen, Mindestbeitrag 5 €“ und die Listenpunkte, die nicht im Originaltext des Vereinszwecks stehen.
  - Offene Punkte (Beitrag, Postanschrift, aktueller Antrag, Bildnachweis) stehen in `docs/REDAKTION-TODO.md`.
- *Nachweis:*
  - `npm run verify` ist grün.
  - Firefox über WebDriver bei 500, 768, 1024, 1280 und 1440 px Breite: Der Hero-Button liegt im ersten Viewport, es gibt keinen horizontalen Überlauf, die Tab-Reihenfolge ist logisch, und der Ankersprung landet unter dem fixierten Header.
  - Das Build-HTML von `/mitmachen/aufruf/`, `/mitmachen/ehrenamt/` und `/mitmachen/spenden/` ist identisch mit `master`, abgesehen vom CSS-Dateinamen.

## 2026-11-10

### Dokumentarfilm „Ramstein – Das letzte Gefecht“ mit Zwei-Klick-Player

Der Film von Norbert Fleischer (2017, Alternativer Medienpreis 2017, Kategorie „Macht“) steht als eigener Abschnitt am Ende der Startseite (`/#film`) und unter Fakten → „Weiterführende Quellen“. Auf der alten WordPress-Seite stand er unter `/ramstein-das-letzte-gefecht/`. Die Weiterleitung dorthin ist in `docs/migration/freigabe.csv` (Branch `feat/wordpress-altdaten`) als Entscheidung `/#film` eingetragen.

- *Bewusste Ausnahme:* Fremde iFrames waren bisher ganz verboten (`guidelines.md` §14.6). Für Videos gibt es jetzt genau eine Ausnahme: eine Zwei-Klick-Lösung (`src/components/content/VideoConsent.astro`, `public/scripts/video-consent.js`). Beim Seitenaufruf erscheint nur das selbst gehostete Vorschaubild, der Player von Odysee lädt erst nach einem Klick. Ohne JavaScript öffnet der Klick den Film bei Odysee in einem neuen Tab.
- *Vorschaubild:* `public/images/film-ramstein-das-letzte-gefecht.{webp,jpg}` mit Erlaubnis von Norbert Fleischer und Frank Höger.
- *CSP:* `frame-src https://odysee.com` in `deploy/`, `scripts/write-preview-headers.mjs`, `guidelines.md` §14.1 und `docs/DEPLOYMENT.md`. Das Skript lädt nur Adressen, die mit `https://odysee.com/$/embed/` beginnen.
- *Absicherung:* `npm run check-csp` schlägt bei jedem statischen `<iframe>` im Build fehl.
- *Datenschutz:* Neuer Abschnitt „Video von Odysee (nur nach Klick)“ in `src/content/seiten/datenschutz.md` sowie Einträge in `docs/ARCHITEKTUR.md` und `guidelines.md` §14.11.
- *Nachweis:* `npm run verify` grün. `dist/index.html` enthält kein `<iframe>` und keine fremde Bildquelle. Browsertest in Firefox über WebDriver BiDi: Vor dem Klick keine Anfrage an fremde Hosts, nach dem Klick lädt das Odysee-iFrame und bekommt den Fokus. Der Player lädt dann selbst Google Tag Manager, Google Analytics, DoubleClick und Sentry nach, das steht so in der Datenschutzerklärung. Gegenprobe: Ein statisches `<iframe>` in `dist/index.html` lässt `check-csp` fehlschlagen.

## 2026-11-05

### Versionsangaben in der Doku widersprachen sich

README, `guidelines.md`, `docs/ARCHITEKTUR.md` und `package.json` nannten unterschiedliche Versionen. Das erschwerte neuen Ehrenamtlichen den Einstieg:

- `docs/ARCHITEKTUR.md` nannte Astro 7.3.8, installiert ist laut `package.json` längst eine neuere 7er-Version. Die übrigen exakten Versionen der Tabelle hätten beim nächsten Dependabot-Update genauso veraltet.
- README, `CONTRIBUTING.md` und `guidelines.md` nannten Node.js „≥ 22“ bzw. „22.x“. `engines.node` verlangt 22.12, weil Astro 7 das voraussetzt (`engines` von `astro`). Node.js 22.0 bis 22.11 wird nicht unterstützt, `npm install` warnt dann nur mit `EBADENGINE`.
- `guidelines.md` zeigte als Pinning-Beispiel `"astro": "5.1.1"`, führte Pagefind als „Latest“ (widerspricht der Pinning-Regel) und kopierte den `scripts`-Block aus `package.json`. Die Pinning-Regel galt dem Wortlaut nach für alle Abhängigkeiten, `cms/` nutzt aber bewusst Caret-Ranges (PR #31). In §10.1 fehlten `@astrojs/check` und `typescript`.
- `docs/OFFENE-PUNKTE.md` führte den längst geschlossenen Dependabot-PR #18 noch als offen.

- *Ursache:* Exakte Versionen wurden an mehreren Stellen von Hand gepflegt.
- *Fix:* Jede Versionsangabe hat eine einzige Quelle (`guidelines.md` §2.2): `package.json`/`cms/package.json` für Abhängigkeiten und `engines.node`, `.nvmrc` für Entwicklung, CI und Container. Die Doku nennt nur Hauptversionen. Die CI liest die Node.js-Version über `node-version-file: .nvmrc` statt einer eigenen Angabe. Der `scripts`-Block in `guidelines.md` ist durch einen Verweis ersetzt.
- *Absicherung:* `scripts/check-doc-versions.mjs` (`npm run check-doc-versions`, Teil von `npm run verify`) prüft die Doku gegen diese Quellen sowie `.nvmrc`, CI-Workflows und Dockerfiles untereinander. Nach einem Major-Update schlägt die Prüfung fehl, bis die Doku nachgezogen ist.
- *Nachweis:* Auf dem alten Stand meldete die Prüfung 8 Abweichungen, auf dem neuen keine. Gegenproben mit absichtlich falschen Angaben (Tailwind 4, Node.js ≥ 22, `node:20` im Dockerfile) schlagen an. `npm run verify` ist grün.

## 2026-10-21

### CMS ließ sich nach Dependabot-Updates nicht mehr installieren (PR #31)

Die cms-Security-Bündel #20, #29 und #30 hoben nur `payload` und `@payloadcms/graphql` auf 3.91.0, weil nur diese Advisories hatten. Die übrigen `@payloadcms/*` verlangten weiter exakt `payload@3.89.0`. `npm ci` in `cms/` brach mit `ERESOLVE` ab, das CMS-Image war nicht baubar. Aufgefallen ist das nicht, weil die CI `cms/` nicht baute.

- *Fix:* Alle `@payloadcms/*` stehen auf `^3.91.0`. Die CI hat einen neuen Job „CMS (install, typecheck, build)“ (`npm ci`, `tsc --noEmit`, `next build` ohne Datenbank). Eine Dependabot-Gruppe `payload` bündelt die Security-Updates der Payload-Pakete.
- *Nachweis:* `npm ci`, `tsc --noEmit` (0 Fehler) und `next build` lokal und in der CI grün.

### Upgrade auf Astro 7 (PR #27)

Astro 5.1.1 → 7.3.8, damit kommen Vite 8 und Zod 4. Das Upgrade schließt die Astro-Advisories, die innerhalb von Astro 5 nicht behebbar waren: den kritischen GHSA-26w7-cxv4-gfx2 (Fix in 7.2.8) sowie GHSA-8hv8-536x-4wqp (6.3.3) und GHSA-2pvr-wf23-7pc7 (6.4.6). Ausnutzbar waren sie für diese Seite nicht: Sie nutzt Astros Bildoptimierung nicht, und die beiden anderen betreffen nur SSR. `npm audit` hatte fälschlich einen Fix in Astro 5.18.2 genannt.

- *Fix:*
  - `src/content.config.ts`: `z` aus `astro/zod`, `z.url()` und `z.email()` (Zod 4).
  - `astro.config.mjs`: `compressHTML: true`, weil Astro 7 sonst Leerzeichen zwischen Inline-Elementen entfernt („Datenschutz·Impressum“).
  - `astro.config.mjs`: `vite.build.cssTarget` auf das bisherige Browser-Ziel (Chrome 87, Firefox 78, Safari 14, Edge 88) statt auf den Vite-8-Standard (Chrome 111, Firefox 114, Safari 16.4). Ein JS-Ziel ist nicht gesetzt, weil es kein gebündeltes JavaScript gibt und `build.target` als Liste den Build mit Rolldown abbricht.
  - `engines.node` steht auf `>=22.12.0`.
- *Nachweis:* Vergleich der Builds mit Astro 5 und Astro 7. Der sichtbare Text aller 23 Seiten ist identisch, bis auf ein schließendes Anführungszeichen in `mitmachen/aufruf`, das jetzt korrekt deutsch (`“`) gesetzt wird. IDs, Anker und Sitemaps sind gleich. Die Screenshots aller Seiten bei 1280 und 390 px sind pixelgleich.

### `@astrojs/tailwind` durch PostCSS-Konfiguration ersetzt (PR #25)

Die Integration ist eingestellt. Ihre letzte Version 6.0.2 verlangt `astro ^3 || ^4 || ^5` und blockierte damit Astro 6/7.

- *Fix:* `postcss.config.mjs` hängt `tailwindcss` und `autoprefixer` direkt in die PostCSS-Kette von Vite, genau das hatte die Integration getan. Tailwind CSS 3 und `tailwind.config.mjs` bleiben unverändert, `guidelines.md` §10.1 ist angepasst.
- *Nachweis:* `dist/` (97 Dateien) ist byte-genau identisch mit dem Stand vorher.

### Dependabot eingerichtet (PR #15, #23)

Alerts und Security-Updates waren aus, eine Konfiguration gab es nicht.

- *Fix:* `.github/dependabot.yml`:
  - wöchentliche, gebündelte Versions-Updates für `github-actions` und Root-`npm` mit 7 Tagen Wartezeit (`cooldown`)
  - Major-Updates als eigene PRs
  - für `cms/` nur Security-Updates

  Die Security-Bündel nehmen nur Minor- und Patch-Sprünge auf (#23). Das erste Root-Bündel (#21) hatte `astro` auf 7.2.8 gehoben und war am Peer-Bereich von `@astrojs/tailwind` gescheitert. Alerts und Security-Updates sind in den Repo-Einstellungen eingeschaltet.
- *Ergebnis bis 2026-10-21:* 114 Alerts behoben, von 132 auf 19, keiner davon kritisch.

## 2026-10-20

### Semgrep-Sicherheitscheck lief nie (PR #14)

Der Workflow lag als `.github/workflows/Security` ohne `.yml`-Endung im Repo, GitHub registrierte ihn nicht.

- *Fix:*
  - Der Workflow heißt jetzt `security.yml`. Er scannt bei Pull Requests, bei Pushes auf `master`, wöchentlich und manuell (`semgrep scan --config p/default --metrics off`, ohne Semgrep-Konto). Die Ergebnisse gehen an GitHub Code Scanning. Ein Pull Request scheitert nur bei neuen Findings (`--baseline-commit`).
  - Von 15 Findings sind 11 behoben: Die Actions in `ci.yml` sind auf SHAs festgelegt, und `scripts/check-links.mjs` begrenzt aufgelöste Pfade jetzt auf `dist/`. Vorher galt `/../package.json` als gültiger Link.
  - Die 4 Findings in `cms/` sind zurückgestellt, siehe [`OFFENE-PUNKTE.md`](./OFFENE-PUNKTE.md#zurückgestellte-semgrep-findings-in-cms).

## 2026-09-18 (PR #11)

### Entwürfe und Mediathek waren über die API anonym lesbar

Beim Sicherheitsaudit live nachgewiesen. Das Leck bestand seit Einführung der CMS-Integration. Ohne Login lieferte `GET /api/beitraege/<id>?draft=true` (ebenso GraphQL mit `draft: true`) bei jedem veröffentlichten Beitrag den neuesten unveröffentlichten Entwurf, für `termine` ebenso. `GET /api/media` war samt Dateien öffentlich. Nie veröffentlichte Entwürfe waren nicht lesbar. **Falls in dieser Zeit eine Instanz öffentlich erreichbar war, müssen Entwurfsstände aus diesem Zeitraum als potenziell öffentlich gelten.**

- *Ursache:* `access.read` prüfte für Unangemeldete nur `freigabeStatus`. Der bleibt `veroeffentlicht`, wenn nach der Veröffentlichung ein Entwurf gespeichert wird.
- *Fix:*
  - `cms/src/access/readPublishedOrSession.ts` verlangt für anonyme und API-Key-Zugriffe `freigabeStatus = veroeffentlicht` **und** `_status = published`.
  - Versionen sind für API-Keys gesperrt, und `Media` ist nur noch für Angemeldete lesbar. Der Loader lädt Bilder deshalb mit dem API-Key.
  - Der Job für zeitgesteuerte Veröffentlichung setzt auch `_status: published`.
  - Folge für die Redaktion: „Änderungen veröffentlichen“ ist nötig, siehe [`INHALTE-PFLEGEN.md`](./INHALTE-PFLEGEN.md).

### Leserechte für angemeldete Autoren zu weit

`access.read` gab jedem Session-Login Lesezugriff auf alles, die Doku sagte aber „Autor sieht nur eigene Dokumente“.

- *Fix:* Redaktion und Admin sehen alles, ein Autor nur Veröffentlichtes und eigene Dokumente (`cms/src/access/readPublishedOrSession.ts`, analog zu `ownDraftOrRedaktion.ts`).

### Keine Datenbank-Migrationen (Launch-Blocker)

Payloads Postgres-Adapter legt Tabellen nur außerhalb von `NODE_ENV=production` an. Im Repo gab es keine Migrationen, der erste Produktionsstart wäre mit leerer Datenbank gescheitert. Ein erster Fix (`npx payload migrate` im Dockerfile) funktionierte nicht, weil das Runner-Image die Config nicht enthält.

- *Fix:* Die Migration `cms/src/migrations/20260918_143807_initial_schema.ts` ist erzeugt und über `prodMigrations` mitgebündelt. Das Dockerfile setzt `PAYLOAD_AUTO_MIGRATE=true`.
- *Nachweis im Container:* Gegen eine leere Datenbank entstanden alle 22 Tabellen, ein Neustart migriert nicht erneut. Die Einschränkung bei Dev-„Push“-Datenbanken steht in [`OFFENE-PUNKTE.md`](./OFFENE-PUNKTE.md#bewusste-einschränkungen).

### Export-Skript fehlerhaft

`cms/scripts/export-content.mjs` filterte auf das falsche Feld (`status` statt `freigabeStatus`) und lief mit reinem `node` gar nicht. Es exportierte öffentlich unsichtbare Beiträge. In `all.json` landeten Nutzerdaten der Redaktion samt `apiKey`. Ein aktivierter API-Key wäre im Klartext im Export gelandet.

- *Fix:*
  - Aufruf über `payload run`.
  - Gleicher Filter wie der öffentliche Lesezugriff.
  - Von `createdBy` wird nur noch der Name exportiert (`populate: { users: { name: true } }`).
- *Nachweis:* Mit vier Testfällen geprüft: Exportiert wurden genau die öffentlich sichtbaren Beiträge, ohne personenbezogene Daten.

### Rebuild-Trigger verpasste Veröffentlichungen und Korrekturen

`triggerRebuild` reagierte nur auf Wechsel von `freigabeStatus`. Veröffentlichte Korrekturen und „Status umstellen, als Entwurf speichern, dann veröffentlichen“ lösten keinen Rebuild aus.

- *Fix:* `cms/src/hooks/triggerRebuild.ts` vergleicht die Hauptzeile des Dokuments vor und nach der Änderung. Entwurf und Autosave lösen nichts aus.
- *Nachweis:* 11 Fälle gegen einen lokalen Webhook-Empfänger. Der neue Trigger bestand alle, der alte scheiterte an drei.

### Titelbilder und eingebettete Medien

- **Titelbilder** wurden nirgends gerendert. Sie dienen jetzt als `og:image` (`ArticleLayout.astro`, `analysen/[...slug].astro`). Die Anzeige im Artikel ist offen, siehe [`REDAKTION-TODO.md`](./REDAKTION-TODO.md).
- **Eingebettete Bilder und PDFs** verwiesen auf die CMS-URL. Die Seite hätte das CMS zur Laufzeit gebraucht, und die CSP hätte sie blockiert.
  - *Fix:* `payload-loader.ts` (`spiegleEingebetteteMedien`) spiegelt sie nach `/media/cms/`. Bilder fremder Herkunft lassen den Build scheitern, und `scripts/check-csp.mjs` schlägt bei Verweisen auf `/api/media/` an.
  - *Nachweis:* Auch bei gestopptem CMS lieferte die Seite Artikel, Bildvarianten und PDF aus.
- **Beschnittene Bilder** auf mittleren Breiten: Payload bot auch den 1200×630-Zuschnitt `og` als Quelle an.
  - *Fix:* Ein eigener Upload-Konverter in `cms/src/lib/lexicalToHtml.ts` nutzt nur seitenverhältnis-treue Größen.

### Weitere Fixes

- **Bildgrößen als WebP:** `formatOptions` galt nur fürs Original. Jetzt hat jede Größe in `cms/src/collections/Media.ts` eigene WebP-Optionen. Mit einem Testbild für `thumbnail` geprüft.
- **Gravatar entfernt:** Die Admin-Oberfläche lud das Konto-Symbol von `gravatar.com` und übermittelte damit einen Hash der E-Mail-Adresse an einen US-Dienst. Jetzt `admin: { avatar: 'default' }`.
- **Next.js 15.4.11 mit kritischen Advisories:** Upgrade auf Next.js 16.3.5 und sharp 0.35.4. Im Docker-Image getestet (Build, Start, Upload, Admin-Oberfläche, Zugriffsregeln, zeitgesteuerte Veröffentlichung, Astro-Build gegen das CMS). Dabei mitbehoben:
  - Das Image war nie baubar (fehlendes `public/`).
  - `seed-import.ts` setzte kein `_status: 'published'`.
  - Turbopack wählte das falsche Wurzelverzeichnis.
- **sharp im Root-Projekt** von 0.33.5 auf 0.35.4 angehoben, wie im CMS.
- **CSP-Header-Vorlagen:** `deploy/Caddyfile.example` und `deploy/nginx.conf.example` sind versioniert. Die Caddy-Variante ist per `caddy validate` geprüft. Ausgerollt werden sie erst nach der Hosting-Entscheidung.
- **Offsite-Backup-Mechanismus:** `backup.sh` kopiert per `rclone`, sobald es konfiguriert ist. Der Anbieter ist offen.
- **Newsletter-Formular ohne Backend:** Es postete an eine Route, die es bei `output: 'static'` nicht gibt, und zeigte nur eine vorgetäuschte Erfolgsmeldung. Ersetzt durch einen `mailto:`-Link (`guidelines.md` §14.3).
