// tailwind.config.js

/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./app/**/*.{js,ts,jsx,tsx}",
    "./components/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      // Tailwind 4 palette roles are defined by @theme in app/globals.css.
      boxShadow: {
        soft: "0 8px 28px rgba(0,0,0,0.06)",
      },
      gridTemplateColumns: {
        "portfolio-3": "minmax(0,2.15fr) minmax(0,1.2fr) minmax(0,1fr)",
      },
    },
  },
  plugins: [],
};
