# OntoTwin Adoption Decision Framework

Bounded context: adopting the OntoTwin/Nomic-style atlas pattern for a real job setting where the source ontology, vectorization process, security constraints, and scale may differ from this local prototype.

This document is a handoff brief for a later Claude or Codex agent. Its job is to help the agent choose the right representation path without mistaking the current synthetic demo for the production math.

## Core Recommendation

Use the current UI as an interaction contract, not as the production data method.

The production path should be adapter-first:

1. Preserve the existing ontology corpus as the source of truth.
2. Describe each point, group, label, count, vector, projection, and tile in a versioned atlas manifest.
3. Treat vectorization as a pluggable artifact with explicit provenance and evaluation.
4. Build a nearest-neighbor graph from the chosen vectors.
5. Derive communities, bridges, and labels from graph/projection evidence.
6. Serve density, point, and label tiles instead of loading the full corpus into the browser.
7. Keep search, detail, table, lasso, and export behind typed APIs.

Default pick for a first production pilot:

- Use the existing production embeddings if they already exist and can be validated against the job task.
- Build an approximate-nearest-neighbor graph on normalized vectors.
- Compare UMAP as the operational baseline against a t-SNE or openTSNE landmark challenger for Nomic-like visual fidelity.
- Use Leiden for graph community hierarchy and HDBSCAN for density/noise diagnostics where useful.
- Render with a tile-first scatterplot path, using Deepscatter or an equivalent WebGL tile renderer if license and deployment constraints allow it.
- Gate the decision on metrics and domain review, not visual resemblance alone.

Do not make the real ontology conform to the prototype. Make the atlas adapter conform to the real ontology.

## FPF And FBA Frame

Use FPF to keep claims separated:

- Promise: what the atlas is allowed to claim to stakeholders.
- Ability: what the system can do by design.
- Performance: what actually ran under real data and load.
- Evidence: what proves the performance claim.

Use FBA as a lightweight adoption checklist:

- Facts: source corpus shape, identifiers, embedding artifacts, privacy constraints, update cadence, task goals, and current infrastructure.
- Boundaries: what the atlas may adapt, what it must not change, what data may leave the secured environment, and what the browser may load.
- Assumptions: provisional choices about embedding model, metric, graph k, projection algorithm, tile budget, label policy, and count semantics.

The FPF MCP lookup returned these relevant grounded constraints:

- `E.10`: keep promise, ability, performance, and work terminology distinct.
- `A.15`: keep role, method, capability, work plan, and actual work distinct; attach resource consumption to actual work, not to a method description.
- `F.18`: make names and references explicit enough that later agents can tell what object they are discussing.

## Non-Negotiable Boundaries

- One visible island is not automatically one ontology class.
- One 2D distance is not exact semantic distance.
- A label is not proof of a community.
- A bridge-like visual path is not evidence unless it comes from graph edges or measured projection structure.
- Browser rendering must not require all 68,000,000 raw points at once.
- Synthetic demo vectors and coordinates must never be used as production evidence.
- Source identifiers, record types, names, groups, and metadata remain owned by the production ontology.
- Canonical record IDs, member IDs, display IDs, embeddings, raw document text, protected metadata, and rich details should not be placed in public point tiles.
- Commercial adoption must clear renderer and model licenses. Treat Deepscatter as a reference or benchmark until legal review approves its license for the job context.
- Protected health information (PHI) and personally identifiable information (PII) must stay out of public tiles, client logs, screenshots, and export defaults.
- Counts must declare whether they are exact, aggregate, sampled, estimated, or loaded-tile counts, and whether suppression, rounding, noise, or minimum-cell thresholds have been applied.
- Production connectors must fail closed when no count disclosure policy is configured. The policy must be supplied by the adopting job context; this prototype must not invent a default k value.
- Production manifests must satisfy `docs/production-manifest-schema.md`: disclosure, auth, authorization, audit, cache, retention, source-field mapping, public tile schema, and deployment-gate fields are schema requirements, not prose-only guidance.

## Choice Points For The Later Agent

### 1. What Is One Point?

Options:

- One ontology document.
- One ontology concept.
- One member or case.
- One aggregate bucket.

