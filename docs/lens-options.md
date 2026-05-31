# OntoTwin Lens Options

Bounded context: health insurance member ontology atlas.

The lens system is a UI adapter over demo projection artifacts. It does not change the source ontology. Production lenses must bind to versioned projection artifacts, tile contracts, search/detail APIs, and evidence gates before they can be used as production claims.

## FPF grounding

The FPF memory runtime returned a fresh index and grounded the split in:

- `E.10` LEX-BUNDLE: keep Service/Promise, Capability/Ability, and Work/Performance distinct.
- `F.18` Local-First Unification Naming Protocol: names are local to context and should not collapse structural, epistemic, and temporal aspects.

For this UI, that means lens names must not blur:

- thing itself
- description
- specification
- work
- promise
- ability
- performance
- evidence

## Current lens presets

| Lens | Projection mode | Color basis | Point feel | FPF role |
| --- | --- | --- | --- | --- |
| Ontology | `ontology` | ontology topic | balanced, high label readability | keeps Thing, Description, Specification, Work, Evidence visible as separate families |
| Risk | `claims` | acuity | larger and softer so high-acuity gradients read first | separates observed claims/risk evidence from care ability |
| Coverage | `coverage` | continuity | access/specification clusters stay legible with moderate opacity | keeps benefit promise, access ability, and specification surfaces distinct |
| Work | `work` | FPF family | larger low-opacity points to make queues and gaps feel dense without hiding labels | emphasizes actual work/performance instead of promised service |
| FPF | `fpf` | FPF family | smaller crisp points so Promise, Ability, Performance, and Evidence clusters remain separable | makes claim-state separation explicit |

## Production rule

The local coordinates are synthetic. A production lens is valid only when the same lens key maps to:

- an embedding artifact version
- graph/projection algorithm and metrics
- tile or level-of-detail artifact version
- label and grouping policy
- count and detail API contract
- evidence showing the lens preserves the intended neighborhood or separation
