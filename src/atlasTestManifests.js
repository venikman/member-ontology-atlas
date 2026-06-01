// Shared production-shaped manifest fixtures for tests. Not part of the shipped
// package (only dist/ is published), and not auto-run (no .test.* suffix).
// Mirrors the production-ready manifest the protected-workflow gate accepts.

export const authorizedSessionAccess = {
  auth_state: "authenticated",
  authorization_state: "authorized",
  detail_table_lasso_export_auth: "authorized"
};

export const unauthorizedSessionAccess = {
  auth_state: "none_synthetic_local_only",
  authorization_state: "not_production",
  detail_table_lasso_export_auth: "required_for_production"
};

export const productionReadyManifest = {
  atlas_version: "atlas_2026_05_31",
  corpus_snapshot_id: "ontology_snapshot_2026_05",
  representation: {
    point_unit: "ontology_document",
    coordinate_space: "projected_atlas_xy",
    count_weight_default: 1,
    aggregate_expansion_api: null,
    aggregate_expansion_behavior: "not_applicable_non_aggregate"
  },
  artifacts: {
    embedding_id: "embedding_model_snapshot",
    graph_id: "ann_graph_version",
    projection_id: "projection_version",
    tile_pyramid_id: "tile_pyramid_version"
  },
  disclosure_policy_id: "policy",
  source_field_mapping: [
    { source_field: "source_record_identifier", manifest_field: "record_id", api_field: "detail_table", public_tile_exposure: "forbidden" },
    { source_field: "display_alias", manifest_field: "display_id", api_field: "detail_table", public_tile_exposure: "forbidden" },
    { source_field: "family_topic_cohort", manifest_field: "groups[]", api_field: "search_filter_table", public_tile_exposure: "opaque_token_only" },
    { source_field: "label_title", manifest_field: "labels[]", api_field: "label_search", public_tile_exposure: "opaque_token_only" },
    { source_field: "embedding_artifact", manifest_field: "artifacts.embedding_id", api_field: "manifest_detail_metadata", public_tile_exposure: "forbidden" },
    { source_field: "projected_coordinate", manifest_field: "tile.x_y", api_field: "tile", public_tile_exposure: "render_safe" },
    { source_field: "count_value", manifest_field: "count.value", api_field: "tile_lasso_table_export", public_tile_exposure: "disclosure_policy_only" }
  ],
  privacy: {
    disclosure_policy_id: "policy",
    public_tiles: "render_safe_only",
    tile_service_scope: "public_render_safe",
    public_tile_tokens: {
      group: "opaque_render_token",
      label: "opaque_render_token",
      style: "opaque_render_token",
      source_group_ids: "not_allowed_in_public_tiles",
      source_label_ids: "not_allowed_in_public_tiles"
    },
    count_disclosure: {
      policy_id: "policy",
      mode: "suppression",
      parameters_source: "deployment-policy-2026-05-31",
      min_cell_size: "min-cell-size-11",
      rounding_interval: "rounding-10",
      noise_mode: "not-applicable-noise",
      allowed_exact_count_roles: [],
      audit_required: true,
      export_limits: "export-policy-2026-05-31"
    }
  },
  access_control: {
    auth_state: "requires_authenticated_session",
    authorization_state: "requires_authorized_session",
    tile_service_auth: "public_render_safe",
    detail_table_lasso_export_auth: "live_authorization_required",
    production_behavior: "fail_closed_when_missing_or_unauthorized"
  },
  api: {
    tiles: "/api/atlas/atlas_2026_05_31/tiles",
    search: "/api/atlas/atlas_2026_05_31/search",
    records: "/api/atlas/atlas_2026_05_31/records",
    table: "/api/atlas/atlas_2026_05_31/table",
    lasso: "/api/atlas/atlas_2026_05_31/lasso",
    session_access: "/api/atlas/atlas_2026_05_31/session-access",
    exports: "/api/atlas/atlas_2026_05_31/exports"
  },
  search: {
    identifier_first: true,
    record_identifier_patterns: ["\\b(?:MBR|DOC)-?\\d{1,8}\\b"],
    supported_targets: ["record", "group", "region", "multi_region", "none"],
    implemented_targets: ["record", "group", "none"],
    production_target_contract: ["record", "group", "region", "multi_region", "none"]
  },
  audit: {
    required_events: ["record_detail", "table", "lasso", "export", "exact_count"],
    log_redaction: "no_raw_text_no_embeddings_no_protected_metadata",
    screenshot_policy: "no_sensitive_tiles_or_details_without_approval"
  },
  cache: {
    public_tile_cacheability: "render_safe_only",
    protected_response_cacheability: "no_store",
    cache_key_redaction: "no_identifiers_or_sensitive_query_text"
  },
  retention: {
    owner: "retention_owner_assigned",
    logs: "retention_logs_configured",
    exports: "retention_exports_configured",
    screenshots: "retention_screenshots_configured",
    logs_period: "retention_logs_period_policy_bound",
    exports_period: "retention_exports_period_policy_bound",
    screenshots_period: "retention_screenshots_period_policy_bound"
  },
  deployment_gate: {
    hosting_topology: "hosting_topology_reviewed",
    data_residency: "data_residency_reviewed",
    observability: "observability_configured",
    cost_owner: "cost_owner_assigned",
    support_owner: "support_owner_assigned",
    legal_approval: "legal_approved",
    security_approval: "security_approved",
    privacy_approval: "privacy_approved",
    operations_approval: "operations_approved"
  },
  publicTileSchema: {
    allowed_fields: ["tile_point_id", "x", "y", "style_token", "group_token", "label_token", "aggregate_count"],
    forbidden_fields: [
      "id", "record_id", "recordId", "display_id", "displayId", "member_id", "memberId",
      "group_id", "groupId", "label_id", "labelId", "source_group_id", "sourceGroupId",
      "source_label_id", "sourceLabelId", "source_query_text", "sourceQueryText",
      "raw_text", "rawText", "protected_metadata", "protectedMetadata", "embedding",
      "exact_small_count", "exactSmallCount"
    ],
    production_behavior: "validate_before_publish"
  },
  count_semantics: ["exact", "aggregate", "sampled", "estimated", "loaded_tile"],
  count_response_shape: ["value", "source", "method", "disclosure_policy_id", "privacy_transform", "exactness_scope"],
  groups: [
    { group_id: "topic:eligibility", kind: "topic", label: "Eligibility and coverage", search_terms: ["eligibility", "coverage"] }
  ],
  labels: [
    { label_id: "label:eligibility", target_group_id: "topic:eligibility", group_id: "topic:eligibility", short_map_label: "Eligibility" }
  ],
  color_modes: [{ id: "family", label: "Family" }]
};
