# Library Readiness Review

Bounded context: current readiness of the local repository working tree for Claude Code agents to adopt, extract, or validate the OntoTwin atlas as a reusable library.

Date: 2026-05-31.

## Current State

- The repo is a React/Vite atlas demo with production-shaped contracts, Claude Code adoption skills, and a root `@ontotwin/atlas-react` package entrypoint.
- The root package now has package metadata, public exports, public type declarations, a style export, and a local pack/build route.
- Fresh-playground install and browser adoption proof are still required before claiming external adoption complete.
- Active FPF runtime access was available during this review, with source hash `sha256:73c08fb554cc5920f4bf5497e0d356ab6d3bcd5bdb605f8dcc2f82587565005e`.
- Continuation FPF refresh on 2026-05-31 reported hosted `fpf_reference` fresh with built time `2026-05-31T09:25:00.097Z`, compiler mode `local_vectorless`, and the same source hash.
- The git repository currently has no tracked files, so historical `git diff --check` entries are command logs only; they do not validate the untracked worktree. Use tests, builds, explicit file scans, and stored evidence reports for current proof.
- Current continuation reviewer evidence is indexed in `docs/review-evidence.md`.

## Review Round 1

Real subagent attempt:

- `multi_agent_v1` explorer for library boundary review: blocked by usage limit.
- `multi_agent_v1` explorer for mapping/adapter review: blocked by usage limit.

Local provisional review lanes were applied using the project subagent checklists in `.claude/agents/`.

### Library Boundary

Finding: `docs/react-library-representation-strategy.md` claimed `createHttpAtlasAdapter` as a required package API while the primary public API example imported it from `./atlasAdapter`. That could lead a future Claude Code agent to build the wrong package boundary.

Fix: the public API example now imports `createHttpAtlasAdapter` from `@ontotwin/atlas-react`.

Residual gate: library readiness still requires an actual package split, fresh playground install, public export proof, package build, and autoreview.

### Mapping And Adapter

Finding: the mapping skill required `disclosure_policy_id` but did not make policy parameters or count-disclosure source explicit enough for production adoption.

Fix: `.claude/skills/ontotwin-atlas-mapping/SKILL.md` now includes `count_disclosure`, `parameters_source`, `count_semantics`, and an acceptance check that the job context supplies disclosure parameters or stops.

Residual gate: production mapping still requires real corpus manifests, graph/projection artifacts, tile validation, API responses, and privacy review.

### Styling And Workflow

Finding: the styling skill had a strong browser-proof checklist but did not state how to handle unavailable subagents/autoreview.

Fix: all three project skills now say that unavailable subagents or autoreview must be recorded as blockers and must not be reported as approval.

Residual gate: visual readiness still requires desktop and mobile browser checks for the changed UI surface.

### FPF Grounding

Finding: the skills required FPF runtime access but did not name the preferred project skill or deterministic tools.

Fix: all three project skills and the adoption-skills handoff now prefer `fpf-memory-mcp` and name `get_fpf_index_status`, `query_fpf_spec`.

Residual gate: future Claude Code work must refresh FPF runtime status before spec-sensitive edits.

## External Review Blockers

Do not treat these as clean review results:

- Round 1 real subagents were blocked by account usage limits.
- Previous autoreview attempts were blocked by Codex model/account mismatch, Claude authentication, and Copilot weekly rate limit.
- The default Codex autoreview attempt on 2026-05-31 still failed because local Codex CLI `0.120.0` cannot run the configured `gpt-5.5` model. The same Codex engine with explicit `gpt-5.4` did run and produced actionable findings.

## Review Round 2

Real subagents ran after the usage window reopened:

- Library boundary review: no actionable documentation findings; readiness stayed blocked on package split, fresh playground install, public export proof, package build, real review, and autoreview.
- Mapping/adapter review: found that disclosure, auth, audit, cache, retention, count-response shape, source-field mapping, synthetic adapter boundary, and FPF crosswalk needed stronger schema guidance.
- Styling/workflow review: found that dense-atlas visual fidelity, `390x844` mobile proof, finder command-wrapper behavior, and static-only reviewer limits needed clearer evidence routes.
- Privacy/security/deployment review: found that public tile group/label/style fields needed opaque render tokens, auth/audit/cache/retention needed manifest fields, and deployment readiness needed operational approval gates.

Fixes applied:

- Added `docs/production-manifest-schema.md` as the canonical production schema checklist.
- Bound the synthetic manifest and manifest tests to disclosure, access-control, audit, cache, retention, deployment-gate, count-response, and public tile schema fields.
- Updated adapter, strategy, adoption, graph/tile, and configuration docs to require opaque public tile tokens, uniform count response shape, source-field mapping, and deployment-gate proof.
- Added atlas reference fidelity and mobile `390x844` proof routes to `docs/demo-playbook.md` and `.claude/skills/ontotwin-atlas-styling/SKILL.md`.
- Clarified finder command wrappers versus unsupported analyst questions.
- Clarified that `analyst-workflow-ui-reviewer` is static-only unless the coordinating session supplies runtime browser evidence.
- Defined FBF as a local reporting wrapper over FPF in `docs/claude-code-subagent-interest-model.md`.

Validation after Round 2 fixes:

- `git diff --check`: passed.
- `npm test`: passed 22 Node tests and 10 Vitest tests.
- `npm run build`: passed.
- Custom docs validation: passed for three Claude Code skill files, FPF runtime/tool requirements, production manifest schema, and demo proof rubric.

## Review Round 3

Real subagents re-reviewed the Round 2 fixes:

- Styling/workflow re-review: no P0/P1/P2 findings. The atlas fidelity rubric, `390x844` proof route, finder search contract, and static-only reviewer boundary were accepted for documentation readiness.
- QA/evidence re-review: no findings. The repo does not overclaim package installability, local validation is separated from external review evidence, and the `4/5` documentation-readiness score remains appropriate.
- Mapping/privacy/security re-review: found remaining P2 contract gaps in synthetic public-tile forbidden fields, manifest governance test coverage, and copied manifest skeleton completeness.

