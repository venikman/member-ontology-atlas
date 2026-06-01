# Claude Code Subagent Interest Model

Bounded context: using Claude Code inside a health-insurance company to integrate the OntoTwin atlas with a real ontology, real adapters, and production governance.

This document represents the project interests that should be covered by Claude Code subagents. An "interest" is a recurring concern that can be missed when one agent optimizes for a narrower task. In this repo, a "subagent" is a read-only Claude Code reviewer that checks work from that interest; the coordinating Claude Code session owns implementation.

## FBF Frame

FBF here means Facts, Boundaries, Fit. It is a local reporting wrapper over the repo's FPF discipline, not a replacement for it. When a subagent changes claim scope, it should also state the impact on Promise, Ability, Performance, and Evidence.

Before a coordinating session starts this workflow, it must check active FPF runtime/generated docs with `get_fpf_index_status` and `query_fpf_spec` or the available FPF MCP equivalent. Stop and report the missing access if no FPF runtime or generated spec docs are available. Use A.7, A.15, E.10, E.10.D2, and F.18 to keep role, capability, method, work, evidence, and local naming distinct.

Facts:

- The current repo is a synthetic React/Vite atlas prototype with production-shaped docs.
- The adoption target is a health-insurance ontology integration.
- Production integration must preserve the existing ontology, source identifiers, privacy boundaries, and adapter contracts.
- Claude Code can use project-level subagents from `.claude/agents/` when those markdown files have YAML frontmatter and clear descriptions.

Boundaries:

- Subagents are read-only reviewers in this repo; they do not implement changes and they do not replace accountable human privacy, legal, security, clinical, or product review.
- Subagents should keep their interest separate from the whole project promise.
- Subagents must not invent production data, disclosure thresholds, licenses, or backend guarantees.
- Read-only review subagents should use read/search tools unless a task explicitly asks them to edit.

Fit:

- Use one coordinating Claude Code session as the integrator.
- Invoke subagents by interest when a change crosses their boundary.
- Require each subagent to report Facts, Boundaries, Fit, Evidence, Gaps, and Stop/Replan triggers.
- Treat read/search-only subagents as static reviewers unless the main session supplies screenshots, DOM notes, browser logs, or other runtime evidence.
- Keep project-level subagent files in `.claude/agents/` so the team can reuse and version the coverage model.

## Installed Project Subagents

These subagents are represented in `.claude/agents/`.

| Interest | Subagent | Use when | Must protect |
| --- | --- | --- | --- |
| Ontology source of truth | `health-ontology-steward` | Manifest, groups, labels, aliases, identifiers, source field mapping | Existing ontology semantics and stable IDs |
| Privacy and disclosure | `health-privacy-disclosure-reviewer` | Tiles, counts, lasso, table, export, logs, screenshots, demo data claims | PHI/PII boundaries, small-count policy, fail-closed behavior |
| Vector and graph representation | `atlas-vector-graph-reviewer` | Embeddings, metrics, graph construction, projection, clusters, labels from math | Distinction between 2D visuals and high-dimensional evidence |
| Adapter/API contracts | `atlas-adapter-contract-reviewer` | Manifest, search, tile, detail, table, lasso, export API changes | Versioned adapter boundary and typed responses |
| React library adoption | `react-library-boundary-reviewer` | Package split, public API, hooks, components, CSS, playground install | Library/demo separation and installable API |
| Analyst workflow UI | `analyst-workflow-ui-reviewer` | Sidecar, search, table, settings, labels, lasso, export entry | Product workflow clarity and non-misleading UI claims |
| Security and access control | `security-audit-boundary-reviewer` | Auth, authorization, audit, logs, caching, internal/public tile boundary | Least exposure and access-control assumptions |
| Testing and evidence | `qa-evidence-gate-reviewer` | Completion claims, tests, build, browser checks, docs proof | Promise/ability/performance/evidence separation |
| Deployment and licensing | `deployment-licensing-reviewer` | Renderer choice, package publication, model/index/projection libraries, hosting | Commercial use, operational fit, and deployability |

## Installed Project Skills

These project skills are represented in `.claude/skills/`. Skills load the main Claude Code procedure; subagents review or implement from a focused interest.

| Skill | Use when | Must keep separate |
| --- | --- | --- |
| `/ontotwin-library-adoption` | Extracting or adopting the atlas as an installable React library | Library-owned behavior versus production-owned data jobs, governance, auth, privacy, and deployment |
| `/ontotwin-atlas-mapping` | Binding a real ontology corpus to manifests, groups, labels, counts, search, tiles, graph/projection artifacts, and APIs | Thing, description, specification, work, and evidence |
| `/ontotwin-atlas-styling` | Changing dense-atlas visual fidelity, CSS, lenses, labels, sidecar, table drawer, responsive behavior, or analyst workflow UI | Styling and UI specification versus production data evidence |

