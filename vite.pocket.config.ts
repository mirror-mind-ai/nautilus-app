import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// CV-021.DS-002: the Mirror Pocket is its own Vite entry, built apart from the desktop app so the
// desktop bundle does not change. The Door serves this build under /pocket/ on its own origin.
export default defineConfig({
  root: "src/pocket",
  base: "/pocket/",
  plugins: [react()],
  build: {
    outDir: "../../dist-pocket",
    emptyOutDir: true,
  },
});
