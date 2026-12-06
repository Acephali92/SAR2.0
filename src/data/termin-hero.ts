/**
 * Header-Bilder für einzelne Termin-Seiten (/aktionen/<slug>/), zugeordnet über den Slug.
 *
 * Bewusst nicht über das Titelbild des Termins (`image` im CMS): Termine aus der Fixture können
 * kein lokales Bild tragen (der Payload-Loader lädt Bilder nur aus dem CMS), und für ein Hero-Bild
 * braucht es srcset und feste Maße. Der Eintrag hängt am Slug und gilt deshalb auch weiter, wenn
 * der Termin später im CMS angelegt wird.
 *
 * Gerendert von src/layouts/EventLayout.astro (Prop `heroBild`), übergeben von
 * src/pages/aktionen/[...slug].astro.
 */

export interface TerminHeroBild {
  /** srcset der WebP-Fassungen */
  webp: string;
  /** srcset der JPEG-Fassungen (Fallback) */
  jpg: string;
  /** Standard-Bild für `src` */
  src: string;
  width: number;
  height: number;
  alt: string;
  /** Sichtbarer Bildnachweis */
  nachweis: string;
  nachweisUrl: string;
  /** Vorschaubild für og:image */
  og: string;
}

export const terminHeroBilder: Record<string, TerminHeroBild> = {
  /**
   * Offizielle Grafik „Peace Wave 2026“ von World BEYOND War und IPB, angeboten zum Herunterladen
   * auf https://worldbeyondwar.org/de/wave/ (Datei Peace-Wave-2026.png). Unbeschnitten (16:9),
   * damit die Logos oben rechts und unten links vollständig bleiben; auch das og-Bild ist 16:9.
   * Mit sharp nach WebP/JPEG verkleinert, sonst unbearbeitet.
   */
  'friedenswelle-2026': {
    webp: '/images/friedenswelle-2026-960.webp 960w, /images/friedenswelle-2026-1920.webp 1920w',
    jpg: '/images/friedenswelle-2026-960.jpg 960w, /images/friedenswelle-2026-1920.jpg 1920w',
    src: '/images/friedenswelle-2026-1920.jpg',
    width: 1920,
    height: 1080,
    alt: 'Grafik der Friedenswelle 2026: eine sich brechende Welle in Violett und Orange, mit den Logos von World BEYOND War und dem Internationalen Friedensbüro (IPB)',
    nachweis: 'World BEYOND War / IPB',
    nachweisUrl: 'https://worldbeyondwar.org/de/wave/',
    og: '/images/friedenswelle-2026-og.jpg',
  },
};
