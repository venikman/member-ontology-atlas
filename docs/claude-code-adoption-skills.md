# Claude Code Adoption Skills

Bounded context: Claude Code agents adopting the OntoTwin atlas library, ontology mapping, and dense semantic atlas UI from this repository.

Claude Code project skills live in `.claude/skills/<skill-name>/SKILL.md`. The skill directory name is the slash command name. The official Claude Code skills documentation describes project skills at `.claude/skills/<skill-name>/SKILL.md`, Markdown plus YAML frontmatter, optional supporting files, and automatic discovery from project directories.

Primary source checked on 2026-05-31: `https://code.claude.com/docs/en/skills`.

Portability level: harness-specific. The underlying adoption, mapping, and styling checklists can be reused in other agent harnesses, but the slash-command examples, project-skill location, and subagent names are written specifically for Claude Code.

Current readiness status: the root package now exposes a locally packable `@ontotwin/atlas-react` entrypoint with package metadata, public types, style export, and local pack/build scripts. Fresh-playground install, browser adoption proof, clean post-fix autoreview, and a user-confirmed publication license are still required before claiming external adoption complete.

## FPF Runtime Requirement

For this handoff, the active FPF MCP runtime was available and fresh:

- source hash: `sha256:73c08fb554cc5920f4bf5497e0d356ab6d3bcd5bdb605f8dcc2f82587565005e`
- built at: `2026-05-31T09:25:00.097Z`
- compiler mode: `local_vectorless`

Final refresh note: `fpf_reference` was available during this continuation and reported the same fresh source hash. Treat generated FPF wording as a live dependency, not a copied constant.

The project skills require Claude Code to check the active FPF runtime before spec-sensitive work. If the runtime or generated docs are unavailable, Claude Code must stop and report the missing access instead of inventing FPF IDs or selector meanings.

Prefer the local `fpf-memory-mcp` skill when that skill is explicitly part of the task, and use the current FPF Reference runtime label `fpf_reference` for spec lookup. Use available runtime tools such as `get_fpf_index_status` and `query_fpf_spec`; do not invent FPF selectors or canonical wording from memory.

Minimum FPF selectors used by the skills:

- `A.7` Strict Distinction
- `A.15` Role-Method-Work Alignment
- `E.10` LEX-BUNDLE
- `E.10.D2` Intension-Description-Specification Discipline
- `F.18` Local-First Unification Naming Protocol

## Skill Inventory

| Skill | Invoke for | Main repo surfaces |
| --- | --- | --- |
| `/ontotwin-library-adoption` | React package extraction, installable API, playground adoption, HTTP/synthetic adapters | `package.json`, `vite.lib.config.js`, `src/index.js`, `src/index.d.ts`, `src/library.jsx`, `src/adapters.js`, `docs/react-library-representation-strategy.md`, `docs/atlas-adapter-contract.md`, `src/main.jsx`, `src/atlasManifest.js` |
| `/ontotwin-atlas-mapping` | Ontology manifest mapping, groups, labels, aliases, counts, tiles, graph/projection artifacts, typed APIs | `docs/atlas-adapter-contract.md`, `docs/production-manifest-schema.md`, `docs/atlas-configuration-boundaries.md`, `docs/graph-tile-atlas-strategy.md`, `src/memberAtlas.js` |
| `/ontotwin-atlas-styling` | Dense-atlas visual fidelity, lenses, CSS, labels, sidecar, table drawer, responsive UI | `docs/demo-playbook.md`, `docs/lens-options.md`, `src/styles.css`, `src/main.jsx`, `src/atlasLabels.js` |

These skills load procedures and examples. The existing `.claude/agents/` files remain the focused reviewer coverage model. Use skills to shape the main Claude Code work, then invoke subagents for the interests affected by the change.

If subagents are unavailable because of auth, quota, model, or tool limits, record the exact blocker and do a provisional local review only. Do not call that local review a subagent approval. If autoreview is unavailable, record the command and blocker; do not claim autoreview clean.

## Claude Code Adoption Examples

Library extraction:

```text
/ontotwin-library-adoption

Task: extract the current Vite demo into @ontotwin/atlas-react and keep this repo as examples/playground.
Use active FPF selectors A.7, A.15, E.10, E.10.D2, and F.18.
Do not reshape the production ontology to fit the demo.
Invoke react-library-boundary-reviewer, atlas-adapter-contract-reviewer, and qa-evidence-gate-reviewer before broad edits.
```

Ontology mapping:

```text
/ontotwin-atlas-mapping

Task: bind a real ontology corpus to the atlas manifest and adapters.
Separate Thing, Description, Specification, Work, and Evidence.
Keep public tiles render-safe and fail closed without disclosure_policy_id.
Require docs/production-manifest-schema.md fields for disclosure, auth, audit, cache, retention, source-field mapping, tile schema, and deployment gate.
Invoke health-ontology-steward, atlas-adapter-contract-reviewer, atlas-vector-graph-reviewer, health-privacy-disclosure-reviewer, and qa-evidence-gate-reviewer.
```

Styling and workflow:

```text
/ontotwin-atlas-styling

Task: make the local atlas closer to the dense semantic-atlas reference while preserving OntoTwin workflow clarity.
Treat styling as description/specification, not production evidence.
Preserve clickable labels, one search surface, right sidecar workflow, table drawer, lenses, and mobile 390 px usability.
Use the atlas reference fidelity rubric in docs/demo-playbook.md and capture desktop plus 390x844 evidence.
Invoke analyst-workflow-ui-reviewer and qa-evidence-gate-reviewer before closing.
```

## Done Evidence

Close an adoption or styling task only with current proof:

- relevant focused tests
- `npm test`
- `npm run build`
- local pack/install smoke from the package tarball
- fresh React playground build importing only `@ontotwin/atlas-react` and `@ontotwin/atlas-react/styles.css`
- browser checks that match the changed UI surface
- Dense-atlas visual claims include the reference pattern, screenshot set, and mobile `390x844` proof route from `docs/demo-playbook.md`
- subagent reports for affected interests
- autoreview clean result after non-trivial edits
- publication/license gate records `license` metadata and the user's chosen publish policy

Do not claim production readiness from synthetic demo behavior. Synthetic evidence can prove local interaction shape; production evidence requires real manifests, graph/projection metrics, tile schema validation, secured API responses, count reconciliation, privacy review, and browser checks under tile-cache pressure.
