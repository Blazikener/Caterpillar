/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      colors: {
        bg: "var(--bg)",
        panel: "var(--panel)",
        border: "var(--border)",
        "text-primary": "var(--text)",
        "text-dim": "var(--text-dim)",
        accent: "var(--accent)",
        "status-active": "var(--status-active)",
        "status-idle": "var(--status-idle)",
        "status-overdue": "var(--status-overdue)",
        "status-maintenance": "var(--status-maintenance)",
      },
      fontFamily: {
        heading: ["Oswald", "sans-serif"],
        body: ["Inter", "sans-serif"],
        mono: ["IBM Plex Mono", "monospace"],
      },
    },
  },
  plugins: [],
};
