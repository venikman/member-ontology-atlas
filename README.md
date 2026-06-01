# OntoTwin Member Atlas

This project builds a local OntoTwin atlas for a health-insurance ontology. It is prepared for a deterministic synthetic corpus of 68,000,000 embedded ontology documents while keeping a 1,000,000-point browser-side interaction sample. No protected health information is generated, fetched, stored, or transmitted.

## Live demo

A synthetic, no-PHI demo is published to GitHub Pages on every push to `main`:

**https://venikman.github.io/member-ontology-atlas/**

The deployed demo uses only deterministic synthetic data — no backend, no real ontology, and no protected health information. The deploy workflow is `.github/workflows/deploy-pages.yml`; enable it once under **Settings → Pages → Build and deployment → Source → GitHub Actions**.

## Product anatomy

This prototype recreates the anatomy of a dense, zoomable semantic atlas — a browser "map" of a large embedded corpus — and makes the application shell OntoTwin-specific:

- a full white map as the primary surface: a dense cloud of tiny multicolor points;
- a floating finder / command bar for typed atlas search by document ID, topic, or ontology family;
- a right sidecar rail with Inspect (selection, data preview, selection tools, layer map) and View (lens presets plus color/point/opacity/label settings) modes;
- shadowed topic labels floating over the cloud, clickable to select a region;
- a bottom table drawer for the active selection, bottom-left map controls, and a status pill.

The points form islands and bridges the way a semantic atlas does. The browser-side `max_points` value is a render/load budget, not the full corpus size.

This local implementation owns the dense point-plot and map interaction anatomy with an OntoTwin-specific application shell. It uses React, Vite, and a code-native canvas renderer so the prototype stays self-contained.

## Local model

The bounded context is health insurance member intelligence. Each point represents one sampled ontology document whose source concept is first represented as a vectorized embedding, then projected into a 2D semantic atlas. Ontology regions separate the thing itself, descriptions, specifications, operational work, and evidence so claims about members, benefits, care activity, and outcomes do not collapse into one layer.

The local generator simulates this embedding pipeline with deterministic dimensions for clinical state, benefit contract, claims cost, care work, network access, member context, promise/ability, and performance/evidence. Counts are scaled to the 68,000,000-document corpus, but the browser only allocates the interactive sample. In a production data path, those vectors would come from the real ontology embedding model and the atlas projection would be materialized as tiled vector data for a WebGL tile renderer.

The `View` panel exposes coordinated lens presets for ontology topology, risk, coverage/access, operational work, and FPF claim separation. Each lens applies its own projection, color basis, point density feel, opacity, and label posture. See `docs/lens-options.md` for the current lens contract.

The production strategy is graph-first and tile-first: build a high-dimensional approximate-nearest-neighbor graph from the real embeddings, derive communities and bridge structures from that graph, project landmarks into 2D, interpolate remaining documents, and serve density, point, and label tiles. See `docs/graph-tile-atlas-strategy.md` for the representation contract and evaluation gates.

## Run

Requires Node.js `^20.19.0 || >=22.12.0`, matching Vite 7.

```bash
npm install
npm run dev
```

Then open the printed local URL.

## Validate

```bash
npm test
npm run build
```

## Package

The root package is locally packable as `@ontotwin/atlas-react`.

```bash
npm run build:lib
npm run pack:local -- --cache /private/tmp/npm-cache
```

The package exports:

- `@ontotwin/atlas-react`
- `@ontotwin/atlas-react/styles.css`

Minimal fresh-app adoption:

```js
import React from "react";
import { createRoot } from "react-dom/client";
import { OntologyAtlas, createSyntheticDemoAdapter } from "@ontotwin/atlas-react";
import "@ontotwin/atlas-react/styles.css";

const adapter = createSyntheticDemoAdapter();

createRoot(document.getElementById("root")).render(
  React.createElement(OntologyAtlas, { adapter })
);
```

The current package surface includes `OntologyAtlas`, `AtlasProvider`, `useAtlasController`, `useAtlasSelection`, `useAtlasBranding`, `createSyntheticDemoAdapter`, `createHttpAtlasAdapter`, interaction and label helpers, the manifest/tile/count validators, and public adapter helper types in `dist/index.d.ts`.

