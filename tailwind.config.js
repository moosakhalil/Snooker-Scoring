/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        felt: { DEFAULT: '#0b6b3a', dark: '#063d21', light: '#0e8c4c' },
        // Snooker ball colors
        ball: {
          red: '#d11f1f',
          yellow: '#f2c200',
          green: '#1f8a3b',
          brown: '#7a4a23',
          blue: '#1f5fd1',
          pink: '#ef6aa3',
          black: '#1a1a1a',
        },
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
      },
    },
  },
  plugins: [],
};
