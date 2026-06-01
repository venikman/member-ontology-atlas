import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// Consumer app for @ontotwin/atlas-react. It imports the library only through
// its public package entrypoints (`@ontotwin/atlas-react` and
// `@ontotwin/atlas-react/styles.css`), resolved from node_modules exactly as an
// external job app would. No deep imports into the library's internal `src/`.
//
// `base` is overridable so the same build can be published under a GitHub Pages
// subpath, e.g. PLAYGROUND_BASE=/member-ontology-atlas/ npm run build.
export default defineConfig({
  base: process.env.PLAYGROUND_BASE ?? "/",
  plugins: [react()],
  // The library externalizes react/react-dom; dedupe keeps the app and the
  // library on a single React instance.
  resolve: { dedupe: ["react", "react-dom"] }
});
