# Production Manifest Schema

Bounded context: the production-shaped OntoTwin atlas manifest that a Claude Code agent must require before wiring a real health-insurance ontology corpus to the atlas library.

This document is a schema checklist, not proof that a production manifest exists. A job-specific integration must provide the concrete values, source-field mappings, approvals, and API responses.

## FPF Scope

- Promise: a manifest can describe how the atlas represents a source ontology without reshaping it.
- Ability: the React library and adapters can validate required fields and fail closed when governance fields are missing.
- Performance: production readiness is proven only by real manifests, tile validation, API responses, browser checks, and operational approval.
- Evidence: schema conformance is one evidence layer; it does not replace privacy, security, legal, domain, or operations review.

## Required Manifest Shape

The adopting job must provide these sections or stop before production wiring:

Values prefixed with `REPLACE_WITH_` are placeholders. The runtime protected-workflow gate rejects those placeholders; production adapters must replace them with client-safe public policy handles or non-sensitive status enums before enabling detail, table, lasso, export, or exact-count workflows. Server-only approval IDs, owner IDs, ticket IDs, topology details, and retention records must stay in server governance artifacts, not in the browser-fetched manifest.

Retention and deployment-gate values are closed affirmative public-status enums. Generic copied strings such as `configured_public_status` or `reviewed_public_status`, and negative states such as denied approvals, must fail closed instead of satisfying production readiness.

Retention period fields are client-safe public policy handles, not server-only retention records. A production manifest must bind log, export, and screenshot retention periods through `logs_period`, `exports_period`, and `screenshots_period` before protected workflows can enable.

`disclosure_policy_id`, `privacy.disclosure_policy_id`, and `privacy.count_disclosure.policy_id` must resolve to the same client-safe policy handle. The `count_response_shape` list is closed to the six fields shown here; do not extend it with extra response fields.

