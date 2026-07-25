import type { Config } from 'tailwindcss'

export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        xmas: {
          red: '#B91C1C',
          'red-light': '#EF4444',
          'red-dark': '#7F1D1D',
          green: '#15803D',
          'green-light': '#22C55E',
          'green-dark': '#14532D',
          gold: '#D97706',
          'gold-light': '#FCD34D',
          cream: '#FEF9F0',
          snow: '#F8FAFC',
        },
      },
      fontFamily: {
        display: ['"Luckiest Guy"', '"Mountains of Christmas"', 'cursive'],
        body: ['Nunito', 'sans-serif'],
      },
      animation: {
        'snow-fall': 'snowfall linear infinite',
        'sway': 'sway ease-in-out infinite',
        'pulse-slow': 'pulse 3s ease-in-out infinite',
        'bounce-slow': 'bounce 2s ease-in-out infinite',
      },
      keyframes: {
        snowfall: {
          '0%': { transform: 'translateY(-10px) rotate(0deg)', opacity: '1' },
          '100%': { transform: 'translateY(100vh) rotate(360deg)', opacity: '0.3' },
        },
        sway: {
          '0%, 100%': { transform: 'rotate(-3deg)' },
          '50%': { transform: 'rotate(3deg)' },
        },
      },
    },
  },
  plugins: [],
} satisfies Config
