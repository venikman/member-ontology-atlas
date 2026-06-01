# Review Evidence

Bounded context: current review evidence for Claude Code adoption readiness of the OntoTwin atlas demo and adoption documentation.

Date: 2026-05-31.

This file records reviewer outputs that affected current worktree decisions. It is evidence of review activity, not proof that the atlas is already an installable package or production-ready service.

## Continuation Review Round

Started at: 2026-05-31 14:45 EDT.

### FPF Runtime

- `fpf_reference.get_fpf_index_status`: fresh.
- source hash: `sha256:73c08fb554cc5920f4bf5497e0d356ab6d3bcd5bdb605f8dcc2f82587565005e`
- built at: `2026-05-31T09:25:00.097Z`
- compiler mode: `local_vectorless`

### Claude Code Library-Boundary Subagent

Agent: `019e7f5a-3120-75d3-aea2-847274ad7ecd`.

Status: completed.

Findings accepted:

- P1: package import/API docs lacked an explicit package metadata checklist for `exports`, `types`, `files`, peer dependencies, and CSS subpath metadata.
- P2: `.claude/skills/ontotwin-library-adoption/SKILL.md` lacked the handoff doc's current-state guard that this repo is not yet installable.
- P2: the skill acceptance gate did not require separate package and playground build proof after extraction.

Fixes applied:

- Added package metadata requirements to `docs/react-library-representation-strategy.md`.
- Added a current-state non-installability guard to `.claude/skills/ontotwin-library-adoption/SKILL.md`.
- Strengthened the skill and strategy validation gates to require package build, playground build, and fresh-playground install proof after extraction.

### QA/Readiness Evidence Subagent

Agent: `019e7f5a-7d1f-7310-a0cf-d00c9f637f3f`.

Status: completed.

Findings accepted:

- P1: `git diff --check` is not strong evidence in the current repo because there are no tracked files.
- P1: browser/manual validation was phrased as already validated without stored current screenshot evidence.
- P1: the readiness score cited multi-round subagent review without stored reports.
- P2: the readiness chronology made the latest autoreview gate harder to audit.

Fixes applied:

- Added a current-state caveat to `docs/library-readiness-review.md` that historical `git diff --check` entries are command logs only for this untracked worktree.
- Reworded `docs/demo-playbook.md` so browser/manual checks are required evidence, not assumed completed evidence.
- Added this `docs/review-evidence.md` file as the stored review-evidence index.

### Privacy/Runtime Consistency Subagent

Agent: `019e7f5a-6c42-78d1-bf1e-eb4b97727e33`.

Status: completed.

Findings accepted:

- P1: the production source mapping documented `display_id`, but the protected workflow gate did not consistently enforce forbidden public-tile exposure when `display_id` was present.
- P1: public and authenticated-internal tile validation could be weakened by manifest allowlist/forbid-list choices instead of enforcing a non-overridable sensitive-field boundary.
- P1: authenticated-internal tile mode needed explicit access-control state and could not rely on generic governance strings.
- P2: count validation accepted fractional count values.
- P2: the mapping skill wording risked telling Claude Code to put server-only policy, approval, owner, and retention identifiers into the browser-fetched manifest.

Fixes applied:

- Protected-workflow readiness now enforces `display_id` as forbidden whenever that optional display-alias mapping is present.
- Added non-overridable denylist enforcement across tile schema allowlists and tile payloads.
- Required authenticated-internal tile mode to declare matching privacy scope and `access_control.tile_service_auth`.
- Required count response values to be non-negative integer counts.
- Reworded the mapping skill so copied manifest placeholders can only be replaced by client-safe public policy handles or non-sensitive status enums; server-only approval, owner, topology, and retention records remain in server governance artifacts.

### FPF Handoff Consistency Subagent

Agent: `019e7f5a-460c-7b73-91dc-ac215e64c2a3`.

Status: completed.

Findings accepted:

- P1: the subagent-only kickoff path could bypass the FPF runtime stop gate even though the skills require active FPF runtime/generated docs before spec-sensitive work.
- P2: the subagent model described subagents as implementers even though installed project agents have read/search tools and default to read-only review.
- P2: direct agent files did not carry the FPF selector constraints that the skills bind to A.7, A.15, E.10, E.10.D2, and F.18.

