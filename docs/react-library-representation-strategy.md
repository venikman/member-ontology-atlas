# React Library Representation Strategy

Bounded context: representing the current OntoTwin atlas project as a reusable React library that can be adopted in another job without forcing that job's ontology, vectorization, privacy model, or backend shape to match this prototype.

This document is written for Claude Code or another implementation agent. It should be used when moving the current Vite demo into a package repository and when installing that package into a playground app.

## FBF Frame

FBF here means Facts, Boundaries, Fit. It is used inside the repo's FPF discipline so promise, ability, performance, and evidence stay separate.

Facts:

- The current repo is a React/Vite demo for an OntoTwin member atlas.
- The demo has deterministic synthetic data, simulated vectors, synthetic projection coordinates, and local browser rendering.
- The production-shaped target is an ontology-backed atlas over about 68,000,000 embedded documents.
- The current reusable pieces are interaction logic, label hit testing, lookup resolution, manifest boundaries, rendering anatomy, and UI patterns.

Boundaries:

- The library must adapt to the adopting ontology; it must not reshape the ontology.
- The library must not own production vectorization, graph construction, projection jobs, tile generation, disclosure policy, or auth.
- Public tiles must not expose canonical IDs, member IDs, protected metadata, raw text, embeddings, PHI, or PII.
- Counts must come with a declared source and disclosure policy.
- The app shell in this repo remains a demo/playground until it is split from the library package.

Fit:

- Build a React library with a typed manifest, adapter interfaces, headless state hooks, default UI components, and renderer slots.
- Keep the current demo as a playground package that consumes the library through the same public API a job app would use.
- Treat production ontology, search, detail, table, lasso, export, tiles, and counts as adapters.
- Treat labels, groups, aliases, fields, colors, lenses, and behavior rules as ontology manifest configuration.

## Core Recommendation

Represent the project as a layered React package named something like `@ontotwin/atlas-react`.

The library should export:

- a default atlas component for fast adoption
- headless hooks for custom app shells
- TypeScript types for manifests, adapters, events, and selection state
- renderer contracts for canvas, WebGL, or tiled renderers
- default CSS tokens and component styles
- a synthetic/demo adapter for local playgrounds only

The library should not export production data jobs. Embedding, graph, projection, tile generation, and privacy-policy decisions stay outside the React package and enter through manifests and adapters.

## Package Shape

Current root-package route: this repository now exposes the reusable library from the root `package.json` as `@ontotwin/atlas-react`, while `src/app-entry.jsx` keeps the local Vite demo mount separate from the public package entrypoint. If the project later moves into a monorepo, use a package layout that separates the reusable library from the demo app:

```text
ontotwin-atlas/
  packages/
    atlas-react/
      package.json
      src/
        index.ts
        core/
          manifest.ts
          selection.ts
          camera.ts
          searchTargets.ts
          countSemantics.ts
        adapters/
          types.ts
          syntheticDemoAdapter.ts
          httpAtlasAdapter.ts
        react/
          OntologyAtlas.tsx
          AtlasProvider.tsx
          hooks.ts
          components/
            AtlasCanvas.tsx
            AtlasSidecar.tsx
            AtlasCommandBar.tsx
            AtlasTableDrawer.tsx
            AtlasSettingsPanel.tsx
        renderers/
          canvasRenderer.ts
          tiledRendererContract.ts
        styles/
          atlas.css
  examples/
    playground/
      package.json
      src/App.tsx
      src/atlasAdapter.ts
```

Current source mapping:

| Current source | Library destination | Role |
| --- | --- | --- |
| `src/memberAtlas.js` | `adapters/syntheticDemoAdapter.ts` plus `core/countSemantics.ts` | Demo data generator only |
| `src/atlasManifest.js` | `core/manifest.ts` | Manifest schema and synthetic demo manifest |
| `src/atlasLookup.js` | `core/searchTargets.ts` | Typed local lookup rules; production search is an adapter |
| `src/atlasInteraction.js` | `core/selection.ts` | Hit resolution and selection intent |
| `src/atlasLabels.js` | `core/labels.ts` | Label metrics, hit testing, and collision helpers |
| `src/main.jsx` | `react/*` plus `examples/playground` | Split reusable components from demo wiring |
| `src/atlasData.worker.js` | `adapters/syntheticDemoAdapter.ts` | Demo worker, not production API |
| `src/styles.css` | `styles/atlas.css` | Default theme and component CSS |

