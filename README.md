# OntoTwin Member Atlas

This project builds a local OntoTwin atlas for a health-insurance ontology. It is prepared for a deterministic synthetic corpus of 68,000,000 embedded ontology documents while keeping a 1,000,000-point browser-side interaction sample. No protected health information is generated, fetched, stored, or transmitted.

## Reverse-engineered source chain

- The current product target is `https://atlas.nomic.ai/data/hivemind/pubmed-to-8-27-2024/map`.
- The product UI reference uses a dark green header, left selection/data-preview rail, full white map, floating analyst/settings dock, tiny multicolor point marks, shadowed topic labels, zoom/pan, selection tools, color settings, and a scrollable legend.
- The earlier public static target was `https://static.nomic.ai/pubmed.html`.
- The static page is a Svelte app with fixed header controls, a scrollable narrative, three stacked canvas layers plus an SVG interaction/label overlay, search, legend, and per-point hover/click behavior.
- The static bundle exposes `source_url: "https://static.nomic.ai/tiles/pubmed"`, `max_points: 750_000`, label palettes, tooltip HTML, and PubMed click behavior inside generated API blocks. `max_points` is a render/load budget, not the full corpus size.
- The public page and repository notes point to:
  - `https://github.com/bmschmidt/pubmed-explorer` for the web scrollytelling shell.
  - `https://github.com/berenslab/pubmed-landscape` for PubMed data processing and 2D embedding analysis.
  - `https://github.com/nomic-ai/deepscatter` for the zoomable scatterplot engine.
  - `quadfeather` for tiled point data generation.

This local implementation keeps the dense point-plot and map interaction anatomy, but the visible application shell is OntoTwin-specific. It uses React, Vite, and a code-native canvas renderer so the prototype stays self-contained.

## Local model

The bounded context is health insurance member intelligence. Each point represents one sampled ontology document whose source concept is first represented as a vectorized embedding, then projected into a 2D semantic atlas. Ontology regions separate the thing itself, descriptions, specifications, operational work, and evidence so claims about members, benefits, care activity, and outcomes do not collapse into one layer.

The local generator simulates this embedding pipeline with deterministic dimensions for clinical state, benefit contract, claims cost, care work, network access, member context, promise/ability, and performance/evidence. Counts are scaled to the 68,000,000-document corpus, but the browser only allocates the interactive sample. In a production data path, those vectors would come from the real ontology embedding model and the atlas projection would be materialized as tiled vector data for a Deepscatter-style renderer.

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

The current package surface includes `OntologyAtlas`, `AtlasProvider`, `useAtlasController`, `useAtlasSelection`, `createSyntheticDemoAdapter`, `createHttpAtlasAdapter`, interaction and label helpers, the manifest/tile/count validators, and public adapter helper types in `dist/index.d.ts`.

## Demo

Use `docs/demo-playbook.md` for the current FPF-scoped demo and validation flow.

For job adoption planning, use `docs/adoption-decision-framework.md`. It separates the current synthetic UI prototype from production choices about point meaning, vectorization, graph construction, projection, tiling, search, labels, counts, and evidence gates.

For production manifest requirements, use `docs/production-manifest-schema.md`. It makes disclosure, auth, audit, cache, retention, source-field mapping, public tile schema, and deployment gates explicit stop conditions before real ontology wiring.

For turning this project into an installable React library, use `docs/react-library-representation-strategy.md`. It defines the package layers, ontology configuration surface, adapter contracts, UI presets, and Claude Code playground install proof.

For Claude Code ontology-integration coverage, use `docs/claude-code-subagent-interest-model.md` with the project subagents in `.claude/agents/`. It maps health-insurance adoption interests to focused reviewers for ontology, privacy, vector/graph representation, adapters, React library boundaries, UI workflow, security, evidence, and deployment/licensing.

For Claude Code project skills, use `docs/claude-code-adoption-skills.md` and `.claude/skills/`. The prepared skills are `/ontotwin-library-adoption`, `/ontotwin-atlas-mapping`, and `/ontotwin-atlas-styling`; each requires active FPF spec access before spec-sensitive adoption work.

For the current library readiness snapshot, use `docs/library-readiness-review.md`. It separates local evidence from blocked subagent/autoreview evidence.
