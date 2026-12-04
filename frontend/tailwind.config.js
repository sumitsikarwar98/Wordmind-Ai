/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  darkMode: "class",
  theme: {
    extend: {
      colors: {
        wordle: {
          green: "#538d4e",
          "green-hover": "#467742",
          yellow: "#c9b458",
          "yellow-hover": "#b8a34b",
          gray: "#787c7e",
          "dark-tile": "#3a3a3c",
          "dark-border": "#565758",
          "dark-bg": "#121213",
          "dark-surface": "#1e1e20",
          "light-bg": "#f8fafc",
          "light-surface": "#ffffff",
          "light-border": "#d1d5db"
        }
      },
      keyframes: {
        pop: {
          "0%": { transform: "scale(0.8)", opacity: "0" },
          "40%": { transform: "scale(1.1)" },
          "100%": { transform: "scale(1)", opacity: "1" },
        },
        flip: {
          "0%": { transform: "rotateX(0deg)" },
          "50%": { transform: "rotateX(90deg)" },
          "100%": { transform: "rotateX(0deg)" },
        },
        shake: {
          "0%, 100%": { transform: "translateX(0)" },
          "20%, 60%": { transform: "translateX(-4px)" },
          "40%, 80%": { transform: "translateX(4px)" },
        },
        bounce: {
          "0%, 20%": { transform: "translateY(0)" },
          "40%": { transform: "translateY(-15px)" },
          "50%": { transform: "translateY(0)" },
          "60%": { transform: "translateY(-7px)" },
          "80%": { transform: "translateY(0)" },
        }
      },
      animation: {
        pop: "pop 0.15s ease-in-out",
        flip: "flip 0.5s ease-in-out forwards",
        shake: "shake 0.4s ease-in-out",
        bounce: "bounce 0.8s ease-in-out",
      }
    },
  },
  plugins: [],
}
