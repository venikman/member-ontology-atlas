import {
  ATLAS_SAMPLE_SIZE,
  ATLAS_VIEW_MODES,
  EMBEDDING_DIMENSIONS,
  ONTOLOGY_CLUSTERS,
  ONTOLOGY_FAMILIES,
  TOTAL_DOCUMENTS,
  groupIdForClusterIndex,
  groupIdForFamily
} from "./memberAtlas.js";

const SYNTHETIC_ATLAS_VERSION = "atlas_synthetic_demo_2026_05_31";
const SYNTHETIC_CORPUS_SNAPSHOT_ID = "synthetic_ontology_documents_2026_05_31";
const SYNTHETIC_DISCLOSURE_POLICY_ID = "synthetic-demo-local-only";
const DEFAULT_COUNT_RESPONSE_SHAPE = [
  "value",
  "source",
  "method",
  "disclosure_policy_id",
  "privacy_transform",
  "exactness_scope"
];
const DEFAULT_COUNT_SEMANTICS = ["exact", "aggregate", "sampled", "estimated", "loaded_tile"];
const ALLOWED_PRIVACY_TRANSFORMS = ["suppressed", "rounded", "noised", "bucketed", "exact_authorized", "none_synthetic_only"];
const ALLOWED_EXACTNESS_SCOPES = ["authorized_exact", "aggregate_only", "estimate_only", "sample_only", "loaded_tile_only"];
const CLOSED_COUNT_SEMANTICS = DEFAULT_COUNT_SEMANTICS;
const PUBLIC_TILE_TOKEN_FIELDS = ["tile_point_id", "style_token", "group_token", "label_token"];
const OPAQUE_TOKEN_PATTERN = /^(?:rtok|tile)_[a-f0-9]{16,}$/i;
const REQUIRED_PUBLIC_TILE_FIELDS = ["tile_point_id", "x", "y", "style_token", "group_token"];
const REQUIRED_TILE_RENDER_FIELDS = ["tile_point_id", "x", "y"];
const PUBLIC_RENDER_SAFE_TILE_FIELDS = [...REQUIRED_PUBLIC_TILE_FIELDS, "label_token", "aggregate_count"];
const AUTHENTICATED_INTERNAL_TILE_FIELDS = [
  ...PUBLIC_RENDER_SAFE_TILE_FIELDS,
  "record_id",
  "source_group_id",
  "sourceGroupId",
  "source_label_id",
  "sourceLabelId"
];
const INTERNAL_TILE_SOURCE_MANIFEST_FIELD_BY_TILE_FIELD = {
  record_id: "record_id",
  source_group_id: "groups[]",
  sourceGroupId: "groups[]",
  source_label_id: "labels[]",
  sourceLabelId: "labels[]"
};
const NON_OVERRIDABLE_TILE_FORBIDDEN_FIELDS = [
  "raw_text",
  "rawText",
  "protected_metadata",
  "protectedMetadata",
  "embedding",
  "exact_small_count",
  "exactSmallCount",
  "source_query_text",
  "sourceQueryText",
  "display_id",
  "displayId",
  "member_id",
  "memberId",
  "group_id",
  "groupId",
  "label_id",
  "labelId"
];

function isConcreteManifestString(value) {
  return (
    typeof value === "string" &&
    value.trim().length > 0 &&
    !value.startsWith("REPLACE_WITH_") &&
    !value.startsWith("approved_") &&
    !["job_supplied_policy", "job_supplied_export_policy", "deployment_policy"].includes(value)
  );
}

function collectForbiddenFields(payload, forbiddenFields, path = "payload", matches = []) {
  if (!payload || typeof payload !== "object") {
    return matches;
  }
  if (Array.isArray(payload)) {
    payload.forEach((entry, index) => collectForbiddenFields(entry, forbiddenFields, `${path}[${index}]`, matches));
    return matches;
  }
  Object.entries(payload).forEach(([key, value]) => {
    const nextPath = `${path}.${key}`;
    if (forbiddenFields.includes(key)) {
      matches.push(nextPath);
    }
    collectForbiddenFields(value, forbiddenFields, nextPath, matches);
  });
  return matches;
}