Fixes applied after Round 3 mapping/privacy/security review:

- Added camelCase and generic synthetic record fields such as `id`, `recordId`, `displayId`, `memberId`, `groupId`, `labelId`, `sourceGroupId`, and `sourceLabelId` to the forbidden public-tile field contract.
- Expanded `src/atlasManifest.test.js` assertions for disclosure parameters, authorization state, tile auth, detail/table/lasso/export auth, screenshot policy, cache-key redaction, retention periods, deployment topology/data residency/observability/owners, and public-tile forbidden fields.
- Updated the React library strategy and mapping skill manifest skeletons to include `min_cell_size`, `rounding_interval`, `noise_mode`, `screenshot_policy`, and `cache_key_redaction`.
- Added `group_id` and `label_id` to the forbidden public-tile contract and added assertions for opaque group, label, and style render tokens.

Validation after Round 3 fixes:

- `node --test src/atlasManifest.test.js`: passed.
- Custom Round 3 mapping/security patch anchor validation: passed.
- Final mapping/security omission validation: passed.
- `git diff --check`: passed.

Residual gate: autoreview still needs a fresh attempt before any clean review claim.

## Autoreview Round

Codex autoreview command that ran:

```bash
/Users/stas-studio/.codex/skills/autoreview/scripts/autoreview --mode local --engine codex --model codex=gpt-5.4 --prompt "Review the OntoTwin Claude Code adoption docs and manifest/schema changes for concrete bugs, misleading readiness claims, privacy/security contract gaps, and missing validation gates. Treat this as documentation and small manifest-test prep for Claude Code library adoption, not a production package release."
```

Accepted findings:

- P2: adoption-facing manifest examples omitted the canonical `representation.aggregate_expansion_api` route.
- P2: table/export workflow entry points did not consult manifest disclosure/access-control state despite fail-closed documentation.

Fixes applied:

- Added `aggregate_expansion_api` to the React library strategy and mapping skill manifest skeletons, plus non-aggregate synthetic manifest fields and assertions.
- Added manifest-driven protected workflow gating for table, lasso, and export entry points. Synthetic demo manifests remain enabled through explicit synthetic-demo access state; production manifests fail closed unless authenticated and authorized.
- Added an app test for protected workflow fail-closed behavior.

Validation after autoreview fixes:

- `npm test`: passed 22 Node tests and 11 Vitest tests.
- `npm run build`: passed.
- `git diff --check`: passed.

Residual gate: autoreview needs to be rerun after these fixes and must return no accepted/actionable findings before a clean autoreview claim.

Second autoreview run after the first fixes produced accepted findings:

- P1: documented production auth/access values did not match the runtime values needed to enable protected workflows.
- P2: exact record preview bypassed the new fail-closed access gate.
- P2: `source_query_text` and `sourceQueryText` were missing from public-tile forbidden fields.

Fixes applied:

- Aligned production manifest examples with runtime-enabled access states: `auth_state: "authenticated"`, `authorization_state: "authorized"`, and `detail_table_lasso_export_auth: "authorized"`.
- Added protected detail-preview fallback text when manifest disclosure/access-control state does not enable exact detail.
- Added `source_query_text` and `sourceQueryText` to the canonical public-tile forbidden field list and manifest test.

Validation after second autoreview fixes:

- `npm test`: passed 22 Node tests and 11 Vitest tests.
- `npm run build`: passed.
- `git diff --check`: passed.
- Custom second-autoreview fix anchor validation: passed.

Residual gate: autoreview needs another rerun after these fixes and must return no accepted/actionable findings before a clean autoreview claim.

Twenty-fifth autoreview run after the twenty-fourth fixes produced accepted findings:

- P2: authenticated-internal tile allowlists were only enforced at the top level.
- P2: synthetic manifests bypassed the export-route readiness gate.

Fixes applied:

- Added recursive undeclared-field detection for authenticated-internal tile payloads, while exempting validated `aggregate_count` response fields.
- Added regression coverage that an allowed container field cannot smuggle undeclared nested sensitive fields.
- Added a synthetic manifest `api.exports` local export contract and required synthetic readiness to declare it.

Validation after twenty-fifth autoreview fixes:

- `npm test`: passed 23 Node tests and 11 Vitest tests.
- `npm run build`: passed.
- `git diff --check`: passed.
- Custom twenty-fifth-autoreview fix anchor validation: passed.

Final autoreview retry after the twenty-fifth fixes:

- Codex engine with `gpt-5.4`: blocked by account usage limit; retry window reported as 2026-05-31 09:42 EDT.
- Claude engine: blocked by invalid authentication credentials.
- Copilot engine: blocked by GitHub weekly rate limit; reset window reported as approximately 12 hours after 2026-05-31 08:00 EDT.

Validation after reviewer-blocked final state:

- `npm test`: passed 23 Node tests and 11 Vitest tests.
- `npm run build`: passed.
- `git diff --check`: passed.
- Custom twenty-fifth-autoreview fix anchor validation: passed.

Continuation reviewer pass after usage limits cleared produced accepted findings:

- P2: public render-safe tile validation was not closed over the documented render-safe schema.
- P2: finder lookup treated `explain` as a command wrapper.
- P2: production protected-workflow readiness did not require a concrete search contract.
- P2: authenticated-internal tile validation skipped nested array contents.
- P2: authenticated-internal tile validation accepted non-renderable point tiles without `tile_point_id`, `x`, and `y`.

Fixes applied:

- Closed public render-safe tile allowed fields to the executable render-safe set.
- Removed `explain` from command wrappers so explanatory prompts fail closed.
- Required production readiness to include concrete search regexes, supported targets, implemented targets, and production target-contract metadata.
- Made internal tile undeclared-field validation recurse through arrays.
- Required authenticated-internal point tiles to include stable tile-local render identity and coordinates.
- Updated canonical production manifest examples to include runtime-required search target contract fields.
- Enforced per-field public-tile exposure rules in protected-workflow readiness.
- Required authenticated-internal readiness to allow `tile_point_id`, `x`, and `y`.
- Added a non-overridable sensitive-field denylist for tile payloads and tile schema allowlists.
- Closed count semantics to the documented five source values in both validator and readiness gate.
- Changed production protected workflow enablement so manifests declare live-access requirements and the runtime requires current per-session authorization state before enabling detail, table, lasso, or export.
- Expanded the non-overridable tile denylist for authenticated-internal mode to include display IDs, member IDs, generic group IDs, and generic label IDs.
- Closed count response shape to the documented required fields, so manifests cannot truncate or extend the response contract.
- Rejected contradictory duplicate source-field exposure mappings in protected-workflow readiness.
- Required tile payload validation to fail closed unless manifest tile scope/auth is either public render-safe or authenticated-internal.

Validation after continuation fixes:

- `node --test src/atlasManifest.test.js src/atlasLookup.test.js`: passed after each continuation fix pass.
- `npm exec -- vitest run src/app.test.jsx`: passed after each continuation fix pass.
- `npm test`: passed 23 Node tests and 11 Vitest tests.
- `npm run build`: passed.
- Explicit space/tab scan over the untracked source/docs worktree passed, excluding `.git`, `node_modules`, and `dist`.

Residual gate: autoreview needs another rerun after these continuation fixes and must return no accepted/actionable findings before a clean autoreview claim.

Twenty-fourth autoreview run after the twenty-third fixes produced one accepted finding:

- P1: authenticated-internal tile validation did not require `access_control.tile_service_auth === "authenticated_internal"`.

Fixes applied:

- Updated `validatePublicTilePayload` to recognize authenticated-internal tile mode only when `privacy.public_tiles`, `privacy.tile_service_scope`, and `access_control.tile_service_auth` all declare `authenticated_internal`.
- Added regression coverage proving internal source fields fail when the access-control flag is still public render-safe.

Validation after twenty-fourth autoreview fixes:

- `npm test`: passed 23 Node tests and 11 Vitest tests.
- `npm run build`: passed.
- `git diff --check`: passed.
- Custom twenty-fourth-autoreview fix anchor validation: passed.

Residual gate: autoreview needs another rerun after these fixes and must return no accepted/actionable findings before a clean autoreview claim.

Twenty-third autoreview run after the twenty-second fixes produced accepted findings:

- P2: `validatePublicTilePayload` still enforced public render-safe tile rules for authenticated-internal tile mode.
- P2: authenticated-internal manifests could skip tile-schema validation entirely in the protected-workflow gate.

Fixes applied:

- Made `validatePublicTilePayload` detect authenticated-internal tile mode and validate against the manifest allow/forbid schema without public-only required token fields.
- Kept public render-safe mode strict on required tile fields, opaque render tokens, and aggregate-only public counts.
- Required authenticated-internal readiness to still declare `publicTileSchema.allowed_fields`, `publicTileSchema.forbidden_fields`, and `publicTileSchema.production_behavior`.
- Added regression coverage for approved internal source fields and forbidden internal fields.

Validation after twenty-third autoreview fixes:

- `npm test`: passed 23 Node tests and 11 Vitest tests.
- `npm run build`: passed.
- `git diff --check`: passed.
- Custom twenty-third-autoreview fix anchor validation: passed.

Residual gate: autoreview needs another rerun after these fixes and must return no accepted/actionable findings before a clean autoreview claim.

Twenty-second autoreview run after the twenty-first fixes produced accepted findings:

- P1: the canonical manifest schema omitted the `tiles` and `search` routes required by the adapter contract.
- P2: protected-workflow readiness treated optional `display_id` aliases as mandatory source-field mappings.
- P2: authenticated-internal tile mode still inherited public-tile forbidden-field requirements.

Fixes applied:

- Added `tiles` and `search` API routes to the canonical production schema and Claude Code mapping skill.
- Required production protected-workflow readiness to include `tiles`, `search`, `records`, `table`, `lasso`, and `exports` routes.
- Removed `display_id` from the required source-field mapping gate while keeping it documented as an optional mapping.
- Made public tile token and forbidden-field checks conditional so authenticated-internal tile mode can represent approved internal tile payloads.
- Added regression coverage for missing API routes, optional `display_id`, and authenticated-internal tile payload contracts.

Validation after twenty-second autoreview fixes:

- `npm test`: passed 23 Node tests and 11 Vitest tests.
- `npm run build`: passed.
- `git diff --check`: passed.
- Custom twenty-second-autoreview fix anchor validation: passed.

Residual gate: autoreview needs another rerun after these fixes and must return no accepted/actionable findings before a clean autoreview claim.

Twenty-first autoreview run after the twentieth fixes produced accepted findings:

- P1: canonical manifest examples used pipe-delimited enum placeholders that the runtime gate rejects.
- P2: the React library adoption manifest snippet duplicated the `api` key.

Fixes applied:

- Converted manifest and response JSON examples to concrete copyable values instead of literal pipe-delimited enum strings.
- Removed the duplicate `api` block from the React library strategy manifest snippet.
- Rechecked project skills and adapter-contract examples for pipe-delimited JSON values and unavailable FPF helper names.

Validation after twenty-first autoreview fixes:

- `npm test`: passed 23 Node tests and 11 Vitest tests.
- `npm run build`: passed.
- `git diff --check`: passed.
- Custom twenty-first-autoreview fix anchor validation: passed.

Residual gate: autoreview needs another rerun after these fixes and must return no accepted/actionable findings before a clean autoreview claim.

Twentieth autoreview run after the nineteenth fixes produced accepted findings:

- P1: Claude adoption docs and project skills named an unavailable FPF document helper.
- P2: protected workflow readiness did not require `records`, `table`, `lasso`, and `exports` API routes for production manifests.
- P2: the readiness gate made the documented `authenticated_internal` tile mode impossible to satisfy.

Fixes applied:

- Updated adoption docs and project skills to name only available FPF runtime tools: `get_fpf_index_status` and `query_fpf_spec`.
- Required production protected-workflow readiness to include `records`, `table`, `lasso`, and `exports` API routes.
- Added production fixture coverage that missing `exports` fails closed.
- Allowed authenticated-internal tile mode when `privacy.public_tiles`, `privacy.tile_service_scope`, and `access_control.tile_service_auth` all declare `authenticated_internal`.
- Added production fixture coverage that authenticated-internal tile mode can satisfy the gate.

Validation after twentieth autoreview fixes:

- `npm test`: passed 23 Node tests and 11 Vitest tests.
- `npm run build`: passed.
- `git diff --check`: passed.
- Custom twentieth-autoreview fix anchor validation: passed.

Residual gate: autoreview needs another rerun after these fixes and must return no accepted/actionable findings before a clean autoreview claim.

Nineteenth autoreview run after the eighteenth fixes produced accepted findings:

- P2: production manifest examples exposed server-only governance identifiers in the browser-fetched manifest shape.
- P2: export was documented as a governed workflow but had no explicit API route or response shape.

Fixes applied:

- Reframed the browser manifest as client-safe and documented that approval IDs, owner IDs, topology details, retention records, and tickets remain server-only governance artifacts.
- Replaced retention and deployment-gate example values with non-sensitive public status enums in the production schema, React strategy, Claude Code mapping skill, and production-ready test fixture.
- Added `POST /exports` and `GET /exports/{export_id}` to the adapter contract with an opaque export ID, governed count response, disclosure policy, audit event, status, and authorized download URL shape.

Validation after nineteenth autoreview fixes:

- `npm test`: passed 23 Node tests and 11 Vitest tests.
- `npm run build`: passed.
- `git diff --check`: passed.
- Custom nineteenth-autoreview fix anchor validation: passed.

Residual gate: autoreview needs another rerun after these fixes and must return no accepted/actionable findings before a clean autoreview claim.

Eighteenth autoreview run after the seventeenth fixes produced accepted findings:

- P2: protected-workflow readiness ignored the required `count_semantics` manifest contract.
- P2: `tile_service_auth` was accepted as any non-placeholder string instead of an explicit access-boundary state.

Fixes applied:

- Required `protectedWorkflowStateForManifest` to validate the full declared `count_semantics` list before enabling protected workflows.
- Added an explicit tile-service auth allowlist: `public_render_safe` or `authenticated_internal` for production, and `not_applicable_synthetic_demo` for the synthetic demo.
- Updated canonical schema, React strategy, and Claude Code mapping skill examples to name the allowed tile-service auth states.
- Added regression coverage for missing `count_semantics` and malformed tile-service auth values.

Validation after eighteenth autoreview fixes:

- `npm test`: passed 23 Node tests and 11 Vitest tests.
- `npm run build`: passed.
- `git diff --check`: passed.
- Custom eighteenth-autoreview fix anchor validation: passed.

Residual gate: autoreview needs another rerun after these fixes and must return no accepted/actionable findings before a clean autoreview claim.

Seventeenth autoreview run after the sixteenth fixes produced accepted findings:

- P2: count-response validation still fell back to a default `count_response_shape` when the manifest omitted the required schema field.
- P1: count-bearing topic/family/filter selections still displayed counts when protected workflow governance was unresolved.
- P2: mixed ID-plus-text queries such as `show DOC-68000000 social drivers` still resolved to exact records.

Fixes applied:

- Required `validateAtlasCountResponse` to fail closed unless `count_response_shape` is explicitly declared by the manifest.
- Added a protected count-output state that masks active counts, count source labels, and corpus count badges when protected workflows are disabled.
- Tightened record lookup so supported command wrappers must leave exactly one record identifier and no unmatched text.
- Added regression coverage for missing `count_response_shape`, masked count state, and mixed ID-plus-text queries.

Validation after seventeenth autoreview fixes:

- `npm test`: passed 23 Node tests and 11 Vitest tests.
- `npm run build`: passed.
- `git diff --check`: passed.
- Custom seventeenth-autoreview fix anchor validation: passed.

Residual gate: autoreview needs another rerun after these fixes and must return no accepted/actionable findings before a clean autoreview claim.

Sixteenth autoreview run after the fifteenth fixes produced accepted findings:

- P2: finder lookup still resolved record IDs embedded in unsupported free-form questions or prose wrappers.
- P2: count-response validation still fell back to default count semantics when the manifest omitted explicit `count_semantics`.

Fixes applied:

- Moved question/prose filtering before record resolution and required record identifiers to start the typed target after supported command unwrapping.
- Added regression coverage that `Review (MBR-0000042).` and `why is DOC-68000000 important?` return `none`.
- Required `validateAtlasCountResponse` to fail closed unless the manifest declares `count_semantics`.
- Added `count_semantics` to the canonical production schema and React strategy skeleton, and added regression coverage for missing count semantics.

Validation after sixteenth autoreview fixes:

- `npm test`: passed 23 Node tests and 11 Vitest tests.
- `npm run build`: passed.
- `git diff --check`: passed.
- Custom sixteenth-autoreview fix anchor validation: passed.

Residual gate: autoreview needs another rerun after these fixes and must return no accepted/actionable findings before a clean autoreview claim.

Fifteenth autoreview run after the fourteenth fixes produced accepted findings:

- P2: manifest search execution collapsed `supported_targets` into `implemented_targets`.
- P2: the documented source-field mapping stop gate was prose-only and not enforced by runtime/test checks.

Fixes applied:

- Changed local lookup execution to use only explicit `search.implemented_targets`; `supported_targets` remains descriptive contract metadata.
- Added explicit `implemented_targets` to canonical production manifest skeletons and Claude Code mapping guidance.
- Added machine-readable `source_field_mapping[]` entries to the manifest schema, synthetic manifest, React strategy, and mapping skill.
- Required the protected-workflow gate to validate the source-field mapping coverage for record IDs, display IDs, groups, labels, embedding artifact, projected coordinates, and counts.
- Added regression coverage for supported-only search targets and missing source-field mapping entries.

