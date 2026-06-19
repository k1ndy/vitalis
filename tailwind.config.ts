import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        ink: {
          DEFAULT: "#10130F",
          soft: "#1B201A",
          muted: "#5A6157",
        },
        paper: {
          DEFAULT: "#F6F5EF",
          card: "#FFFFFF",
          sunken: "#EEEDE4",
        },
        lime: {
          DEFAULT: "#9DE831",
          deep: "#6FB80F",
        },
        forest: "#143A1E",
        coral: "#FF6A4D",
        sky: "#4CB7E8",
        amber: "#F5B945",
        line: "#E4E2D6",
      },
      fontFamily: {
        display: ["var(--font-display)", "system-ui", "sans-serif"],
        sans: ["var(--font-body)", "system-ui", "sans-serif"],
      },
      borderRadius: {
        xl2: "1.75rem",
        xl3: "2.25rem",
      },
      boxShadow: {
        soft: "0 2px 8px rgba(16,19,15,0.04), 0 12px 32px rgba(16,19,15,0.06)",
        lift: "0 8px 40px rgba(16,19,15,0.10)",
        glow: "0 0 0 1px rgba(157,232,49,0.4), 0 8px 28px rgba(157,232,49,0.25)",
      },
      keyframes: {
        "fade-up": {
          "0%": { opacity: "0", transform: "translateY(14px)" },
          "100%": { opacity: "1", transform: "translateY(0)" },
        },
        "scale-in": {
          "0%": { opacity: "0", transform: "scale(0.96)" },
          "100%": { opacity: "1", transform: "scale(1)" },
        },
        shimmer: {
          "100%": { transform: "translateX(100%)" },
        },
        float: {
          "0%,100%": { transform: "translateY(0)" },
          "50%": { transform: "translateY(-8px)" },
        },
      },
      animation: {
        "fade-up": "fade-up 0.6s cubic-bezier(0.22,1,0.36,1) both",
        "scale-in": "scale-in 0.5s cubic-bezier(0.22,1,0.36,1) both",
        float: "float 6s ease-in-out infinite",
      },
    },
  },
  plugins: [],
};

export default config;