function collectUndeclaredFields(payload, allowedFields, path = "payload", matches = []) {
  if (!payload || typeof payload !== "object") {
    return matches;
  }
  if (Array.isArray(payload)) {
    payload.forEach((entry, index) => collectUndeclaredFields(entry, allowedFields, `${path}[${index}]`, matches));
    return matches;
  }
  Object.entries(payload).forEach(([key, value]) => {
    const nextPath = `${path}.${key}`;
    const normalizedPath = nextPath.replace(/^payload\./, "").replace(/\[\d+\]/g, "[]");
    if (!allowedFields.includes(key) && !allowedFields.includes(normalizedPath)) {
      matches.push(nextPath);
    }
    if (key !== "aggregate_count") {
      collectUndeclaredFields(value, allowedFields, nextPath, matches);
    }
  });
  return matches;
}

function sourceMappingAllowsInternalTileField(manifest, tileField) {
  const manifestField = INTERNAL_TILE_SOURCE_MANIFEST_FIELD_BY_TILE_FIELD[tileField];
  if (!manifestField) {
    return true;
  }
  const mappingEntries = (manifest?.source_field_mapping ?? []).filter((entry) => entry?.manifest_field === manifestField);
  return mappingEntries.length > 0 && mappingEntries.every((entry) => entry?.public_tile_exposure === "authenticated_internal_only");
}

