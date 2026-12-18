/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        primary: '#123F36',
        secondary: '#0D302A',
        background: '#F5F6F2',
        surface: '#FFFFFF',
        accent: '#E3B341',
        ink: '#17251F',
        muted: '#75837B',
        danger: '#D94B45',
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', '-apple-system', 'sans-serif'],
        mono: ['JetBrains Mono', 'ui-monospace', 'SFMono-Regular', 'monospace'],
      },
      boxShadow: {
        card: '0 1px 3px 0 rgba(18, 63, 54, 0.08), 0 1px 2px -1px rgba(18, 63, 54, 0.06)',
        elevated: '0 10px 25px -5px rgba(13, 48, 42, 0.10), 0 4px 10px -4px rgba(13, 48, 42, 0.05)',
      },
    },
  },
  plugins: [],
};
