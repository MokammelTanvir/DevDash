/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ['./index.html', './script.js'],
  darkMode: 'class',
  theme: {
    extend: {
      fontFamily: {
        sans: ['Inter', 'sans-serif'],
        mono: ['Fira Code', 'monospace']
      },
      colors: {
        primary: '#4F46E5',
        secondary: '#10B981',
        dark: {
          bg: '#0F0F23',
          card: '#1E1E2F',
          border: '#2D2D44'
        }
      }
    }
  },
  plugins: []
};
