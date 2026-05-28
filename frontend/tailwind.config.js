/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        glass: 'rgba(255, 255, 255, 0.18)',
        rose: '#e5b6c7',
        blush: '#f7d9d5',
        cream: '#f5eee6',
        slate: '#435160',
      },
      boxShadow: {
        glass: '0 20px 50px rgba(79, 45, 62, 0.12)',
      },
    },
  },
  plugins: [],
}
