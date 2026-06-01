import React from "react";
import { createRoot } from "react-dom/client";
import { OntologyAtlas, createSyntheticDemoAdapter } from "@ontotwin/atlas-react";
import "@ontotwin/atlas-react/styles.css";

// Adopt the atlas as a job app would: build an adapter, render the default
// workbench, and white-label the chrome with `branding`. Swapping in
// createHttpAtlasAdapter({ baseUrl, atlasVersion }) binds a real backend for
// governance/auth gating and search routing; repainting the map/legend/labels
// with your real taxonomy needs the headless preset or upstream wiring — see
// docs/bundle-adoption.md section 4.
const adapter = createSyntheticDemoAdapter();

const rootElement = document.getElementById("root");
if (rootElement) {
  createRoot(rootElement).render(
    <React.StrictMode>
      <OntologyAtlas adapter={adapter} branding={{ name: "OntoTwin Atlas" }} />
    </React.StrictMode>
  );
}