## Public API

The main ergonomic API should be a single component:

```tsx
import "@ontotwin/atlas-react/styles.css";
import { OntologyAtlas, createHttpAtlasAdapter } from "@ontotwin/atlas-react";

const adapter = createHttpAtlasAdapter({
  baseUrl: "/api/atlas",
  atlasVersion: "atlas_2026_05_31"
});

export function App() {
  return <OntologyAtlas adapter={adapter} />;
}
```

The headless API should let job apps replace the UI:

```tsx
import { AtlasProvider, useAtlasController, useAtlasSelection } from "@ontotwin/atlas-react";

function CustomAtlas() {
  const controller = useAtlasController();
  const selection = useAtlasSelection();

  return (
    <div>
      <button onClick={() => controller.search("DOC-68000000")}>Find</button>
      <pre>{selection.target?.label}</pre>
    </div>
  );
}

export function App({ adapter }) {
  return (
    <AtlasProvider adapter={adapter}>
      <CustomAtlas />
    </AtlasProvider>
  );
}
```

## Adapter Contract

Adapters are runtime boundaries. They let the React library work against synthetic demo data, a local file, or a production backend without changing UI components.

```ts
export interface AtlasAdapter {
  loadManifest(): Promise<AtlasManifest>;
  getSessionAccess(): Promise<AtlasSessionAccess>;
  loadDensityTile(request: TileRequest): Promise<DensityTile>;
  loadPointTile(request: TileRequest): Promise<PointTile>;
  loadLabelTile(request: TileRequest): Promise<LabelTile>;
  search(request: SearchRequest): Promise<SearchResult>;
  getRecord(request: RecordRequest): Promise<RecordDetail>;
  getRecordsBatch(request: RecordsBatchRequest): Promise<RecordsBatchResult>;
  getTable(request: TableRequest): Promise<TableResult>;
  refineLasso(request: LassoRequest): Promise<LassoResult>;
  createExport(request: ExportRequest): Promise<ExportResult>;
  getExportStatus(request: ExportStatusRequest): Promise<ExportResult>;
}
```

The corresponding production API skeleton must include a live session-access route because manifest requirement values are not current-user authorization proof:

```text
GET  /api/atlas/{atlas_version}/session-access
```

Adapter rules:

- `loadManifest` is required before any UI enables search, table, lasso, export, or exact detail.
- Tile loaders return render-safe data only.
- Search returns typed targets: `record`, `group`, `region`, `multi_region`, or `none`.
- Table, lasso, detail, and export calls return versioned responses with count source and disclosure policy.
- If `disclosure_policy_id` is missing, the adapter fails closed for counts, lasso, table, and export.
- Auth and audit are owned by the adopting app/backend, but `getSessionAccess` must expose live per-session access state so the UI can disable unauthorized actions without writing current-user authorization into the manifest.
- Production manifests must satisfy `docs/production-manifest-schema.md`; missing disclosure, access-control, audit, cache, retention, source-field mapping, public tile schema, or deployment-gate fields are stop/replan conditions.
- The workbench preset treats export as a governed protected workflow. A production adapter must implement both `createExport` and `getExportStatus` when it claims workbench readiness; a read-only viewer without export support must use a narrower preset and must not claim table/lasso/export protected-workflow readiness.

## Ontology Configuration Surface

These surfaces should be configured in the ontology manifest because they describe the domain, not the React implementation:

| Surface | Configured in ontology manifest | Adapter exists? | UI effect |
| --- | --- | --- | --- |
| Record identity | `record_type`, canonical ID, display alias, source snapshot | Detail/table adapters | Selection preview, table rows |
| Group hierarchy | family, topic, subtopic, cohort, record, parent-child rules | Manifest/search adapters | Legend, filters, label targets |
| Labels and aliases | titles, short map labels, deprecated names, search tokens | Manifest/search adapters | Map labels, search, click targets |
| Color modes | group colors, family colors, quality flags, risk lenses | Manifest/tile adapters | Legend, point color, settings panel |
| Field visibility | tooltip fields, preview fields, table columns, export fields | Detail/table/export adapters | Sidecar, table, export dialog |
| Count semantics | exact, aggregate, sampled, estimated, loaded tile | All count-returning adapters | Badges, lasso, table, export |
| Disclosure policy | suppression, rounding, noise, exact-count roles | Manifest/lasso/table/export adapters | Disabled states and count labels |
| Coordinate artifacts | projection ID, bounds, tile pyramid, coordinate version | Tile adapters | Canvas camera and zoom |
| Search aliases | identifier, group, region, semantic aliases | Search adapter | Finder behavior |
| Behavior rules | click, hover, lasso, export, table eligibility | Manifest plus adapters | Interaction affordances |

