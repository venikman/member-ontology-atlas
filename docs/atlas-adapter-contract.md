# Atlas Adapter Contract

Bounded context: OntoTwin atlas over an existing health-insurance ontology corpus.

This contract defines the adapter between the production ontology corpus and a dense semantic atlas UI. It is not the ontology schema, embedding job, projection job, or browser implementation. The adapter maps existing corpus facts into versioned atlas artifacts without changing source identifiers, groups, labels, or record types to fit the prototype.

Use `docs/production-manifest-schema.md` as the canonical schema checklist for production manifests. This contract explains the boundary; the schema document names the required privacy, access-control, audit, cache, retention, source-field mapping, and deployment-gate fields.

## Claim Scope

- Promise: the atlas can represent about 68,000,000 embedded ontology documents through configured groups, labels, tiles, search, detail, and table views.
- Ability: the UI can navigate a versioned atlas manifest and fetch tiles or exact records from backend APIs.
- Performance: production performance depends on offline embedding/projection jobs, tile generation, indexed search, and secured detail APIs.
- Evidence: a synthetic local demo only proves interaction shape. Production evidence requires real corpus manifests, graph/projection metrics, API responses, count reconciliation, and browser checks under tile-cache pressure.

## Adapter Inputs

The adapter must accept these source facts from the existing corpus:

- canonical record identifiers and optional display aliases
- record type, ontology family, topic, subtopic, and cohort memberships
- source labels, titles, descriptions, and deprecated or alternate names
- embedding vector provenance, including model, dimension, normalization, source snapshot, and version
- projection provenance, including graph build, projection algorithm, parameters, coordinate version, and metrics
- render-safe metadata for tiles
- secured detail and table fields for selected records or cohorts
- count sources and count confidence for records, groups, tiles, and selections
- disclosure-policy parameters, access-control state, audit requirements, cache policy, retention owner, and deployment approvals

The adapter may derive atlas-specific IDs for tiles, labels, and communities, but those IDs must reference the canonical ontology records and versioned source artifacts.

## Representation

One atlas point represents one ontology document unless a manifest explicitly declares another representation mode. If a point aggregates multiple records, the manifest must name the aggregation rule and expose exact record expansion through the detail or table API.

Required representation fields:

- `atlas_version`: immutable version for the manifest, coordinates, tiles, labels, and API contract
- `corpus_snapshot_id`: immutable source corpus snapshot
- `record_id`: canonical source identifier
- `display_id`: optional UI identifier such as a member or document alias
- `record_type`: source type, not a UI-invented type
- `embedding_id`: embedding artifact identifier
- `projection_id`: coordinate artifact identifier
- `x`, `y`: projected atlas coordinates in the declared coordinate space
- `primary_group_id`: default color and label grouping
- `count_weight`: default `1` for document points; higher only for declared aggregates
- `disclosure_policy_id`: policy that governs public tile fields, small counts, lasso previews, table access, and exports

Production must not synthesize document positions from index math. Local demo coordinates can remain synthetic when labeled as demo-only.

Canonical record identifiers are representation and API fields, not public tile fields. In health-insurance deployments, even opaque-looking IDs may be linkable to members or cohorts and must stay behind authenticated detail, table, lasso, or export APIs unless privacy review explicitly scopes the whole tile service as access-controlled internal data.

## Grouping

Grouping is configurable because the existing ontology is the source of truth.

The manifest must declare:

- group hierarchy levels, such as family, topic, subtopic, cohort, and record
- stable `group_id` values independent of display text
- source-backed group names, short labels, descriptions, and colors
- parent-child relationships and many-to-many membership rules
- default map color group and available alternate color modes
- selectable groups, filter-only groups, and hidden internal groups
- count semantics per group

The UI must not assume that every island equals one ontology class. Islands and bridge structures come from graph/projection evidence; ontology groups are labels, filters, and review surfaces over that geometry.

## Labels And Aliases

Labels are configured data, not hard-coded UI text.

Each label entry should include:

- `label_id`
- `group_id` or `record_id`
- canonical title
- short map label
- aliases and search tokens
- deprecated names, if useful for lookup
- locale, if applicable
- source field or curation provenance
- visibility thresholds by zoom and density
- collision priority