export function validatePublicTilePayload(payload, manifest) {
  const allowedFields = manifest?.publicTileSchema?.allowed_fields ?? [];
  const forbiddenFields = manifest?.publicTileSchema?.forbidden_fields ?? [];
  const authenticatedInternalTileMode =
    manifest?.privacy?.public_tiles === "authenticated_internal" &&
    manifest?.privacy?.tile_service_scope === "authenticated_internal" &&
    manifest?.access_control?.tile_service_auth === "authenticated_internal";
  const publicRenderSafeTileMode =
    manifest?.privacy?.public_tiles === "render_safe_only" &&
    ((manifest?.privacy?.tile_service_scope === "public_render_safe" &&
      manifest?.access_control?.tile_service_auth === "public_render_safe") ||
      (manifest?.sourceKind === "synthetic-demo" &&
        manifest?.privacy?.tile_service_scope === "synthetic_demo_local_only" &&
        manifest?.access_control?.tile_service_auth === "not_applicable_synthetic_demo"));
  const errors = [];
  const validateEntry = (entry, path) => {
    if (!entry || typeof entry !== "object" || Array.isArray(entry)) {
      errors.push(`${path} must be a public tile object`);
      return;
    }
    if (!authenticatedInternalTileMode) {
      REQUIRED_PUBLIC_TILE_FIELDS.forEach((field) => {
        if (!(field in entry)) {
          errors.push(`${path}.${field} is required for public point tiles`);
        }
      });
    } else {
      REQUIRED_TILE_RENDER_FIELDS.forEach((field) => {
        if (!(field in entry)) {
          errors.push(`${path}.${field} is required for authenticated-internal point tiles`);
        }
      });
    }
    Object.keys(entry).forEach((field) => {
      if (forbiddenFields.includes(field)) {
        errors.push(`${path}.${field} is forbidden in public tiles`);
      }
      if (!allowedFields.includes(field)) {
        errors.push(`${path}.${field} is not declared in publicTileSchema.allowed_fields`);
      }
    });
    if (authenticatedInternalTileMode) {
      const undeclaredFields = collectUndeclaredFields(entry, allowedFields, path);
      if (undeclaredFields.length) {
        errors.push(`internal tile payload contains undeclared fields: ${undeclaredFields.join(", ")}`);
      }
    }
    PUBLIC_TILE_TOKEN_FIELDS.forEach((field) => {
      if (field in entry && typeof entry[field] !== "string") {
        errors.push(`${path}.${field} must be an opaque string token`);
      } else if (field in entry && (!OPAQUE_TOKEN_PATTERN.test(entry[field]) || entry[field].includes(":"))) {
        errors.push(`${path}.${field} must be an opaque render token, not a source identifier or label`);
      }
    });
    if ("x" in entry && !Number.isFinite(entry.x)) {
      errors.push(`${path}.x must be finite`);
    }
    if ("y" in entry && !Number.isFinite(entry.y)) {
      errors.push(`${path}.y must be finite`);
    }
    if ("aggregate_count" in entry) {
      const countResult = validateAtlasCountResponse(entry.aggregate_count, manifest);
      countResult.errors.forEach((error) => errors.push(`${path}.aggregate_count: ${error}`));
      if (entry.aggregate_count?.source !== "aggregate") {
        errors.push(`${path}.aggregate_count.source must be aggregate for tile payloads`);
      }
      if (entry.aggregate_count?.privacy_transform === "exact_authorized") {
        errors.push(`${path}.aggregate_count.privacy_transform cannot be exact_authorized in tile payloads`);
      }
      if (entry.aggregate_count?.exactness_scope === "authorized_exact") {
        errors.push(`${path}.aggregate_count.exactness_scope cannot be authorized_exact in tile payloads`);
      }
    }
  };

  if (!allowedFields.length) {
    errors.push("public tile schema has no allowed_fields contract");
  }
  if (!forbiddenFields.length) {
    errors.push("public tile schema has no forbidden_fields contract");
  }
  if (!authenticatedInternalTileMode && !publicRenderSafeTileMode) {
    errors.push("tile manifest must declare either public render-safe or authenticated-internal tile scope and auth");
  }
  const nonOverridableAllowedFields = allowedFields.filter((field) => NON_OVERRIDABLE_TILE_FORBIDDEN_FIELDS.includes(field));
  if (nonOverridableAllowedFields.length) {
    errors.push(`publicTileSchema.allowed_fields includes non-overridable sensitive fields: ${nonOverridableAllowedFields.join(", ")}`);
  }
  if (!authenticatedInternalTileMode) {
    const nonRenderSafeFields = allowedFields.filter((field) => !PUBLIC_RENDER_SAFE_TILE_FIELDS.includes(field));
    if (nonRenderSafeFields.length) {
      errors.push(`publicTileSchema.allowed_fields contains non render-safe fields: ${nonRenderSafeFields.join(", ")}`);
    }
  } else {
    const nonApprovedInternalFields = allowedFields.filter((field) => !AUTHENTICATED_INTERNAL_TILE_FIELDS.includes(field));
    if (nonApprovedInternalFields.length) {
      errors.push(
        `publicTileSchema.allowed_fields contains fields outside the authenticated-internal tile carve-out: ${nonApprovedInternalFields.join(", ")}`
      );
    }
    const sourceMappingMismatches = allowedFields.filter(
      (field) =>
        INTERNAL_TILE_SOURCE_MANIFEST_FIELD_BY_TILE_FIELD[field] &&
        !sourceMappingAllowsInternalTileField(manifest, field)
    );
    if (sourceMappingMismatches.length) {
      errors.push(
        `publicTileSchema.allowed_fields exposes internal source fields not approved by source_field_mapping: ${sourceMappingMismatches.join(", ")}`
      );
    }
  }
  const nonOverridableMatches = collectForbiddenFields(payload, NON_OVERRIDABLE_TILE_FORBIDDEN_FIELDS);
  if (nonOverridableMatches.length) {
    errors.push(`tile payload contains non-overridable sensitive fields: ${nonOverridableMatches.join(", ")}`);
  }
  const forbiddenMatches = collectForbiddenFields(payload, forbiddenFields);
  if (forbiddenMatches.length) {
    errors.push(`public tile payload contains forbidden fields: ${forbiddenMatches.join(", ")}`);
  }
  if (Array.isArray(payload)) {
    payload.forEach((entry, index) => validateEntry(entry, `payload[${index}]`));
  } else {
    validateEntry(payload, "payload");
  }
  return { ok: errors.length === 0, errors };
}

export function assertPublicTilePayload(payload, manifest) {
  const result = validatePublicTilePayload(payload, manifest);
  if (!result.ok) {
    throw new Error(result.errors.join("; "));
  }
  return payload;
}

