import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    extend: {
      fontFamily: {
        sans: ["var(--font-sans)", "ui-sans-serif", "system-ui"],
        display: ["var(--font-display)", "Georgia", "serif"],
      },
      colors: {
        ink: "#10161c",
        mist: "#e8efe9",
        moss: "#1f6f5b",
        leaf: "#3d9b7a",
        clay: "#c45c26",
        parchment: "#f4efe4",
      },
      boxShadow: {
        card: "0 18px 40px -24px rgba(16, 22, 28, 0.45)",
      },
    },
  },
  plugins: [],
};

export default config;
