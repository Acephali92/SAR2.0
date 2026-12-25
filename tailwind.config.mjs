/** @type {import('tailwindcss').Config} */
export default {
  content: ['./src/**/*.{astro,html,js,jsx,md,mdx,svelte,ts,tsx,vue}'],

  theme: {
    // Textrollen (guidelines.md §7.6) ersetzen die Größenstufen xs bis 9xl vollständig.
    // Werte stehen als Variablen in src/styles/global.css; .stimme-lesen setzt einige davon um.
    // Schriftfamilie und Schreibweise je Rolle: @layer components in global.css.
    fontSize: {
      display: ['var(--text-display)', { lineHeight: 'var(--text-display-zeile)', letterSpacing: '0', fontWeight: '800' }],
      h1: ['var(--text-h1)', { lineHeight: 'var(--text-h1-zeile)', letterSpacing: '0', fontWeight: 'var(--text-h1-gewicht)' }],
      h2: ['var(--text-h2)', { lineHeight: 'var(--text-h2-zeile)', letterSpacing: '0', fontWeight: 'var(--text-h2-gewicht)' }],
      h3: ['var(--text-h3)', { lineHeight: 'var(--text-h3-zeile)', letterSpacing: '0', fontWeight: '600' }],
      lead: ['var(--text-lead)', { lineHeight: 'var(--text-lead-zeile)', letterSpacing: '0' }],
      body: ['var(--text-body)', { lineHeight: 'var(--text-body-zeile)', letterSpacing: '0' }],
      ui: ['var(--text-ui)', { lineHeight: 'var(--text-ui-zeile)', letterSpacing: '0' }],
      caption: ['var(--text-caption)', { lineHeight: 'var(--text-caption-zeile)', letterSpacing: '0' }],
      meta: ['var(--text-meta)', { lineHeight: 'var(--text-meta-zeile)', letterSpacing: '0' }],
      label: ['var(--text-label)', { lineHeight: 'var(--text-label-zeile)', letterSpacing: 'var(--text-label-laufweite)', fontWeight: '600' }],
      kennzahl: ['var(--text-kennzahl)', { lineHeight: 'var(--text-kennzahl-zeile)', letterSpacing: '0', fontWeight: 'var(--text-kennzahl-gewicht)' }],
    },

    // Schnitte (guidelines.md §7.5): Fira Sans hat 400, 600 und 800, Vollkorn 400 und 600.
    fontWeight: {
      normal: '400',
      semibold: '600',
      extrabold: '800',
    },

    extend: {
      // Custom color palette — values come from the CSS custom properties
      // defined in src/styles/global.css (single source of truth).
      colors: {
        // Backgrounds / borders
        surface: {
          800: 'rgb(var(--color-bg-secondary) / <alpha-value>)',
          700: 'rgb(var(--color-border) / <alpha-value>)',
          600: 'rgb(var(--color-border-strong) / <alpha-value>)',
        },
        // Text colors
        content: {
          primary: 'rgb(var(--color-text-primary) / <alpha-value>)',
          secondary: 'rgb(var(--color-text-secondary) / <alpha-value>)',
          tertiary: 'rgb(var(--color-text-tertiary) / <alpha-value>)',
          muted: 'rgb(var(--color-text-muted) / <alpha-value>)',
        },
        // Accent colors
        accent: {
          amber: 'rgb(var(--color-accent-warning) / <alpha-value>)',
          red: 'rgb(var(--color-accent-danger) / <alpha-value>)',
          emerald: 'rgb(var(--color-accent-success) / <alpha-value>)',
          sky: 'rgb(var(--color-accent-info) / <alpha-value>)',
        },
        // Hintergrund der Terminseiten (Nachthimmel-Verlauf)
        event: {
          night: 'rgb(var(--color-event-night) / <alpha-value>)',
          'night-mid': 'rgb(var(--color-event-night-mid) / <alpha-value>)',
        },
        // Brand colors (CTA red / cyan-blue, with hover/active variants)
        brand: {
          red: {
            DEFAULT: 'rgb(var(--color-brand-red) / <alpha-value>)',
            hover: 'rgb(var(--color-brand-red-hover) / <alpha-value>)',
            active: 'rgb(var(--color-brand-red-active) / <alpha-value>)',
          },
          cyan: {
            DEFAULT: 'rgb(var(--color-brand-cyan) / <alpha-value>)',
            hover: 'rgb(var(--color-brand-cyan-hover) / <alpha-value>)',
          },
        },
      },

      // Schriftrollen (guidelines.md §7.5): Die Schriftlisten stehen nur in
      // src/styles/global.css, hier wird nur auf die Variablen verwiesen.
      fontFamily: {
        sans: 'var(--font-sans)',
        serif: 'var(--font-serif)',
        // Keine Webschrift: Code, IBAN und BIC nehmen die Monospace-Schrift des Systems
        mono: 'var(--font-mono)',
        parole: 'var(--font-parole)',
        notiz: 'var(--font-notiz)',
      },

      // Max widths for content
      maxWidth: {
        'content': '72rem',
        // Zeilenlänge für längeren Text (§7.7): etwa 70 Zeichen, in em der eigenen Schriftgröße
        'zeile': 'var(--zeilenlaenge)',
      },

      // Abstände (guidelines.md §7.8): Die Tailwind-Stufen bleiben, weil Größen (w-5, h-5) sie
      // brauchen; für Abstände sind nur die Rasterstufen erlaubt (scripts/check-source.mjs).
      // Dazu benannte Abstände, Werte je Fensterbreite in src/styles/global.css:
      // px-rand, py-abschnitt, mt-block, gap-karten, mb-titel
      spacing: {
        rand: 'var(--abstand-rand)',
        abschnitt: 'var(--abstand-abschnitt)',
        block: 'var(--abstand-block)',
        karten: 'var(--abstand-karten)',
        titel: 'var(--abstand-titel)',
      },

      // Border radius
      borderRadius: {
        'sm': '0.25rem',
        'DEFAULT': '0.375rem',
        'md': '0.5rem',
        'lg': '0.75rem',
      },

      // Custom animations
      animation: {
        'fade-in': 'fadeIn 0.3s ease-out',
        'slide-up': 'slideUp 0.3s ease-out',
      },
      keyframes: {
        fadeIn: {
          '0%': { opacity: '0' },
          '100%': { opacity: '1' },
        },
        slideUp: {
          '0%': { opacity: '0', transform: 'translateY(10px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
      },
    },
  },

  plugins: [],
};