These surfaces should not be hard-coded in React components.

## Library-Owned Layers

The React library owns reusable behavior that does not depend on a particular ontology:

- camera state, zoom limits, viewport transforms, and fit-to-target behavior
- selection state, pinned records, and interaction events
- label hit testing and label click resolution
- lasso preview state and server-refinement orchestration
- search box state and typed target routing
- default sidecar, table drawer, settings panel, toolbar, and legend components
- renderer abstraction for canvas/WebGL/tile-backed drawing
- accessibility and keyboard behavior for panels and dialogs
- theme tokens and layout presets
- synthetic demo adapter for local examples

The library must keep these layers domain-neutral. Names such as "Eligibility", "Claims", or "FPF" belong in the demo manifest, not the component code.

## Production-Owned Layers

The adopting job owns these layers:

- ontology corpus and source identifiers
- embedding model and vector artifacts
- graph build, community detection, projection, and metrics
- tile generation and tile publication
- search index and semantic query service
- record detail, table, lasso, and export APIs
- auth, authorization, audit, and disclosure policy
- privacy and legal review for renderer, model, index, projection, and tile tooling
- deployment, caching, and data retention

The library can show status and enforce fail-closed behavior, but it must not silently invent these production decisions.

## UI Presets

Ship the library with three UI levels:

| Preset | Purpose | Components |
| --- | --- | --- |
| `map-only` | Embedded atlas inside an existing workflow | canvas, labels, hover, click, minimal status |
| `workbench` | Default analyst experience | command bar, sidecar, legend, settings, table drawer, lasso, export entry |
| `headless` | Custom product shell | provider, hooks, state machine, renderer contracts only |

Optional UI slots:

- `renderPreview`
- `renderRecordDetail`
- `renderGroupDetail`
- `renderToolbarActions`
- `renderTableActions`
- `renderExportDialog`
- `renderEmptySearch`
- `renderDisclosureNotice`

All slots receive typed manifest and selection context, not raw backend objects.

## Manifest Skeleton

The library should validate a manifest shaped like this:

`REPLACE_WITH_...` values are placeholders. The package should fail closed until production adapters provide client-safe public policy handles or non-sensitive status enums. Server-only approval IDs, owner IDs, topology details, and retention records stay in server governance artifacts, not the browser-fetched manifest.

Retention and deployment-gate values are closed affirmative public-status enums. Copied generic status strings or denied approval states must not satisfy package readiness checks.

Retention period fields are client-safe public policy handles, not server-only retention records. Production manifests must bind `logs_period`, `exports_period`, and `screenshots_period` before protected workflows can enable.

The top-level `disclosure_policy_id`, `privacy.disclosure_policy_id`, and `privacy.count_disclosure.policy_id` must resolve to one client-safe policy handle. `count_response_shape` is a closed six-field response contract, not an extensible display hint.