Use `docs/claude-code-adoption-skills.md` for skill invocation examples and FPF selector grounding. Skills load the main Claude Code procedure; subagents review from focused interests.

## Coverage Workflow

Use this sequence when Claude Code is doing ontology integration or library extraction work.

1. Main Claude Code session checks active FPF runtime/generated docs and stops if unavailable.
2. Main Claude Code session reads `README.md`, `docs/atlas-adapter-contract.md`, `docs/adoption-decision-framework.md`, `docs/react-library-representation-strategy.md`, and this document.
3. Main session writes the proposed change scope in FBF form.
4. Main session invokes the relevant read-only subagents before broad edits.
5. Each subagent returns a compact report:

```text
Interest:
Facts:
Boundaries:
Fit:
Evidence checked:
Findings:
Gaps:
Stop or replan trigger:
```

6. Main session resolves conflicts explicitly. Example: UI wants exact counts, privacy reviewer requires suppression, adapter reviewer requires `count_source`, and QA reviewer requires a test.
7. Main session edits the repo.
8. Main session runs tests/build.
9. Main session invokes `qa-evidence-gate-reviewer` and runs autoreview before closing.

## Subagent Invocation Matrix

| Change type | Required subagents | Optional subagents |
| --- | --- | --- |
| Ontology manifest shape | `health-ontology-steward`, `atlas-adapter-contract-reviewer`, `qa-evidence-gate-reviewer` | `analyst-workflow-ui-reviewer` |
| Public tile payload | `health-privacy-disclosure-reviewer`, `security-audit-boundary-reviewer`, `atlas-adapter-contract-reviewer`, `qa-evidence-gate-reviewer` | `atlas-vector-graph-reviewer` |
| Count display or export | `health-privacy-disclosure-reviewer`, `atlas-adapter-contract-reviewer`, `analyst-workflow-ui-reviewer`, `qa-evidence-gate-reviewer` | `security-audit-boundary-reviewer` |
| Embedding, graph, projection | `atlas-vector-graph-reviewer`, `health-ontology-steward`, `qa-evidence-gate-reviewer` | `analyst-workflow-ui-reviewer` |
| Search behavior | `health-ontology-steward`, `atlas-adapter-contract-reviewer`, `analyst-workflow-ui-reviewer`, `qa-evidence-gate-reviewer` | `security-audit-boundary-reviewer` |
| React package split | `react-library-boundary-reviewer`, `atlas-adapter-contract-reviewer`, `qa-evidence-gate-reviewer` | `deployment-licensing-reviewer` |
| New UI workflow | `analyst-workflow-ui-reviewer`, `health-privacy-disclosure-reviewer`, `qa-evidence-gate-reviewer` | `security-audit-boundary-reviewer` |
| Production deployment plan | `deployment-licensing-reviewer`, `security-audit-boundary-reviewer`, `health-privacy-disclosure-reviewer`, `qa-evidence-gate-reviewer` | `react-library-boundary-reviewer` |

## Interest Cards

### Ontology Source Of Truth

Facts:

- The ontology owns record types, source identifiers, names, groups, aliases, metadata, and source snapshots.

Boundaries:

- The atlas may configure representation but must not rewrite ontology semantics to fit a map.

Fit:

- Use ontology manifest entries for groups, labels, aliases, colors, field visibility, and behavior rules.

Evidence:

- Manifest fields trace back to source fields or explicit mappings.

Stop or replan if:

- A UI component hard-codes health-insurance group semantics that should live in the manifest.

### Privacy And Disclosure

Facts:

- Health-insurance integration can involve PHI, PII, linkable IDs, and sensitive small cohorts.

Boundaries:

- Public tiles carry render-safe fields only.
- Counts require a declared source and disclosure policy.

Fit:

- Fail closed when `disclosure_policy_id` is missing.
- Keep exact records, canonical IDs, lasso refinement, table rows, and exports behind secured APIs.

Evidence:

- Tile schemas reject canonical IDs, protected metadata, raw text, raw embeddings, and counts outside policy.

Stop or replan if:

- Small cohorts can be reconstructed through tile, lasso, search, table, or export combinations.

### Vector And Graph Representation

Facts:

- One 2D island is not automatically one ontology class.
- Projection coordinates are evidence artifacts, not UI decoration.

Boundaries:

- The React library must not own vectorization, ANN graph construction, projection jobs, or evaluation metrics.

Fit:

- Use manifests to bind embedding, graph, projection, and tile artifact IDs.
- Run UMAP/t-SNE-family choices as production data decisions, not component decisions.

Evidence:

- Neighbor recall, projection trustworthiness, stability, graph diagnostics, and domain review exist.

Stop or replan if:

