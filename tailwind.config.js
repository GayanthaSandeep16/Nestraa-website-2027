/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx,ts,tsx}'],
  theme: {
    extend: {
      colors: {
        // Nestraa brand palette (same colours as before, now named)
        forest: {
          950: '#03110a',
          900: '#062f22',
          850: '#07140e',
          800: '#0b3d2e',
          700: '#112b21',
          600: '#1a4a37'
        },
        gold: {
          DEFAULT: '#D4A017',
          light: '#f6d06b',
          dark: '#b8860b'
        },
        cream: {
          DEFAULT: '#f6f3ea',
          dark: '#f9f6ec'
        }
      },
      fontFamily: {
        sans: ['"Plus Jakarta Sans"', 'Inter', 'ui-sans-serif', 'system-ui', 'sans-serif'],
        serif: ['Fraunces', 'ui-serif', 'Georgia', 'serif']
      },
      keyframes: {
        'fade-up': {
          '0%': { opacity: '0', transform: 'translateY(24px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' }
        }
      },
      animation: {
        'fade-up': 'fade-up 0.9s cubic-bezier(0.22, 1, 0.36, 1) both'
      }
    }
  },
  plugins: []
}
