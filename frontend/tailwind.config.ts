import type { Config } from 'tailwindcss'

export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        // Verde bosco: sfondi e superfici scure.
        pine: {
          950: '#081711',
          900: '#0C2119',
          800: '#14342B',
          700: '#1C4536',
          600: '#2F6B4F',
          500: '#3E8862',
        },
        // Crema: card e superfici chiare.
        cream: {
          50: '#FEFCF7',
          100: '#FBF6EC',
          200: '#F3EAD9',
          300: '#E5D6BC',
        },
        // Rosso bacca: azioni primarie e stati critici.
        berry: {
          700: '#8E0D17',
          600: '#C1121F',
          500: '#D93A45',
          100: '#FBE4E5',
        },
        // Oro caldo: accenti, bordi, dettagli decorativi.
        gold: {
          600: '#A87A2C',
          500: '#C9963F',
          400: '#DFB666',
          300: '#EDD49B',
          100: '#FAEFD6',
        },
        // Testi su fondo chiaro.
        ink: {
          900: '#20180F',
          700: '#4A3D2E',
          500: '#6E5F4C',
          400: '#8B7C68',
        },
      },
      fontFamily: {
        display: ['Fraunces', 'Georgia', 'Times New Roman', 'serif'],
        sans: ['Inter', 'system-ui', '-apple-system', 'Segoe UI', 'sans-serif'],
      },
      borderRadius: {
        card: '1.25rem',
      },
      boxShadow: {
        card: '0 1px 2px rgba(12, 33, 25, 0.06), 0 8px 24px -12px rgba(12, 33, 25, 0.28)',
        lift: '0 2px 4px rgba(12, 33, 25, 0.08), 0 16px 32px -16px rgba(12, 33, 25, 0.36)',
        glow: '0 0 0 1px rgba(201, 150, 63, 0.35), 0 12px 40px -16px rgba(201, 150, 63, 0.55)',
      },
      animation: {
        'snow-fall': 'snowfall linear infinite',
        'fade-up': 'fadeUp 0.4s ease-out both',
        'fade-in': 'fadeIn 0.3s ease-out both',
        reveal: 'reveal 0.6s cubic-bezier(0.16, 1, 0.3, 1) both',
      },
      keyframes: {
        snowfall: {
          '0%': { transform: 'translateY(-5vh) translateX(0)', opacity: '0' },
          '10%': { opacity: '0.65' },
          '90%': { opacity: '0.35' },
          '100%': { transform: 'translateY(105vh) translateX(2rem)', opacity: '0' },
        },
        fadeUp: {
          from: { opacity: '0', transform: 'translateY(0.75rem)' },
          to: { opacity: '1', transform: 'none' },
        },
        fadeIn: {
          from: { opacity: '0' },
          to: { opacity: '1' },
        },
        reveal: {
          from: { opacity: '0', transform: 'scale(0.94) translateY(0.5rem)' },
          to: { opacity: '1', transform: 'none' },
        },
      },
    },
  },
  plugins: [],
} satisfies Config
