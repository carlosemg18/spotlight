/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  // Dark mode is the default and only required theme (SPEC §2). We still set the
  // strategy to 'class' so any future light variant is opt-in, never automatic.
  darkMode: 'class',
  theme: {
    // Colors map to CSS custom properties so the in-app "high contrast" toggle
    // can override them at the :root level (see src/styles/index.css).
    colors: {
      transparent: 'transparent',
      current: 'currentColor',
      bg: 'var(--c-bg)',
      surface: 'var(--c-surface)',
      'surface-2': 'var(--c-surface-2)',
      border: 'var(--c-border)',
      text: 'var(--c-text)',
      'text-muted': 'var(--c-text-muted)',
      gold: 'var(--c-gold)',
      teal: 'var(--c-teal)',
      coral: 'var(--c-coral)',
    },
    extend: {
      fontFamily: {
        // Atkinson Hyperlegible is the legibility backbone (SPEC §2). Self-hosted
        // via @fontsource so it works fully offline.
        sans: [
          '"Atkinson Hyperlegible"',
          'system-ui',
          '-apple-system',
          'Segoe UI',
          'Roboto',
          'sans-serif',
        ],
      },
      // rem-based so the whole type scale grows with the A / A+ / A++ control,
      // which sets the root font-size. Sizes shown are at 1.0× (20px root).
      fontSize: {
        caption: ['0.8rem', { lineHeight: '1.5' }], // 16px — never smaller
        body: ['1rem', { lineHeight: '1.6' }], // 20px
        lg: ['1.2rem', { lineHeight: '1.5' }], // 24px
        h3: ['1.4rem', { lineHeight: '1.35', fontWeight: '700' }], // 28px
        h2: ['1.5rem', { lineHeight: '1.3', fontWeight: '700' }], // 30px
        h1: ['1.7rem', { lineHeight: '1.2', fontWeight: '700' }], // 34px
      },
      minHeight: {
        // Hard 56px floor for interactive areas (SPEC §2).
        tap: '56px',
      },
      minWidth: {
        tap: '56px',
      },
      borderRadius: {
        xl: '1rem',
        '2xl': '1.25rem',
      },
      boxShadow: {
        card: '0 1px 0 0 rgba(0,0,0,0.4)',
      },
      ringColor: {
        DEFAULT: 'var(--c-gold)',
      },
    },
  },
  plugins: [],
};