```json
{
  "atlas_version": "atlas_2026_05_31",
  "corpus_snapshot_id": "ontology_snapshot_2026_05",
  "representation": {
    "point_unit": "ontology_document",
    "coordinate_space": "projected_atlas_xy",
    "count_weight_default": 1,
    "aggregate_expansion_api": null,
    "aggregate_expansion_behavior": "not_applicable_non_aggregate"
  },
  "artifacts": {
    "embedding_id": "embedding_model_v1_snapshot_2026_05",
    "graph_id": "ann_graph_v1",
    "projection_id": "umap_landmark_v1",
    "tile_pyramid_id": "tiles_v1"
  },
  "source_field_mapping": [
    {"source_field": "source_record_identifier", "manifest_field": "record_id", "api_field": "detail_table", "public_tile_exposure": "forbidden"},
    {"source_field": "family_topic_cohort", "manifest_field": "groups[]", "api_field": "search_filter_table", "public_tile_exposure": "opaque_token_only"},
    {"source_field": "label_title", "manifest_field": "labels[]", "api_field": "label_search", "public_tile_exposure": "opaque_token_only"},
    {"source_field": "embedding_artifact", "manifest_field": "artifacts.embedding_id", "api_field": "manifest_detail_metadata", "public_tile_exposure": "forbidden"},
    {"source_field": "projected_coordinate", "manifest_field": "tile.x_y", "api_field": "tile", "public_tile_exposure": "render_safe"},
    {"source_field": "count_value", "manifest_field": "count.value", "api_field": "tile_lasso_table_export", "public_tile_exposure": "disclosure_policy_only"}
  ],
  "privacy": {
    "disclosure_policy_id": "REPLACE_WITH_DISCLOSURE_POLICY_ID",
    "public_tiles": "render_safe_only",
    "tile_service_scope": "public_render_safe",
    "public_tile_tokens": {
      "group": "opaque_render_token",
      "label": "opaque_render_token",
      "style": "opaque_render_token",
      "source_group_ids": "not_allowed_in_public_tiles",
      "source_label_ids": "not_allowed_in_public_tiles"
    },
    "count_disclosure": {
      "policy_id": "REPLACE_WITH_DISCLOSURE_POLICY_ID",
      "parameters_source": "REPLACE_WITH_APPROVED_DEPLOYMENT_POLICY_ID",
      "mode": "suppression",
      "min_cell_size": "REPLACE_WITH_MIN_CELL_SIZE_OR_NOT_APPLICABLE",
      "rounding_interval": "REPLACE_WITH_ROUNDING_INTERVAL_OR_NOT_APPLICABLE",
      "noise_mode": "REPLACE_WITH_NOISE_MODE_OR_NOT_APPLICABLE",
      "allowed_exact_count_roles": [],
      "audit_required": true,
      "export_limits": "REPLACE_WITH_APPROVED_EXPORT_POLICY_ID"
    }
  },
  "access_control": {
    "auth_state": "requires_authenticated_session",
    "authorization_state": "requires_authorized_session",
    "tile_service_auth": "public_render_safe",
    "detail_table_lasso_export_auth": "live_authorization_required",
    "production_behavior": "fail_closed_when_missing_or_unauthorized"
  },
  "audit": {
    "required_events": ["record_detail", "table", "lasso", "export", "exact_count"],
    "log_redaction": "no_raw_text_no_embeddings_no_protected_metadata",
    "screenshot_policy": "no_sensitive_tiles_or_details_without_approval"
  },
  "cache": {
    "public_tile_cacheability": "render_safe_only",
    "protected_response_cacheability": "no_store",
    "cache_key_redaction": "no_identifiers_or_sensitive_query_text"
  },
  "retention": {
    "owner": "retention_owner_assigned",
    "logs": "retention_logs_configured",
    "exports": "retention_exports_configured",
    "screenshots": "retention_screenshots_configured",
    "logs_period": "retention_logs_period_policy_bound",
    "exports_period": "retention_exports_period_policy_bound",
    "screenshots_period": "retention_screenshots_period_policy_bound"
  },
  "deployment_gate": {
    "hosting_topology": "hosting_topology_reviewed",
    "data_residency": "data_residency_reviewed",
    "observability": "observability_configured",
    "cost_owner": "cost_owner_assigned",
    "support_owner": "support_owner_assigned",
    "legal_approval": "legal_approved",
    "security_approval": "security_approved",
    "privacy_approval": "privacy_approved",
    "operations_approval": "operations_approved"
  },
  "publicTileSchema": {
    "allowed_fields": ["tile_point_id", "x", "y", "style_token", "group_token", "label_token", "aggregate_count"],
    "forbidden_fields": [
      "id",
      "record_id",
      "recordId",
      "display_id",
      "displayId",
      "member_id",
      "memberId",
      "group_id",
      "groupId",
      "label_id",
      "labelId",
      "source_group_id",
      "sourceGroupId",
      "source_label_id",
      "sourceLabelId",
      "source_query_text",
      "sourceQueryText",
      "raw_text",
      "rawText",
      "protected_metadata",
      "protectedMetadata",
      "embedding",
      "exact_small_count",
      "exactSmallCount"
    ],
    "production_behavior": "validate_before_publish"
  },
  "count_semantics": ["exact", "aggregate", "sampled", "estimated", "loaded_tile"],
  "count_response_shape": ["value", "source", "method", "disclosure_policy_id", "privacy_transform", "exactness_scope"],
  "groups": [
    { "group_id": "topic:example", "kind": "topic", "label": "Example topic", "search_terms": ["example topic"] }
  ],
  "labels": [
    { "label_id": "label:example-topic", "target_group_id": "topic:example", "group_id": "topic:example", "short_map_label": "Example" }
  ],
  "color_modes": [
    { "id": "ontology", "label": "Ontology" }
  ],
  "search": {
    "identifier_first": true,
    "record_identifier_patterns": ["REPLACE_WITH_RECORD_IDENTIFIER_REGEX"],
    "supported_targets": ["record", "group", "region", "multi_region", "none"],
    "implemented_targets": ["record", "group", "none"],
    "production_target_contract": ["record", "group", "region", "multi_region", "none"]
  },
  "api": {
    "tiles": "/api/atlas/atlas_2026_05_31/tiles",
    "search": "/api/atlas/atlas_2026_05_31/search",
    "records": "/api/atlas/atlas_2026_05_31/records",
    "table": "/api/atlas/atlas_2026_05_31/table",
    "lasso": "/api/atlas/atlas_2026_05_31/lasso",
    "exports": "/api/atlas/atlas_2026_05_31/exports"
  },
  "production_manifest_schema": "docs/production-manifest-schema.md"
}
```

