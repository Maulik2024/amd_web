import type { Config } from 'tailwindcss';

const config: Config = {
  darkMode: 'class',
  content: ['./src/**/*.{js,ts,jsx,tsx,mdx}'],
  theme: {
    extend: {
      colors: {
        cream: {
          DEFAULT: '#FBF7F1',
          50: '#FFFFFF',
          100: '#FBF7F1',
          200: '#F5EDE1',
        },
        beige: {
          DEFAULT: '#EFE3D3',
          light: '#F5EEE3',
          dark: '#E2D2BC',
        },
        rose: {
          50: '#FBF1EF',
          100: '#F3DCDA',
          300: '#D9A8AE',
          500: '#B76E79',
          600: '#9C5763',
          700: '#7C4550',
        },
        ink: {
          DEFAULT: '#221D1A',
          light: '#4A4038',
          muted: '#7A6F63',
        },
      },
      fontFamily: {
        display: ['var(--font-display)', 'serif'],
        sans: ['var(--font-sans)', 'sans-serif'],
      },
      borderRadius: {
        xl: '1rem',
        '2xl': '1.5rem',
      },
      boxShadow: {
        soft: '0 10px 40px -15px rgba(34, 29, 26, 0.15)',
        card: '0 4px 20px -6px rgba(34, 29, 26, 0.08)',
      },
      keyframes: {
        glow: {
          '0%, 100%': { opacity: '0.55', transform: 'scale(1)' },
          '50%': { opacity: '0.85', transform: 'scale(1.08)' },
        },
        'fade-up': {
          '0%': { opacity: '0', transform: 'translateY(16px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
      },
      animation: {
        glow: 'glow 6s ease-in-out infinite',
        'fade-up': 'fade-up 0.6s ease-out forwards',
      },
    },
  },
  plugins: [],
};
export default config;
