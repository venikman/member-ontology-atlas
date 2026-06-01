import React from "react";
import { createRoot } from "react-dom/client";
import { OntologyAtlas, createSyntheticDemoAdapter } from "@ontotwin/atlas-react";
import "@ontotwin/atlas-react/styles.css";

// Adopt the atlas exactly as a job app would: build an adapter, render the
// default workbench, and white-label it with `branding`. To bind a real
// backend, swap createSyntheticDemoAdapter() for:
//   createHttpAtlasAdapter({ baseUrl: "/api/atlas", atlasVersion: "atlas_2026_05_31" })
const adapter = createSyntheticDemoAdapter();

const rootElement = document.getElementById("root");
if (rootElement) {
  createRoot(rootElement).render(
    <React.StrictMode>
      <OntologyAtlas adapter={adapter} branding={{ name: "OntoTwin Atlas" }} />
    </React.StrictMode>
  );
}
