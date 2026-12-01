import { defineConfig } from "vitest/config";
import react from "@vitejs/plugin-react";

export default defineConfig({
  plugins: [react()],
  resolve: {
    // Vite 8 resuelve los alias de tsconfig (@/*) de forma nativa
    tsconfigPaths: true,
  },
  test: {
    environment: "jsdom",
  },
});
