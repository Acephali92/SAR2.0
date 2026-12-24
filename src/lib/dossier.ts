/**
 * Dossier-Ebene der Kernargumente (/warum-ramstein/…): Schema, Typen und Build-Prüfung.
 *
 * Ein Kernargument kann im Frontmatter den Block `dossier` tragen. Daraus entstehen
 * - die Übersicht „Auf einen Blick“: Tafeln mit kurzen Aussagen und schematischen Grafiken,
 * - aufklappbare Vertiefungen im unveränderten Markdown-Text (public/scripts/argument-vertiefung.js).
 *
 * Der Markdown-Text bleibt die vollständige Fassung. Die Tafeln fassen nur zusammen, was dort
 * belegt steht, mit denselben Belegnummern. Regel §4.2 (guidelines.md): pruefeDossier() bricht den Build
 * ab, wenn eine Tafel auf eine fehlende Überschrift zeigt, ein Fazit nicht wörtlich im Text steht,
 * eine Zahl im Text nicht vorkommt oder eine Vertiefung ihre Textstelle nicht findet.
 */

import { z } from 'astro/zod';
import type { MarkdownHeading } from 'astro';

const nummer = z.number().int().positive();

/** Beleg: Nummer im Quellenverzeichnis der Seite, optional mit Fundstelle („S. 3“, „Rn. 148“). */
const beleg = z.union([nummer, z.object({ nr: nummer, stelle: z.string().min(1) })]);
const belege = z.array(beleg).min(1);

/** Ein belegter Satz. */
const aussage = z.object({ text: z.string().min(1), belege });

const orteGrafik = z.object({
  typ: z.literal('orte'),
  titel: z.string().min(1),
  gruppen: z
    .array(
      z.object({
        name: z.string().min(1),
        orte: z.array(z.object({ ort: z.string().min(1), funktionen: z.array(aussage).min(1) })).min(1),
      })
    )
    .min(1),
});

const balkenGrafik = z.object({
  typ: z.literal('balken'),
  titel: z.string().min(1),
  werte: z
    .array(z.object({ label: z.string().min(1), wert: z.number().positive(), anzeige: z.string().min(1), belege }))
    .min(2),
});

const vergleichSeite = z.object({ name: z.string().min(1), text: z.string().min(1), belege });
const vergleichGrafik = z.object({
  typ: z.literal('vergleich'),
  titel: z.string().min(1),
  seiten: z.tuple([vergleichSeite, vergleichSeite]),
});

const zeitleisteGrafik = z.object({
  typ: z.literal('zeitleiste'),
  titel: z.string().min(1),
  schritte: z
    .array(z.object({ jahr: z.string().min(1), wer: z.string().min(1), text: z.string().min(1), belege }))
    .min(2),
});

const fristenGrafik = z.object({
  typ: z.literal('fristen'),
  titel: z.string().min(1),
  fristen: z
    .array(
      z.object({
        name: z.string().min(1),
        dauer: z.number().positive(),
        anzeige: z.string().min(1),
        /** Beginn der Frist, z. B. „Ab der Anzeige an die Vertragsparteien“ */
        text: z.string().min(1),
        belege,
      })
    )
    .min(1),
});

const grafik = z.discriminatedUnion('typ', [orteGrafik, balkenGrafik, vergleichGrafik, zeitleisteGrafik, fristenGrafik]);

const tafel = z.object({
  titel: z.string().min(1),
  aussagen: z.array(aussage).min(1),
  grafik: grafik.optional(),
  zitat: z
    .object({ frage: z.string().min(1).optional(), text: z.string().min(1), wer: z.string().min(1), belege })
    .optional(),
  /** Schlusssatz, wörtlich aus dem Text der Seite (wird beim Build geprüft) */
  fazit: z.string().min(1).optional(),
  /** Überschrift im Text, in die die Tafel weiterführt */
  kapitel: z.string().min(1),
});

