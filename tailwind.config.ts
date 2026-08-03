import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./lib/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      fontFamily: {
        sans: ["IBM Plex Sans", "Segoe UI", "sans-serif"],
        mono: ["IBM Plex Mono", "ui-monospace", "SFMono-Regular", "monospace"],
      },
      colors: {
        ink: {
          50: "#f4f6f8",
          100: "#e6ebf0",
          200: "#c8d2dc",
          300: "#9aabbb",
          400: "#6b8296",
          500: "#4d6478",
          600: "#3a4e5f",
          700: "#2d3d4b",
          800: "#1f2b36",
          900: "#141c24",
          950: "#0b1117",
        },
        signal: {
          pass: "#1f8a4c",
          fail: "#c0392b",
          warn: "#b7791f",
          pending: "#6b8296",
        },
      },
    },
  },
  plugins: [],
};

export default config;