Fixes applied:

- Added the FPF runtime/generated-docs stop gate to the subagent interest model and kickoff prompt.
- Reframed project subagents as read-only reviewers; the coordinating Claude Code session owns implementation.
- Added an FPF selector boundary to every `.claude/agents/*.md` reviewer file.
- Extended the docs-contract test to validate agent frontmatter, read-only tool boundaries, FPF selector inheritance, and FBF review shape.

### Codex Autoreview

#### Run 1

Command:

```bash
/Users/stas-studio/.codex/skills/autoreview/scripts/autoreview --mode local --engine codex --model codex=gpt-5.4 --prompt "Review the OntoTwin Claude Code adoption docs and manifest/schema changes for concrete bugs, misleading readiness claims, privacy/security contract gaps, and missing validation gates. Treat this as documentation and small manifest-test prep for Claude Code library adoption, not a production package release."
```

Status: completed with accepted findings.

Findings accepted:

- P2: public render-safe tile validation allowed a manifest to add extra allowed container fields and then pass nested sensitive payloads.
- P2: finder lookup treated `explain` as a command wrapper, causing explanatory prompts to resolve as atlas targets.
- P2: production protected-workflow readiness did not require a concrete search contract.

Fixes applied:

- Public render-safe tile schema validation now rejects allowed fields outside the closed render-safe set.
- Finder lookup no longer unwraps `explain`.
- Protected workflow readiness now requires record identifier regexes, supported targets, implemented targets, and production target contract declarations.

#### Run 2

Command: same as Run 1.

Status: completed with accepted findings.

Findings accepted:

- P2: authenticated-internal tile validation skipped undeclared nested data inside arrays.
- P2: authenticated-internal tile validation accepted non-renderable point tiles that omitted a stable tile-local identifier and coordinates.

Fixes applied:

- Recursive undeclared-field detection now descends into arrays and supports approved `rows[].field` style path declarations.
- Authenticated-internal point tiles now require `tile_point_id`, `x`, and `y` in addition to any approved internal fields.

#### Run 3

Command: same as Run 1.

Status: completed with accepted findings.

Findings accepted:

- P2: canonical manifest examples did not include `search.production_target_contract` or non-empty implemented search targets required by runtime readiness.
- P2: protected-workflow readiness accepted source-field mappings whose public tile exposure contradicted documented per-field privacy rules.
- P2: authenticated-internal tile readiness did not require the schema to allow `tile_point_id`, `x`, and `y`.

Fixes applied:

- Updated canonical manifest examples to include implemented `record`, `group`, and `none` targets plus the full production target contract.
- Protected-workflow readiness now enforces exact public-tile exposure rules for `record_id`, `groups[]`, `labels[]`, `artifacts.embedding_id`, `tile.x_y`, `count.value`, and optional `display_id`.
- Authenticated-internal readiness now requires the public tile schema allowlist to include `tile_point_id`, `x`, and `y`.

#### Run 4

Command: same as Run 1.

Status: completed with accepted findings.

Findings accepted:

- P1: authenticated-internal tile validation could allowlist raw text, protected metadata, embeddings, exact small counts, or source query text into tile payloads.
- P2: count response validation trusted manifest-extended `count_semantics` values outside the documented source enum.

Fixes applied:

- Added a non-overridable sensitive tile-field denylist that applies to the manifest allowlist and to payloads in all tile modes.
- Count semantics are now closed to `exact`, `aggregate`, `sampled`, `estimated`, and `loaded_tile` in the count validator and readiness gate.

#### Run 5

Command: same as Run 1.

Status: completed with accepted findings.

Findings accepted:

- P2: production protected workflow authorization was modeled as static client-safe manifest metadata instead of live per-session access state.
- P2: authenticated-internal tile validation could allowlist linkable display, member, group, or label identifiers beyond the documented internal carve-out.

Fixes applied:

- `protectedWorkflowStateForManifest` now requires live session access state for production protected workflows; the manifest declares requirements, not current-user authorization.
- Production manifest examples now use `requires_authenticated_session`, `requires_authorized_session`, and `live_authorization_required`.
- The non-overridable tile denylist now includes display IDs, member IDs, generic group IDs, and generic label IDs. The authenticated-internal carve-out remains limited to explicit approved fields such as canonical record IDs and source group/label IDs.

