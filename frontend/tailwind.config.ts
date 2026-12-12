import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./src/**/*.{js,jsx,ts,tsx,mdx}"],
  theme: {
    extend: {
      colors: {
        deepTeal: "#0b3c4a",
        midTeal: "#138a9c",
        accentTeal: "#21b6c5",
        lightBg: "#f5fcff",
      },
    },
  },
  plugins: [],
};

export default config;
