/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        primary: '#0A0A0A',
        secondary: '#171717',
        background: '#F4F4F2',
        surface: '#FFFFFF',
        accent: '#D4D4CE',
        ink: '#0A0A0A',
        muted: '#737373',
        danger: '#DC2626',
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', '-apple-system', 'sans-serif'],
        mono: ['JetBrains Mono', 'ui-monospace', 'SFMono-Regular', 'monospace'],
      },
      boxShadow: {
        card: '0 2px 12px -2px rgba(0, 0, 0, 0.05), 0 1px 3px 0 rgba(0, 0, 0, 0.03)',
        elevated: '0 20px 40px -12px rgba(0, 0, 0, 0.10)',
      },
    },
  },
  plugins: [],
};