#### Run 6

Command: same as Run 1.

Status: completed with accepted findings.

Findings accepted:

- P1: count response validation could be weakened by a truncated `count_response_shape`.
- P2: protected-workflow readiness accepted contradictory duplicate source-field exposure mappings when one compliant entry existed.
- P2: tile payload validation silently fell back to public mode for unsupported tile scope or auth states.

Fixes applied:

- Count response shape is now closed to the documented required fields and cannot be truncated or extended.
- Source-field mapping readiness now rejects contradictory duplicate exposures for required and optional manifest fields.
- Tile payload validation now rejects manifests that do not declare either public render-safe or authenticated-internal tile scope/auth.

#### Run 7

Command: same as Run 1.

Status: completed with accepted findings.

Findings accepted:

- P1: authenticated-internal tile payloads could still carry exact or authorized count markers through `aggregate_count`.
- P2: the production-ready manifest fixture did not include the manifest identity, representation, and artifact sections now required by the library adoption contract.
- P2: the new docs/adoption surface had no automated validation hook.

Fixes applied:

- Exact counts are barred from all tile payloads; tile `aggregate_count` must use aggregate source and must not carry `exact_authorized` or `authorized_exact` markers.
- Protected-workflow readiness now treats manifest identity, representation, and artifact sections as mandatory before enabling production protected workflows.
- Added `test:docs` and `src/docsContract.test.js` to validate Claude Code skill frontmatter, FPF/runtime gates, package metadata requirements, production schema anchors, and this review-evidence index.

#### Run 8

Command: same as Run 1.

Status: completed with accepted findings.

Findings accepted:

- P2: the production schema made `aggregate_expansion_api` mandatory even when each atlas point represents one ontology document.
- P2: the production checklist treated `display_id` as required while the adapter contract correctly describes it as an optional UI alias.
- P2: the default `npm test` script did not name the new docs-contract test explicitly enough for reviewers to see it was part of the main validation path.

Fixes applied:

- The aggregate expansion route is conditional. Document-per-point manifests use `aggregate_expansion_behavior: "not_applicable_non_aggregate"` instead of inventing a fake expansion API.
- Display aliases are optional; when a corpus supplies `display_id`, the runtime and docs require `public_tile_exposure: "forbidden"`.
- The default `npm test` script now names `src/docsContract.test.js` explicitly, and `test:docs` remains available as a focused docs-contract gate.

Validation after Run 8 fixes:

- `node --test src/atlasManifest.test.js src/docsContract.test.js`: passed.
- `npm exec -- vitest run src/app.test.jsx`: passed 11 tests.
- `npm test`: passed 28 Node tests and 11 Vitest tests.
- `npm run test:docs`: passed 5 docs-contract tests.
- `npm run build`: passed.
- Explicit space/tab scan over the untracked source/docs worktree passed, excluding `.git`, `node_modules`, and `dist`.

#### Run 9

Command: same as Run 1.

Status: completed with accepted findings.

Findings accepted:

- P2: production readiness did not reject public tile allowlists that added fields beyond the documented render-safe schema.
- P2: the documented `search.identifier_first: true` contract was not enforced by the executable readiness gate.
- P3: `groups`, `labels`, and `color_modes` were required by the manifest shape but remained doc-only.

Fixes applied:

- Public render-safe tile readiness now requires the allowed field list to be closed to `tile_point_id`, `x`, `y`, `style_token`, `group_token`, `label_token`, and `aggregate_count`.
- Public and authenticated-internal readiness reject non-overridable sensitive fields in tile allowlists.
- Production readiness now requires `search.identifier_first === true`.
- Production readiness now requires non-empty `groups`, `labels`, and `color_modes` sections.

Validation after Run 9 fixes:

- `node --test src/atlasManifest.test.js src/docsContract.test.js`: passed.
- `npm exec -- vitest run src/app.test.jsx`: passed 11 tests.
- `npm test`: passed 28 Node tests and 11 Vitest tests.
- `npm run test:docs`: passed 5 docs-contract tests.
- `npm run build`: passed.
- Explicit space/tab scan over the untracked source/docs worktree passed, excluding `.git`, `node_modules`, and `dist`.

