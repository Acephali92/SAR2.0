/**
 * Spendenkonto des Vereins: einzige Quelle für /mitmachen/spenden/.
 *
 * Quelle: stoppramstein_content/spenden.md (alte Spendenseite). IBAN-Prüfziffer geprüft
 * (mod 97 = 1, 2026-12-22).
 *
 * Der GiroCode public/images/girocode-spenden.svg enthält dieselben Daten. Ändert sich
 * hier etwas, muss er neu erzeugt werden (Anleitung im Kopf von src/pages/mitmachen/spenden.astro),
 * sonst überweisen Spendende an die alte Verbindung.
 */

export const spendenkonto = {
  inhaber: 'Aktiv für den Frieden – Stopp Ramstein e.V.',
  /** Ohne Leerzeichen; zur Anzeige mit ibanGruppiert() formatieren */
  iban: 'DE38100500000190646080',
  bic: 'BELADEBEXXX',
  verwendungszweck: 'Spende Stopp Ramstein',
  girocode: '/images/girocode-spenden.svg',
} as const;

/** IBAN in Vierergruppen, wie auf Überweisungsträgern. */
export function ibanGruppiert(iban: string): string {
  return iban.replace(/(.{4})(?=.)/g, '$1 ');
}
