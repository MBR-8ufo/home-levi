/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        cream: { 50: '#FDF8F3', 100: '#FAF0E6', 200: '#F5E4D2' },
        warm: {
          50: '#FFF8F0',
          100: '#FFE8D6',
          200: '#FFD4A8',
          300: '#FFB877',
          400: '#FF9A52',
          500: '#E76F51',
          600: '#D45A3C',
        },
        sage: {
          50: '#F0F5F2',
          100: '#D9E5DC',
          200: '#B5CDBC',
          300: '#8FB39C',
          400: '#6B9882',
          500: '#2A9D8F',
          600: '#1F7A6F',
        },
        navy: { 500: '#264653', 600: '#1D3640' },
        sand: { 100: '#FCF6E8', 200: '#F7E9C2', 300: '#E9C46A' },
      },
      fontFamily: {
        sans: ['system-ui', '-apple-system', 'Segoe UI', 'Heebo', 'Arial', 'sans-serif'],
      },
      boxShadow: {
        soft: '0 2px 8px rgba(0, 0, 0, 0.06)',
        card: '0 4px 12px rgba(0, 0, 0, 0.08)',
      },
    },
  },
  plugins: [],
};
