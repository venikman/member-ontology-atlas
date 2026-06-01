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
        // Ship the package as a client-only entry so Next.js App Router (RSC)
        // consumers can import it from a Server Component without writing their
        // own "use client" wrapper. The canvas + inline worker still must not
        // SSR, so consumers also load it via dynamic(import, { ssr: false }).
        banner: '"use client";',
        assetFileNames: (assetInfo) => {
          const names = [assetInfo.name, ...(assetInfo.names ?? [])].filter(Boolean);
          return names.some((name) => name.endsWith(".css")) ? "styles.css" : "assets/[name][extname]";
        }
      }
    }
  }
});
