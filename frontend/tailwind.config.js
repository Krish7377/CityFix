/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ['./src/**/*.{js,ts,jsx,tsx,mdx}'],
  theme: {
    extend: {
      colors: {
        primary: {
          50:  '#eef2ff',
          100: '#e0e7ff',
          500: '#2B3264',
          600: '#242a52',
          700: '#1f2446',
        },
        secondary: {
          500: '#29524A',
          600: '#1f3f38',
        },
        accent: {
          500: '#E9BCB7',
        },
        background: {
          DEFAULT: '#F8F9FA',
          card: '#ffffff',
        },
      },
    },
  },
  plugins: [],
};