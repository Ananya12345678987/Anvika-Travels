/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      colors: {
        paper: "#FBF8F3",
        ink: "#211F1C",
        muted: "#7A7268",
        line: "#E8E1D5",
        amber: {
          50: "#FDF6E9",
          100: "#F8E7C2",
          400: "#E3A93A",
          500: "#D69423",
          600: "#B77A18",
        },
        teal: {
          50: "#EEF4F1",
          100: "#CFE0D7",
          400: "#3E7A6B",
          500: "#245A4C",
          600: "#1B443A",
          700: "#123028",
        },
        clay: {
          400: "#C97B63",
          500: "#B15F49",
        },
      },
      fontFamily: {
        display: ["'Fraunces'", "serif"],
        body: ["'Inter'", "sans-serif"],
      },
      boxShadow: {
        soft: "0 1px 2px rgba(33,31,28,0.04), 0 8px 24px -8px rgba(33,31,28,0.10)",
        lift: "0 4px 8px rgba(33,31,28,0.06), 0 16px 40px -12px rgba(33,31,28,0.18)",
      },
      borderRadius: {
        xl2: "1.25rem",
      },
      maxWidth: {
        prose2: "42rem",
      },
    },
  },
  plugins: [],
};
