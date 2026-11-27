import type { Config } from "tailwindcss";
const config: Config = {
  content: ["./app/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: { paper: "#F3F1EC", card: "#FBFAF7", ink: "#14213D", muted: "#5B6475", line: "#DDD9CF", accent: "#2A7F7A", accentdark: "#1F625E", danger: "#B3412E" },
      fontFamily: { serif: ["var(--font-serif)", "Georgia", "serif"], sans: ["var(--font-sans)", "system-ui", "sans-serif"] },
    },
  },
  plugins: [],
};
export default config;
