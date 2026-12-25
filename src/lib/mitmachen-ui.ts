/**
 * Gemeinsame Gestaltungsbausteine der Mitmachen-Seiten (aufruf, mitglied-werden, spenden, ehrenamt).
 *
 * Eine Stelle für Knöpfe, Textlinks und Icons, damit die vier Seiten gleich aussehen.
 * Die Icons sind eigene SVG-Pfade und werden nur an <svg set:html> übergeben (guidelines.md §14.7).
 */

/** Hauptknopf: Markenrot, weißer Text (Kontrast ca. 4,8:1). Fokusring-Farbe und Offset setzt die Seite passend zum Grund. */
export const primaryButton =
  'inline-flex items-center justify-center gap-2 rounded-md border-2 border-transparent bg-brand-red px-8 py-3 text-h3 text-white no-underline shadow-lg transition-colors hover:bg-brand-red-active focus:outline-none focus-visible:ring-4 focus-visible:ring-offset-2 motion-reduce:transition-none';

/** Zweitknopf auf dunklem Grund: weiße Kontur. Beide Knöpfe haben einen 2-px-Rand (der Hauptknopf einen transparenten), damit sie im Raster gleich hoch sind. */
export const secondaryButtonDark =
  'inline-flex items-center justify-center gap-2 rounded-md border-2 border-white/30 px-8 py-3 text-h3 text-white no-underline transition-colors hover:bg-white/10 focus:outline-none focus-visible:ring-4 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-slate-950 motion-reduce:transition-none';

/** Textlink auf hellem Grund. */
export const textLink =
  'font-semibold text-brand-cyan underline decoration-1 underline-offset-2 hover:text-brand-cyan-hover focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-cyan';

export const icons = {
  chevronRight: `<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5l7 7-7 7" />`,
  arrowDown: `<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 14l-7 7m0 0l-7-7m7 7V3" />`,
  arrowRight: `<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M14 5l7 7m0 0l-7 7m7-7H3" />`,
  external: `<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />`,
  check: `<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2.5" d="M5 13l4 4L19 7" />`,
  mail: `<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />`,
  copy: `<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z" />`,
  shield: `<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />`,
  lock: `<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />`,
  calendar: `<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />`,
  pause: `<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M10 6v12m4-12v12" />`,
  play: `<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M7 5.5v13a.5.5 0 00.77.42l10-6.5a.5.5 0 000-.84l-10-6.5A.5.5 0 007 5.5z" />`,
} as const;

export type IconName = keyof typeof icons;

/** Vertrauensleiste unter den Abschlüssen (Quellen: siehe Kopf von mitglied-werden.astro). */
export const trustIndicators: ReadonlyArray<{ label: string; icon: IconName }> = [
  { label: 'Gemeinnützig anerkannt', icon: 'shield' },
  { label: 'Unabhängige Friedensarbeit', icon: 'lock' },
  { label: 'Seit 2015 aktiv', icon: 'calendar' },
];

/** Bild in zwei Breiten (960/1920 px, 16:9) als JPG und optional WebP, erzeugt mit sharp. */
export interface MitmachenBild {
  /** srcset der WebP-Fassungen, z. B. '/images/x-960.webp 960w, /images/x-1920.webp 1920w' */
  webp?: string;
  /** srcset der JPG-Fassungen */
  jpg: string;
  /** Fallback-Quelle (größte JPG-Fassung) */
  src: string;
  /** Alternativtext; leer, wenn das Bild nur Stimmung trägt */
  alt: string;
}

/**
 * Stummes Hintergrundvideo für den Hero (MitmachenHero), selbst gehostet unter public/videos/.
 * Kurze, nahtlose Schleife (Ende blendet in den Anfang über), ohne Ton, höchstens 1280 px breit.
 * Das Hero-Bild bleibt Standbild darunter.
 */
export interface MitmachenVideo {
  /** MP4 (H.264), z. B. '/videos/spenden-hero.mp4' */
  mp4: string;
  /** Optional WebM (VP9); wird zuerst angeboten, lohnt sich nur, wenn die Datei kleiner ist */
  webm?: string;
  /** Urheber, falls nicht von der Kampagne; wird neben dem Pause-Knopf genannt */
  nachweis?: string;
  /** Link zum Urheber */
  nachweisUrl?: string;
}
