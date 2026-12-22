/** @type {import('tailwind.css').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Inter', 'system-ui', '-apple-system', 'sans-serif'],
        serif: ['"Source Serif 4"', 'Georgia', 'serif'],
      },
      colors: {
        ink: {
          50: '#f6f7f8',
          100: '#e8eaed',
          200: '#d2d6db',
          300: '#aab1ba',
          400: '#727c8b',
          500: '#4e5764',
          600: '#3a4250',
          700: '#2d3440',
          800: '#1d222b',
          900: '#12151b',
        },
      },
    },
  },
  plugins: [],
};
