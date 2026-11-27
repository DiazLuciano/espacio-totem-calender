/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        totem: {
          cream: '#F7F3EA',
          sand: '#EDE6D6',
          ink: '#2E2A24',
          green: '#3E6B4F',
          'green-dark': '#2F5540',
          'green-soft': '#E7F0E5',
          'amber-soft': '#F7ECCB',
          orange: '#FF7200',
          'orange-ink': '#B85000',
        },
      },
      fontFamily: {
        sans: ['"DM Sans"', 'ui-sans-serif', 'system-ui', 'sans-serif'],
        display: ['Fraunces', 'Georgia', 'ui-serif', 'serif'],
      },
    },
  },
  plugins: [],
}