const vertiefung = z.object({
  /** Überschrift, unter der die Passage steht */
  abschnitt: z.string().min(1),
  /** Textanfang des ersten zugeklappten Blocks */
  ab: z.string().min(1),
  /** Textanfang des ersten Blocks, der wieder sichtbar ist; ohne Angabe bis zur nächsten Überschrift */
  bis: z.string().min(1).optional(),
  titel: z.string().min(1),
});

export const dossierSchema = z.object({
  tafeln: z.array(tafel).min(1),
  vertiefungen: z.array(vertiefung).default([]),
  /** Link am Ende der Übersicht */
  abschluss: z.object({ kapitel: z.string().min(1), text: z.string().min(1) }).optional(),
});

export type Dossier = z.infer<typeof dossierSchema>;
export type Beleg = z.infer<typeof beleg>;
export type Tafel = z.infer<typeof tafel>;
export type Grafik = z.infer<typeof grafik>;

/**
 * Satz und Schlusszeichen trennen, damit der Beleg wie im Text vor dem Punkt steht: „… Afrika ([11]).“
 * Endet der Satz mit einem Zitat („… kündigen.“), bleibt das Zitat ganz und der Beleg folgt danach.
 */
export function vorSchlusszeichen(text: string): [string, string] {
  const m = /^([\s\S]*?)([.!?])$/.exec(text);
  return m ? [m[1], m[2]] : [text, ''];
}

/** Alle Belegnummern eines Dossiers (für die Prüfung gegen das Quellenverzeichnis). */
export function belegNummern(wert: unknown): number[] {
  if (Array.isArray(wert)) return wert.flatMap(belegNummern);
  if (wert && typeof wert === 'object') {
    return Object.entries(wert).flatMap(([key, v]) =>
      key === 'belege' ? (v as Beleg[]).map((b) => (typeof b === 'number' ? b : b.nr)) : belegNummern(v)
    );
  }
  return [];
}

/** Römische Kapitelnummer (I–XXXIX). */
export function roemisch(n: number): string {
  const stellen: Array<[number, string]> = [
    [10, 'X'],
    [9, 'IX'],
    [5, 'V'],
    [4, 'IV'],
    [1, 'I'],
  ];
  let rest = n;
  let text = '';
  for (const [wert, zeichen] of stellen) {
    while (rest >= wert) {
      text += zeichen;
      rest -= wert;
    }
  }
  return text;
}

/** Kapitelnummer je h2 des Textes (in Reihenfolge), Schlüssel ist der Slug. */
export function kapitelNummern(headings: MarkdownHeading[]): Map<string, string> {
  const nummern = new Map<string, string>();
  headings.filter((h) => h.depth === 2).forEach((h, i) => nummern.set(h.slug, roemisch(i + 1)));
  return nummern;
}

export interface Sprungziel {
  slug: string;
  text: string;
  /** Römische Nummer des Kapitels, zu dem die Überschrift gehört */
  kapitel: string;
}

export interface DossierAnsicht {
  tafeln: Array<Tafel & { ziel: Sprungziel }>;
  vertiefungen: Array<{ abschnitt: string; ab: string; bis?: string; titel: string }>;
  abschluss?: { ziel: Sprungziel; text: string };
}