#### Run 10

Command: same as Run 1.

Status: completed with accepted findings.

Findings accepted:

- P2: the published adapter contract made `createExport` optional while runtime readiness requires an export route for workbench protected workflows.
- P2: the docs-contract test was pinned to one historical review chronology.
- P3: `.claude/agents/` reviewer definitions were not covered by docs-contract validation.

Fixes applied:

- Made `createExport` mandatory for production adapters that claim workbench readiness. A read-only viewer without export support must use a narrower preset.
- Changed the review-evidence docs-contract assertions from run-specific strings to stable section and structure checks.
- Added docs-contract validation for every `.claude/agents/*.md` reviewer file.

Validation after Run 10 fixes:

- `npm run test:docs`: passed 6 docs-contract tests.
- `npm test`: passed 29 Node tests and 11 Vitest tests.
- `npm run build`: passed.
- Explicit space/tab scan over the untracked source/docs worktree passed, excluding `.git`, `node_modules`, and `dist`.

#### Run 11

Command: same as Run 1.

Status: completed with accepted findings.

Findings accepted:

- P2: readiness evidence could drift because the docs-contract test did not verify the concrete test-count claims in the readiness logs.
- P2: the synthetic manifest used a string sentinel for non-applicable `aggregate_expansion_api`, which could be mistaken for a real endpoint by future copied manifests.

Fixes applied:

- `src/docsContract.test.js` now derives Node and Vitest test counts from checked-in test files and verifies the current readiness/evidence logs contain the matching proof claim.
- The synthetic manifest now uses `aggregate_expansion_api: null` for document-per-point non-aggregate mode.

Validation after Run 11 fixes:

- `npm test`: passed 30 Node tests and 11 Vitest tests.
- `npm run test:docs`: passed 7 docs-contract tests.
- `npm run build`: passed.
- Explicit space/tab scan over the untracked source/docs worktree passed, excluding `.git`, `node_modules`, and `dist`.

#### Run 12

Command: same as Run 1.

Status: completed with accepted findings.

Findings accepted:

- P2: authenticated-internal manifests could not honestly declare approved tile exposures for canonical record IDs or source group/label IDs.
- P2: exact-count workflow readiness accepted `approved_exact_internal` mode with an empty allowed-role list.

Fixes applied:

- The protected-workflow gate now allows `public_tile_exposure: "authenticated_internal_only"` for `record_id`, `groups[]`, and `labels[]` only when authenticated-internal tile mode is active and `publicTileSchema.allowed_fields` names the matching internal tile field.
- Public-style forbidden/tokenized mappings remain valid for authenticated-internal tile services that do not expose source IDs.
- Exact-count mode now requires at least one concrete authorized role before protected workflows can enable.
- Production schema, mapping skill, and React strategy docs now describe the authenticated-internal-only exposure value and its tile allowlist condition.

Validation after Run 12 fixes:

- `node --test src/atlasManifest.test.js src/docsContract.test.js`: passed 9 tests.
- `npm exec -- vitest run src/app.test.jsx`: passed 11 tests.
- `npm test`: passed 30 Node tests and 11 Vitest tests.
- `npm run build`: passed.
- Explicit space/tab scan over the untracked source/docs worktree passed, excluding `.git`, `node_modules`, and `dist`.

#### Run 13

Command:

```bash
/Users/stas-studio/.codex/skills/autoreview/scripts/autoreview --mode local --engine codex --model codex=gpt-5.4 --codex-bin /Applications/Codex.app/Contents/Resources/codex --prompt "Review the OntoTwin Claude Code adoption docs and manifest/schema changes for concrete bugs, misleading readiness claims, privacy/security contract gaps, and missing validation gates. Treat this as documentation and small manifest-test prep for Claude Code library adoption, not a production package release."
```

Status: completed with accepted findings.

Findings accepted:

- P2: authenticated-internal tile validation ignored the manifest's `source_field_mapping[]` exposure rules.
- P2: the canonical production manifest example still showed empty `groups`, `labels`, and `color_modes` arrays even though runtime readiness rejects empty sections.
- P2: the manifest docs described live session access but did not define the concrete runtime values accepted by the executable gate.