```json
{
  "atlas_version": "atlas_2026_05_31",
  "corpus_snapshot_id": "ontology_snapshot_2026_05",
  "representation": {
    "point_unit": "ontology_document",
    "coordinate_space": "projected_atlas_xy",
    "count_weight_default": 1,
    "aggregate_expansion_api": null,
    "aggregate_expansion_behavior": "not_applicable_non_aggregate"
  },
  "artifacts": {
    "embedding_id": "embedding_model_snapshot",
    "graph_id": "ann_graph_version",
    "projection_id": "projection_version",
    "tile_pyramid_id": "tile_pyramid_version"
  },
  "source_field_mapping": [
    {
      "source_field": "source_record_identifier",
      "manifest_field": "record_id",
      "api_field": "detail_table",
      "public_tile_exposure": "forbidden"
    },
    {
      "source_field": "family_topic_cohort",
      "manifest_field": "groups[]",
      "api_field": "search_filter_table",
      "public_tile_exposure": "opaque_token_only"
    },
    {
      "source_field": "label_title",
      "manifest_field": "labels[]",
      "api_field": "label_search",
      "public_tile_exposure": "opaque_token_only"
    },
    {
      "source_field": "embedding_artifact",
      "manifest_field": "artifacts.embedding_id",
      "api_field": "manifest_detail_metadata",
      "public_tile_exposure": "forbidden"
    },
    {
      "source_field": "projected_coordinate",
      "manifest_field": "tile.x_y",
      "api_field": "tile",
      "public_tile_exposure": "render_safe"
    },
    {
      "source_field": "count_value",
      "manifest_field": "count.value",
      "api_field": "tile_lasso_table_export",
      "public_tile_exposure": "disclosure_policy_only"
    }
  ],
  "privacy": {
    "disclosure_policy_id": "REPLACE_WITH_DISCLOSURE_POLICY_ID",
    "public_tiles": "render_safe_only",
    "tile_service_scope": "public_render_safe",
    "public_tile_tokens": {
      "group": "opaque_render_token",
      "label": "opaque_render_token",
      "style": "opaque_render_token",
      "source_group_ids": "not_allowed_in_public_tiles",
      "source_label_ids": "not_allowed_in_public_tiles"
    },
    "count_disclosure": {
      "policy_id": "REPLACE_WITH_DISCLOSURE_POLICY_ID",
      "parameters_source": "REPLACE_WITH_APPROVED_DEPLOYMENT_POLICY_ID",
      "mode": "suppression",
      "min_cell_size": "REPLACE_WITH_MIN_CELL_SIZE_OR_NOT_APPLICABLE",
      "rounding_interval": "REPLACE_WITH_ROUNDING_INTERVAL_OR_NOT_APPLICABLE",
      "noise_mode": "REPLACE_WITH_NOISE_MODE_OR_NOT_APPLICABLE",
      "allowed_exact_count_roles": [],
      "audit_required": true,
      "export_limits": "REPLACE_WITH_APPROVED_EXPORT_POLICY_ID"
    }
  },
  "api": {
    "tiles": "/api/atlas/atlas_2026_05_31/tiles",
    "search": "/api/atlas/atlas_2026_05_31/search",
    "records": "/api/atlas/atlas_2026_05_31/records",
    "table": "/api/atlas/atlas_2026_05_31/table",
    "lasso": "/api/atlas/atlas_2026_05_31/lasso",
    "session_access": "/api/atlas/atlas_2026_05_31/session-access",
    "exports": "/api/atlas/atlas_2026_05_31/exports"
  },
  "access_control": {
    "auth_state": "requires_authenticated_session",
    "authorization_state": "requires_authorized_session",
    "tile_service_auth": "public_render_safe",
    "detail_table_lasso_export_auth": "live_authorization_required",
    "production_behavior": "fail_closed_when_missing_or_unauthorized"
  },
  "audit": {
    "required_events": ["record_detail", "table", "lasso", "export", "exact_count"],
    "log_redaction": "no_raw_text_no_embeddings_no_protected_metadata",
    "screenshot_policy": "no_sensitive_tiles_or_details_without_approval"
  },
  "cache": {
    "public_tile_cacheability": "render_safe_only",
    "protected_response_cacheability": "no_store",
    "cache_key_redaction": "no_identifiers_or_sensitive_query_text"
  },
  "retention": {
    "owner": "retention_owner_assigned",
    "logs": "retention_logs_configured",
    "exports": "retention_exports_configured",
    "screenshots": "retention_screenshots_configured",
    "logs_period": "retention_logs_period_policy_bound",
    "exports_period": "retention_exports_period_policy_bound",
    "screenshots_period": "retention_screenshots_period_policy_bound"
  },
  "deployment_gate": {
    "hosting_topology": "hosting_topology_reviewed",
    "data_residency": "data_residency_reviewed",
    "observability": "observability_configured",
    "cost_owner": "cost_owner_assigned",
    "support_owner": "support_owner_assigned",
    "legal_approval": "legal_approved",
    "security_approval": "security_approved",
    "privacy_approval": "privacy_approved",
    "operations_approval": "operations_approved"
  },
  "publicTileSchema": {
    "allowed_fields": ["tile_point_id", "x", "y", "style_token", "group_token", "label_token", "aggregate_count"],
    "forbidden_fields": [
      "id",
      "record_id",
      "recordId",
      "display_id",
      "displayId",
      "member_id",
      "memberId",
      "group_id",
      "groupId",
      "label_id",
      "labelId",
      "source_group_id",
      "sourceGroupId",
      "source_label_id",
      "sourceLabelId",
      "source_query_text",
      "sourceQueryText",
      "raw_text",
      "rawText",
      "protected_metadata",
      "protectedMetadata",
      "embedding",
      "exact_small_count",
      "exactSmallCount"
    ],
    "production_behavior": "validate_before_publish"
  },
  "count_semantics": ["exact", "aggregate", "sampled", "estimated", "loaded_tile"],
  "count_response_shape": ["value", "source", "method", "disclosure_policy_id", "privacy_transform", "exactness_scope"],
  "groups": [
    { "group_id": "topic:example", "kind": "topic", "label": "Example topic", "search_terms": ["example topic"] }
  ],
  "labels": [
    { "label_id": "label:example-topic", "target_group_id": "topic:example", "group_id": "topic:example", "short_map_label": "Example" }
  ],
  "color_modes": [
    { "id": "ontology", "label": "Ontology" }
  ],
  "search": {
    "identifier_first": true,
    "record_identifier_patterns": ["REPLACE_WITH_RECORD_IDENTIFIER_REGEX"],
    "supported_targets": ["record", "group", "region", "multi_region", "none"],
    "implemented_targets": ["record", "group", "none"],
    "production_target_contract": ["record", "group", "region", "multi_region", "none"]
  }
}
```