Validation after fifteenth autoreview fixes:

- `npm test`: passed 23 Node tests and 11 Vitest tests.
- `npm run build`: passed.
- `git diff --check`: passed.
- Custom fifteenth-autoreview fix anchor validation: passed.

Residual gate: autoreview needs another rerun after these fixes and must return no accepted/actionable findings before a clean autoreview claim.

Fourteenth autoreview run after the thirteenth fixes produced accepted findings:

- P2: hover tooltips still exposed exact record detail when protected workflows were disabled.
- P3: protected-workflow gating did not enforce `privacy.public_tiles`, `access_control.production_behavior`, or `publicTileSchema.production_behavior` from the canonical schema.

Fixes applied:

- Routed hover tooltip records through the same protected-workflow state used by detail, table, lasso, and export surfaces.
- Required the runtime protected-workflow gate to validate the public-tile boundary, access-control production behavior, and public-tile schema production behavior.
- Updated the production-ready fixture to include those schema fields and added negative coverage for unsupported values.

Validation after fourteenth autoreview fixes:

- `npm test`: passed 23 Node tests and 11 Vitest tests.
- `npm run build`: passed.
- `git diff --check`: passed.
- Custom fourteenth-autoreview fix anchor validation: passed.

Residual gate: autoreview needs another rerun after these fixes and must return no accepted/actionable findings before a clean autoreview claim.

Thirteenth autoreview run after the twelfth fixes produced accepted findings:

- P2: protected workflow gating accepted arbitrary non-empty audit/cache policy strings.
- P3: the production-ready test fixture blessed weaker audit/cache strings than the canonical schema.

Fixes applied:

- Added runtime allow-list checks for the documented audit and cache policy values in `protectedWorkflowStateForManifest`.
- Updated the production-ready fixture to use the canonical schema values for `log_redaction`, `screenshot_policy`, and `cache_key_redaction`.
- Added negative coverage for unsupported audit redaction and public tile cache policy values.

Validation after thirteenth autoreview fixes:

- `npm test`: passed 23 Node tests and 11 Vitest tests.
- `npm run build`: passed.
- `git diff --check`: passed.
- Custom thirteenth-autoreview fix anchor validation: passed.

Residual gate: autoreview needs another rerun after these fixes and must return no accepted/actionable findings before a clean autoreview claim.

Twelfth autoreview run after the eleventh fixes produced accepted findings:

- P1: protected workflows could still enable when the top-level disclosure policy ID was an unresolved placeholder.
- P2: protected workflow gating ignored the documented `tile_service_scope` and `public_tile_tokens` privacy contract.
- P3: count-response validation accepted impossible negative counts.

Fixes applied:

- Required `protectedWorkflowStateForManifest` to validate the resolved top-level disclosure policy ID, not just nested count-disclosure governance.
- Required protected workflow gating to validate tile service scope and public tile token policy declarations before enabling detail, table, lasso, or export workflows.
- Required count responses to have non-negative finite values.
- Added regression coverage for placeholder disclosure IDs, unresolved tile scopes, non-opaque public tile token declarations, and negative counts.

Validation after twelfth autoreview fixes:

- `npm test`: passed 23 Node tests and 11 Vitest tests.
- `npm run build`: passed.
- `git diff --check`: passed.
- Custom twelfth-autoreview fix anchor validation: passed.

Residual gate: autoreview needs another rerun after these fixes and must return no accepted/actionable findings before a clean autoreview claim.

Eleventh autoreview run after the tenth fixes produced accepted findings:

- P2: count-shape validation still permitted undeclared fields to leak through public tile aggregate counts.
- P2: canonical production manifest schema and Claude Code mapping skeletons omitted the record-ID pattern contract required by lookup code.
- P2: search dispatch dropped valid `region` and `multi_region` targets into the generic unknown-query message.
- P3: the public-tile schema example used readable opaque-token placeholders that no longer matched the executable validator.

Fixes applied:

- Kept count responses closed-shape and added regression coverage that rejects undeclared `aggregate_count` fields inside public tile payloads.
- Added `record_identifier_patterns` to the canonical production manifest schema, React library strategy skeleton, and Claude Code mapping skill skeleton.
- Added explicit fail-closed runtime messages for unresolved `region` and `multi_region` search targets that require a production search adapter.
- Updated public tile examples to use hash-like `tile_...` and `rtok_...` opaque token formats accepted by the executable validator.

Validation after eleventh autoreview fixes:

- `npm test`: passed 23 Node tests and 11 Vitest tests.
- `npm run build`: passed.
- `git diff --check`: passed.
- Custom eleventh-autoreview fix anchor validation: passed.

Residual gate: autoreview needs another rerun after these fixes and must return no accepted/actionable findings before a clean autoreview claim.

Tenth autoreview run after the ninth fixes produced accepted findings:

- P2: opaque token validation still accepted readable source slugs with an `rtok_` or `tile_` prefix.
- P2: public tile validation did not require documented render-safe fields to be present.
- P2: count validation allowed inconsistent source/privacy/exactness combinations.

Fixes applied:

- Required opaque render tokens to use hash-like `rtok_...` or `tile_...` values instead of readable slugs.
- Required public tile entries to include `tile_point_id`, `x`, `y`, `style_token`, and `group_token`.
- Added count consistency checks so exact/authorized markers require `source: "exact"` and non-exact sources must use the matching `exactness_scope`.

Validation after tenth autoreview fixes:

- `npm test`: passed 23 Node tests and 11 Vitest tests.
- `npm run build`: passed.
- `git diff --check`: passed.
- Custom tenth-autoreview fix anchor validation: passed.

Residual gate: autoreview needs another rerun after these fixes and must return no accepted/actionable findings before a clean autoreview claim.

Ninth autoreview run after the eighth fixes produced accepted findings:

