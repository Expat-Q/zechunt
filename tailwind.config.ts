import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      fontFamily: {
        serif: ["Georgia", "Cambria", "Times New Roman", "serif"],
        sans: ["Inter", "system-ui", "-apple-system", "sans-serif"],
        mono: ["JetBrains Mono", "ui-monospace", "SFMono-Regular", "monospace"],
      },
      colors: {
        desk: {
          950: "#0E1015",
          900: "#151821",
          800: "#1F2430",
        },
        parchment: {
          50: "#FAF7F2",
          100: "#F4EFE6",
          200: "#E8DFD1",
          300: "#D8CBB8",
        },
        brass: {
          400: "#E5B94C",
          500: "#C99A2E",
          600: "#A3781B",
        },
      },
    },
  },
  plugins: [],
};

export default config;