export function validateAtlasCountResponse(response, manifest) {
  const requiredFields = Array.isArray(manifest?.count_response_shape) ? manifest.count_response_shape : [];
  const allowedSources = Array.isArray(manifest?.count_semantics) ? manifest.count_semantics : [];
  const topLevelDisclosurePolicyId = manifest?.disclosure_policy_id;
  const privacyDisclosurePolicyId = manifest?.privacy?.disclosure_policy_id;
  const countDisclosurePolicyId = manifest?.privacy?.count_disclosure?.policy_id;
  const expectedDisclosurePolicyId = privacyDisclosurePolicyId ?? topLevelDisclosurePolicyId;
  const errors = [];

  if (!response || typeof response !== "object" || Array.isArray(response)) {
    return { ok: false, errors: ["count response must be an object"] };
  }

  if (!isConcreteManifestString(expectedDisclosurePolicyId)) {
    errors.push("manifest disclosure_policy_id must be bound before count response validation");
  }
  if (!isConcreteManifestString(countDisclosurePolicyId)) {
    errors.push("manifest count_disclosure.policy_id must be bound before count response validation");
  }
  if (
    isConcreteManifestString(expectedDisclosurePolicyId) &&
    topLevelDisclosurePolicyId &&
    topLevelDisclosurePolicyId !== expectedDisclosurePolicyId
  ) {
    errors.push("manifest disclosure_policy_id values must match");
  }
  if (
    isConcreteManifestString(expectedDisclosurePolicyId) &&
    isConcreteManifestString(countDisclosurePolicyId) &&
    countDisclosurePolicyId !== expectedDisclosurePolicyId
  ) {
    errors.push("manifest count_disclosure.policy_id must match manifest disclosure_policy_id");
  }
  if (!requiredFields.length) {
    errors.push("manifest count_response_shape must be declared before count response validation");
  } else {
    const missingShapeFields = DEFAULT_COUNT_RESPONSE_SHAPE.filter((field) => !requiredFields.includes(field));
    const unsupportedShapeFields = requiredFields.filter((field) => !DEFAULT_COUNT_RESPONSE_SHAPE.includes(field));
    if (missingShapeFields.length) {
      errors.push(`manifest count_response_shape missing required fields: ${missingShapeFields.join(", ")}`);
    }
    if (unsupportedShapeFields.length) {
      errors.push(`manifest count_response_shape contains unsupported fields: ${unsupportedShapeFields.join(", ")}`);
    }
  }
  if (!allowedSources.length) {
    errors.push("manifest count_semantics must be declared before count response validation");
  } else {
    const unsupportedSources = allowedSources.filter((source) => !CLOSED_COUNT_SEMANTICS.includes(source));
    if (unsupportedSources.length) {
      errors.push(`manifest count_semantics contains unsupported values: ${unsupportedSources.join(", ")}`);
    }
  }

  DEFAULT_COUNT_RESPONSE_SHAPE.forEach((field) => {
    if (!(field in response)) {
      errors.push(`count response missing ${field}`);
    }
  });
  Object.keys(response).forEach((field) => {
    if (!DEFAULT_COUNT_RESPONSE_SHAPE.includes(field)) {
      errors.push(`count response field ${field} is not declared in count_response_shape`);
    }
  });
  ["source", "method", "disclosure_policy_id", "privacy_transform", "exactness_scope"].forEach((field) => {
    if (field in response && !isConcreteManifestString(response[field])) {
      errors.push(`count response ${field} must be a concrete string`);
    }
  });
  if ("value" in response && (!Number.isFinite(response.value) || response.value < 0)) {
    errors.push("count response value must be a non-negative finite count");
  } else if ("value" in response && !Number.isInteger(response.value)) {
    errors.push("count response value must be an integer count");
  }
  if ("source" in response && !allowedSources.includes(response.source)) {
    errors.push(`count response source ${response.source} is not declared in manifest`);
  }
  if ("privacy_transform" in response && !ALLOWED_PRIVACY_TRANSFORMS.includes(response.privacy_transform)) {
    errors.push(`count response privacy_transform ${response.privacy_transform} is not supported`);
  } else if (response.privacy_transform === "none_synthetic_only" && manifest?.sourceKind !== "synthetic-demo") {
    errors.push("count response privacy_transform none_synthetic_only is valid only for synthetic manifests");
  }
  if ("exactness_scope" in response && !ALLOWED_EXACTNESS_SCOPES.includes(response.exactness_scope)) {
    errors.push(`count response exactness_scope ${response.exactness_scope} is not supported`);
  }
  if (
    expectedDisclosurePolicyId &&
    "disclosure_policy_id" in response &&
    response.disclosure_policy_id !== expectedDisclosurePolicyId
  ) {
    errors.push("count response disclosure_policy_id does not match manifest");
  }
  const disclosureMode = manifest?.privacy?.count_disclosure?.mode;
  const exactCountRequested =
    response.source === "exact" ||
    response.privacy_transform === "exact_authorized" ||
    response.exactness_scope === "authorized_exact";
  if (response.source === "exact" && response.privacy_transform !== "exact_authorized") {
    errors.push("exact count response requires exact_authorized privacy_transform");
  }
  if (response.source === "exact" && response.exactness_scope !== "authorized_exact") {
    errors.push("exact count response requires authorized_exact exactness_scope");
  }
  if ((response.privacy_transform === "exact_authorized" || response.exactness_scope === "authorized_exact") && response.source !== "exact") {
    errors.push("authorized exact count markers require source exact");
  }
  const sourceExactnessScope = {
    aggregate: "aggregate_only",
    sampled: "sample_only",
    estimated: "estimate_only",
    loaded_tile: "loaded_tile_only"
  };
  if (response.source in sourceExactnessScope && response.exactness_scope !== sourceExactnessScope[response.source]) {
    errors.push(`count response exactness_scope must be ${sourceExactnessScope[response.source]} for ${response.source} source`);
  }
  if (exactCountRequested && disclosureMode !== "approved_exact_internal") {
    errors.push("exact count response requires approved_exact_internal disclosure mode");
  }
  if (
    exactCountRequested &&
    (!Array.isArray(manifest?.privacy?.count_disclosure?.allowed_exact_count_roles) ||
      manifest.privacy.count_disclosure.allowed_exact_count_roles.length === 0)
  ) {
    errors.push("exact count response requires allowed_exact_count_roles");
  }

  return { ok: errors.length === 0, errors };
}