Pick:

- Prefer one ontology document unless the production manifest explicitly declares an aggregate mode.
- If aggregates are used, expose exact expansion through detail or table APIs.

Evidence gate:

- Manifest names `record_id`, `record_type`, `count_weight`, aggregation rule, and exact-record expansion route.

Stop or replan if:

- The team cannot say whether a point is a document, member, concept, or aggregate.

### 2. What Vectorization Is Valid?

Options:

- Reuse existing embeddings.
- Re-embed with a new general text model.
- Use a domain-specific model.
- Use multiple embeddings for different lenses.
- Combine lexical, structured, and vector signals.

Pick:

- Reuse existing embeddings for the pilot if they are versioned, available, and aligned with the analyst task.
- Challenge them with a small, domain-reviewed benchmark before changing models.
- If vectorization differs from the prototype's expectation, do not rewrite the UI first. Replace the embedding artifact and rerun graph, projection, labels, and metrics.

Evidence gate:

- Embedding manifest includes model, dimension, normalization, source snapshot, timestamp, field selection, privacy handling, and intended similarity metric.
- Evaluation includes known-neighbor checks, retrieval examples, false-neighbor review, and drift checks across corpus snapshots.

Stop or replan if:

- The vectors do not have provenance.
- Text fields, structured fields, or protected fields used for embedding are unclear.
- The chosen similarity metric is inconsistent with vector normalization.

### 3. What Similarity Metric And Graph?

Options:

- Cosine or inner product on normalized dense vectors.
- Euclidean distance on unnormalized numeric features.
- Hybrid graph from vector neighbors plus ontology edges.
- Exact k-nearest-neighbor graph on a sample, approximate graph at full scale.

Pick:

- Start with normalized vectors and a cosine-equivalent nearest-neighbor graph unless the embedding model documentation requires another metric.
- Build exact-neighbor samples to estimate approximate-neighbor recall.
- Preserve multiple graph views when useful: directed kNN, mutual kNN, shared-nearest-neighbor, and bridge-retained graph.

Evidence gate:

- ANN recall at k against exact-search samples.
- Degree distribution, component counts, isolated-node rates, cross-group edge rates, and bridge-edge inspection.
- Versioned graph artifact with `graph_id`, `embedding_id`, parameters, and source snapshot.

Stop or replan if:

- The graph has unexplained disconnected components.
- Known related records are not neighbors.
- Sensitive source metadata leaks through tile fields.

### 4. Which Projection Algorithm?

Options:

- UMAP for graph-native operational baseline and update path.
- openTSNE or FIt-SNE for Nomic-like island visual structure on landmarks.
- PaCMAP or TriMap as challengers for global topology.
- Force layout only for explicit relationship graphs, not embedding-atlas geometry.
- PCA only as a diagnostic baseline, not the main semantic atlas.

Pick:

- Run UMAP and one t-SNE-family challenger on the same landmark set.
- Compare against metrics and reviewer tasks before choosing.
- Use a stable coordinate version; do not let UI interactions recompute production coordinates.

Evidence gate:

- Trustworthiness and continuity or equivalent neighbor-preservation metrics.
- Stability across random seeds and parameter sweeps.
- Cross-island high-dimensional edge audit to catch false visual gaps.
- Domain reviewer tasks for known health-insurance concepts.
- Recorded projection parameters and coordinate version.

Stop or replan if:

- The projection only looks good but fails neighbor preservation.
- Reviewers infer prevalence from area or density in a way the data cannot support.
- Different seeds produce incompatible stories without a declared reason.

### 5. How Should Groups And Labels Work?

Options:

- Source ontology groups as filters and color modes.
- Graph communities as labels.
- Curated labels over graph-derived regions.
- Multiple color/lens modes: ontology family, topic, risk, FPF layer, quality flag.

Pick:

- Keep source ontology groups as configured filters and metadata.
- Let islands and bridge structures come from graph/projection evidence.
- Let labels be configured data with source, aliases, zoom thresholds, collision priority, and click target.

Evidence gate:

- Label manifest includes `label_id`, target group or record, source/provenance, aliases, visibility thresholds, and collision priority.
- Label click resolves to the same typed target as search.
- Label collision and click regression tests pass.

Stop or replan if:

- Labels are hard-coded UI text.
- A label cannot be tied back to a source group, community, or curated decision.

### 6. What Rendering And Tile Path?

Options:

- Deepscatter or equivalent WebGL tile renderer.
- Custom vector tiles for point data.
- Density raster tiles at low zoom, point tiles at high zoom.
- Static tiles for a frozen atlas, backend tiles for controlled data.

Pick:

- Use density tiles for low zoom, point tiles for high zoom, and label tiles with zoom thresholds.
- Keep only render-safe fields in public point tiles: tile-local opaque IDs, coordinates, opaque style/group/label tokens, and privacy-filtered aggregate counts.
- Use secured APIs for exact detail, table, lasso refinement, and export.
- If the job context is commercial, do not assume Deepscatter can ship as-is. Use it as a product/technical reference until license review approves it, or select a compatible in-house or commercial WebGL tile renderer.

Evidence gate:

- License review confirms the renderer, embedding model, ANN/index library, projection library, and tile tooling are permitted for the deployment context.
- Browser memory, frame-time, tile latency, and cache-pressure measurements.
- Tile schema review confirms no canonical record IDs, protected metadata, raw embeddings, document text, PHI, or PII are exposed.
- Loaded-tile lasso counts reconcile with server-refined counts after applying the declared disclosure-control policy.
- Count outputs document minimum-cell suppression, rounding, bucketing, noise, or equivalent privacy thresholds for tiles, lasso, and exports.
- Tile publication validates payloads against the manifest schema and fails if public tiles include canonical IDs, protected fields, or counts outside the declared disclosure policy.

Stop or replan if:

- The renderer or vectorization stack has a license that conflicts with the job's commercial, privacy, or deployment constraints.
- No concrete disclosure policy is configured for the adopting environment.
- The design requires downloading all points to the browser.
- Tile payloads include canonical record IDs, document text, embeddings, protected metadata, PHI, or PII.
- Small-cohort counts can be recovered through repeated lasso, tile, search, or export requests.

### 7. What Search Behavior?

Options:

- Identifier search to exact record.
- Alias/topic/family search to configured group.
- Semantic search to coherent region.
- Analyst question answering through a separate query system.

Pick:

- Keep atlas search typed.
- Resolve identifiers first.
- Return `record`, `group`, `region`, `multi_region`, or `none`.
- Do not pretend free-form questions are answered by the atlas unless a separate query system is connected and named.

Evidence gate:

- Search API returns typed targets with count source and atlas version.
- Polysemous queries either show multiple regions or a no-region explanation.

Stop or replan if:

- A natural-language question silently maps to a single arbitrary map region.

## Optionality Matrix

| Decision | Conservative pick | When to switch | Main risk |
| --- | --- | --- | --- |
| Point unit | One ontology document | Aggregates are required for privacy or scale | User misreads aggregates as exact records |
| Embedding | Existing versioned embeddings | Existing vectors fail task-specific review | New model breaks continuity with current corpus |
| Metric | Cosine on normalized vectors | Model requires Euclidean or inner product | Wrong metric creates false neighbors |
| Graph | ANN plus exact-sample recall | Full exact graph is feasible for subset only | Approximation hides rare but important edges |
| Community | Leiden hierarchy | Density/noise is more important than graph modularity | Community label treated as ontology truth |
| Projection | UMAP plus t-SNE challenger | Reviewer tasks favor one consistently | Pretty map with poor neighbor preservation |
| Rendering | Tile-first WebGL | Corpus small enough for in-memory rendering | Browser memory and privacy failure |
| Search | Typed atlas search | Separate analyst/Q&A service is integrated | Unsupported questions look authoritative |

## Claude Agent Operating Instructions

Before choosing an implementation method, Claude should produce a short adoption memo with these fields:

