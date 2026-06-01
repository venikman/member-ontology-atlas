# Graph-First Tile-First Atlas Strategy

This is the production representation contract for the OntoTwin atlas. It incorporates the GPT Pro research answer and the local subagent review: the atlas should be a navigable view over measured embedding-neighborhood structure, not a decorative map and not a rewrite of the ontology.

## FPF Contract

### Promise

The atlas may claim that nearby points usually share embedding-neighborhood evidence, that islands are weakly connected regions in a high-dimensional neighbor graph, and that vein-like paths are retained bridge structures between communities.

It must not claim that 2D distance is exact semantic distance, that visible area equals corpus size, that every island is an ontology class, or that gaps prove no relationship.

### Ability

The production path can build an approximate nearest-neighbor graph, derive graph communities, fit landmark coordinates, interpolate the remaining documents, generate labels, and serve density, point, and label tiles.

### Performance

The browser must not project or render 68 million raw documents at once. The feasible claim is an offline-projected, versioned, tiled atlas with client-side level-of-detail rendering.

### Evidence

Completion evidence must include graph metrics, projection metrics, tile budgets, browser interaction checks, and domain review. Visual resemblance to a reference semantic atlas is useful product feedback, not proof.

## Production Pipeline

```text
ontology documents
-> frozen embeddings and metadata
-> normalized vectors
-> approximate kNN graph
-> union / mutual / shared-nearest-neighbor / bridge graph views
-> Leiden hierarchy and density/noise diagnostics
-> landmark selection
-> openTSNE/FIt-SNE and UMAP candidate projections
-> interpolation for non-landmarks
-> local relaxation with anchors fixed
-> density tiles, point tiles, label tiles
-> search, detail, lasso, and metrics APIs
```

## Candidate Methods

- `openTSNE` or `FIt-SNE` over 1M-5M landmarks for the most pronounced island structure.
- `UMAP` or `cuML UMAP` as the operational baseline because it is graph-native and supports a clearer update path.
- `PaCMAP` and `TriMap` as challengers for global topology on representative samples.
- `Leiden` for community hierarchy; `HDBSCAN` for density/noise diagnostics and local validation.
- Density rasters for low zoom; WebGL circular point sprites for mid/high zoom.

The decision rule is metric and domain validation, not appearance alone.

## Tile Contract

```text
/tiles/density/{z}/{x}/{y}.png or .webp
/tiles/points/{z}/{x}/{y}.arrow
/tiles/labels/{z}/{x}/{y}.json or .mvt
/api/search?q=...
/api/doc/{doc_id}
/api/lasso
/api/community/{id}
/api/metrics/{atlas_version}
```

Point tiles should contain only render-safe fields:

```text
tile_local_id
x
y
opaque topic or community render token
opaque color/style token
optional opaque short label token
privacy-filtered aggregate count fields
```

Canonical document/member IDs, source group IDs, source label IDs, document text, protected metadata, embeddings, and rich details belong behind secured APIs, not in public tiles. Public or broadly cacheable tile counts must apply the deployment's disclosure-control policy, such as minimum-cell suppression, rounding, bucketing, or approved noise.

Tile generation must fail closed when no disclosure policy is bound to the atlas version, and tile payloads must be schema-validated before publication.

## Search Semantics

The atlas finder has two different production modes:

- Search-to-document: identifier or vector/lexical lookup returns exact documents and map coordinates.
- Search-to-region: query embedding returns top documents, dominant communities, a robust centroid, and one or more region hulls only when the result set is spatially coherent.

If the query is polysemous or scattered, the UI should show multiple regions or a no-region explanation. It should not pretend to answer free-form questions unless a separate analyst/query system is connected.

## Evaluation Gates

- ANN recall at k against exact-search samples.
- Trustworthiness and continuity of the 2D projection.
- Cross-island high-dimensional edge count, to catch false gaps.
- Density distortion diagnostics when users may infer prevalence from density.
- Label collision rate and label click regression tests.
- Browser memory and frame-time budget under tile cache pressure.
- Lasso count agreement between loaded tiles and server refinement, after applying the declared count privacy policy.
- Small-cohort suppression or equivalent disclosure-control checks for tiles, lasso, search, and export outputs.
- Tile schema validation that rejects canonical IDs, protected fields, raw embeddings, raw text, and count fields outside the declared disclosure policy.
- Domain reviewer tasks against known health-insurance concepts.

## Prototype Boundary

The current local React prototype still uses deterministic synthetic coordinates. It now imitates island and bridge behavior more closely, but those bridges are not production evidence. The production atlas must replace synthetic coordinates with versioned graph-derived coordinates and tiles while preserving the same interaction contract.
