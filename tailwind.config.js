/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        /* ── Paleta SIFA: verde como acento principal ─────────────────── */
        dga: {
          blue:           '#6aa524',   // verde SIFA → todo lo que era azul DGA
          'blue-dark':    '#456e18',
          'blue-mid':     '#5a9120',
          'blue-light':   '#7cb518',
          'blue-muted':   'rgba(106,165,36,0.12)',
          'blue-hover':   'rgba(106,165,36,0.07)',
          gray:           '#f5f7f9',   // paper (modo light)
          'gray-mid':     '#eef2f5',
          border:         '#dfe7ee',
          'border-dark':  '#1b3c6b',
          sidebar:        '#081a33',
          'sidebar-hover':'rgba(106,165,36,0.15)',
          'sidebar-active':'rgba(106,165,36,0.24)',
          navy:   '#081a33',
          navy2:  '#0a2142',
          navy3:  '#0d2a53',
          navy4:  '#123564',
          'navy-line': '#1b3c6b',
        },

        /* ── Override de slate: modo dark = navy SIFA ─────────────────── */
        slate: {
          50:  '#f5f7f9',   /* paper SIFA */
          100: '#eef2f5',
          200: '#dfe7ee',
          300: '#c8d5e2',
          400: '#9fb0c2',
          500: '#7a90a4',
          600: '#5b6b7e',
          700: '#3e536b',
          800: '#243852',   /* dark mode card bg */
          900: '#0d2a53',   /* dark mode card (navy-700) */
          950: '#081a33',   /* dark mode body (navy-900) */
        },

        /* ── Override white = papel SIFA ──────────────────────────────── */
        white: '#f5f7f9',

        status: {
          'alto-bg':     '#fef2f2',
          'alto-text':   '#991b1b',
          'alto-border': '#fecaca',
          'medio-bg':    '#fffbeb',
          'medio-text':  '#92400e',
          'medio-border':'#fde68a',
          'bajo-bg':     '#f0fdf4',
          'bajo-text':   '#166534',
          'bajo-border': '#bbf7d0',
          'ok-bg':       '#eff6ff',
          'ok-text':     '#1d4ed8',
          'ok-border':   '#bfdbfe',
        },
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
        mono: ['JetBrains Mono', 'Fira Code', 'monospace'],
      },
      fontSize: {
        '2xs': ['0.65rem', { lineHeight: '1rem' }],
      },
      boxShadow: {
        /* Sombras profundas estilo SIFA */
        'card':    '0 18px 40px -18px rgba(0,0,0,0.55)',
        'card-md': '0 26px 50px -20px rgba(0,0,0,0.65)',
        'card-lg': '0 32px 64px -20px rgba(0,0,0,0.75)',
        'topbar':  '0 1px 0 0 #1b3c6b',
        'modal':   '0 24px 64px -12px rgba(0,0,0,0.6)',
      },
      borderRadius: {
        'sm': '4px',
        DEFAULT: '6px',
        'md': '8px',
        'lg': '12px',
        'xl': '18px',
      },
      transitionDuration: { '150':'150ms', '200':'200ms', '300':'300ms' },
      keyframes: {
        'slide-down':    { from:{opacity:'0',transform:'translateY(-8px)'}, to:{opacity:'1',transform:'none'} },
        'slide-up':      { from:{opacity:'0',transform:'translateY(8px)'},  to:{opacity:'1',transform:'none'} },
        'fade-in':       { from:{opacity:'0',transform:'translateY(8px)'},  to:{opacity:'1',transform:'none'} },
        'slide-in-left': { from:{opacity:'0',transform:'translateX(-24px)'}, to:{opacity:'1',transform:'none'} },
        'skeleton':      { '0%,100%':{opacity:'1'}, '50%':{opacity:'0.35'} },
        'progress-fill': { from:{width:'0%'} },
        'spin-slow':     { to:{transform:'rotate(360deg)'} },
        'ping-once':     { '0%':{transform:'scale(1)',opacity:'1'}, '100%':{transform:'scale(1.8)',opacity:'0'} },
        'pop':           { from:{transform:'scale(0.4)',opacity:'0'}, to:{transform:'scale(1)',opacity:'1'} },
      },
      animation: {
        'slide-down':    'slide-down 0.2s ease-out',
        'slide-up':      'slide-up 0.2s ease-out',
        'fade-in':       'fade-in 0.25s ease-out',
        'slide-in-left': 'slide-in-left 0.45s cubic-bezier(0.16,1,0.3,1)',
        'skeleton':      'skeleton 1.6s ease-in-out infinite',
        'progress-fill': 'progress-fill 0.8s ease-out',
        'spin-slow':     'spin-slow 1.5s linear infinite',
        'ping-once':     'ping-once 0.6s ease-out forwards',
        'pop':           'pop 0.5s cubic-bezier(0.2,1.4,0.4,1)',
      },
    },
  },
  plugins: [],
};