Label clicks are first-class interactions. A label click should resolve to the same group or record target that search would resolve, then update selection, preview, table eligibility, and camera intent.

## Behavior

Behavior must be configured at the atlas-version level:

- identifier search resolves exact records before text or semantic aliases
- topic, family, and alias search resolve configured groups
- semantic search may return documents, coherent regions, multiple regions, or an explicit no-region result
- hover fetches render-safe summary data from loaded tiles unless richer detail is authorized
- point click selects a record and may fetch exact detail
- label click selects the target group
- lasso returns a local preview from loaded tiles, then a server-refined result for exact counts and table rows
- table rows come from the table API, not from public point tiles
- export behavior declares whether it exports IDs, summaries, counts, or full authorized records

The atlas finder should not pretend to answer free-form analyst questions unless a separate query system is connected and named in the manifest.

## Count Semantics

Every displayed count must carry a declared source:

- `exact`: computed from the source corpus or refined server selection
- `aggregate`: precomputed group or tile aggregate
- `sampled`: count over an interactive sample only
- `estimated`: statistically scaled or model-derived count
- `loaded_tile`: count only for records currently loaded in the browser

Production UI text may display exact, aggregate, or clearly labeled estimated counts. Synthetic-demo scaled counts must remain demo claims and must not be used as production evidence.

Production count responses must also declare privacy handling. Public or broadly cacheable tiles, lasso previews, and exports need a minimum-cell policy such as suppression below a configured k threshold, bucketed ranges, rounding, noise, or another approved disclosure-control rule. Exact small-cohort counts belong only in authenticated, authorized workflows with audit logging and an explicit disclosure policy.

Authorization for detail, table, lasso, and export is live session state. A client-safe versioned manifest may declare that those workflows require authenticated and authorized access, but it must not be treated as proof that the current viewer is authorized. The adapter or app shell must provide per-session authorization state and protected responses must use no-store caching.

The package adapter surface must expose that live state with a method such as `getSessionAccess(): Promise<AtlasSessionAccess>`. The accepted production runtime values are `auth_state: "authenticated"`, `authorization_state: "authorized"`, and `detail_table_lasso_export_auth: "authorized"`; manifests keep requirement values instead of current-user state.

The adapter must fail closed when no disclosure policy is configured. The manifest should name the policy and its parameters, such as `min_cell_size`, rounding interval, noise mode, allowed exact-count roles, and export limits. This repository intentionally does not choose a default k value because that is a job-specific privacy, legal, and governance decision.

Every count-returning production response must use the same shape:

```json
{
  "value": 4200,
  "source": "aggregate",
  "method": "server_refined_lasso_v1",
  "disclosure_policy_id": "public_policy_handle",
  "privacy_transform": "suppressed",
  "exactness_scope": "aggregate_only"
}
```

Production adapters should reject or fail closed on bare numbers, prose-only counts, or responses that omit `disclosure_policy_id`, `privacy_transform`, or `exactness_scope`.

Use the executable validators in `src/atlasManifest.js` as the current starter implementation: `validateAtlasCountResponse`, `assertAtlasCountResponse`, `validatePublicTilePayload`, and `assertPublicTilePayload`. A package extraction should move these into the library core and apply them inside HTTP adapters.

## API Boundary

The client consumes a client-safe manifest plus secured API families. Server-only governance artifacts may hold approval IDs, ticket IDs, owner IDs, topology detail, and retention records, but the browser-fetched manifest must expose only non-sensitive policy handles or status enums needed for fail-closed UI decisions.

```text
GET  /api/atlas/{atlas_version}/manifest
GET  /api/atlas/{atlas_version}/tiles/density/{z}/{x}/{y}
GET  /api/atlas/{atlas_version}/tiles/points/{z}/{x}/{y}
GET  /api/atlas/{atlas_version}/tiles/labels/{z}/{x}/{y}
GET  /api/atlas/{atlas_version}/search?q=...&mode=...
GET  /api/atlas/{atlas_version}/records/{record_id}
POST /api/atlas/{atlas_version}/records:batch
POST /api/atlas/{atlas_version}/table
POST /api/atlas/{atlas_version}/lasso
GET  /api/atlas/{atlas_version}/session-access
POST /api/atlas/{atlas_version}/exports
GET  /api/atlas/{atlas_version}/exports/{export_id}
```

