import type { Config } from "tailwindcss";
import typography from "@tailwindcss/typography";

const config: Config = {
  darkMode: ["class"],
  content: [
    "./app/**/*.{ts,tsx}",
    "./components/**/*.{ts,tsx}",
    "./lib/**/*.{ts,tsx}",
    "./content/**/*.{md,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        background: "#09090B",
        surface: "#18181B",
        foreground: "#FAFAFA",
        muted: "#A1A1AA",
        accent: "#3B82F6",
        border: "#27272A",
      },
      borderRadius: {
        lg: "12px",
      },
      fontFamily: {
        sans: ["var(--font-geist-sans)", "sans-serif"],
        mono: ["var(--font-geist-mono)", "monospace"],
      },
      transitionDuration: {
        300: "300ms",
      },
      scrollMargin: {
        nav: "80px",
      },
    },
  },
  plugins: [typography],
};

export default config;

