/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        navy: {
          50: '#F0F4F9',
          100: '#DCE5F2',
          200: '#B8CAE5',
          300: '#8BA8D2',
          400: '#5C82BC',
          500: '#3761A2',
          600: '#254B86',
          700: '#1B3A6B',
          800: '#132C53',
          900: '#0B1F3A',
          950: '#061326',
        },
        civic: {
          teal: '#0D9488',
          'teal-light': '#14B8A6',
          'teal-dark': '#0F766E',
          surface: '#F8FAFC',
          border: '#E2E8F0',
        },
      },
      fontFamily: {
        sans: ['"Plus Jakarta Sans"', 'Inter', 'system-ui', '-apple-system', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'ui-monospace', 'SFMono-Regular', 'monospace'],
      },
      boxShadow: {
        card: '0 1px 3px 0 rgba(11, 31, 58, 0.06), 0 1px 2px -1px rgba(11, 31, 58, 0.04)',
        elevated: '0 10px 25px -5px rgba(11, 31, 58, 0.10), 0 8px 10px -6px rgba(11, 31, 58, 0.06)',
      },
    },
  },
  plugins: [],
};