Fixes applied:

- `validatePublicTilePayload` now rejects authenticated-internal source fields unless the matching `record_id`, `groups[]`, or `labels[]` mapping uses `public_tile_exposure: "authenticated_internal_only"`.
- Production manifest skeletons now use explicit placeholder entries for `groups`, `labels`, and `color_modes`, and docs state that empty arrays are not readiness-valid.
- Production manifest docs, React library strategy, and Claude Code mapping skill now distinguish manifest access requirements from live session access and name the accepted runtime values: `authenticated`, `authorized`, and `authorized`.
- Added regression coverage for authenticated-internal source fields whose source-field mapping still says `forbidden`.

Validation after Run 13 fixes:

- `node --test src/atlasManifest.test.js src/docsContract.test.js`: passed 9 tests.
- `npm exec -- vitest run src/app.test.jsx`: passed 11 tests.
- `npm test`: passed 30 Node tests and 11 Vitest tests.
- `npm run build`: passed.
- Explicit space/tab scan over the untracked source/docs worktree passed, excluding `.git`, `node_modules`, and `dist`.

#### Run 14

Command: same app-bundled Codex command as Run 13.

Status: completed with accepted findings.

Findings accepted:

- P1: protected-workflow readiness required optional public tile fields `label_token` and `aggregate_count`.
- P2: protected-workflow readiness did not reconcile `disclosure_policy_id`, `privacy.disclosure_policy_id`, and `privacy.count_disclosure.policy_id`.
- P2: protected-workflow readiness accepted `count_response_shape` extensions that the runtime count validator rejects.

Fixes applied:

- Public render-safe readiness now requires only `tile_point_id`, `x`, `y`, `style_token`, and `group_token`, while keeping `label_token` and `aggregate_count` as closed optional allowed fields.
- The readiness gate now requires the top-level, privacy, and count-disclosure policy handles to resolve to the same client-safe disclosure policy.
- The readiness gate now rejects `count_response_shape` extensions and matches the six-field contract enforced by `validateAtlasCountResponse`.
- Production schema, React strategy, and Claude Code mapping skill docs now state the same disclosure-policy, closed count-shape, and optional tile-field rules.

Validation after Run 14 fixes:

- `node --test src/atlasManifest.test.js src/docsContract.test.js`: passed 9 tests.
- `npm exec -- vitest run src/app.test.jsx`: passed 11 tests.
- `npm test`: passed 30 Node tests and 11 Vitest tests.
- `npm run build`: passed.
- Explicit space/tab scan over the untracked source/docs worktree passed, excluding `.git`, `node_modules`, and `dist`.

#### Run 15

Command: same app-bundled Codex command as Run 13.

Status: completed with accepted findings.

Findings accepted:

- P1: documented production `groups[]` entries used `id`/`label` fields that do not satisfy the lookup code's `group_id`, `kind`, and `search_terms` contract.
- P2: authenticated-internal tile validation stopped enforcing opacity for token-named fields.

Fixes applied:

- Production manifest skeletons in the schema, React strategy, and Claude Code mapping skill now use `group_id`, `kind`, `label`, and `search_terms` for group entries, plus label entries tied to the same `group_id`.
- `validatePublicTilePayload` now enforces opaque token syntax for `tile_point_id`, `style_token`, `group_token`, and `label_token` in every tile mode.
- Added regression coverage for authenticated-internal payloads that try to use canonical or readable source identifiers in token fields.

Validation after Run 15 fixes:

- `node --test src/atlasManifest.test.js src/docsContract.test.js`: passed 9 tests.
- `npm exec -- vitest run src/app.test.jsx`: passed 11 tests.
- `npm test`: passed 30 Node tests and 11 Vitest tests.
- `npm run build`: passed.
- Explicit space/tab scan over the untracked source/docs worktree passed, excluding `.git`, `node_modules`, and `dist`.

#### Run 16

Command: same app-bundled Codex command as Run 13.

Status: completed with accepted findings.

Findings accepted:

