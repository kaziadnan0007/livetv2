/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      fontFamily: {
        display: ['Impact', 'Arial Black', 'sans-serif'],
        body: ['Arial', 'sans-serif'],
      },
    },
  },
  plugins: [],
}
