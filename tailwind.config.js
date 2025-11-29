/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['system-ui', 'sans-serif']
      },
      colors: {
        brand: {
          DEFAULT: '#3B82F6'
        }
      }
    }
  },
  plugins: []
};


