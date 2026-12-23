const plugin = require('tailwindcss/plugin');

const color = (name) => `hsl(var(--${name}) / <alpha-value>)`;

/** @type {import('tailwindcss').Config} */
const config = {
  content: ['./src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        ground: color('ground'),
        surface: color('surface'),
        sunken: color('sunken'),
        ink: color('ink'),
        soft: color('soft'),
        line: color('line'),
        bus: { DEFAULT: color('bus'), text: color('bus-text') },
        sun: color('sun'),
        leaf: color('leaf'),
        road: color('road'),
        /** Code areas: dark in every theme. */
        board: color('board'),
        /** Lettering on yellow, paper and other painted colours that never change. */
        paint: '#10231e',
        cream: '#f6edd2',
        paper: { yellow: '#ffe07a', pink: '#f9c3d4', green: '#b9e3ae', blue: '#b5def0' },
        good: { DEFAULT: color('good'), ink: color('good-ink') },
        bad: { DEFAULT: color('bad'), ink: color('bad-ink') },
        hint: { DEFAULT: color('hint'), ink: color('hint-ink') },
        trim: color('trim'),
        sky: color('sky'),
        hill: { far: color('hill-far'), near: color('hill-near') },
        palm: { DEFAULT: color('palm'), light: color('palm-light') },
        trunk: color('trunk'),
      },
      borderRadius: { DEFAULT: '10px', lg: '12px' },
      fontFamily: {
        sans: ['var(--font-sans)', 'system-ui', 'sans-serif'],
        mono: ['var(--font-mono)', 'var(--font-sans)', 'monospace'],
      },
      screens: { xs: '440px' },
    },
  },
  plugins: [
    // Both dark themes, night and black
    plugin(({ addVariant }) => addVariant('dark-theme', ['.dark &', '.amoled &'])),
  ],
};

module.exports = config;