`aggregate_expansion_api` is required only when a point can represent multiple source records. A document-per-point atlas should set `aggregate_expansion_api` to `null` and declare `aggregate_expansion_behavior: "not_applicable_non_aggregate"` instead of publishing a fake expansion endpoint.

`display_id` is optional because some corpora expose only canonical record identifiers. If a display alias exists, include a `source_field_mapping[]` entry for `display_id` and set `public_tile_exposure` to `forbidden`; display aliases belong in detail/table responses, not public tiles.

The `groups`, `labels`, and `color_modes` arrays above are placeholder entries, not optional empty slots. Empty arrays are not readiness-valid because the runtime gate requires concrete atlas configuration before enabling protected workflows.

Group entries must use lookup-compatible `group_id`, `kind`, `label`, and non-empty `search_terms` fields. Supported group kinds are `family`, `topic`, `subtopic`, `cohort`, and `record`. Label entries must include `label_id`, a `group_id` or `target_group_id`, and a renderable short label.

Protected workflow authorization is live session state, not static client-safe manifest truth. The manifest declares that detail, table, lasso, and export require authenticated and authorized session access. The adapter or app shell must provide current per-user access state before enabling those workflows, and protected responses must be non-cacheable across users.

The current runtime gate accepts this per-session access state for production protected workflows:

```json
{
  "auth_state": "authenticated",
  "authorization_state": "authorized",
  "detail_table_lasso_export_auth": "authorized"
}
```

Do not write those runtime session values into the browser-fetched manifest. The manifest keeps requirement values such as `requires_authenticated_session`, while the app shell supplies the current user's session-access values at runtime.

Authenticated-internal tile mode is allowed only when `privacy.public_tiles`, `privacy.tile_service_scope`, and `access_control.tile_service_auth` are all set to `authenticated_internal`. Public render-safe mode keeps `privacy.public_tiles` as `render_safe_only` and uses opaque render tokens. Internal mode must still declare `tile_point_id`, `x`, and `y` in `publicTileSchema.allowed_fields`, plus `publicTileSchema.forbidden_fields` and `publicTileSchema.production_behavior`; the allowlist is where approved internal source fields are made explicit. The executable validator still rejects raw text, protected metadata, embeddings, exact small counts, source query text, display IDs, member IDs, group IDs, and label IDs as non-overridable tile fields; the internal tile carve-out is limited to fields such as canonical record IDs and source group/label IDs under explicit privacy approval.

When authenticated-internal tiles intentionally expose canonical record IDs or source group/label IDs, `source_field_mapping[]` should use `public_tile_exposure: "authenticated_internal_only"` for the corresponding `record_id`, `groups[]`, or `labels[]` entries, and `publicTileSchema.allowed_fields` must name the matching tile field such as `record_id`, `source_group_id`, or `source_label_id`. Do not use that exposure value for public render-safe tiles.

## Count Response Shape

Every count-returning production response must use this shape. Do not return bare numbers or prose-only count strings from production adapters.

```json
{
  "value": 4200,
  "source": "aggregate",
  "method": "server_refined_lasso_v1",
  "disclosure_policy_id": "REPLACE_WITH_DISCLOSURE_POLICY_ID",
  "privacy_transform": "suppressed",
  "exactness_scope": "aggregate_only"
}
```

If any field is missing, the adapter should treat the response as untrusted and disable or fail closed for lasso, table, export, and exact-count workflows.

