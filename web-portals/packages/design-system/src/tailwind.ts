import type { Config } from "tailwindcss";

const b = (n: number) => `rgb(var(--b-${n}) / <alpha-value>)`;

/** Tailwind settings of every app. Each app adds its own `content`: see any tailwind.config.ts. */
const preset: Omit<Config, "content"> = {
  theme: {
    extend: {
      fontFamily: {
        sans: ['"Plus Jakarta Sans"', "system-ui", "sans-serif"],
        display: ["var(--font-display)", '"Plus Jakarta Sans"', "system-ui", "sans-serif"],
      },
      colors: {
        // brand follows the active panel theme (see globals.css and themes.ts)
        brand: { 50: b(50), 100: b(100), 200: b(200), 300: b(300), 400: b(400), 500: b(500), 600: b(600), 700: b(700), 800: b(800), 900: b(900), 950: b(950) },
        ink: { 950: "#0B0B1F", 900: "#14142B", 800: "#262641", 700: "#3B3B58", 600: "#55556F", 500: "#73738C", 400: "#9A9AB0", 300: "#D4D4E2", 200: "#E7E7F0", 100: "#F1F1F7", 50: "#F7F7FC" },
        canvas: "#F7F7FC",
      },
      borderRadius: { "4xl": "2rem" },
      boxShadow: {
        card: "0 1px 2px rgba(20,20,43,.04), 0 4px 16px -4px rgba(20,20,43,.06)",
        pop: "0 24px 48px -12px rgba(20,20,43,.22)",
        glow: "0 10px 24px -8px rgb(var(--b-600) / .55)",
        lift: "0 18px 40px -16px rgb(var(--b-700) / .35)",
      },
    },
  },
  plugins: [],
};
export default preset;
