import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./app/**/*.{ts,tsx}",
    "./components/**/*.{ts,tsx}",
    "./lib/**/*.{ts,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        surface: "#0b1220",
        panel: "#101a2f",
        line: "#26324d",
        accent: "#5dd6c0",
        accentWarm: "#ffcc7a",
        mist: "#d7e2f3",
        danger: "#ff8c82"
      },
      boxShadow: {
        panel: "0 24px 80px rgba(3, 8, 20, 0.28)"
      },
      fontFamily: {
        sans: ["var(--font-sans)"],
        mono: ["var(--font-mono)"]
      }
    },
  },
  plugins: [],
};

export default config;