- P1: production manifests reusing `MBR`/`DOC` ID shapes were still routed to synthetic records.
- P2: non-local topic groups collapsed to `none`.
- P2: non-local family groups no-oped instead of surfacing the unresolved production-mapping fallback.
- P2: protected workflow gating did not require the documented `exact_count` audit event.

Fixes applied:

- Added synthetic-manifest detection to lookup so only synthetic manifests parse local `MBR`/`DOC` IDs into demo sample indexes.
- Returned unresolved manifest record IDs for production record patterns, including production `MBR`/`DOC`-shaped IDs.
- Returned unresolved manifest group targets for non-local topic and family IDs.
- Updated app search handling to surface a production mapping/adapter message when local UI mapping cannot handle a manifest target.
- Required `exact_count` in protected workflow audit events.

Validation after ninth autoreview fixes:

- `npm test`: passed 23 Node tests and 11 Vitest tests.
- `npm run build`: passed.
- `git diff --check`: passed.
- Custom ninth-autoreview fix anchor validation: passed.

Residual gate: autoreview needs another rerun after these fixes and must return no accepted/actionable findings before a clean autoreview claim.

Eighth autoreview run after the seventh fixes produced accepted findings:

- P1: manifest-bound lookup still hard-coded local record and group identifiers.
- P2: protected workflow gating did not require the full forbidden-field contract.
- P2: opaque token validation still allowed human-readable ontology slugs.

Fixes applied:

- Updated `resolveAtlasLookup` to return manifest-typed unresolved record/group targets for non-local manifests instead of dropping them to `none`.
- Updated the app search path to fail closed with a production-adapter message for unresolved manifest targets.
- Required protected workflow gating to include the full public-tile forbidden-field list.
- Tightened public tile token validation to require `rtok_...` or `tile_...` opaque token formats and reject readable source-like slugs.

Validation after eighth autoreview fixes:

- `npm test`: passed 23 Node tests and 11 Vitest tests.
- `npm run build`: passed.
- `git diff --check`: passed.
- Custom eighth-autoreview fix anchor validation: passed.

Residual gate: autoreview needs another rerun after these fixes and must return no accepted/actionable findings before a clean autoreview claim.

Seventh autoreview run after the sixth fixes produced accepted findings:

- P1: protected workflow gating could still enable from partial disclosure, tile, and count skeletons.
- P2: public tile token validation accepted source-like strings as opaque tokens.
- P1: exact count validation did not consult the manifest's exact-count policy or roles.

Fixes applied:

- Required protected workflow gating to validate full `count_disclosure` fields, tile service auth, full public-tile allow/forbid lists, and the full count response shape.
- Rejected unresolved `REPLACE_WITH_...`, `approved_...`, and pipe-delimited placeholder values in governance fields.
- Required public tile token values to match an opaque token pattern and reject source-like identifiers or labels.
- Required exact count responses to use `approved_exact_internal` disclosure mode and non-empty `allowed_exact_count_roles`.

Validation after seventh autoreview fixes:

- `npm test`: passed 23 Node tests and 11 Vitest tests.
- `npm run build`: passed.
- `git diff --check`: passed.
- Custom seventh-autoreview fix anchor validation: passed.

Residual gate: autoreview needs another rerun after these fixes and must return no accepted/actionable findings before a clean autoreview claim.

Sixth autoreview run after the fifth fixes produced accepted findings:

- P1: app search still used the synthetic lookup default instead of the active manifest.
- P1: public tile validation allowed exact or authorized counts inside `aggregate_count`.
- P1: count validation accepted unbound governance/disclosure state.

Fixes applied:

- Bound app search to the active atlas manifest by passing `atlasManifest` into `resolveAtlasLookup`.
- Required public tile `aggregate_count` to stay aggregate-only and reject exact/authorized count semantics in public tiles.
- Required count response validation to have a concrete bound manifest `disclosure_policy_id` and concrete required string fields.

Validation after sixth autoreview fixes:

- `npm test`: passed 23 Node tests and 11 Vitest tests.
- `npm run build`: passed.
- `git diff --check`: passed.
- Custom sixth-autoreview fix anchor validation: passed.

Residual gate: autoreview needs another rerun after these fixes and must return no accepted/actionable findings before a clean autoreview claim.

Fifth autoreview run after the fourth fixes produced accepted findings:

- P2: protected workflow gating still accepted copied skeleton placeholder values such as `approved_by_legal`.
- P2: count validation allowed the synthetic-only `none_synthetic_only` transform for production manifests.
- P2: public tile validation allowed nested objects under token fields such as `style_token`.

Fixes applied:

- Marked `REPLACE_WITH_...`, `approved_...`, and other placeholder values as unresolved governance in the runtime gate.
- Rewrote canonical manifest examples to use explicit `REPLACE_WITH_...` placeholders and documented that the runtime gate rejects copied placeholders.
- Scoped `none_synthetic_only` to synthetic manifests in count validation.
- Required public tile token fields to be opaque strings and added regression coverage for nested token payload rejection.

Validation after fifth autoreview fixes:

- `npm test`: passed 23 Node tests and 11 Vitest tests.
- `npm run build`: passed.
- `git diff --check`: passed.
- Custom fifth-autoreview fix anchor validation: passed.

Residual gate: autoreview needs another rerun after these fixes and must return no accepted/actionable findings before a clean autoreview claim.

Fourth autoreview run after the third fixes produced accepted findings:

- P1: protected workflow gating treated unresolved approval placeholders such as `required` as valid governance.
- P2: public tile validation blocked forbidden keys but did not enforce the render-safe allowlist or validate nested aggregate counts.
- P2: count response validation required privacy fields but did not constrain them to supported values.
- P2: canonical manifest schema omitted runtime-required `publicTileSchema` and `count_response_shape`.

Fixes applied:

- Updated protected workflow gating to reject unresolved governance placeholders and require resolved retention/deployment values.
- Changed the synthetic demo manifest to use explicit `synthetic_demo_local_only` governance values instead of placeholder approval strings.
- Extended public tile validation to enforce `allowed_fields`, reject undeclared fields, and validate `aggregate_count` through the count response validator.
- Extended count response validation to enforce supported `privacy_transform` and `exactness_scope` values.
- Added `publicTileSchema` and `count_response_shape` to the canonical production manifest shape, React library strategy, and Claude Code mapping skill.

