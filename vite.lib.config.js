import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig({
  base: "./",
  plugins: [react()],
  build: {
    lib: {
      entry: "src/index.js",
      formats: ["es"],
      fileName: () => "index.js"
    },
    rollupOptions: {
      external: ["react", "react-dom", "react-dom/client"],
      output: {
        assetFileNames: (assetInfo) => {
          const names = [assetInfo.name, ...(assetInfo.names ?? [])].filter(Boolean);
          return names.some((name) => name.endsWith(".css")) ? "styles.css" : "assets/[name][extname]";
        }
      }
    }
  }
});
