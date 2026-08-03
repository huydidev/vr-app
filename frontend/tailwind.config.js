/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    extend: {
      colors: {
        blue: {
          50: '#eff6ff',
          100: '#dbeafe',
          200: '#bfdbfe',
          300: '#93c5fd',
          400: '#60a5fa',
          500: '#3b82f6',
          // Force brand colors for 600, 700, 800, 900
          600: '#1e3a8a', // Replace bright blue with Navy Blue
          700: '#172554', // Darker navy for hover states
          800: '#172554',
          900: '#1e3a8a',
          950: '#172554'
        }
      }
    },
  },
  plugins: [],
};
