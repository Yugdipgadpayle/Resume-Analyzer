export default {
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  darkMode: "class",
  theme: {
    extend: {
      fontFamily: {
        sans: ["Inter", "ui-sans-serif", "system-ui"]
      },
      colors: {
        ink: "#172033",
        ocean: "#0F766E",
        coral: "#E76F51",
        amber: "#F4A261"
      }
    }
  },
  plugins: []
};
