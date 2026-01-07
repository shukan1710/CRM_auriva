/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        auriva: '#1a73e8', // You can change this to Auriva's brand color
      }
    },
  },
  plugins: [],
}