/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        leaf: {
          DEFAULT: '#0E3B2C',
          50: '#E8F1EE',
          100: '#C5DDD5',
          200: '#8FBBAA',
          300: '#5A9980',
          400: '#2F6D55',
          500: '#0E3B2C',
          600: '#0B3225',
          700: '#08281E',
          800: '#051E16',
          900: '#03140F',
        },
        plantain: {
          DEFAULT: '#FFC933',
          50: '#FFF9E6',
          100: '#FFF0BF',
          200: '#FFE38A',
          300: '#FFD65C',
          400: '#FFC933',
          500: '#F5B800',
          600: '#CC9900',
          700: '#997300',
          800: '#664D00',
          900: '#332600',
        },
        bissap: {
          DEFAULT: '#A3154A',
          50: '#FBEAED',
          100: '#F5CAD6',
          200: '#E995AD',
          300: '#DD6084',
          400: '#C22D5F',
          500: '#A3154A',
          600: '#86113D',
          700: '#680D2F',
          800: '#4B0922',
          900: '#2D0514',
        },
        manioc: '#FFFFFF',
        sand: '#FAF7F2',
        ink: '#1A1A1A',
      },
      fontFamily: {
        heading: ['"Bricolage Grotesque"', 'system-ui', 'sans-serif'],
        body: ['"Figtree"', 'system-ui', 'sans-serif'],
      },
      boxShadow: {
        soft: '0 8px 30px rgba(14, 59, 44, 0.08)',
        card: '0 4px 20px rgba(14, 59, 44, 0.06)',
        lifted: '0 16px 40px rgba(14, 59, 44, 0.14)',
      },
      backgroundImage: {
        'manioc-weave':
          'repeating-linear-gradient(135deg, transparent, transparent 10px, rgba(14,59,44,0.035) 10px, rgba(14,59,44,0.035) 12px)',
        'manioc-weave-light':
          'repeating-linear-gradient(135deg, transparent, transparent 10px, rgba(255,255,255,0.06) 10px, rgba(255,255,255,0.06) 12px)',
      },
      borderRadius: {
        '4xl': '2rem',
      },
    },
  },
  plugins: [],
}
