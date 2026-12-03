/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      // Tokens match the CS Production design (design/cs-production-superdesign.html)
      colors: {
        paper: '#fdfbf7', // --paper
        pencil: '#2d2d2d', // --pencil (foreground + borders)
        muted: '#e5e0d8', // --muted-paper
        marker: '#ff4d4d', // --marker-red (accent)
        pen: '#2d5da1', // --pen-blue (secondary accent)
        postit: '#fff9c4', // yellow sticky note
        sky: '#e3f2fd', // blue sticky note
        whatsapp: '#25D366',
      },
      fontFamily: {
        heading: ['Kalam', 'cursive'],
        body: ['"Patrick Hand"', 'cursive'],
      },
      borderRadius: {
        // Irregular ellipses -> wobbly hand-drawn edges.
        wobbly: '255px 15px 225px 15px / 15px 225px 15px 255px', // --wobbly
        wobblyMd: '155px 25px 135px 25px / 25px 135px 25px 155px', // --wobbly-md
        wobblySm: '25px 8px 22px 6px / 6px 22px 8px 25px',
      },
      boxShadow: {
        hard: '4px 4px 0px 0px #2d2d2d',
        'hard-sm': '2px 2px 0px 0px #2d2d2d',
        'hard-lg': '8px 8px 0px 0px #2d2d2d',
      },
      keyframes: {
        'bounce-slow': {
          '0%, 100%': { transform: 'translateY(0) rotate(-2deg)' },
          '50%': { transform: 'translateY(-15px) rotate(2deg)' },
        },
        'rotate-exc': {
          '0%': { transform: 'rotate(0deg)' },
          '25%': { transform: 'rotate(15deg)' },
          '75%': { transform: 'rotate(-15deg)' },
          '100%': { transform: 'rotate(0deg)' },
        },
      },
      animation: {
        'bounce-slow': 'bounce-slow 4s infinite ease-in-out',
        'rotate-exc': 'rotate-exc 2s infinite ease-in-out',
      },
    },
  },
  plugins: [],
}
