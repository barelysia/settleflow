import type { Config } from 'tailwindcss';

const config: Config = {
  content: ['./src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      // Violet is the action color (white text on it is 5.1:1). Emerald and red are reserved for safe / risky states.
      colors: { brand: { DEFAULT: '#6c47ff', dark: '#5936e0' } },
    },
  },
  plugins: [],
};
export default config;
