# Atlas Configuration Boundaries

This atlas is an adapter over an existing ontology corpus. It must not require the ontology, source data shape, group names, titles, or existing data types to change in order to fit the prototype.

## Non-negotiable Boundary

- The production corpus already exists and is about 68 million embedded ontology documents.
- The atlas configuration must adapt to that corpus.
- The ontology remains the source of truth for names, groups, record types, identifiers, and metadata.
- The browser surface should represent the corpus through configured projections, groups, tiles, labels, and behavior rules.

## Configurable Levels

### Representation

Defines what a point means and how records are projected.

- corpus size and sample size
- record identifier format
- vector dimensions and embedding source
- projection coordinates
- point color, size, opacity, and density mode
- detail fields shown in tooltip, preview, and table

### Grouping

Defines how points become regions, labels, filters, and legends.

- ontology families
- topic clusters
- label text and aliases
- search terms
- group colors
- count source: exact, aggregate, sampled, estimated, or loaded tile
- hierarchy: family, topic, subtopic, cohort, record

### Behavior

Defines how the atlas responds to user actions.

- search by identifier, topic, family, or semantic alias
- zoom-to-point and zoom-to-region
- hover, click, pin, lasso, filter, and table behavior
- label click behavior
- level-of-detail thresholds
- when to fetch exact records versus aggregate/tile data

## Production Data Strategy

The client should not allocate or render 68 million raw points. Production needs a tiled or level-of-detail data path:

- offline embedding and projection job
- approximate nearest-neighbor graph and community hierarchy
- landmark projection plus interpolation for non-landmark documents
- tile pyramid for zoom levels
- aggregate density tiles at low zoom
- viewport point tiles at high zoom
- label tiles and bridge/vein summaries
- backend search/index for document ID and semantic lookup
- exact detail fetch for selected records and cohorts

The shape of islands and veins must come from the embedding graph and its measured communities, not from hand-authored visual spacing. The local synthetic generator may imitate that behavior for demos, but production evidence requires graph and projection metrics.

## Adapter Contract

Before integrating with the real ontology project, use `docs/atlas-adapter-contract.md` and `docs/production-manifest-schema.md` as the adapter boundary and bind them to the real backend schema. The contract must cover:

- input data shape
- required identifiers
- optional metadata fields
- configurable grouping model
- configurable label/search aliases
- tile and search API boundaries
- UI behavior configuration for atlas, table, query, render settings, and selection flows
- disclosure, auth, audit, cache, retention, source-field mapping, public tile schema, and deployment-gate fields
