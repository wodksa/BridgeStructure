import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./index.html", "./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        ink: {
          950: "#0F172A",
          900: "#111827",
          800: "#1F2937",
          700: "#334155",
        },
        jade: {
          500: "#2F6F73",
          400: "#3E8F8D",
          300: "#67D8D0",
        },
        bronze: {
          500: "#C8A45D",
          400: "#D8B86D",
          300: "#E9D08E",
        },
        rice: {
          50: "#FFFDF7",
          100: "#F8F5ED",
          200: "#EFE6D6",
        },
      },
      boxShadow: {
        glow: "0 0 32px rgba(67, 176, 164, 0.24)",
        bronze: "0 16px 40px rgba(185, 133, 63, 0.18)",
      },
      fontFamily: {
        sans: [
          "Inter",
          "Noto Sans SC",
          "Microsoft YaHei",
          "PingFang SC",
          "system-ui",
          "sans-serif",
        ],
      },
      keyframes: {
        fadeUp: {
          "0%": { opacity: "0", transform: "translateY(18px)" },
          "100%": { opacity: "1", transform: "translateY(0)" },
        },
        pulseLine: {
          "0%, 100%": { opacity: "0.28", transform: "scaleX(0.92)" },
          "50%": { opacity: "0.92", transform: "scaleX(1)" },
        },
        floatNode: {
          "0%, 100%": { transform: "translateY(0)" },
          "50%": { transform: "translateY(-10px)" },
        },
      },
      animation: {
        fadeUp: "fadeUp 700ms ease both",
        pulseLine: "pulseLine 2200ms ease-in-out infinite",
        floatNode: "floatNode 3600ms ease-in-out infinite",
      },
    },
  },
  plugins: [],
};

export default config;