- P2: the production-ready test fixture and readiness gate still accepted group/label entries that did not satisfy the documented lookup contract.
- P2: `validateAtlasCountResponse` did not reconcile top-level, privacy, and count-disclosure policy handles.

Fixes applied:

- `protectedWorkflowStateForManifest` now requires production groups to include `group_id`, `kind`, `label`, and non-empty `search_terms`, labels to include `label_id`, a target/group ID, and a renderable short label, and color modes to include concrete `id` and `label` values.
- The production-ready app fixture now uses lookup-compatible group/label entries and has negative coverage for malformed group and label objects.
- `validateAtlasCountResponse` now rejects manifests whose top-level, privacy, or count-disclosure disclosure policy handles are missing or split across different values.
- Production schema, React strategy, and Claude Code mapping docs now state the lookup-compatible group/label field requirements explicitly.

Validation after Run 16 fixes:

- `node --test src/atlasManifest.test.js src/docsContract.test.js`: passed 9 tests.
- `npm exec -- vitest run src/app.test.jsx`: passed 11 tests.
- `npm test`: passed 30 Node tests and 11 Vitest tests.
- `npm run build`: passed.
- Explicit space/tab scan over the untracked source/docs worktree passed, excluding `.git`, `node_modules`, and `dist`.

#### Run 17

Command: same app-bundled Codex command as Run 13.

Status: completed with accepted findings.

Findings accepted:

- P1: the public adapter contract had no method for supplying live session access state required by protected workflows.
- P2: the export workflow contract could create exports but had no documented way to resolve queued exports.
- P2: protected-workflow readiness rejected documented group hierarchy kinds beyond `topic` and `family`.

Fixes applied:

- The React library adapter contract now includes `getSessionAccess(): Promise<AtlasSessionAccess>`.
- The export adapter contract now includes `getExportStatus(request: ExportStatusRequest): Promise<ExportResult>` alongside `createExport`.
- `docs/atlas-adapter-contract.md` now states both package API requirements for live access and export status recovery.
- `protectedWorkflowStateForManifest` now accepts documented group kinds: `family`, `topic`, `subtopic`, `cohort`, and `record`.
- Added app-test coverage that `subtopic` is readiness-valid and unsupported group kinds fail closed.

Validation after Run 17 fixes:

- `node --test src/atlasManifest.test.js src/docsContract.test.js`: passed 9 tests.
- `npm exec -- vitest run src/app.test.jsx`: passed 11 tests.
- `npm test`: passed 30 Node tests and 11 Vitest tests.
- `npm run build`: passed.
- Explicit space/tab scan over the untracked source/docs worktree passed, excluding `.git`, `node_modules`, and `dist`.

#### Run 18

Command: same app-bundled Codex command as Run 13.

Status: completed with accepted findings.

Findings accepted:

- P2: manifest label aliases and search tokens were not added to the search lookup.
- P2: ambiguous aliases could be overwritten by a later third group instead of remaining fail-closed.
- P2: docs-contract validation omitted the documented `health-ontology-steward` and `atlas-vector-graph-reviewer` files.

Fixes applied:

- `resolveAtlasLookup` now indexes label `short_map_label`, `canonical_title`, `label`, `aliases`, and `search_tokens` through the label's target group.
- Ambiguous lookup terms now remain ambiguous after repeated collisions because `addLookupTerm` distinguishes absent entries from explicit `null` ambiguity markers.
- `src/docsContract.test.js` now requires the documented ontology steward and vector/graph reviewer files.

Validation after Run 18 fixes:

- `node --test src/atlasLookup.test.js src/docsContract.test.js`: passed 11 tests.
- `npm exec -- vitest run src/app.test.jsx`: passed 11 tests.
- `npm test`: passed 30 Node tests and 11 Vitest tests.
- `npm run build`: passed.
- Explicit space/tab scan over the untracked source/docs worktree passed, excluding `.git`, `node_modules`, and `dist`.

#### Run 19

Command: same app-bundled Codex command as Run 13.

Status: completed with accepted findings. The autoreview loop was stopped after this run per user direction to avoid continuing indefinitely.

Findings accepted:

- P2: canonical production manifest schema requires retention owner and periods as a stop gate but only exposes retention status enums, so the manifest cannot encode actual retention periods or policy handles.
- P2: `docs/atlas-adapter-contract.md` uses `job_supplied_policy` in a count-response example even though the executable validator treats that sentinel as unresolved.
- P3: `.claude/skills/ontotwin-library-adoption/SKILL.md` exports `AtlasAdapter` but omits the newly required public adapter helper types such as `AtlasSessionAccess` and export request/result/status types.

Fixes applied:

- Added client-safe retention period policy-handle fields: `logs_period`, `exports_period`, and `screenshots_period` to the production schema, React strategy, Claude Code mapping skill, synthetic manifest, production-ready fixture, and protected-workflow gate.
- Replaced the adapter count-response example's rejected `job_supplied_policy` sentinel with `public_policy_handle`.
- Expanded the library adoption skill's public type export target to include `AtlasSessionAccess` and adapter request/result helper types including `ExportRequest`, `ExportStatusRequest`, and `ExportResult`.
- Added a root publishable package entrypoint for `@ontotwin/atlas-react`, with package exports, type declarations, React peer dependencies, CSS subpath export, library build script, HTTP/synthetic adapters, and side-effect-free app/library entry separation.

Validation after Run 19 fixes:

- `node --test src/atlasManifest.test.js src/docsContract.test.js`: passed 9 tests.
- `npm exec -- vitest run src/app.test.jsx`: passed 11 tests.
- `npm test`: passed 33 Node tests and 11 Vitest tests.
- `npm run build`: passed app and library builds.
- `npm run build:lib`: passed and produced `dist/index.js`, `dist/index.d.ts`, and `dist/styles.css`.
- `npm run pack:local -- --cache /private/tmp/npm-cache`: passed npm pack dry-run for `@ontotwin/atlas-react@0.1.0`.
- `npm pack --cache /private/tmp/npm-cache --pack-destination /private/tmp`: produced `/private/tmp/ontotwin-atlas-react-0.1.0.tgz`.
- `npm install --prefix /private/tmp/atlas-adoption-smoke --cache /private/tmp/npm-cache --ignore-scripts /private/tmp/ontotwin-atlas-react-0.1.0.tgz react@19.0.0 react-dom@19.0.0`: passed.
- `node --input-type=module -e "import('@ontotwin/atlas-react')..."` from `/private/tmp/atlas-adoption-smoke`: passed and verified the public entrypoint exports.

### Final Review Retry Status

#### Run 20

Command: `/Users/stas-studio/.codex/skills/autoreview/scripts/autoreview --mode local --codex-bin /Applications/Codex.app/Contents/Resources/codex --parallel-tests "npm test"`.

Status: completed with an accepted packaging finding.

Finding accepted:

- P2: `build:lib` copied `dist/assets/*.css` into `dist/styles.css`, which made the published stylesheet export depend on ambiguous shared app/library build artifacts.

Fixes applied:

- `vite.lib.config.js` now emits library CSS directly as `dist/styles.css`.
- `package.json` no longer copies CSS through a wildcard in `build:lib`.
- The packaged worker is now inlined in `dist/index.js` so fresh Vite consumers do not need to serve an internal `node_modules` worker asset.
- Added a main-thread synthetic data fallback if worker construction or execution fails.
- Added HTTP adapter identifier guards and tests for missing `record_id`/`recordId` and `export_id`/`exportId`.
- Updated public declarations so every runtime package export has a matching declaration.
- Added the production `session_access` route to executable manifest gates, docs, and Claude Code skills.
- Added explicit `license: "UNLICENSED"` metadata and documentation that external publication waits for the user's license/access-policy decision.

Validation after Run 20 fixes:

- `node --test src/adapters.test.js src/atlasManifest.test.js src/docsContract.test.js`: passed 12 tests.
- `npm exec -- vitest run src/app.test.jsx`: passed 11 tests.
- `npm run build:lib`: passed and produced `dist/index.js`, `dist/index.d.ts`, and `dist/styles.css` with no separate worker asset.
- `npm pack --cache /private/tmp/npm-cache --pack-destination /private/tmp`: produced `/private/tmp/ontotwin-atlas-react-0.1.0.tgz`.
- Fresh playground `/private/tmp/atlas-browser-smoke-20260531d` installed the tarball, passed `npm run build`, and verified public entrypoint imports for `OntologyAtlas`, `createSyntheticDemoAdapter`, `resolveCanvasActivation`, and `labelFontSize`.
- Real Google Chrome app opened `http://127.0.0.1:5180/` from that fresh playground. Browser/Computer Use evidence showed `Ready`, 68,000,000 represented docs, FPF search selecting the FPF family, Sample Preview table rows, map-label click selecting Evidence layer, and View settings controls.