export function assertAtlasCountResponse(response, manifest) {
  const result = validateAtlasCountResponse(response, manifest);
  if (!result.ok) {
    throw new Error(result.errors.join("; "));
  }
  return response;
}

function familySearchTerms(family) {
  const terms = [family, `${family} family`];
  if (family === "Thing") {
    terms.push("member");
  }
  if (family === "Description") {
    terms.push("desc");
  }
  if (family === "Specification") {
    terms.push("spec");
  }
  if (family === "Work") {
    terms.push("operations");
  }
  if (family === "Evidence") {
    terms.push("proof");
  }
  if (family === "FPF") {
    terms.push(
      "promise ability performance evidence",
      "promise ability and performance evidence",
      "promise ability performance and evidence",
      "promise ability and performance and evidence"
    );
  }
  return terms;
}

function topicSearchTerms(cluster) {
  const terms = [cluster.label, ...cluster.terms];
  if (cluster.key !== "evidence") {
    terms.unshift(cluster.key);
  }
  return terms;
}

function labelEntryForCluster(cluster, index) {
  const labelId = `label:${cluster.key}`;
  const groupId = groupIdForClusterIndex(index);
  const searchTokens = topicSearchTerms(cluster);
  return {
    id: labelId,
    label_id: labelId,
    group_id: groupId,
    target_group_id: groupId,
    canonical_title: cluster.label,
    short_map_label: cluster.label,
    text: cluster.label,
    aliases: searchTokens.filter((term) => term !== cluster.label),
    search_tokens: searchTokens,
    deprecated_names: [],
    locale: "en-US",
    source_field: "ONTOLOGY_CLUSTERS.label",
    provenance: {
      source: "synthetic-demo-config",
      corpus_snapshot_id: SYNTHETIC_CORPUS_SNAPSHOT_ID,
      curation: "local deterministic ontology cluster label"
    },
    visibility: "demo-default",
    visibility_thresholds: {
      min_zoom: 0.55,
      full_label_min_zoom: 0.9,
      density_max_points_per_label: 240000
    },
    collision_priority: ONTOLOGY_CLUSTERS.length - index,
    click_target: {
      type: "group",
      group_id: groupId,
      behavior: "select-group-and-fit-camera"
    }
  };
}