- The UI claims semantic truth from visual resemblance alone.

### Adapter/API Contracts

Facts:

- The library consumes manifests and adapters.

Boundaries:

- Search, detail, table, lasso, export, and tiles are API surfaces, not hidden client data assumptions.

Fit:

- Use typed responses with `atlas_version`, `corpus_snapshot_id`, `count_source`, and disclosure policy.

Evidence:

- Adapter tests cover fail-closed behavior and typed target routing.

Stop or replan if:

- A component reads production-only fields directly from public point tiles.

### React Library Boundary

Facts:

- The current app can become a library plus playground.

Boundaries:

- The library owns reusable interaction, state, UI components, renderer contracts, and CSS tokens.
- The adopting job owns production data jobs, governance, and APIs.

Fit:

- Export `OntologyAtlas`, `AtlasProvider`, hooks, adapter types, synthetic demo adapter, HTTP adapter, and CSS.

Evidence:

- A fresh playground installs the package and imports public exports only.

Stop or replan if:

- Example code imports internal source files or demo data directly.

### Analyst Workflow UI

Facts:

- Users will reason from search, sidecar preview, labels, table, settings, lasso, and export.

Boundaries:

- UI text must not imply exactness, completeness, or production readiness that the data cannot prove.
- Static review is not browser evidence unless screenshots, DOM notes, or browser-check logs are supplied.

Fit:

- UI actions show count source, selected target type, disclosure status, and authorization state.

Evidence:

- Browser checks cover label click, search, selection, table drawer, settings, and export-disabled states.
- If the reviewer has only read/search tools, the report must say whether runtime evidence was supplied.

Stop or replan if:

- Free-form analyst questions silently map to arbitrary regions.

### Security And Access Control

Facts:

- Internal deployments may still expose linkable identifiers if tile services are broadly cached or logged.

Boundaries:

- Auth, authorization, audit, and retention are production-owned but must be represented in adapter state.

Fit:

- Manifest declares whether tile service is public render-safe or authenticated internal data.

Evidence:

- API and logging review confirms sensitive fields do not enter client logs, cache keys, screenshots, or default exports.
- Manifest schema binds auth state, authorization state, audit events, cache policy, screenshot/export policy, and retention owner.

Stop or replan if:

- Access-control assumptions are only in prose and not in manifest/API behavior.

### Testing And Evidence

Facts:

- Green tests are evidence only for what they actually cover.

Boundaries:

- Do not claim production performance from synthetic local tests.

Fit:

- Tie every done claim to a command, test, browser check, schema validation, or domain review artifact.

Evidence:

- `npm test`, `npm run build`, browser checks, adapter tests, and autoreview results are reported with scope.

Stop or replan if:

- Completion is asserted from intent, docs, or partial checks without current-state proof.

### Deployment And Licensing

Facts:

- Production use may have commercial, hosting, data residency, model, renderer, and index-library constraints.

Boundaries:

- The repo must not assume a renderer, model, ANN library, projection library, or hosting pattern is approved.

Fit:

- Track license and deployment approval as a release gate.

Evidence:

- Each dependency and hosted service is cleared for the company context.
- Deployment gate records hosting topology, data residency, observability, cost owner, support owner, and legal/security/privacy/operations approvals.

Stop or replan if:

- The package strategy requires a tool that legal, security, or operations cannot approve.
- The deployment plan lacks an accountable owner or approval state for hosting, data residency, observability, cost, support, legal, security, privacy, or operations.

## Claude Code Kickoff Prompt

Use this prompt at the start of a health-insurance ontology integration session:

```text
Read docs/claude-code-subagent-interest-model.md.
Check active FPF runtime/generated docs with get_fpf_index_status and query_fpf_spec or the available FPF MCP equivalent. Stop and report the missing access if unavailable.
Use FPF selectors A.7, A.15, E.10, E.10.D2, and F.18.
Use FBF for the integration plan.
Before editing, identify which interests are affected and invoke the matching project subagents from .claude/agents/.
Treat project subagents as read-only reviewers; the coordinating session owns edits.
Keep ontology source truth, privacy/disclosure, adapter contracts, React library boundary, UI workflow, security, testing evidence, and deployment/licensing separate.
Do not claim production readiness from synthetic demo behavior.
For each subagent report, summarize Facts, Boundaries, Fit, Evidence, Gaps, and Stop/Replan triggers.
```

## Claude Code Subagent Format Notes

As of the current Claude Code documentation checked for this repo, project subagents can be stored in `.claude/agents/` and shared with the team. Subagent files use Markdown plus YAML frontmatter, and `name` plus `description` are required. The `description` field controls when Claude delegates to a subagent, so each agent in this repo names the project interest it covers.

Primary source checked: `https://code.claude.com/docs/en/sub-agents`.
