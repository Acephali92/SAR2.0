/**
 * Zahlen und Angaben zu den Aufrufen der Kampagne — die einzige Stelle, an der sie stehen.
 *
 * Seiten und Komponenten lesen von hier, damit keine Zahl mehr an mehreren Orten
 * veraltet (vorher stand „24.978“ fest in drei Dateien).
 */

// ---------------------------------------------------------------------------
// Erster Aufruf „Kampagne Stopp Ramstein: Kein Drohnenkrieg!“ (2015–2026), abgeschlossen
// ---------------------------------------------------------------------------
//
// Quelle: Datenbank der früheren WordPress-Seite (WPvivid-Sicherung vom 23.09.2026),
// Tabelle der Unterschriften, nur bestätigte Einträge. Ausgewertet im Projekt-Wiki
// (wissen/altseite-datenbestand.md). Bis 05.01.2026 stimmt die Zählung exakt mit dem
// Zähler der alten Seite überein (24.978).
//
// Beschluss von Vorstand und Datenschutzbeauftragtem: nur das Ergebnis veröffentlichen,
// keine Namen. Hier stehen deshalb ausschließlich Summen.

export const aufruf2015 = {
  titel: 'Kampagne Stopp Ramstein: Kein Drohnenkrieg!',
  beginn: '2015-07-30',
  ende: '2026-09-21',
  unterschriften: 25305,
  erstunterzeichnende: 59,
  /** Bestätigte Unterschriften je Kalenderjahr. 2015 und 2026 sind Teiljahre. Summe = unterschriften. */
  jahre: [
    { jahr: 2015, anzahl: 6818 },
    { jahr: 2016, anzahl: 4047 },
    { jahr: 2017, anzahl: 3478 },
    { jahr: 2018, anzahl: 2428 },
    { jahr: 2019, anzahl: 5246 },
    { jahr: 2020, anzahl: 937 },
    { jahr: 2021, anzahl: 201 },
    { jahr: 2022, anzahl: 600 },
    { jahr: 2023, anzahl: 671 },
    { jahr: 2024, anzahl: 403 },
    { jahr: 2025, anzahl: 148 },
    { jahr: 2026, anzahl: 328 },
  ],
  quelle: 'Bestätigte Unterschriften laut Datenbank der früheren Website der Kampagne',
} as const;

// ---------------------------------------------------------------------------
// Neuer Aufruf „Ramstein schließen“ (Oktober 2026), läuft auf ramsteinschliessen.de
// ---------------------------------------------------------------------------
//
// Quelle: https://ramsteinschliessen.de/, abgerufen am 05.12.2026. Wortlaut unverändert
// übernommen (Abschnitt „Der Aufruf Oktober 2026“).
// Der Hinweis darauf ist vom Vorstand beschlossen. Ändert sich der Aufruf dort, hier nachziehen.

export const aufrufNeu = {
  titel: 'Ramstein schließen',
  stand: 'Oktober 2026',
  url: 'https://ramsteinschliessen.de/',
  domain: 'ramsteinschliessen.de',
  abgerufen: '2026-12-05',
  /** Kurzzitat für Karten (wörtlicher Ausschnitt aus wortlaut.forderung) */
  kernforderung: 'Kündigen Sie das Stationierungsabkommen von ausländischen Truppen in Deutschland von 1954',
  /** Vollständiger Wortlaut, in Abschnitte gegliedert. Reihenfolge = Reihenfolge im Original. */
  wortlaut: {
    aufmacher: 'JETZT: Die Air Base Ramstein muss geschlossen werden.',
    these: 'Von deutschem Boden geht Krieg aus.',
    einleitung:
      'Mit und um die Air Base Ramstein ist eine gewaltige Infrastruktur für die globale Kriegsführung vorhanden, die für offene und verdeckte Kriegsführung in mehreren Weltregionen wie z.B. in Westasien und Afrika ständig zum Einsatz kommt. Diese Kriegsführung beinhaltet:',
    einrichtungen: [
      'Einrichtungen für den globalen Drohnenkrieg mit gezielten Tötungen',
      'mehrere Luftwaffen-Kommandozentralen von NATO und US Air Force auf der Air Base',
      'logistische Zentrale der US Army in Kaiserslautern mit riesigen Logistikeinrichtungen',
      'mehrere Satellitenstationen auf der Air Base, in Landstuhl und in Kaiserslautern',
      'Transport- und Luftbetankungsflotten auf der Air Base',
      'mehrere regional verteilte Depots, wie das größte Munitionsdepot des US-Militärs weltweit in Miesau',
      'das größte US-Hospital außerhalb der USA in Landstuhl und ab 2029 in Weilerbach',
    ],
    begruendung: [
      'Deutschland ist durch die Bereitstellung und Mitfinanzierung der Infrastruktur rund um die Air Base Ramstein mitverantwortlich für jedes völkerrechtswidrige Handeln des US-Militärs. Die militärischen Einrichtungen in der Region werden damit auch zu mehr als wahrscheinlichen Zielen zerstörerischer Gegenmaßnahmen.',
      'Von deutschem Boden darf – so das Grundgesetz – nur Frieden ausgehen.',
      'Deshalb setzen wir uns für die Schließung der Air Base Ramstein ein.',
    ],
    adressat: 'Wir wenden uns an die Regierung und den Bundestag:',
    forderung:
      'Kündigen Sie das Stationierungsabkommen von ausländischen Truppen in Deutschland von 1954 (mit einer Frist von 24 Monaten kündbar) und sorgen Sie damit für die Schließung der Air Base Ramstein und der US-amerikanischen Kriegslogistik in ganz Deutschland.',
    konversion:
      'Zugleich fordern und unterstützen wir regionale Konzepte zur sozial-ökologischen Konversion der Militärregion Kaiserslautern, die sich mit freiwerdenden Flächen für eine Nachnutzung ergeben.',
  },
  /** Auf der Seite gibt es beide Wege (abgerufen 05.12.2026). */
  wege: 'online oder auf der Unterschriftenliste als PDF',
} as const;

// ---------------------------------------------------------------------------
// Formatierung
// ---------------------------------------------------------------------------

/** 25305 → „25.305“ (ohne Intl, damit das Ergebnis nicht von der ICU-Ausstattung abhängt) */
export const zahl = (n: number): string => String(n).replace(/\B(?=(\d{3})+(?!\d))/g, '.');

/** '2015-07-30' → „30.07.2015“ */
export const datum = (iso: string): string => {
  const [y, m, d] = iso.split('-');
  return `${d}.${m}.${y}`;
};

/** Jahr aus ISO-Datum */
export const jahr = (iso: string): number => Number(iso.slice(0, 4));
