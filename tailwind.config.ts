import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./app/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        paper: "#f3ecdf",
        ink: "#1c1712",
        clay: "#9a3412",
        claydeep: "#7c2d12",
        leaf: "#14532d",
        card: "#fffaf3",
        line: "#e4d5c0",
        muted: "#5c5146",
      },
      boxShadow: {
        card: "0 12px 40px rgba(48, 28, 8, 0.08)",
      },
    },
  },
  plugins: [],
};

export default config;