### White-labeling

The atlas is brand-neutral. Pass `branding` to relabel the wordmark, search hint, and placeholder without forking the package (defaults keep the `OntoTwin` wordmark):

```js
<OntologyAtlas
  adapter={adapter}
  branding={{ name: "Acme Atlas", searchHint: "Try: extraction ID, data point, domain" }}
/>
```

### Use in Next.js (App Router)

`OntologyAtlas` is a client-only component (Canvas 2D + an inlined Web Worker), so it must not server-render. The package already ships a `"use client"` banner at the top of `dist/index.js`; in the App Router, also load it through `next/dynamic` with `ssr: false`. Built for Next.js 16 (Turbopack default) + React 19.

```tsx
// app/atlas/AtlasClient.tsx
"use client";
import dynamic from "next/dynamic";
import { createSyntheticDemoAdapter } from "@ontotwin/atlas-react";
import "@ontotwin/atlas-react/styles.css";

// The DOM-free adapter factory is safe to import statically; the component
// (canvas + worker) is loaded client-only so it never runs during SSR.
const OntologyAtlas = dynamic(
  () => import("@ontotwin/atlas-react").then((m) => m.OntologyAtlas),
  { ssr: false }
);

const adapter = createSyntheticDemoAdapter();

export default function AtlasClient() {
  return <OntologyAtlas adapter={adapter} branding={{ name: "Acme Atlas" }} />;
}
```

```tsx
// app/atlas/page.tsx  — Server Component
import AtlasClient from "./AtlasClient";

export default function Page() {
  return <AtlasClient />;
}
```

The `dynamic(..., { ssr: false })` call must live inside a Client Component; Next.js does not allow `ssr: false` in a Server Component.

### Vendoring the bundle (no registry)

If you do not publish to a registry, ship the library as a self-contained bundle and vendor it into the consuming app. `npm run bundle` builds the library and writes `bundle/atlas-react/` — `index.js`, `index.d.ts`, `styles.css`, and a minimal `package.json` whose `exports`/`types` resolve those files in place, with React kept as a peer dependency.

```bash
npm run bundle                                   # in this repo -> bundle/atlas-react/
cp -R bundle/atlas-react  /path/to/app/vendor/atlas-react
```

```jsonc
// consuming app package.json
{
  "dependencies": {
    "@ontotwin/atlas-react": "file:vendor/atlas-react"
  }
}
```

```bash
cd /path/to/app && npm install
```

The app then imports by package name (`@ontotwin/atlas-react` and `@ontotwin/atlas-react/styles.css`) exactly like a published package — including the `"use client"` banner — so the Next.js snippet above works unchanged.

## Demo

Use `docs/demo-playbook.md` for the current FPF-scoped demo and validation flow.

For job adoption planning, use `docs/adoption-decision-framework.md`. It separates the current synthetic UI prototype from production choices about point meaning, vectorization, graph construction, projection, tiling, search, labels, counts, and evidence gates.

For production manifest requirements, use `docs/production-manifest-schema.md`. It makes disclosure, auth, audit, cache, retention, source-field mapping, public tile schema, and deployment gates explicit stop conditions before real ontology wiring.

For turning this project into an installable React library, use `docs/react-library-representation-strategy.md`. It defines the package layers, ontology configuration surface, adapter contracts, UI presets, and Claude Code playground install proof.

For Claude Code ontology-integration coverage, use `docs/claude-code-subagent-interest-model.md` with the project subagents in `.claude/agents/`. It maps health-insurance adoption interests to focused reviewers for ontology, privacy, vector/graph representation, adapters, React library boundaries, UI workflow, security, evidence, and deployment/licensing.

For Claude Code project skills, use `docs/claude-code-adoption-skills.md` and `.claude/skills/`. The prepared skills are `/ontotwin-library-adoption`, `/ontotwin-atlas-mapping`, and `/ontotwin-atlas-styling`; each requires active FPF spec access before spec-sensitive adoption work.

For the current library readiness snapshot, use `docs/library-readiness-review.md`. It separates local evidence from blocked subagent/autoreview evidence.
