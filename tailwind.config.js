/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        brand: {
          50: '#eef6ff',
          100: '#d9eaff',
          500: '#2f7df6',
          600: '#1f6fe5',
          700: '#1a5dc0',
        },
      },
    },
  },
  plugins: [],
}
