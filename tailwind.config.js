/** @type {import('tailwindcss').Config} */
export default {
  darkMode: ['class', '[data-faserf-theme="dark"]', '[data-faserf-theme="oled"]'],
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        bg: 'var(--faserf-bg)',
        surface: {
          DEFAULT: 'var(--faserf-surface)',
          2: 'var(--faserf-surface-2)',
          3: 'var(--faserf-surface-3)',
        },
        text: {
          DEFAULT: 'var(--faserf-text)',
          muted: 'var(--faserf-text-muted)',
          subtle: 'var(--faserf-text-subtle)',
        },
        border: {
          DEFAULT: 'var(--faserf-border)',
          strong: 'var(--faserf-border-strong)',
        },
        accent: {
          DEFAULT: 'var(--faserf-accent)',
          hover: 'var(--faserf-accent-hover)',
          active: 'var(--faserf-accent-active)',
          soft: 'var(--faserf-accent-soft)',
          text: 'var(--faserf-accent-text)',
        },
        tcl: {
          dark: 'var(--faserf-bg)',
          card: 'var(--faserf-surface)',
          red: 'var(--faserf-accent)',
          accent: 'var(--tcl-accent)',
        },
      },
      fontFamily: {
        sans: ['var(--faserf-font-sans)'],
        mono: ['var(--faserf-font-mono)'],
      },
      borderRadius: {
        xs: 'var(--faserf-radius-xs)',
        sm: 'var(--faserf-radius-sm)',
        md: 'var(--faserf-radius-md)',
        lg: 'var(--faserf-radius-lg)',
        xl: 'var(--faserf-radius-xl)',
        full: 'var(--faserf-radius-full)',
      },
      boxShadow: {
        1: 'var(--faserf-shadow-1)',
        2: 'var(--faserf-shadow-2)',
        3: 'var(--faserf-shadow-3)',
        4: 'var(--faserf-shadow-4)',
      },
    },
  },
  plugins: [],
}
