import type { Config } from 'tailwindcss'

export default {
  content: [
    './app/**/*.{ts,tsx}',
    './src/**/*.{ts,tsx}',
  ],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        gold: {
          50:  '#fdf8ec', 100: '#f9edca', 200: '#f2d98f',
          300: '#e8be4e', 400: '#d4a017', 500: '#b8860f',
          600: '#9a6e0c', 700: '#7a540a', 800: '#5e3f08', 900: '#452d06',
        },
        ink: {
          50:  '#f5f4f0', 100: '#e8e6df', 200: '#ccc9be',
          300: '#aaa79a', 400: '#888479', 500: '#6b6760',
          600: '#524f49', 700: '#3b3935', 800: '#252421', 900: '#141310',
        },
      },
      fontFamily: {
        arabic: ['Amiri', 'serif'],
      },
    },
  },
  plugins: [],
} satisfies Config
