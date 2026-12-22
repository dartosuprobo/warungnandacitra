/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Inter', 'sans-serif'],
      },
      colors: {
        primary: '#F97316', // Oranye
        secondary: '#1E293B', // Abu-abu tua
        light: '#F8FAFC', // Putih keabuan
        dark: '#0F172A', // Sangat gelap
      },
    },
  },
  plugins: [
    require('tailwindcss-animated')
  ],
}