Validation after fourth autoreview fixes:

- `npm test`: passed 23 Node tests and 11 Vitest tests.
- `npm run build`: passed.
- `git diff --check`: passed.
- Custom fourth-autoreview fix anchor validation: passed.

Residual gate: autoreview needs another rerun after these fixes and must return no accepted/actionable findings before a clean autoreview claim.

Third autoreview run after the second fixes produced accepted findings:

- P2: protected workflows enabled from disclosure/access strings without checking the audit, cache, retention, screenshot/export, public-tile, count-shape, and deployment-gate fields that the docs define as stop gates.
- P2: public-tile and count-shape privacy contracts were documented but not executable.

Fixes applied:

- Tightened `protectedWorkflowStateForManifest` so protected detail, table, lasso, and export workflows require disclosure, access-control, audit, cache, retention, deployment, public-tile schema, and count-shape gates.
- Added `validatePublicTilePayload`, `assertPublicTilePayload`, `validateAtlasCountResponse`, and `assertAtlasCountResponse` in `src/atlasManifest.js`.
- Added manifest tests that reject forbidden public tile fields and malformed or mismatched count responses.
- Updated production schema, adapter contract, and library strategy docs to point Claude Code at those executable validators during package extraction.

Validation after third autoreview fixes:

- `npm test`: passed 23 Node tests and 11 Vitest tests.
- `npm run build`: passed.
- `git diff --check`: passed.
- Custom third-autoreview fix anchor validation: passed.

Residual gate: autoreview needs another rerun after these fixes and must return no accepted/actionable findings before a clean autoreview claim.

## Latest Continuation Update

The continuation review evidence is tracked in `docs/review-evidence.md`. The current executable contract supersedes any intermediate log entries that treated `display_id` as unconditionally required in production source-field mapping.

Latest accepted findings and fixes:

- Privacy/runtime subagent completed. The production gate now treats `display_id` as optional, but requires `public_tile_exposure: "forbidden"` whenever a display alias mapping is present.
- Tile validation now bars exact counts from all tile payloads, including authenticated-internal mode. Tile `aggregate_count` must remain aggregate-only and cannot carry `exact_authorized` or `authorized_exact` markers.
- Production protected-workflow readiness now requires manifest identity, representation, and artifact sections: `atlas_version`, `corpus_snapshot_id`, `representation`, and `artifacts`.
- Aggregate expansion is conditional. Document-per-point manifests use `aggregate_expansion_behavior: "not_applicable_non_aggregate"` instead of inventing a fake expansion API.
- Count response validation rejects fractional counts.
- The Claude Code mapping skill now keeps client-safe public policy handles and non-sensitive status enums in the browser manifest, while server-only approval, owner, topology, and retention records remain in server governance artifacts.
- `npm test` now explicitly includes `src/docsContract.test.js`, and `test:docs` remains available for focused validation of Claude Code skill frontmatter, FPF runtime gates, package metadata requirements, production schema anchors, and the stored review-evidence index.
- The production readiness gate now enforces closed public render-safe tile allowlists, `search.identifier_first === true`, and non-empty `groups`, `labels`, and `color_modes` sections.
- The FPF handoff subagent completed. The subagent interest model and kickoff prompt now require the FPF runtime/generated-docs stop gate, and all `.claude/agents/*.md` files explicitly inherit A.7, A.15, E.10, E.10.D2, and F.18.
- Project subagents are now documented as read-only reviewers in this repo; the coordinating Claude Code session owns implementation.
- The workbench adapter contract now makes `createExport` mandatory for production adapters that claim workbench readiness. Read-only viewers without export support must use a narrower preset.
- `src/docsContract.test.js` now validates stable review-evidence structure and all installed agent definitions instead of pinning to one historical review chronology.
- Authenticated-internal tile mappings can now truthfully use `public_tile_exposure: "authenticated_internal_only"` for approved `record_id`, `groups[]`, or `labels[]` only when the matching internal tile field is allowlisted.
- Exact-count mode now fails closed unless at least one concrete authorized role is declared.
- Authenticated-internal tile validation now cross-checks approved source fields against `source_field_mapping[]`, so `record_id`, `source_group_id`, and `source_label_id` cannot bypass their manifest exposure rules.
- Production manifest skeletons now use non-empty placeholder `groups`, `labels`, and `color_modes` entries because empty arrays are not readiness-valid.
- Production adoption docs now name the live runtime session values required by the current protected-workflow gate: `authenticated`, `authorized`, and `authorized`.
- Public render-safe readiness now treats `label_token` and `aggregate_count` as optional allowed fields, not mandatory tile fields.
- Disclosure policy handles must now reconcile across top-level manifest, privacy, and count-disclosure sections.
- Protected-workflow readiness now rejects `count_response_shape` extensions and matches the closed six-field executable validator.
- Production manifest skeletons now use lookup-compatible `group_id`, `kind`, and `search_terms` fields for group entries.
- Authenticated-internal tile validation now enforces opaque token syntax for token-named fields in every tile mode.
- Production protected-workflow readiness now rejects malformed group, label, and color-mode configuration objects instead of checking only that arrays are non-empty.
- The exported count validator now enforces the same disclosure-policy handle reconciliation as the UI readiness gate.
- The public adapter contract now includes live session access via `getSessionAccess`.
- The export adapter contract now includes queued export recovery via `getExportStatus`.
- Protected-workflow readiness now accepts the documented `family`, `topic`, `subtopic`, `cohort`, and `record` group kinds.
- Manifest lookup now indexes label aliases and search tokens through their target groups.
- Ambiguous lookup terms now stay fail-closed after repeated collisions.
- Docs-contract validation now requires the documented ontology steward and vector/graph reviewer agent files.
- Final autoreview Run 19 completed and returned documentation/contract findings around retention-period schema fields, a count-response placeholder that conflicts with the validator, and missing public adapter helper type exports; those findings were remediated under the package-readiness time box.
- Autoreview Run 20 found that the stylesheet export was built through an ambiguous wildcard copy; that finding was remediated by deterministic library CSS output.
- Autoreview Run 21 found that export-status request validation still happened after manifest loading; that finding was remediated by validating the export ID before any fetch.
- Autoreview Run 22 completed clean with no accepted/actionable findings.
- The root package now exposes `@ontotwin/atlas-react` with `exports`, `types`, React peer dependencies, `license`, `./styles.css`, a side-effect-free library entry, synthetic and HTTP adapters, and local pack/build scripts.
- The package now inlines the synthetic data worker into the library build, avoiding consumer dev-server dependency-optimizer failures for internal worker assets.
- Public declarations now cover all runtime entrypoint exports, including interaction and label helpers.
- Production manifest/API docs now include the live `session_access` route required by `getSessionAccess()`.
- HTTP adapter identifier validation now rejects missing record/export identifiers before any network fetch.