export function buildAtlasManifest({
  data = null,
  overviewPointBudget,
  directViewportPointBudget,
  generatedAt = new Date().toISOString()
}) {
  return {
    product: "OntoTwin Member Atlas",
    atlas_version: SYNTHETIC_ATLAS_VERSION,
    corpus_snapshot_id: SYNTHETIC_CORPUS_SNAPSHOT_ID,
    disclosure_policy_id: SYNTHETIC_DISCLOSURE_POLICY_ID,
    generatedAt,
    documents: data?.corpusCount ?? TOTAL_DOCUMENTS,
    interactiveSample: data?.sampleCount ?? ATLAS_SAMPLE_SIZE,
    countUnit: "documents",
    counts: {
      documents: {
        value: data?.corpusCount ?? TOTAL_DOCUMENTS,
        source: "estimated",
        method: "configured-corpus-count-estimate",
        disclosure_policy_id: SYNTHETIC_DISCLOSURE_POLICY_ID,
        privacy_transform: "none_synthetic_only",
        exactness_scope: "estimate_only"
      },
      interactiveSample: {
        value: data?.sampleCount ?? ATLAS_SAMPLE_SIZE,
        source: "sampled",
        method: "local-interactive-sample",
        disclosure_policy_id: SYNTHETIC_DISCLOSURE_POLICY_ID,
        privacy_transform: "none_synthetic_only",
        exactness_scope: "sample_only"
      }
    },
    representation: {
      point_unit: "ontology_document",
      coordinate_space: "projected_atlas_xy",
      count_weight_default: 1,
      aggregate_expansion_api: null,
      aggregate_expansion_behavior: "not_applicable_non_aggregate_synthetic_demo",
      mode: "local_synthetic_demo"
    },
    artifacts: {
      embedding_id: "synthetic_hash_embedding_demo",
      graph_id: "not_applicable_synthetic_demo",
      projection_id: "hash_derived_demo_xy",
      tile_pyramid_id: "not_applicable_synthetic_demo"
    },
    source_field_mapping: [
      {
        source_field: "synthetic_record_id",
        manifest_field: "record_id",
        api_field: "detail_table",
        public_tile_exposure: "forbidden"
      },
      {
        source_field: "synthetic_display_id",
        manifest_field: "display_id",
        api_field: "detail_table",
        public_tile_exposure: "forbidden"
      },
      {
        source_field: "synthetic_group_key",
        manifest_field: "groups[]",
        api_field: "search_filter_table",
        public_tile_exposure: "opaque_token_only"
      },
      {
        source_field: "synthetic_label",
        manifest_field: "labels[]",
        api_field: "label_search",
        public_tile_exposure: "opaque_token_only"
      },
      {
        source_field: "synthetic_embedding_generator",
        manifest_field: "artifacts.embedding_id",
        api_field: "manifest_detail_metadata",
        public_tile_exposure: "forbidden"
      },
      {
        source_field: "synthetic_projected_xy",
        manifest_field: "tile.x_y",
        api_field: "tile",
        public_tile_exposure: "render_safe"
      },
      {
        source_field: "synthetic_count_value",
        manifest_field: "count.value",
        api_field: "tile_lasso_table_export",
        public_tile_exposure: "disclosure_policy_only"
      }
    ],
    privacy: {
      disclosure_policy_id: SYNTHETIC_DISCLOSURE_POLICY_ID,
      public_tiles: "render_safe_only",
      tile_service_scope: "synthetic_demo_local_only",
      public_tile_tokens: {
        group: "opaque_render_token_required",
        label: "opaque_render_token_required",
        style: "opaque_render_token_required",
        source_group_ids: "not_allowed_in_public_tiles",
        source_label_ids: "not_allowed_in_public_tiles"
      },
      count_disclosure: {
        policy_id: SYNTHETIC_DISCLOSURE_POLICY_ID,
        mode: "synthetic_demo",
        parameters_source: "not_production_policy",
        min_cell_size: "not_applicable_synthetic_demo",
        rounding_interval: "not_applicable_synthetic_demo",
        noise_mode: "none_synthetic_only",
        allowed_exact_count_roles: [],
        audit_required: false,
        export_limits: "demo_manifest_only"
      },
      production_behavior: "fail_closed_until_bound_by_deployment_policy"
    },
    access_control: {
      auth_state: "none_synthetic_local_only",
      authorization_state: "not_production",
      tile_service_auth: "not_applicable_synthetic_demo",
      detail_table_lasso_export_auth: "required_for_production",
      production_behavior: "fail_closed_when_missing"
    },
    audit: {
      required_events: ["record_detail", "table", "lasso", "export", "exact_count"],
      log_redaction: "no_raw_text_no_embeddings_no_protected_metadata",
      screenshot_policy: "no_sensitive_tiles_or_details_without_approval",
      production_behavior: "required_for_secured_apis"
    },
    cache: {
      public_tile_cacheability: "render_safe_only",
      protected_response_cacheability: "no_store",
      cache_key_redaction: "no_identifiers_or_sensitive_query_text"
    },
    retention: {
      owner: "synthetic_demo_local_only",
      production_required: true,
      logs: "synthetic_demo_local_only",
      exports: "synthetic_demo_local_only",
      screenshots: "synthetic_demo_local_only",
      logs_period: "synthetic_demo_local_only",
      exports_period: "synthetic_demo_local_only",
      screenshots_period: "synthetic_demo_local_only"
    },
    deployment_gate: {
      hosting_topology: "synthetic_demo_local_only",
      data_residency: "synthetic_demo_local_only",
      observability: "synthetic_demo_local_only",
      cost_owner: "synthetic_demo_local_only",
      support_owner: "synthetic_demo_local_only",
      legal_approval: "synthetic_demo_local_only",
      security_approval: "synthetic_demo_local_only",
      privacy_approval: "synthetic_demo_local_only",
      operations_approval: "synthetic_demo_local_only"
    },
    count_semantics: DEFAULT_COUNT_SEMANTICS,
    count_response_shape: DEFAULT_COUNT_RESPONSE_SHAPE,
    groups: [
      ...ONTOLOGY_FAMILIES.map((family) => ({
        id: groupIdForFamily(family),
        group_id: groupIdForFamily(family),
        kind: "family",
        label: family,
        search_terms: familySearchTerms(family)
      })),
      ...ONTOLOGY_CLUSTERS.map((cluster, index) => ({
        id: groupIdForClusterIndex(index),
        group_id: groupIdForClusterIndex(index),
        kind: "topic",
        key: cluster.key,
        label: cluster.label,
        family_id: groupIdForFamily(cluster.family),
        search_terms: topicSearchTerms(cluster)
      }))
    ],
    labels: ONTOLOGY_CLUSTERS.map(labelEntryForCluster),
    color_modes: [
      { id: "ontology", label: "Ontology", source: "topic color" },
      { id: "family", label: "Family", source: "family color" },
      { id: "acuity", label: "Acuity", source: "synthetic acuity field" },
      { id: "continuity", label: "Continuity", source: "synthetic continuity field" }
    ],
    search: {
      identifier_first: true,
      record_identifier_patterns: ["\\b(?:MBR|DOC)-?\\d{1,8}\\b"],
      supported_targets: ["record", "group", "none"],
      implemented_targets: ["record", "group", "none"],
      production_target_contract: ["record", "group", "region", "multi_region", "none"]
    },
    api: {
      tiles: null,
      search: null,
      records: null,
      table: null,
      lasso: null,
      session_access: "local_synthetic_session_access",
      exports: "local_synthetic_manifest_download"
    },
    sourceKind: "synthetic-demo",
    detailSource: "local-synthetic-generator",
    projectionSource: "hash-derived-demo-feature-vector",
    tileSource: null,
    lodStrategy: "none-local-demo",
    embeddingDimensions: EMBEDDING_DIMENSIONS,
    supportedProjectionModes: ATLAS_VIEW_MODES,
    renderBudgets: {
      overviewPointBudget,
      directViewportPointBudget
    },
    productionBoundary:
      "Local UI renders a sampled local raster/viewport-budget demo view. The 68M-document production ontology needs offline graph projection plus tiled aggregate, point, label, search, detail, lasso, and table delivery.",
    disclosurePolicy: {
      id: SYNTHETIC_DISCLOSURE_POLICY_ID,
      status: "synthetic-demo-only",
      productionBehavior: "fail-closed-until-bound-by-deployment-policy",
      note: "Local downloads and table rows contain only deterministic synthetic demo records. Production atlas table, lasso, tile, detail, and export APIs must bind a real disclosure_policy_id before use."
    },
    publicTileIdentifierPolicy:
      "Production public tiles must use tile-local opaque render tokens only; source group IDs, source label IDs, record identifiers, and current UI selection state are detail/table concerns, not public tile or stable manifest contracts.",
    productionManifestSchema: "docs/production-manifest-schema.md",
    publicTileSchema: {
      allowed_fields: ["tile_point_id", "x", "y", "style_token", "group_token", "label_token", "aggregate_count"],
      forbidden_fields: [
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
      production_behavior: "validate_before_publish"
    },
    futureTileContract: ["density tiles", "point tiles", "label tiles", "server-refined lasso", "exact detail/table APIs"],
    note: "Synthetic local ontology-document atlas manifest. No PHI is included."
  };
}
