/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        navy: {
          900: '#0B2545',
          800: '#13497B',
          700: '#1A5A95',
        },
        teal: {
          600: '#1E7A6F',
          700: '#165C54',
        },
        emerald: {
          600: '#1E7A45',
        },
        coral: {
          600: '#A8322D',
        },
        amber: {
          600: '#B8791A',
        }
      }
    },
  },
  plugins: [],
}
