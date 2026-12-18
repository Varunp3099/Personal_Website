/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        midnight: '#080D1B',
        deep: '#101A2D',
        elevated: '#15223A',
        surface: '#192946',
        cyan: {
          electric: '#48D6E8',
          glow: 'rgba(72, 214, 232, 0.25)',
        },
        violet: {
          neural: '#8B7CFF',
          glow: 'rgba(139, 124, 255, 0.25)',
        },
        lime: {
          signal: '#B7F36B',
        },
        ink: {
          primary: '#F4F7FB',
          secondary: '#A8B4C8',
          muted: '#6E7F9B',
        },
        line: {
          subtle: '#263650',
          bright: '#354B6E',
        },
      },
      fontFamily: {
        heading: ['"Space Grotesk"', 'system-ui', 'sans-serif'],
        body: ['Inter', 'system-ui', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'ui-monospace', 'monospace'],
      },
      maxWidth: {
        portfolio: '1280px',
      },
      boxShadow: {
        'glow-cyan': '0 0 32px -8px rgba(72, 214, 232, 0.35)',
        'glow-violet': '0 0 36px -8px rgba(139, 124, 255, 0.35)',
        'card': '0 10px 30px -12px rgba(4, 8, 18, 0.7)',
      },
      backgroundImage: {
        'neural-gradient': 'linear-gradient(135deg, #48D6E8 0%, #8B7CFF 100%)',
        'neural-subtle': 'linear-gradient(135deg, rgba(72, 214, 232, 0.14) 0%, rgba(139, 124, 255, 0.14) 100%)',
        'grid-pattern': 'linear-gradient(to right, rgba(38, 54, 80, 0.28) 1px, transparent 1px), linear-gradient(to bottom, rgba(38, 54, 80, 0.28) 1px, transparent 1px)',
      },
      animation: {
        'pulse-slow': 'pulse 3.2s cubic-bezier(0.4, 0, 0.6, 1) infinite',
      },
    },
  },
  plugins: [],
};
