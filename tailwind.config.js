/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        dark: {
          bg: '#000000',
          text: '#e5e5e5',
          border: '#333333',
        },
        light: {
          bg: '#ffffff',
          text: '#1a1a1a',
          border: '#e5e5e5',
        }
      }
    },
  },
  plugins: [
    require('@tailwindcss/typography'),
  ],
}
