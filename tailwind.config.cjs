/** @type {import('tailwindcss').Config} */
const withMT = require("@material-tailwind/react/utils/withMT");

module.exports = withMT({
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    extend: {
      colors: {
        ramo: {
          yellow: "#FDCE2D",
          orange: "#FF7A00",
          navy: "#1F2A44",
        },
      },
      fontFamily: {
        sans: ["Albert Sans", "sans-serif"],
      },
    },
  },
  plugins: [],
});
