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
        trim: color('trim'),
      },
      borderRadius: { DEFAULT: '6px', lg: '10px' },
      fontFamily: {
        sans: ['var(--font-sans)', 'system-ui', 'sans-serif'],
        mono: ['var(--font-mono)', 'var(--font-sans)', 'monospace'],
      },
      screens: { xs: '440px' },
    },
  },
};

module.exports = config;
