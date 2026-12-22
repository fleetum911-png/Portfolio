import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        ink: "#0d0d0f",
        coal: "#141417",
        graphite: "#1c1c21",
        line: "rgba(244,240,232,0.10)",
        paper: "#f4f0e8",
        mute: "#8c8c94",
        accent: "#6d5dfc",
        accentSoft: "#9d93ff",
        bid: "#5fd0a4",
        ask: "#ef7a6b",
      },
      fontFamily: {
        display: ["var(--font-display)", "Georgia", "serif"],
        sans: ["var(--font-sans)", "system-ui", "sans-serif"],
        mono: ["var(--font-mono)", "ui-monospace", "monospace"],
      },
      letterSpacing: { tightest: "-0.045em" },
    },
  },
  plugins: [],
};
export default config;