`GET /session-access` returns the current viewer's live `AtlasSessionAccess` state. It is separate from the manifest because manifest access-control values describe requirements, not current-user authorization.

Public point tiles should contain only render-safe fields: tile-local opaque ID, coordinates, opaque style token, opaque group token, optional opaque label token, and privacy-filtered aggregate count fields. Source group IDs, source label IDs, canonical record IDs, display IDs, member IDs, document text, protected metadata, embeddings, and rich details belong behind secured detail/table APIs. If an internal deployment intentionally includes canonical IDs or source group/label IDs in tiles, the manifest must mark the tile service as authenticated internal data, declare the access-control boundary, and record the privacy approval.

The tile service must validate tile payloads against the manifest schema before publish. A production build should fail if a public tile contains canonical IDs, raw text, protected metadata, embeddings, or count fields that bypass the declared disclosure policy.

Search responses should return typed targets:

- `record`: exact record and coordinate
- `group`: configured group and region camera target
- `region`: derived coherent region with hull or centroid
- `multi_region`: several coherent regions
- `none`: no supported target, with a reason

Detail and table APIs must preserve canonical identifiers and source field names or explicit field mappings. They should also return the `atlas_version`, `corpus_snapshot_id`, and count source used for the response.

Export is a governed API workflow, not a raw client-side manifest download. `POST /exports` must require the same disclosure policy, authorization state, audit event, cache policy, and retention policy as table and lasso. A production export request should name the selected typed target, requested fields, format, and `disclosure_policy_id`; the response must use an opaque export ID and a governed count response:

```json
{
  "atlas_version": "atlas_2026_05_31",
  "export_id": "export_opaque_0123456789abcdef",
  "status": "queued",
  "format": "csv",
  "disclosure_policy_id": "public_policy_handle",
  "count": {
    "value": 4200,
    "source": "aggregate",
    "method": "server_export_selection_v1",
    "disclosure_policy_id": "public_policy_handle",
    "privacy_transform": "suppressed",
    "exactness_scope": "aggregate_only"
  },
  "download_url": "opaque_authorized_download_url_or_null",
  "audit_event_id": "audit_opaque_0123456789abcdef"
}
```

`GET /exports/{export_id}` must return the same response shape and must not expose server-only approval, owner, support, topology, or retention identifiers.

The package adapter surface must include both `createExport(request): Promise<ExportResult>` and `getExportStatus(request): Promise<ExportResult>` so a workbench can poll queued exports, recover export state after reload, and render authorized download state without inventing an out-of-band API.

## Operational Governance

Production manifests must bind governance fields as schema, not only prose. Missing values are stop/replan conditions:

- auth state and authorization state for tile, detail, table, lasso, export, and exact-count workflows
- audit events for record detail, table, lasso, export, and exact-count access
- log redaction rules for identifiers, sensitive query text, protected metadata, raw text, and embeddings
- cacheability rules for public render-safe tiles and protected responses
- retention owner and retention periods for logs, screenshots, and exports
- screenshot and export policy for sensitive or internal data
- deployment gate for hosting topology, data residency, observability, cost owner, support owner, and legal/security/privacy/operations approvals

The adapter may expose disabled UI state when governance is incomplete. It must not silently enable production detail, table, lasso, export, or exact-count workflows from prose assumptions.

## Demo Versus Production Boundary

The current React/Vite demo may use deterministic synthetic records, simulated vectors, generated coordinates, and sample-scaled corpus counts to demonstrate interaction. That is acceptable only when the UI and docs keep the boundary visible.

Production integration requires:

- real source identifiers and aliases
- real embedding artifacts and vector provenance
- graph-derived projection coordinates
- versioned density, point, and label tiles
- indexed search over identifiers, aliases, and optional semantic vectors
- secured detail, table, lasso, and export APIs
- count reconciliation between tiles, groups, lasso selections, and table rows
- validation against graph/projection metrics and health-insurance domain review
- source-field mapping table from real ontology fields to manifest fields and API fields
- public tile schema validation that rejects source identifiers and sensitive fields

Done means the atlas can be reconfigured for the existing 68,000,000-document ontology corpus through this adapter without reshaping the ontology to fit the prototype.
