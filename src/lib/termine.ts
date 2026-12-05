import type { CollectionEntry } from 'astro:content';

type Termin = CollectionEntry<'termine'>;

/**
 * Der naechste Termin, der heute oder spaeter stattfindet (laufende mehrtaegige eingeschlossen).
 * Abgesagte und abgeschlossene Termine zaehlen nicht. Ermittelt zur Build-Zeit - die statische
 * Seite zeigt den Stand des letzten Builds.
 */
export function naechsterTermin(termine: Termin[], heute: Date): Termin | undefined {
  const tagesbeginn = new Date(heute.getFullYear(), heute.getMonth(), heute.getDate());

  return termine
    .filter((t) => t.data.eventStatus !== 'cancelled' && t.data.eventStatus !== 'completed')
    .filter((t) => (t.data.endDate ?? t.data.startDate) >= tagesbeginn)
    .sort((a, b) => a.data.startDate.getTime() - b.data.startDate.getTime())[0];
}

const formatDatum = (datum: Date) =>
  datum.toLocaleDateString('de-DE', { year: 'numeric', month: 'long', day: 'numeric' });

/** Datum oder Zeitraum, gleiches Format wie auf der Terminseite (EventLayout.astro). */
export function formatTerminDatum(start: Date, ende?: Date): string {
  if (!ende || start.toDateString() === ende.toDateString()) {
    return formatDatum(start);
  }
  if (start.getMonth() === ende.getMonth() && start.getFullYear() === ende.getFullYear()) {
    return `${start.getDate()}. – ${formatDatum(ende)}`;
  }
  return `${formatDatum(start)} – ${formatDatum(ende)}`;
}
