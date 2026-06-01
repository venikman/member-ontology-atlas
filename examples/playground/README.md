# OntoTwin Atlas — playground

An example **consumer** of [`@ontotwin/atlas-react`](../../README.md). It imports
the library only through its public package API — `@ontotwin/atlas-react` and
`@ontotwin/atlas-react/styles.css` — the same way an external job app would. It
never reaches into the library's internal `src/`.

This is the adoption proof for the library: if the playground builds and renders
using only public exports, the package boundary is real.

## Run it

From the repository root, build the library once, then install + run the
playground (it consumes the built package via a `file:../..` dependency):

```bash
npm run build:lib                     # build @ontotwin/atlas-react into ../../dist
npm --prefix examples/playground install
npm run dev:playground                # or: npm --prefix examples/playground run dev
```

Production build (optionally under a Pages subpath):

```bash
npm run build:playground
# Pages subpath:
PLAYGROUND_BASE=/member-ontology-atlas/ npm --prefix examples/playground run build
```

## What it shows

`src/main.jsx` renders the default workbench against the synthetic demo adapter:

```jsx
import { OntologyAtlas, createSyntheticDemoAdapter } from "@ontotwin/atlas-react";
import "@ontotwin/atlas-react/styles.css";

const adapter = createSyntheticDemoAdapter();
// <OntologyAtlas adapter={adapter} branding={{ name: "OntoTwin Atlas" }} />
```

The synthetic adapter renders a self-contained demo; the visible map, legend,
and labels come from the library's built-in synthetic taxonomy. Swapping in
`createHttpAtlasAdapter({ baseUrl, atlasVersion })` binds a real backend for
governance/auth gating and routes search through the controller, but it does
**not** by itself repaint the map/legend/labels with your taxonomy — that needs
the `headless` preset or upstream workbench wiring. See
[`docs/bundle-adoption.md`](../../docs/bundle-adoption.md) §4 for the exact
boundary, and the "Use in Next.js" section of the [root README](../../README.md).