/** Markdown-Zeile auf den Text reduzieren, den der Browser als textContent sieht. */
function klartext(markdown: string): string {
  return markdown
    .replace(/^\s*(?:#{1,6}\s+|>\s?|[-*]\s+|\d+\.\s+)/gm, '')
    .replace(/\[([^\]]*(?:\[[^\]]*\][^\]]*)*)\]\([^)]*\)/g, '$1')
    .replace(/\*\*|__/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

interface Abschnitt {
  text: string;
  /** Textblöcke bis zur nächsten Überschrift (h2 oder h3), als Klartext */
  bloecke: string[];
}

/** Text nach Überschriften (h2, h3) zerlegen; Blöcke sind durch Leerzeilen getrennt. */
function abschnitte(body: string): Abschnitt[] {
  const liste: Abschnitt[] = [];
  let aktuell: Abschnitt | undefined;
  let block: string[] = [];
  const schliessen = () => {
    if (aktuell && block.length) aktuell.bloecke.push(klartext(block.join('\n')));
    block = [];
  };
  for (const zeile of body.split('\n')) {
    const ueberschrift = /^#{2,3}\s+(.+)$/.exec(zeile);
    if (ueberschrift) {
      schliessen();
      aktuell = { text: klartext(ueberschrift[1]), bloecke: [] };
      liste.push(aktuell);
    } else if (zeile.trim() === '') {
      schliessen();
    } else {
      block.push(zeile);
    }
  }
  schliessen();
  return liste;
}

/**
 * Prüft den Dossier-Block gegen den Text der Seite und löst Überschriften zu Sprungzielen auf.
 * Wirft einen Fehler mit allen Funden, damit der Build abbricht.
 */
export function pruefeDossier(dossier: Dossier, body: string, headings: MarkdownHeading[], seite: string): DossierAnsicht {
  const fehler: string[] = [];
  const nummern = kapitelNummern(headings);
  const text = klartext(body);
  const teile = abschnitte(body);

  const ziel = (ueberschrift: string, wo: string): Sprungziel => {
    const index = headings.findIndex((h) => h.depth <= 3 && h.text === ueberschrift);
    if (index < 0) {
      fehler.push(`${wo}: Überschrift „${ueberschrift}“ gibt es im Text nicht.`);
      return { slug: '', text: ueberschrift, kapitel: '' };
    }
    const kapitel = headings.slice(0, index + 1).findLast((h) => h.depth === 2);
    return { slug: headings[index].slug, text: ueberschrift, kapitel: kapitel ? (nummern.get(kapitel.slug) ?? '') : '' };
  };

  // Jede Zahl in den Tafeln muss im Text der Seite vorkommen.
  const zahlen = (wert: unknown, wo: string): void => {
    if (typeof wert === 'string') {
      for (const zahl of wert.match(/\d+(?:[.,]\d+)*/g) ?? []) {
        if (!text.includes(zahl)) fehler.push(`${wo}: Zahl „${zahl}“ steht nicht im Text der Seite.`);
      }
    } else if (Array.isArray(wert)) {
      wert.forEach((v) => zahlen(v, wo));
    } else if (wert && typeof wert === 'object') {
      for (const [key, v] of Object.entries(wert)) if (key !== 'belege' && key !== 'kapitel') zahlen(v, wo);
    }
  };

  const tafeln = dossier.tafeln.map((t, i) => {
    const wo = `${seite}, Tafel ${i + 1} „${t.titel}“`;
    if (t.fazit && !text.includes(t.fazit)) fehler.push(`${wo}: Fazit steht nicht wörtlich im Text.`);
    zahlen(t, wo);
    return { ...t, ziel: ziel(t.kapitel, wo) };
  });

  const vertiefungen = dossier.vertiefungen.map((v, i) => {
    const wo = `${seite}, Vertiefung ${i + 1} „${v.titel}“`;
    const sprung = ziel(v.abschnitt, wo);
    const teil = teile.find((a) => a.text === v.abschnitt);
    if (teil) {
      const start = teil.bloecke.findIndex((b) => b.startsWith(v.ab));
      if (start < 0) fehler.push(`${wo}: Kein Block unter „${v.abschnitt}“ beginnt mit „${v.ab}“.`);
      else if (v.bis && teil.bloecke.findIndex((b, j) => j > start && b.startsWith(v.bis!)) < 0) {
        fehler.push(`${wo}: Nach „${v.ab}“ beginnt kein Block mit „${v.bis}“.`);
      }
    }
    return { abschnitt: sprung.slug, ab: v.ab, bis: v.bis, titel: v.titel };
  });

  const abschluss = dossier.abschluss
    ? { ziel: ziel(dossier.abschluss.kapitel, `${seite}, Abschluss`), text: dossier.abschluss.text }
    : undefined;

  if (fehler.length) throw new Error(`Dossier passt nicht zum Text:\n- ${fehler.join('\n- ')}`);
  return { tafeln, vertiefungen, abschluss };
}
