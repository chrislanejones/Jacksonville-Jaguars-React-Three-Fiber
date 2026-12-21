import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig({
  plugins: [react()],
  build: {
    outDir: "dist",
    emptyOutDir: true,
    // Rapier ships its physics engine as inline WASM, so one large chunk is expected
    chunkSizeWarningLimit: 2500,
    rolldownOptions: {
      output: {
        codeSplitting: {
          groups: [
            { name: "three", test: /node_modules[\\/]three[\\/]/ },
            { name: "rapier", test: /node_modules[\\/]@(dimforge|react-three[\\/]rapier)[\\/]/ },
          ],
        },
      },
    },
  },
});