`aggregate_expansion_api` is required only when an atlas point can represent multiple source records. For document-per-point adoption, use `aggregate_expansion_behavior: "not_applicable_non_aggregate"` instead of inventing an expansion endpoint.

`display_id` is optional. If the source corpus has display aliases, map `display_id` with `public_tile_exposure: "forbidden"` and expose it only through authorized detail/table flows.

Authenticated-internal tile services may use `public_tile_exposure: "authenticated_internal_only"` for approved `record_id`, `groups[]`, or `labels[]` mappings only when the tile manifest also allowlists the matching tile field such as `record_id`, `source_group_id`, or `source_label_id`. Public render-safe adapters must keep source identifiers forbidden or represented only as opaque render tokens.

For production protected workflows, the manifest declares access requirements and the app shell supplies live session access. The accepted runtime session state is `auth_state: "authenticated"`, `authorization_state: "authorized"`, and `detail_table_lasso_export_auth: "authorized"`. Empty `groups`, `labels`, or `color_modes` arrays are not readiness-valid.

Group entries must use lookup-compatible `group_id`, `kind`, `label`, and non-empty `search_terms` fields. Supported group kinds are `family`, `topic`, `subtopic`, `cohort`, and `record`. Label entries must include `label_id`, a `group_id` or `target_group_id`, and a renderable short label.

Public render-safe tiles must declare `tile_point_id`, `x`, `y`, `style_token`, and `group_token`. `label_token` and `aggregate_count` are allowed optional fields and should not be required by the readiness gate.

Count-returning adapters must return objects with `value`, `source`, `method`, `disclosure_policy_id`, `privacy_transform`, and `exactness_scope`. They must not return bare numbers or prose-only count strings in production.

During extraction, move `validatePublicTilePayload`, `assertPublicTilePayload`, `validateAtlasCountResponse`, and `assertAtlasCountResponse` from `src/atlasManifest.js` into the package core so HTTP adapters can fail closed before UI workflows consume tile or count payloads.

## Install In A Playground

Claude Code should prove adoption with a fresh Vite playground that installs the packed package and imports only public package exports.

Published package path:

```bash
npm create vite@latest ontotwin-playground -- --template react-ts
cd ontotwin-playground
npm install
npm install @ontotwin/atlas-react
npm run dev
```

Local package path before publishing:

```bash
npm create vite@latest ontotwin-playground -- --template react-ts
cd ontotwin-playground
npm install
npm install /absolute/path/to/ontotwin-atlas-react-0.1.0.tgz
npm run dev
```

Minimal playground `src/App.tsx`:

```tsx
import "@ontotwin/atlas-react/styles.css";
import { OntologyAtlas, createSyntheticDemoAdapter } from "@ontotwin/atlas-react";

const adapter = createSyntheticDemoAdapter();

export default function App() {
  return <OntologyAtlas adapter={adapter} />;
}
```