```text
Facts:
- point unit:
- source corpus size:
- source identifiers:
- embedding artifact:
- vector dimension:
- similarity metric:
- protected fields:
- update cadence:
- primary user task:

Boundaries:
- source ontology fields that must not change:
- data that cannot enter public tiles:
- data that cannot enter client logs, screenshots, or default exports:
- count suppression or disclosure-control policy:
- minimum cell size or reason for using a different disclosure control:
- exact-count roles and audit requirements:
- license constraints:
- browser rendering budget:
- required APIs:
- count semantics:

Assumptions:
- embedding model:
- graph k:
- graph view:
- projection candidates:
- community method:
- tile format:
- label source:

Pick:
- chosen pilot path:
- rejected alternatives:
- reason:

Tests:
- embedding quality:
- graph recall:
- projection quality:
- tile/browser performance:
- label/search/lasso behavior:
- domain reviewer task:

Risks:
- likely false-neighbor cases:
- likely false-gap cases:
- privacy risks:
- license or deployment risks:
- operational risks:

Next:
- smallest reversible pilot:
- stop/replan trigger:
```

Claude should refuse to pick a final production method until the facts and boundaries are filled. It may pick a pilot method with explicit assumptions.

## Production Pilot Sequence

1. Inventory the real corpus and existing embeddings.
2. Create a read-only atlas manifest from source identifiers, groups, aliases, counts, embedding provenance, and protected-field policy.
3. Build a 100,000 to 1,000,000 point evaluation sample with exact-neighbor baselines.
4. Build a full-corpus ANN graph or a full-corpus graph plan with sampled recall proof.
5. Run UMAP and one t-SNE-family projection candidate on the same landmark set.
6. Run community and density diagnostics.
7. Generate density, point, and label tile prototypes.
8. Bind a concrete disclosure policy to the manifest; fail closed if the policy is missing.
9. Wire the current UI to the manifest and tile/search/detail/lasso mocks.
10. Review with domain experts using known concepts and known edge cases.
11. Promote only after metrics, reviewer tasks, browser checks, tile-schema validation, and privacy review pass.

## Done Evidence

Production readiness requires evidence for each layer:

- Representation: manifest proves point unit, source IDs, count weights, and source snapshot.
- Embedding: vector provenance and benchmark results exist.
- Graph: ANN recall and graph diagnostics exist.
- Projection: neighbor-preservation, stability, and false-gap audits exist.
- Communities: labels and groups are traceable to source or curated decisions.
- Tiles: render-safe schema and browser performance are measured.
- Tile enforcement: public tile generation fails on canonical IDs, protected fields, raw embeddings, raw text, or counts that bypass disclosure policy.
- APIs: search, detail, table, lasso, and export return typed, versioned responses.
- UI: label clicks, selection, search, lasso, table, and export behavior pass browser checks.
- Security: no canonical record IDs, protected metadata, raw embeddings, document text, PHI, or PII leak into public tiles, client logs, screenshots, or default exports.
- Count privacy: tiles, lasso, search, table, and export outputs apply the declared small-cohort suppression, rounding, noise, or approval policy.
- Governance: manifest schema binds auth, authorization, audit, log redaction, cacheability, screenshot/export policy, retention owner, and deployment-gate approvals.
- Licensing: renderer, model, index, projection, and tile tooling are cleared for the job's commercial and deployment context.
- Domain review: real reviewers can answer known tasks without being misled by the map.

## Primary References Checked

- Local repo: `README.md`, `docs/atlas-adapter-contract.md`, `docs/atlas-configuration-boundaries.md`, `docs/graph-tile-atlas-strategy.md`, and `src/memberAtlas.js`.
- FPF MCP: fresh local vectorless index; grounded IDs `E.10`, `A.15`, and `F.18`.
- Nomic Atlas technical report: `https://static.nomic.ai/atlas_tech_report.pdf`
- Deepscatter documentation: `https://nomic-ai.github.io/deepscatter/`
- UMAP documentation: `https://umap-learn.readthedocs.io/en/latest/how_umap_works.html`
- Faiss documentation: `https://faiss.ai/`
- scikit-learn trustworthiness metric: `https://scikit-learn.org/stable/modules/generated/sklearn.manifold.trustworthiness.html`
- HDBSCAN documentation: `https://hdbscan.readthedocs.io/`
