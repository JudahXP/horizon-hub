import type { Config } from "tailwindcss";

const config: Config = {
  darkMode: "class",
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        horizon: {
          orange: "#F97316",
          "orange-hover": "#FB923C",
          "orange-active": "#EA580C",
          amber: "#F59E0B",
          red: "#EF4444",
          canvas: "#0D0F12",
          surface: "#14171D",
          elevated: "#1C2028",
          border: "#272B36",
        },
      },
      fontFamily: {
        sans: ["var(--font-inter)", "system-ui", "sans-serif"],
        mono: ["var(--font-jetbrains-mono)", "monospace"],
      },
    },
  },
  plugins: [],
};

export default config;
