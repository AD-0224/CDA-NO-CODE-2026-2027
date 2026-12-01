/** @type {import('tailwindcss').Config} */
export default {
  content: ['./src/**/*.{astro,html,js,jsx,ts,tsx}'],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        paper: {
          bg: '#FAF6F0',
          card: '#FFFFFF',
          subtle: '#F4EFE6',
          border: '#E6DFD5',
          darkBg: '#161211',
          darkCard: '#1F1A18',
          darkSubtle: '#282220',
          darkBorder: '#362E2B',
        },
        ink: {
          DEFAULT: '#231A18',
          secondary: '#6B5E5A',
          muted: '#8C7E7A',
        },
        sidebar: '#1E1716',
        bordeaux: {
          DEFAULT: '#5E2C27',
          hover: '#4A211D',
          soft: '#F5E8E7',
          text: '#7A352E',
        },
        terracotta: '#A95443',
        olive: '#5E6B47',
      },
      fontFamily: {
        sans: ['"Inter"', 'system-ui', '-apple-system', 'sans-serif'],
        mono: ['"IBM Plex Mono"', 'monospace'],
      },
    },
  },
  plugins: [],
};
