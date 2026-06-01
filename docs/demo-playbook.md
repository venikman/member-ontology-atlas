# OntoTwin Atlas Demo Playbook

Use this playbook to validate the current atlas prototype without confusing prototype behavior with production guarantees.

## FPF Claim Scope

### Promise

The prototype should demonstrate how an atlas can represent an existing health-insurance ontology corpus at about 68 million embedded documents without changing that ontology to fit the UI.

### Ability

The current app can:

- show the 68,000,000-document corpus scale in the atlas finder and status surfaces
- prepare a 1,000,000-document interactive sample while using browser-safe rendering budgets (`750,000` overview points and `180,000` direct viewport points)
- search by document/member ID, topic, and ontology family
- zoom to an off-sample corpus document such as `DOC-68000000`
- select grouping labels on the map
- switch the sidecar between Inspect and View settings
- open a table drawer for the current selection
- run in desktop and mobile viewports
- demonstrate the UI contract described in `docs/atlas-adapter-contract.md` with synthetic records, simulated vectors, and generated coordinates

### Performance

The current app has local unit-test and production-build evidence. Manual/browser interaction checks require a current report with the screenshots listed below; do not treat this playbook itself as proof that those checks have already run. The prototype does not yet prove production performance for a real 68 million-document tiled backend, and committed repo tests currently cover helper-level behavior rather than every browser workflow.

### Evidence

Use the checks below as the current evidence path.

## Atlas Reference Fidelity Rubric

Reference artifact: the dense semantic-atlas visual pattern (a white map of tiny multicolor points with shadowed region labels), used as the visual reference plane only. Visual resemblance is product feedback, not production evidence for ontology accuracy, graph quality, count accuracy, privacy, or backend performance.

Required screenshots for a styling-readiness report:

- desktop `1440x900` initial map
- desktop selected topic or family after `Ability` or `FPF` search
- desktop selected off-sample record after `DOC-68000000` search
- mobile `390x844` initial map
- mobile `390x844` with sidecar, table drawer, and map controls exercised

Compare against these criteria:

- full white map is the primary surface and is not visually secondary to panels
- dense tiny multicolor points form islands and bridge structures without oversized markers
- text labels have shadow/halo treatment, remain clickable, and do not dominate the point cloud
- the finder/header is a single left/top command surface
- Inspect/View controls stay in the right sidecar on desktop
- the table appears as a bottom drawer, not a second floating card stack
- zoom and pan preserve the selected point or region without blank-canvas states
- mobile controls do not overlap, clip text, or hide the map after the rail collapses

Fail the visual closeout if screenshots are missing, if only one viewport was checked, or if the report treats the visual reference as evidence that the OntoTwin data path is production-ready.

## Finder Search Contract

The finder is typed atlas search, not a general analyst question-answering system.

Supported targets:

- exact record identifiers such as `DOC-68000000` or `MBR-0000042`
- configured topic labels and aliases such as `Ability`
- configured family aliases such as `FPF`

Allowed command wrappers may be unwrapped only when the remaining text is one configured target. Examples include `show Ability`, `find DOC-68000000`, `open FPF`, `what is Ability`, and `where is Evidence layer`.

Unsupported analyst questions should return no atlas target unless a separate query system is connected and named in the manifest. Examples include causal, comparative, explanatory, or multi-concept questions such as `why is Ability near Work`, `how do claims affect eligibility`, and `explain the relationship between FPF and evidence`.

## Demo Flow

### 1. Corpus Scale

Open `http://127.0.0.1:5173/`.

Expected:

- atlas finder badge says `68,000,000 total docs`
- status pill message may say `Ready`; the count line says `68,000,000 represented docs`
- no framework error overlay appears

### 2. Off-Sample Document Search

Search for:

```text
DOC-68000000
```

Expected:

- map zooms to `12.0x`
- data preview shows `DOCUMENT RECORD`
- status shows `MBR-68000000 selected`
- after opening `Sample table`, the table preview contains the selected document row

### 3. Topic Search

Search for:

```text
Ability
```

Expected:

- map zooms to the `Ability layer`
- status shows a document count for the selected ontology topic
- sidecar preview shows the selected topic

### 4. Family Search

Search for:

```text
FPF
```

Expected:

- map zooms to the FPF family region
- counts aggregate promise, ability, performance, and evidence layer documents

### 5. Label Selection

Click a visible map label such as `Interoperability`.

Expected:

- label click selects that grouping
- the `Region label` keyboard control can select the same grouping without a pointer
- map zooms into the label region
- Data Preview updates with the selected grouping

### 6. Sidecar Modes

Use the right sidecar tabs:

- `Inspect` for the current object preview, with secondary disclosures for selection tools and the layer map
- `View` for lens presets plus color, point, opacity, and label rendering settings
- visible `Sample table` in `Inspect`
- `Export demo manifest` under the utilities disclosure

Expected:

- modes switch inside the same right-side sidecar
- lens presets include `Ontology`, `Risk`, `Coverage`, `Work`, and `FPF`, and each preset changes projection plus render settings together
- no second floating panel appears
- there is only one visible search box, and it resolves document IDs, topics, or families rather than free-form questions
- no welcome tour or guide panel appears; the sidecar keeps only production actions

### 7. Table Drawer

Open `Inspect`, then click `Sample table`.

Expected:

- bottom table drawer opens
- table rows reflect the active selection
- row IDs use the existing corpus identifier format

### 8. Mobile 390 px Proof

Set the browser viewport to `390x844`.

Expected:

- the map remains visible as the primary surface on load
- the finder accepts `DOC-68000000` and keeps selected-record status visible
- the finder accepts `Ability` and the selected region remains framed
- the `Region label` keyboard control can select a visible label without overlapping the finder
- the sidecar can switch between `Inspect` and `View`
- `Sample table` opens without covering all controls permanently
- zoom controls, selected status, and rail collapse/reopen remain reachable
- no button text, tab label, table row, or sidecar section overlaps another control

### 9. Adapter Boundary Review

Read `docs/atlas-adapter-contract.md` beside the demo.

Expected:

- demo claims are scoped to synthetic records, simulated vectors, generated coordinates, and sample-scaled counts
- production claims require a versioned manifest, graph-derived projection, tile APIs, search/detail/table APIs, and count reconciliation
- source ontology identifiers, names, groups, labels, aliases, and metadata remain the source of truth
- label clicks, search results, lasso selections, detail preview, and table rows resolve through configured adapter targets rather than hard-coded UI assumptions
- production mapping follows `docs/production-manifest-schema.md` and stops if disclosure, auth, audit, cache, retention, source-field mapping, tile schema, or deployment-gate fields are missing

## Current Non-Goals

- The browser does not allocate or draw all 68 million raw points.
- The prototype does not define the real production data schema.
- The prototype does not replace the existing ontology naming, grouping, or data types.
- The prototype does not prove production count accuracy; sample-scaled and loaded-tile counts are demo evidence only.
- Production still needs adapter configuration, tiled level-of-detail data, and backend search/detail APIs.
- Production still needs graph-derived islands/veins; the local island and bridge geometry is deterministic synthetic demo behavior.

## Production Readiness Checklist

Before connecting the real ontology project, confirm the adapter contract names:

- record identifiers
- label and alias sources
- group hierarchy and behavior
- vector and projection provenance
- tile schemas
- graph/projection version and evaluation metrics
- search, detail, table, lasso, and export APIs
- exact, aggregate, sampled, estimated, and loaded-tile count semantics
- query, render, selection, and label-click behavior