Playground proof:

- app starts without bundler errors
- atlas renders with the synthetic demo adapter
- search can resolve a demo document ID and a configured group
- label click updates selection
- table drawer can open for the active selection
- no production-only APIs are required for the synthetic adapter

## Claude Code Implementation Prompt

Use this prompt when asking Claude Code to create the package repo:

```text
Create a React library package for OntoTwin Atlas.

Use docs/react-library-representation-strategy.md as the source of truth.
Do not change the production ontology to fit the demo.
For the current locally packable package, expose the root package as @ontotwin/atlas-react with a library entrypoint and app demo entrypoint kept separate.
If this later moves into a monorepo, split reusable code into packages/atlas-react and keep the current demo as examples/playground consuming the same package API.

Required package API:
- OntologyAtlas
- AtlasProvider
- useAtlasController
- useAtlasSelection
- createSyntheticDemoAdapter
- createHttpAtlasAdapter
- resolveCanvasActivation
- clamp
- hitTestLabelTargets
- labelFontSize
- makeLabelHitTarget
- AtlasAdapter type
- AtlasManifest type
- AtlasSessionAccess type
- adapter request/result helper types including ExportRequest, ExportStatusRequest, and ExportResult
- styles.css export

Required package metadata:

- `name`: `@ontotwin/atlas-react`
- `version`: explicit package version, not inherited implicitly from the demo
- `type`: `module`
- `license`: explicit SPDX license, or `UNLICENSED` until the user chooses a publication license
- `exports`: root JavaScript/types export plus `./styles.css`
- `types`: declaration entry point
- `files`: built JavaScript, declarations, CSS, and license/readme assets only
- `peerDependencies`: `react` and `react-dom`
- scripts for package build, type check, tests, and local pack/install verification

Required adapter behavior:
- manifest loads before enabled UI actions
- public point tiles use tile-local opaque IDs only
- counts fail closed without disclosure_policy_id
- disclosure policy parameters are supplied by the adopting job context, not invented by the package
- search returns typed targets
- table, lasso, detail, and export responses are versioned

Required validation:
- npm test
- package build
- playground build
- create a fresh React playground and install the package locally
- import `@ontotwin/atlas-react/styles.css` from the playground
- verify the playground renders the synthetic atlas
- verify search, label click, table drawer, and settings work
```

## Completion Criteria

The library conversion is done only when current-state evidence proves all of these:

- A package can be installed into a fresh React playground.
- The package metadata exposes root imports, type declarations, and the `./styles.css` subpath without relying on internal source paths.
- The playground imports `OntologyAtlas` and `styles.css` from the package, not from internal source paths.
- The synthetic demo adapter works without production services.
- A documented HTTP adapter can connect to production manifest, tile, search, detail, table, lasso, and export APIs.
- Ontology configuration covers groups, labels, aliases, colors, fields, count semantics, behavior, and disclosure policy.
- Public tile schema excludes canonical IDs, protected fields, raw text, embeddings, PHI, and PII.
- Public tile group, label, and style values are opaque render tokens unless the entire tile service is authenticated internal data with recorded approval.
- Missing disclosure policy disables or fails closed for counts, lasso, table, and export.
- Production deployment has explicit hosting topology, data residency, observability, cost owner, support owner, and legal/security/privacy/operations approvals.
- Tests cover core interaction helpers, manifest validation, adapter fail-closed behavior, and at least one React render smoke path.
- A production build succeeds for both the package and the playground.
- Autoreview returns no accepted/actionable findings after the split.

## First Refactor Sequence

1. Add package workspace structure without moving behavior.
2. Extract pure helpers from `src/atlasInteraction.js`, `src/atlasLabels.js`, and `src/atlasLookup.js`.
3. Move synthetic data generation behind `createSyntheticDemoAdapter`.
4. Split `src/main.jsx` into provider, components, and example wiring.
5. Add manifest and adapter TypeScript types.
6. Add package exports and CSS export.
7. Convert the existing Vite app into `examples/playground`.
8. Add local install validation from a fresh playground.
9. Run tests, package build, playground build, local install proof, and autoreview.

Stop and replan if the extraction starts changing ontology semantics, production privacy rules, or rendering behavior before the public API is proven.
