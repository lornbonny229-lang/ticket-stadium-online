/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  darkMode: 'class',
  theme: {
    extend: {
      fontFamily: {
        // Khmer fonts
        khmer:    ['"Kantumruy Pro"', 'Hanuman', 'sans-serif'],
        hanuman:  ['Hanuman', 'serif'],
        // Latin / UI font
        sans:     ['Inter', 'ui-sans-serif', 'system-ui', '-apple-system', 'sans-serif'],
        // Combined — Khmer first, Latin fallback
        body:     ['"Kantumruy Pro"', 'Hanuman', 'Inter', 'ui-sans-serif', 'sans-serif'],
      },
      colors: {
        blue: {
          50: '#ecfdf5',
          100: '#d1fae5',
          200: '#a7f3d0',
          300: '#6ee7b7',
          400: '#34d399',
          500: '#10b981',
          600: '#059669',
          700: '#047857',
          800: '#065f46',
          900: '#064e3b',
          950: '#022c22',
        },
        primary: {
          50: '#ecfdf5',
          100: '#d1fae5',
          500: '#10b981',
          600: '#059669',
          700: '#047857',
          900: '#064e3b',
        },
        stadium: {
          green:  '#22c55e',
          red:    '#ef4444',
          yellow: '#eab308',
          vip:    '#8b5cf6',
          gold:   '#d97706',
        },
        khmer: {
          gold:   '#fbbf24',
          dark:   '#060401',
          red:    '#cc1f1a',   // Cambodian flag red
          blue:   '#032ea1',   // Cambodian flag blue
        }
      },
      animation: {
        'fade-in':    'fadeIn 0.3s ease-in-out',
        'slide-up':   'slideUp 0.3s ease-out',
        'pulse-slow': 'pulse 3s infinite',
        'hero-fade':  'heroFade 0.8s ease-in-out',
      },
      keyframes: {
        fadeIn: {
          '0%':   { opacity: '0' },
          '100%': { opacity: '1' }
        },
        slideUp: {
          '0%':   { transform: 'translateY(20px)', opacity: '0' },
          '100%': { transform: 'translateY(0)',     opacity: '1' }
        },
        heroFade: {
          '0%':   { opacity: '0', transform: 'scale(1.04)' },
          '100%': { opacity: '1', transform: 'scale(1)' }
        },
      }
    },
  },
  plugins: [],
}
