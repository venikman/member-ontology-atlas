# Adopting `@ontotwin/atlas-react` (vendored bundle)

This bundle is the built `@ontotwin/atlas-react` library — an interactive "dense
semantic atlas" React view. It ships as files (no npm registry). This guide is
written for a Claude Code / engineering agent integrating it into a
**Next.js 16 (App Router) + React 19** app.

## What's in this bundle

- `index.js` — ESM build. React is a **peer** dependency (not bundled). Ships a `"use client"` banner.
- `index.d.ts` — TypeScript types for the public API.
- `styles.css` — required stylesheet.
- `package.json` — minimal manifest; its `exports`/`types` resolve these files in place.

## Boundaries (read first)

- **Your ontology stays the source of truth.** The atlas is an adapter *over* your data; do not reshape your record types / groups to fit it.
- The library **owns**: React state, interaction, canvas rendering, label hit-testing, default UI, adapter interfaces, theme tokens.
- The library does **not** own: your embeddings, projection, tiles, search index, auth, disclosure policy, or deployment — those enter through a manifest + adapter you supply.
- **Privacy:** public point tiles may carry only render-safe fields (opaque IDs/tokens, coordinates, privacy-filtered counts) — never canonical/member IDs, raw text, embeddings, PHI, or PII. Counts must declare a disclosure policy; the adapter fails closed without one.

## 1. Vendor the bundle

```bash
cp -R atlas-react  <app>/vendor/atlas-react
```
```jsonc
// <app>/package.json
{ "dependencies": { "@ontotwin/atlas-react": "file:vendor/atlas-react" } }
```
```bash
cd <app> && npm install
```

Peer deps: `react@^19` + `react-dom@^19` (Next 16 already provides these).

## 2. Mount it (App Router, client-only)

The atlas uses Canvas 2D + a Web Worker, so it must not server-render. Load it
through a Client Component with `dynamic(..., { ssr: false })`:

```tsx
// app/atlas/AtlasClient.tsx
"use client";
import dynamic from "next/dynamic";
import { createSyntheticDemoAdapter } from "@ontotwin/atlas-react";
import "@ontotwin/atlas-react/styles.css";

const OntologyAtlas = dynamic(
  () => import("@ontotwin/atlas-react").then((m) => m.OntologyAtlas),
  { ssr: false }
);

const adapter = createSyntheticDemoAdapter();

export default function AtlasClient() {
  return (
    <div style={{ height: "100dvh" }}>
      <OntologyAtlas adapter={adapter} branding={{ name: "Acme Atlas" }} />
    </div>
  );
}
```
```tsx
// app/atlas/page.tsx — Server Component
import AtlasClient from "./AtlasClient";
export default function Page() {
  return <AtlasClient />;
}
```

`ssr: false` must live inside a Client Component; Next.js does not allow it in a Server Component.

## 3. White-label

`branding` relabels the wordmark, search hint, and placeholder (no fork):

```tsx
branding={{
  name: "Acme Atlas",
  searchHint: "Try: extraction ID, data point, domain",
  searchPlaceholder: "Extraction or data-point ID"
}}
```

## 4. Show your data (synthetic → real)

The synthetic adapter renders a **self-contained demo**: the point geometry, the
legend, the region labels, and the visible search result all come from the
library's built-in synthetic taxonomy (`ONTOLOGY_CLUSTERS` + an internal
manifest). Be precise about what swapping the adapter changes **today** vs. what
still needs work — do not promise a no-code taxonomy rebrand.

**What an adapter drives today (no UI code changes):**
- Governance from `loadManifest()` — whether counts, lasso, table, and export are enabled, plus the disclosure/privacy policy applied (fail-closed without a `disclosure_policy_id`).
- Live auth/authorization gating from `getSessionAccess()`.
- `search(query)` is invoked through the controller and surfaced via `onEvent`, so you can observe/route queries.

**What an adapter does NOT yet drive (don't promise these as a no-code swap):**
- The legend, region labels, colors, and on-screen point coordinates render from the built-in synthetic taxonomy, **not** from your manifest's `groups`/`labels`.
- The visible search result resolves locally against the internal manifest; the adapter's `search()` return value is not yet rendered.

**To actually show your taxonomy / points, pick one:**
- **Headless preset (available now):** `uiPreset="headless"` with `AtlasProvider` + the hooks (`useAtlasController`, `useAtlasSelection`, `useAtlasManifest`, `useAtlasAdapter`) and render your own legend / search / list around your adapter.
- **Upstream wiring (library-core change to request):** make the default workbench consume the manifest for legend/labels, render `search()` results, and draw points from `loadPointTile()`. Once that lands, an adapter swap rebrands and renders real data without consumer-side UI work.

White-labeling that *does* work today regardless: the `branding` prop relabels the wordmark, the search hint/placeholder, and the search field's accessible name.

Use these adapter factories as the integration surface:

- `createHttpAtlasAdapter({ baseUrl, atlasVersion })` if you expose the atlas API family (`manifest`, `tiles`, `search`, `records`, `table`, `lasso`, `exports`, `session-access`), **or**
- a custom object implementing the `AtlasAdapter` interface (see `index.d.ts`).

### `AtlasAdapter` (see `index.d.ts` for full types)
```ts
interface AtlasAdapter {
  loadManifest(): Promise<AtlasManifest>;
  getSessionAccess(): Promise<AtlasSessionAccess>;
  loadDensityTile(r): Promise<DensityTile>;
  loadPointTile(r): Promise<PointTile>;
  loadLabelTile(r): Promise<LabelTile>;
  search(r): Promise<SearchResult>;       // -> record | group | region | multi_region | none
  getRecord(r): Promise<RecordDetail>;
  getRecordsBatch(r): Promise<RecordsBatchResult>;
  getTable(r): Promise<TableResult>;
  refineLasso(r): Promise<LassoResult>;
  createExport(r): Promise<ExportResult>;
  getExportStatus(r): Promise<ExportResult>;
}
```
Count responses must carry `{ value, source, method, disclosure_policy_id, privacy_transform, exactness_scope }` and fail closed when `disclosure_policy_id` is missing. Use the exported validators `validatePublicTilePayload` / `assertPublicTilePayload` / `validateAtlasCountResponse` / `assertAtlasCountResponse` inside your adapter.

## Public API

`OntologyAtlas`, `AtlasProvider`, `useAtlasController`, `useAtlasSelection`,
`useAtlasBranding`, `useAtlasManifest`, `useAtlasSessionAccess`, `useAtlasAdapter`,
`createSyntheticDemoAdapter`, `createHttpAtlasAdapter`, `buildAtlasManifest`,
the four validators above, `resolveAtlasLookup`, `resolveCanvasActivation`, and
label/interaction helpers (`clamp`, `hitTestLabelTargets`, `labelFontSize`,
`makeLabelHitTarget`). Full types in `index.d.ts`.

`<OntologyAtlas>` props: `adapter`, `sessionAccess`, `uiPreset` (`"workbench"`
default — the full workbench; or `"headless"` to bring your own UI via the
provider + hooks), `initialView`, `branding`, `onEvent`, `children`.

## Acceptance checks for this integration

- App builds; `/atlas` renders the workbench (points, legend, search).
- Imports use only `@ontotwin/atlas-react` + `/styles.css` (no deep imports into vendored internals).
- Search resolves a demo ID and a configured group; label click updates selection; the table drawer opens.
- With a real adapter: a missing `disclosure_policy_id` disables counts / lasso / table / export, and public tiles expose no canonical IDs, PHI, or PII.
