import type { Config } from 'tailwindcss';
import typography from '@tailwindcss/typography';

const config: Config = {
  content: [
    './app/**/*.{ts,tsx}',
    './components/**/*.{ts,tsx}',
    './lib/**/*.{ts,tsx}',
    './content/**/*.{ts,tsx}',
  ],
  theme: {
    extend: {
      colors: {
        f2f: {
          /* Noirs profonds de l'identité Face2Flow */
          black: '#000000',
          ink: '#0a0a0a',
          coal: '#111111',
          /* Jaune Face2Flow et ses variantes historiques */
          yellow: '#FFC501',
          gold: '#FFD700',
          amber: '#FFC800',
          /* Neutres */
          white: '#ffffff',
          grey: '#aaaaaa',
          mist: '#cccccc',
        },
      },
      fontFamily: {
        /* Titres massifs — Anton */
        display: ['var(--font-display)', 'Impact', 'sans-serif'],
        /* Sur-titres / labels condensés — Bebas Neue */
        condensed: ['var(--font-condensed)', 'Oswald', 'sans-serif'],
        /* Texte courant — Inter */
        sans: ['var(--font-body)', 'system-ui', 'sans-serif'],
      },
      letterSpacing: {
        tightest: '-0.045em',
        brutal: '-0.03em',
      },
      boxShadow: {
        neon: '0 0 0 1px rgba(228,181,49,0.5), 0 0 24px rgba(228,181,49,0.28)',
        'neon-soft': '0 0 18px rgba(228,181,49,0.16)',
        card: '0 24px 60px rgba(0,0,0,0.65)',
      },
      backgroundImage: {
        'scan-lines':
          'repeating-linear-gradient(to bottom, rgba(255,255,255,0.045) 0px, rgba(255,255,255,0.045) 1px, transparent 1px, transparent 3px)',
        'yellow-sweep':
          'linear-gradient(110deg, transparent 20%, rgba(228,181,49,0.45) 48%, rgba(255,255,255,0.75) 52%, transparent 80%)',
        // Texture de surface neutre : aucune teinte, pour que le noir du
        // site reste parfaitement uniforme d'une section a l'autre.
        'concrete':
          'radial-gradient(circle at 20% 10%, rgba(255,255,255,0.035), transparent 45%), radial-gradient(circle at 85% 80%, rgba(255,255,255,0.02), transparent 40%)',
      },
      keyframes: {
        marquee: {
          '0%': { transform: 'translate3d(0,0,0)' },
          '100%': { transform: 'translate3d(-50%,0,0)' },
        },
        'pulse-neon': {
          '0%, 100%': {
            boxShadow:
              '0 0 0 1px rgba(228,181,49,0.4), 0 0 14px rgba(228,181,49,0.16)',
          },
          '50%': {
            boxShadow:
              '0 0 0 1px rgba(228,181,49,0.8), 0 0 32px rgba(228,181,49,0.35)',
          },
        },
        'glitch-x': {
          '0%, 100%': { transform: 'translate3d(0,0,0)' },
          '20%': { transform: 'translate3d(-3px,1px,0)' },
          '40%': { transform: 'translate3d(2px,-1px,0)' },
          '60%': { transform: 'translate3d(-1px,2px,0)' },
          '80%': { transform: 'translate3d(3px,0,0)' },
        },
        'scan-sweep': {
          '0%': { transform: 'translateY(-110%)' },
          '100%': { transform: 'translateY(110%)' },
        },
        'float-idle': {
          '0%, 100%': { transform: 'translateY(0)' },
          '50%': { transform: 'translateY(-8px)' },
        },
        blink: {
          '0%, 49%': { opacity: '1' },
          '50%, 100%': { opacity: '0' },
        },
        'grain-shift': {
          '0%, 100%': { transform: 'translate3d(0,0,0)' },
          '10%': { transform: 'translate3d(-5%,-10%,0)' },
          '20%': { transform: 'translate3d(-15%,5%,0)' },
          '30%': { transform: 'translate3d(7%,-25%,0)' },
          '40%': { transform: 'translate3d(-5%,25%,0)' },
          '50%': { transform: 'translate3d(-15%,10%,0)' },
          '60%': { transform: 'translate3d(15%,0,0)' },
          '70%': { transform: 'translate3d(0,15%,0)' },
          '80%': { transform: 'translate3d(3%,35%,0)' },
          '90%': { transform: 'translate3d(-10%,10%,0)' },
        },
      },
      animation: {
        marquee: 'marquee 26s linear infinite',
        'marquee-slow': 'marquee 48s linear infinite',
        'pulse-neon': 'pulse-neon 2.4s ease-in-out infinite',
        'glitch-x': 'glitch-x 320ms steps(2, end) 1',
        'scan-sweep': 'scan-sweep 3.2s ease-in-out infinite',
        'float-idle': 'float-idle 5s ease-in-out infinite',
        blink: 'blink 1s step-end infinite',
        grain: 'grain-shift 1.2s steps(6, end) infinite',
      },
      typography: () => ({
        f2f: {
          css: {
            '--tw-prose-body': '#cccccc',
            '--tw-prose-headings': '#ffffff',
            '--tw-prose-lead': '#aaaaaa',
            '--tw-prose-links': '#FFC501',
            '--tw-prose-bold': '#ffffff',
            '--tw-prose-counters': '#FFC501',
            '--tw-prose-bullets': '#FFC501',
            '--tw-prose-hr': 'rgba(228,181,49,0.2)',
            '--tw-prose-quotes': '#ffffff',
            '--tw-prose-quote-borders': '#FFC501',
            '--tw-prose-captions': '#aaaaaa',
            '--tw-prose-code': '#FFC501',
            '--tw-prose-pre-bg': '#0a0a0a',
            '--tw-prose-th-borders': 'rgba(228,181,49,0.3)',
            '--tw-prose-td-borders': 'rgba(255,255,255,0.1)',
          },
        },
      }),
    },
  },
  plugins: [typography],
};

export default config;
