import type { Config } from 'tailwindcss';

// Warna diambil dari logo PT. Saras Subur Abadi:
// brand = ungu-biru tua (teks & tetesan), accent = biru muda (kelopak), leaf = hijau (daun)
const config: Config = {
  content: ['./app/**/*.{ts,tsx}', './components/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        brand: {
          50: '#eef0fb',
          100: '#dfe2f6',
          200: '#c3c8ee',
          500: '#4a4ca6',
          600: '#3d3f94',
          700: '#2f3177',
          800: '#23255c',
          900: '#191b45',
        },
        accent: {
          50: '#e8f8fe',
          100: '#ccf0fd',
          200: '#99e1fb',
          500: '#00aeef',
          600: '#0095cc',
          700: '#00709a',
        },
        leaf: {
          50: '#e8f6ee',
          100: '#c9ebd8',
          500: '#00914c',
          600: '#007a40',
        },
      },
    },
  },
  plugins: [],
};

export default config;
