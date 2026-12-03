import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./src/**/*.{ts,tsx,mdx}"],
  theme: {
    extend: {
      colors: { creme: "#fff8e6", ink: "#1d2b4f", sol: "#ffc83d", folha: "#2fbf71", uva: "#7b5cff", coral: "#ff6b6b", mar: "#19b5c9" },
      keyframes: {
        flutuar: { "50%": { transform: "translateY(-12px)" } },
        brilho: { "50%": { boxShadow: "0 6px 0 #1c8a50, 0 0 28px #2fbf7199" } },
        entrar: { from: { opacity: "0", transform: "translateY(8px)" } },
      },
      animation: { flutuar: "flutuar 3.2s ease-in-out infinite", brilho: "brilho 2.8s ease-in-out infinite", entrar: "entrar .3s ease-out" },
    },
  },
  plugins: [],
};
export default config;