Validation after these fixes:

- `node --test src/atlasManifest.test.js src/docsContract.test.js`: passed.
- `npm exec -- vitest run src/app.test.jsx`: passed.
- `npm test`: passed 33 Node tests and 11 Vitest tests after package-readiness fixes.
- `npm run test:docs`: passed.
- `npm run build`: passed app and library builds.
- `npm run build:lib`: passed.
- `npm run pack:local -- --cache /private/tmp/npm-cache`: passed npm pack dry-run.
- `npm pack --cache /private/tmp/npm-cache --pack-destination /private/tmp`: produced `/private/tmp/ontotwin-atlas-react-0.1.0.tgz`.
- `npm install --prefix /private/tmp/atlas-adoption-smoke --cache /private/tmp/npm-cache --ignore-scripts /private/tmp/ontotwin-atlas-react-0.1.0.tgz react@19.0.0 react-dom@19.0.0`: passed.
- Public entrypoint import from `/private/tmp/atlas-adoption-smoke` verified `OntologyAtlas`, `AtlasProvider`, `useAtlasController`, `useAtlasSelection`, `createSyntheticDemoAdapter`, and `createHttpAtlasAdapter`.
- Fresh playground `/private/tmp/atlas-browser-smoke-20260531d` installed the tarball, passed `npm run build`, and verified public entrypoint imports.
- Real Google Chrome app validation at `http://127.0.0.1:5180/` rendered the installed package, showed `Ready`, selected FPF by search, opened Sample Preview rows, selected Evidence layer by map-label click, and opened View settings controls.
- Explicit space/tab scan over the untracked source/docs worktree passed, excluding `.git`, `node_modules`, and `dist`.
- Final autoreview Run 22 passed clean with no accepted/actionable findings.

Residual gate: local GitHub/package adoption readiness is complete. External registry publication still requires the user's explicit license/access-policy decision; current package metadata is `UNLICENSED`.

## GitHub Issue Resolution Round

Date: 2026-06-01.

Resolved five reviewer-filed GitHub issues against the published package surface:

- #1 (styles.css export): kept fixed and now regression-gated by a build-config assertion in `src/library.test.jsx` plus a `test -f dist/styles.css` guard in `build:lib`.
- #2 (documented `OntologyAtlas` props): `uiPreset`, `initialView`, and `onEvent` are now real props, declared as `OntologyAtlasProps`/`AtlasEvent` in `src/index.d.ts`.
- #3 (adapter ignored): `AtlasProvider` calls `adapter.loadManifest()` and `adapter.getSessionAccess()` on mount; the demo shell consumes the atlas context; the finder routes through `adapter.search`; and the `sessionAccess` prop now drives protected-workflow gating.
- #4 (README/docs links): every `docs/*.md` link in `README.md` is now in `package.json` `files[]`, so published-tarball links resolve.
- #5 (evidence-gate gap): `src/library.test.jsx` renders `<OntologyAtlas adapter={spy}/>` and asserts adapter consumption, search routing, session-access gating, the styles.css build contract, and the documented prop declarations.

Validation after issue-resolution fixes:

- `npm exec -- vitest run src/library.test.jsx`: passed 5 tests.
- `npm test`: passed 33 Node tests and 16 Vitest tests.
- `npm run build`: passed app and library builds.
- `npm run build:lib`: produced `dist/index.js`, `dist/index.d.ts`, and `dist/styles.css`.

## Workbench Adapter Data Wiring

The `workbench` preset now renders real adapter data: `resolveAtlasClusters` + `buildAtlasDataFromPoints` (in `src/memberAtlas.js`) assemble the renderer struct-of-arrays from arbitrary render-safe points and manifest groups, and `src/main.jsx` sources point coordinates, colors, legend, region labels, anchors, and counts from the adapter manifest + tiles (synthetic fallback unchanged). Schema/coordinate tolerance is unit-tested in `src/atlasDataset.test.js`; the end-to-end render is proven in `src/adapterWorkbench.test.jsx`.

Validation after workbench adapter wiring:

- `npm test`: passed 42 Node tests and 18 Vitest tests.
- `npm run build`: passed app and library builds.

## Readiness Score

Documentation and package-readiness for Claude Code adoption work: `5/5` for local GitHub/package adoption.

Reason: the repo now has project skills, role-specific subagents, FPF runtime requirements, adapter/library/styling boundaries, production schema gates, evidence gates, multi-round subagent review, docs-contract validation, autoreview-driven fix passes, a clean final autoreview, a locally packable/installable root package, and fresh real-Chrome playground proof. External registry publication remains a separate policy action because package metadata is still `UNLICENSED`.

## Next Required Proof

Before external registry publication:

1. Decide whether the root package is the final publish shape or whether it should be moved into `packages/atlas-react`.
2. Replace or confirm `license: "UNLICENSED"` before external publication.
3. Publish only after the publication policy is recorded.