The current repo exposes `validateAtlasCountResponse` and `assertAtlasCountResponse` from `src/atlasManifest.js` so Claude Code can wire production adapters to an executable fail-closed check instead of copying this shape as prose.

## Public Tile Schema

Public or broadly cacheable point tiles may contain only render tokens:

```json
{
  "tile_point_id": "tile_0123456789abcdef",
  "x": 0.123,
  "y": -0.456,
  "style_token": "rtok_0123456789abcdef",
  "group_token": "rtok_fedcba9876543210",
  "label_token": "rtok_0011223344556677",
  "aggregate_count": {
    "value": 1000,
    "source": "aggregate",
    "method": "tile_precompute_v1",
    "disclosure_policy_id": "REPLACE_WITH_DISCLOSURE_POLICY_ID",
    "privacy_transform": "rounded",
    "exactness_scope": "aggregate_only"
  }
}
```

`label_token` and `aggregate_count` are allowed public tile fields, not mandatory public tile fields. The mandatory render-safe fields are `tile_point_id`, `x`, `y`, `style_token`, and `group_token`.

Public tiles must not contain canonical record IDs, display IDs, source group IDs, source label IDs, member IDs, raw text, protected metadata, embeddings, exact small-cohort counts, or source query text. Validators should reject both snake_case and camelCase forms used by synthetic/demo records, including `id`, `record_id`, `recordId`, `display_id`, `displayId`, `member_id`, `memberId`, `group_id`, `groupId`, `label_id`, `labelId`, `source_group_id`, `sourceGroupId`, `source_label_id`, `sourceLabelId`, `source_query_text`, and `sourceQueryText`. If a deployment intentionally needs canonical record IDs or source group/label IDs in tiles, the tile service must be authenticated internal data, the manifest must declare that scope, and privacy/security approval must be recorded before use. Display IDs, member IDs, generic group IDs, generic label IDs, raw text, protected metadata, embeddings, source query text, and exact small counts remain non-overridable tile-denylist fields.

The current repo exposes `validatePublicTilePayload` and `assertPublicTilePayload` from `src/atlasManifest.js` as the executable starting point for this check.

## Source Field Mapping

A production handoff must include the machine-readable `source_field_mapping[]` entries above and a reviewer-facing mapping table like this before implementation:

| Source field | Manifest field | API field | Public tile allowed? | Notes |
| --- | --- | --- | --- | --- |
| source record identifier | `record_id` | detail/table only; authenticated-internal tile only with approval | no public tile; `authenticated_internal_only` when approved | canonical source truth |
| display alias | `display_id` | detail/table only | no | may be linkable |
| family/topic/cohort | `groups[]` | search/filter/table; authenticated-internal tile only with approval | opaque token publicly; `authenticated_internal_only` when approved | source ID stays secured |
| label/title | `labels[]` | label tile/search; authenticated-internal tile only with approval | opaque token publicly; `authenticated_internal_only` when approved | review label leakage risk |
| embedding artifact | `artifacts.embedding_id` | manifest/detail metadata | no | never expose raw vectors in tiles |
| projected coordinate | point tile `x`,`y` | tile APIs | yes | coordinate is allowed only with render-safe tokens |
| count value | count object | tile/lasso/table/export | only with disclosure policy | no bare counts |

Absence of this mapping table is a stop/replan condition for real ontology integration.

## Synthetic Adapter Boundary

Synthetic demo adapters may return deterministic local IDs, labels, and unsuppressed demo counts only when they are clearly named as synthetic and not production. Package APIs should keep that surface named, for example `createSyntheticDemoAdapter`, and tests should prove synthetic `recordId` and `displayId` do not become public production tile fields.

## Production Stop Gates

Stop before claiming production readiness if any of these are missing:

- concrete disclosure policy parameters and source
- auth and authorization state for detail, table, lasso, export, and exact counts
- audit events and log redaction rules
- cache policy for public tiles and protected responses
- retention owner and periods
- source-field mapping table
- public tile schema validation
- deployment gate covering hosting topology, data residency, observability, cost, support owner, and legal/security/privacy/operations approvals