#### Run 21

Command: same app-bundled Codex command as Run 20.

Status: completed with one accepted adapter finding.

Finding accepted:

- P3: `getExportStatus({})` still loaded the manifest before validating that `export_id` or `exportId` was present, so callers could see a manifest/network/auth failure before the intended request validation error.

Fixes applied:

- Moved `getExportStatus` required-ID validation before `loadManifest()`.
- Strengthened the HTTP adapter regression so missing record/export identifiers reject without any fetch call.

Validation after Run 21 fixes:

- `node --test src/adapters.test.js src/docsContract.test.js`: passed 10 tests.
- `npm exec -- vitest run src/app.test.jsx`: passed 11 tests.

#### Run 22

Command: `/Users/stas-studio/.codex/skills/autoreview/scripts/autoreview --mode local --codex-bin /Applications/Codex.app/Contents/Resources/codex --model codex=gpt-5.4 --thinking codex=high --stream-engine-output`.

Status: completed clean.

Structured result:

- `findings`: `[]`
- `overall_correctness`: `patch is correct`
- `overall_confidence`: `0.43`

Reviewer explanation:

- The bundle introduced no actionable defects the reviewer could substantiate from the diff.
- Required ID validation fails before network calls.
- Synthetic manifest and production gating are aligned around `session_access`.
- Worker packaging is paired with a main-thread fallback.

### Final Review Retry Status

Status: Run 22 completed clean after Run 21 fixes.

- App-bundled Codex autoreview completed Run 19 with accepted findings listed above.
- The user imposed a 30 minute package-readiness time box after Run 19, so work shifted to fixing those findings and preparing the package for local publish/adoption validation instead of starting another long autoreview pass.
- App-bundled Codex autoreview completed Run 20 with the accepted stylesheet packaging finding listed above.
- App-bundled Codex autoreview completed Run 21 with the accepted export-status validation-order finding listed above.
- App-bundled Codex autoreview completed Run 22 with no accepted/actionable findings.

Final autoreview is clean for the current local package-readiness bundle.

### GitHub Issue Resolution Round

Date: 2026-06-01.

Resolved five reviewer-filed GitHub issues: #1 (styles.css export), #2 (documented `OntologyAtlas` props), #3 (adapter consumption), #4 (README/docs links), and #5 (evidence-gate coverage). The default `OntologyAtlas` now consumes its adapter and live session access through `AtlasProvider`, exposes real `uiPreset`/`initialView`/`onEvent` props, ships every README-referenced doc in `files[]`, and is covered by `src/library.test.jsx`.

Validation after issue-resolution fixes:

- `npm exec -- vitest run src/library.test.jsx`: passed 5 tests.
- `npm test`: passed 33 Node tests and 16 Vitest tests.
- `npm run build`: passed app and library builds.

### Continuation Round: Workbench Adapter Data Wiring

Date: 2026-06-01.

Wired the `workbench` preset to render real adapter data. A schema-tolerant `resolveAtlasClusters` + `buildAtlasDataFromPoints` (in `src/memberAtlas.js`) assemble the renderer struct-of-arrays from arbitrary render-safe points and manifest groups; the default workbench now sources point coordinates, colors, legend, region labels, anchors, and counts from the adapter, with the synthetic generator unchanged as the fallback. Covered by `src/atlasDataset.test.js` and the `src/adapterWorkbench.test.jsx` render proof.

Validation after workbench adapter wiring:

- `npm test`: passed 42 Node tests and 18 Vitest tests.
- `npm run build`: passed app and library builds.

### Pending Subagents

No continuation subagents are currently pending.

Do not treat pending subagents as approval. Historical pending entries are superseded by the completed sections above.
