/** @type {import('tailwindcss').Config} */
module.exports = {
  darkMode: 'class', // or 'media' for system-based
  content: ["./src/**/*.{js,jsx,ts,tsx}"],
  theme: {
    extend: {
      colors: {
        screen: {
          light: '#ffffff',
          dark: '#090F24'
        },
        component: {
          light: '#ffffff',
          dark: '#292929',
        },
        background: {
          light: '#ffffff',
          dark: '#111827',
        },
        text: {
          light: '#090F24',
          dark: '#ffffff',
        },
        button: {
          light: '#090F24',
          dark: '#4CA0F5'
        },
        border: "#989898",
        pink: "#F47A6B",
        yellow: "#FFBF62",
        green: "#1EC4AF",
        textBlue: "#0072BC",
        navyBlue: '#090F24',
        'chart-red': '#FF0000',
        'chart-blue': '#60a5fa',
        'chart-green': '#34d399',
      },
    },
  },
  plugins: [],
};