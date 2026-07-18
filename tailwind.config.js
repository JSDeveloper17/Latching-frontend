/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      fontFamily: {
        sans: ["Inter", "ui-sans-serif", "system-ui", "sans-serif"],
        display: ["Sora", "Inter", "ui-sans-serif", "system-ui", "sans-serif"]
      },
      colors: {
        ink: "#05070f",
        inkSoft: "#0a0f1e",
        panel: "#0c1322",
        panelSoft: "#111b30",
        panelRaised: "#16213e",
        line: "rgba(148, 163, 184, 0.14)",
        lineStrong: "rgba(148, 163, 184, 0.22)",
        brand: {
          50: "#ecfdff",
          100: "#cff7fe",
          200: "#a5edfd",
          300: "#67e0f9",
          400: "#22c7e6",
          500: "#06aace",
          600: "#0686ad",
          700: "#0c6c8c"
        },
        gold: {
          300: "#fcd34d",
          400: "#fbbf24",
          500: "#f59e0b"
        },
        iris: {
          400: "#8b78f0",
          500: "#6c5cf0"
        }
      },
      boxShadow: {
        glow: "0 24px 80px rgba(34, 199, 230, 0.18)",
        glowLg: "0 40px 120px rgba(34, 199, 230, 0.22)",
        soft: "0 12px 40px rgba(0, 0, 0, 0.45)",
        cardHover: "0 24px 60px rgba(34, 199, 230, 0.16)"
      },
      backgroundImage: {
        "brand-gradient": "linear-gradient(135deg, #22c7e6 0%, #6c5cf0 50%, #fbbf24 100%)",
        "brand-gradient-soft": "linear-gradient(135deg, rgba(34,199,230,0.18), rgba(108,92,240,0.16), rgba(251,191,36,0.12))",
        "mesh-radial":
          "radial-gradient(circle at 18% 12%, rgba(34,199,230,0.16), transparent 38%), radial-gradient(circle at 82% 8%, rgba(108,92,240,0.16), transparent 36%), radial-gradient(circle at 70% 78%, rgba(251,191,36,0.10), transparent 38%)"
      },
      keyframes: {
        "fade-up": {
          "0%": { opacity: "0", transform: "translateY(14px)" },
          "100%": { opacity: "1", transform: "translateY(0)" }
        },
        "float-slow": {
          "0%,100%": { transform: "translateY(0) translateX(0)" },
          "50%": { transform: "translateY(-18px) translateX(10px)" }
        },
        "shimmer": {
          "0%": { backgroundPosition: "-200% 0" },
          "100%": { backgroundPosition: "200% 0" }
        },
        "pulse-ring": {
          "0%": { boxShadow: "0 0 0 0 rgba(34,199,230,0.35)" },
          "70%": { boxShadow: "0 0 0 14px rgba(34,199,230,0)" },
          "100%": { boxShadow: "0 0 0 0 rgba(34,199,230,0)" }
        },
        "spin-slow": {
          to: { transform: "rotate(360deg)" }
        }
      },
      animation: {
        "fade-up": "fade-up 0.6s cubic-bezier(0.16, 1, 0.3, 1) both",
        "float-slow": "float-slow 16s ease-in-out infinite",
        "shimmer": "shimmer 2.4s linear infinite",
        "pulse-ring": "pulse-ring 2.2s ease-out infinite",
        "spin-slow": "spin-slow 1.4s linear infinite"
      },
      transitionTimingFunction: {
        premium: "cubic-bezier(0.16, 1, 0.3, 1)"
      }
    }
  },
  plugins: []
};