import assert from "node:assert/strict";
import test from "node:test";
import {
  assertAtlasCountResponse,
  assertPublicTilePayload,
  buildAtlasManifest,
  validateAtlasCountResponse,
  validatePublicTilePayload
} from "./atlasManifest.js";
import { ATLAS_VIEW_MODES, EMBEDDING_DIMENSIONS, TOTAL_DOCUMENTS } from "./memberAtlas.js";

test("atlas manifest declares synthetic demo provenance and production boundary", () => {
  const manifest = buildAtlasManifest({
    data: { corpusCount: TOTAL_DOCUMENTS, sampleCount: 1000 },
    overviewPointBudget: 750_000,
    directViewportPointBudget: 180_000,
    generatedAt: "2026-05-30T00:00:00.000Z"
  });

  assert.equal(manifest.generatedAt, "2026-05-30T00:00:00.000Z");
  assert.equal(manifest.atlas_version, "atlas_synthetic_demo_2026_05_31");
  assert.equal(manifest.corpus_snapshot_id, "synthetic_ontology_documents_2026_05_31");
  assert.equal(manifest.disclosure_policy_id, "synthetic-demo-local-only");
  assert.equal(manifest.representation.point_unit, "ontology_document");
  assert.equal(manifest.representation.coordinate_space, "projected_atlas_xy");
  assert.equal(manifest.representation.aggregate_expansion_api, null);
  assert.equal(manifest.representation.aggregate_expansion_behavior, "not_applicable_non_aggregate_synthetic_demo");
  assert.deepEqual(
    manifest.source_field_mapping.map((entry) => entry.manifest_field),
    ["record_id", "display_id", "groups[]", "labels[]", "artifacts.embedding_id", "tile.x_y", "count.value"]
  );
  assert.equal(manifest.privacy.disclosure_policy_id, "synthetic-demo-local-only");
  assert.equal(manifest.privacy.public_tiles, "render_safe_only");
  assert.deepEqual(manifest.search.record_identifier_patterns, ["\\b(?:MBR|DOC)-?\\d{1,8}\\b"]);
  assert.deepEqual(manifest.search.supported_targets, ["record", "group", "none"]);
  assert.deepEqual(manifest.search.implemented_targets, ["record", "group", "none"]);
  assert.deepEqual(manifest.search.production_target_contract, ["record", "group", "region", "multi_region", "none"]);
  assert.equal(manifest.search.identifier_first, true);
  assert.equal(manifest.api.search, null);
  assert.equal(manifest.api.session_access, "local_synthetic_session_access");
  assert.equal(manifest.api.exports, "local_synthetic_manifest_download");
  assert.equal(manifest.counts.documents.source, "estimated");
  assert.equal(manifest.counts.documents.method, "configured-corpus-count-estimate");
  assert.equal(manifest.counts.documents.disclosure_policy_id, "synthetic-demo-local-only");
  assert.equal(manifest.counts.documents.privacy_transform, "none_synthetic_only");
  assert.equal(manifest.counts.documents.exactness_scope, "estimate_only");
  assert.equal(manifest.counts.interactiveSample.source, "sampled");
  assert.equal(manifest.counts.interactiveSample.method, "local-interactive-sample");
  assert.equal(manifest.counts.interactiveSample.disclosure_policy_id, "synthetic-demo-local-only");
  assert.equal(manifest.counts.interactiveSample.privacy_transform, "none_synthetic_only");
  assert.equal(manifest.counts.interactiveSample.exactness_scope, "sample_only");
  assert.deepEqual(manifest.count_semantics, ["exact", "aggregate", "sampled", "estimated", "loaded_tile"]);
  assert.deepEqual(manifest.count_response_shape, [
    "value",
    "source",
    "method",
    "disclosure_policy_id",
    "privacy_transform",
    "exactness_scope"
  ]);
  assert.equal(manifest.privacy.tile_service_scope, "synthetic_demo_local_only");
  assert.equal(manifest.privacy.public_tile_tokens.source_group_ids, "not_allowed_in_public_tiles");
  assert.equal(manifest.privacy.public_tile_tokens.source_label_ids, "not_allowed_in_public_tiles");
  assert.equal(manifest.privacy.count_disclosure.parameters_source, "not_production_policy");
  assert.equal(manifest.privacy.count_disclosure.policy_id, "synthetic-demo-local-only");
  assert.equal(manifest.privacy.count_disclosure.mode, "synthetic_demo");
  assert.equal(manifest.privacy.count_disclosure.min_cell_size, "not_applicable_synthetic_demo");
  assert.equal(manifest.privacy.count_disclosure.rounding_interval, "not_applicable_synthetic_demo");
  assert.equal(manifest.privacy.count_disclosure.noise_mode, "none_synthetic_only");
  assert.equal(manifest.privacy.count_disclosure.export_limits, "demo_manifest_only");
  assert.equal(manifest.privacy.count_disclosure.audit_required, false);
  assert.deepEqual(manifest.privacy.count_disclosure.allowed_exact_count_roles, []);
  assert.equal(manifest.privacy.public_tile_tokens.group, "opaque_render_token_required");
  assert.equal(manifest.privacy.public_tile_tokens.label, "opaque_render_token_required");
  assert.equal(manifest.privacy.public_tile_tokens.style, "opaque_render_token_required");
  assert.equal(manifest.access_control.auth_state, "none_synthetic_local_only");
  assert.equal(manifest.access_control.authorization_state, "not_production");
  assert.equal(manifest.access_control.tile_service_auth, "not_applicable_synthetic_demo");
  assert.equal(manifest.access_control.detail_table_lasso_export_auth, "required_for_production");
  assert.equal(manifest.access_control.production_behavior, "fail_closed_when_missing");
  assert.ok(manifest.audit.required_events.includes("exact_count"));
  assert.equal(manifest.audit.log_redaction, "no_raw_text_no_embeddings_no_protected_metadata");
  assert.equal(manifest.audit.screenshot_policy, "no_sensitive_tiles_or_details_without_approval");
  assert.equal(manifest.audit.production_behavior, "required_for_secured_apis");
  assert.equal(manifest.cache.public_tile_cacheability, "render_safe_only");
  assert.equal(manifest.cache.protected_response_cacheability, "no_store");
  assert.equal(manifest.cache.cache_key_redaction, "no_identifiers_or_sensitive_query_text");
  assert.equal(manifest.retention.owner, "synthetic_demo_local_only");
  assert.equal(manifest.retention.logs, "synthetic_demo_local_only");
  assert.equal(manifest.retention.exports, "synthetic_demo_local_only");
  assert.equal(manifest.retention.screenshots, "synthetic_demo_local_only");
  assert.equal(manifest.retention.logs_period, "synthetic_demo_local_only");
  assert.equal(manifest.retention.exports_period, "synthetic_demo_local_only");
  assert.equal(manifest.retention.screenshots_period, "synthetic_demo_local_only");
  assert.equal(manifest.retention.production_required, true);
  assert.equal(manifest.deployment_gate.hosting_topology, "synthetic_demo_local_only");
  assert.equal(manifest.deployment_gate.data_residency, "synthetic_demo_local_only");
  assert.equal(manifest.deployment_gate.observability, "synthetic_demo_local_only");
  assert.equal(manifest.deployment_gate.cost_owner, "synthetic_demo_local_only");
  assert.equal(manifest.deployment_gate.support_owner, "synthetic_demo_local_only");
  assert.equal(manifest.deployment_gate.legal_approval, "synthetic_demo_local_only");
  assert.equal(manifest.deployment_gate.security_approval, "synthetic_demo_local_only");
  assert.equal(manifest.deployment_gate.privacy_approval, "synthetic_demo_local_only");
  assert.equal(manifest.deployment_gate.operations_approval, "synthetic_demo_local_only");
  assert.ok(
    manifest.groups.some(
      (group) =>
        group.group_id === "family:evidence" &&
        group.kind === "family" &&
        group.search_terms.includes("Evidence") &&
        group.search_terms.includes("proof")
    )
  );
  assert.ok(
    manifest.groups.some(
      (group) =>
        group.group_id === "topic:evidence" &&
        group.family_id === "family:fpf" &&
        group.search_terms.includes("Evidence layer") &&
        !group.search_terms.includes("evidence")
    )
  );
  const evidenceLabel = manifest.labels.find((label) => label.label_id === "label:evidence");
  assert.equal(evidenceLabel.target_group_id, "topic:evidence");
  assert.equal(evidenceLabel.group_id, "topic:evidence");
  assert.equal(evidenceLabel.canonical_title, "Evidence layer");
  assert.equal(evidenceLabel.short_map_label, "Evidence layer");
  assert.ok(evidenceLabel.aliases.includes("audit trail"));
  assert.ok(evidenceLabel.search_tokens.includes("Evidence layer"));
  assert.deepEqual(evidenceLabel.deprecated_names, []);
  assert.equal(evidenceLabel.locale, "en-US");
  assert.equal(evidenceLabel.source_field, "ONTOLOGY_CLUSTERS.label");
  assert.equal(evidenceLabel.provenance.corpus_snapshot_id, "synthetic_ontology_documents_2026_05_31");
  assert.equal(evidenceLabel.visibility_thresholds.min_zoom, 0.55);
  assert.equal(typeof evidenceLabel.collision_priority, "number");
  assert.equal(evidenceLabel.click_target.group_id, "topic:evidence");
  assert.ok(manifest.color_modes.some((mode) => mode.id === "ontology"));
  assert.equal(manifest.documents, TOTAL_DOCUMENTS);
  assert.equal(manifest.interactiveSample, 1000);
  assert.equal(manifest.sourceKind, "synthetic-demo");
  assert.equal(manifest.detailSource, "local-synthetic-generator");
  assert.equal(manifest.projectionSource, "hash-derived-demo-feature-vector");
  assert.equal(manifest.tileSource, null);
  assert.equal(manifest.lodStrategy, "none-local-demo");
  assert.equal(manifest.disclosure_policy_id, "synthetic-demo-local-only");
  assert.equal(manifest.disclosurePolicy.status, "synthetic-demo-only");
  assert.equal(manifest.disclosurePolicy.id, "synthetic-demo-local-only");
  assert.match(manifest.disclosurePolicy.productionBehavior, /fail-closed/);
  assert.deepEqual(manifest.embeddingDimensions, EMBEDDING_DIMENSIONS);
  assert.deepEqual(manifest.supportedProjectionModes, ATLAS_VIEW_MODES);
  assert.equal(manifest.activeSelection, undefined);
  assert.match(manifest.productionBoundary, /sampled local raster/);
  assert.match(manifest.publicTileIdentifierPolicy, /tile-local opaque render tokens only/);
  assert.equal(manifest.productionManifestSchema, "docs/production-manifest-schema.md");
  assert.deepEqual(manifest.publicTileSchema.allowed_fields, [
    "tile_point_id",
    "x",
    "y",
    "style_token",
    "group_token",
    "label_token",
    "aggregate_count"
  ]);
  for (const forbiddenField of [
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
  ]) {
    assert.ok(
      manifest.publicTileSchema.forbidden_fields.includes(forbiddenField),
      `${forbiddenField} should be forbidden in public production tiles`
    );
  }
  assert.equal(manifest.publicTileSchema.production_behavior, "validate_before_publish");
  assert.match(manifest.note, /No PHI/);
});

test("atlas manifest validators reject public tile and count contract violations", () => {
  const manifest = buildAtlasManifest({
    data: { corpusCount: TOTAL_DOCUMENTS, sampleCount: 1000 },
    overviewPointBudget: 750_000,
    directViewportPointBudget: 180_000,
    generatedAt: "2026-05-30T00:00:00.000Z"
  });

  assert.deepEqual(
    validatePublicTilePayload(
      {
        tile_point_id: "tile_0123456789abcdef",
        x: 0.1,
        y: 0.2,
        style_token: "rtok_0123456789abcdef",
        group_token: "rtok_fedcba9876543210",
        aggregate_count: {
          value: 100,
          source: "aggregate",
          method: "tile_precompute_v1",
          disclosure_policy_id: "synthetic-demo-local-only",
          privacy_transform: "none_synthetic_only",
          exactness_scope: "aggregate_only"
        }
      },
      manifest
    ),
    { ok: true, errors: [] }
  );
  assert.throws(
    () => assertPublicTilePayload({ recordId: "MBR-0000042", sourceQueryText: "sensitive query" }, manifest),
    /recordId.*sourceQueryText/
  );

  const validCount = {
    value: 100,
    source: "aggregate",
    method: "tile_precompute_v1",
    disclosure_policy_id: "synthetic-demo-local-only",
    privacy_transform: "none_synthetic_only",
    exactness_scope: "aggregate_only"
  };
  assert.deepEqual(validateAtlasCountResponse(validCount, manifest), { ok: true, errors: [] });
  assert.equal(assertAtlasCountResponse(validCount, manifest), validCount);
  assert.throws(
    () =>
      assertPublicTilePayload(
        {
          tile_point_id: "tile_0123456789abcdef",
          x: 0.1,
          y: 0.2,
          style_token: "rtok_0123456789abcdef",
          group_token: "rtok_fedcba9876543210",
          extra_detail: "not reviewed"
        },
        manifest
      ),
    /extra_detail/
  );
  assert.throws(
    () =>
      assertPublicTilePayload(
        {
          tile_point_id: "tile_0123456789abcdef",
          x: 0.1,
          y: 0.2,
          style_token: "rtok_0123456789abcdef",
          group_token: "rtok_fedcba9876543210",
          metadata: { member_zip3: "021", risk_flag: true }
        },
        {
          ...manifest,
          publicTileSchema: {
            ...manifest.publicTileSchema,
            allowed_fields: [...manifest.publicTileSchema.allowed_fields, "metadata"]
          }
        }
      ),
    /non render-safe fields: metadata/
  );
  assert.throws(
    () =>
      assertPublicTilePayload(
        {
          tile_point_id: "tile_0123456789abcdef",
          x: 0.1,
          y: 0.2,
          style_token: "rtok_0123456789abcdef",
          group_token: "rtok_fedcba9876543210"
        },
        {
          ...manifest,
          privacy: { ...manifest.privacy, tile_service_scope: "unsupported_scope" }
        }
      ),
    /tile manifest must declare/
  );
  assert.throws(
    () =>
      assertPublicTilePayload(
        {
          tile_point_id: "tile_0123456789abcdef",
          x: 0.1,
          y: 0.2,
          style_token: { leak: "raw member id" },
          group_token: "rtok_fedcba9876543210"
        },
        manifest
      ),
    /style_token/
  );
  assert.throws(
    () =>
      assertPublicTilePayload(
        {
          tile_point_id: "tile_0123456789abcdef",
          x: 0.1,
          y: 0.2,
          style_token: "rtok_social_drivers",
          group_token: "rtok_fedcba9876543210"
        },
        manifest
      ),
    /opaque render token/
  );
  assert.throws(
    () => assertPublicTilePayload({ tile_point_id: "tile_0123456789abcdef" }, manifest),
    /required/
  );
  assert.throws(
    () =>
      assertPublicTilePayload(
        {
          tile_point_id: "tile_0123456789abcdef",
          x: 0.1,
          y: 0.2,
          style_token: "rtok_0123456789abcdef",
          group_token: "rtok_fedcba9876543210",
          aggregate_count: { value: 100 }
        },
        manifest
      ),
    /aggregate_count/
  );
  assert.throws(
    () =>
      assertPublicTilePayload(
        {
          tile_point_id: "tile_0123456789abcdef",
          x: 0.1,
          y: 0.2,
          style_token: "rtok_0123456789abcdef",
          group_token: "rtok_fedcba9876543210",
          aggregate_count: {
            value: 1,
            source: "exact",
            method: "server_exact_v1",
            disclosure_policy_id: "synthetic-demo-local-only",
            privacy_transform: "exact_authorized",
            exactness_scope: "authorized_exact"
          }
        },
        manifest
      ),
    /tile payloads/
  );
  assert.throws(
    () =>
      assertPublicTilePayload(
        {
          tile_point_id: "tile_0123456789abcdef",
          x: 0.1,
          y: 0.2,
          style_token: "rtok_0123456789abcdef",
          group_token: "rtok_fedcba9876543210",
          aggregate_count: { ...validCount, exact_member_ids: ["MBR-0000042"] }
        },
        manifest
      ),
    /aggregate_count.*exact_member_ids/
  );
  assert.throws(() => assertAtlasCountResponse({ value: 100, source: "aggregate" }, manifest), /method/);
  assert.throws(
    () => assertAtlasCountResponse({ ...validCount, disclosure_policy_id: "wrong-policy" }, manifest),
    /disclosure_policy_id/
  );
  assert.throws(
    () => assertAtlasCountResponse(validCount, { ...manifest, privacy: { disclosure_policy_id: "REPLACE_WITH_DISCLOSURE_POLICY_ID" } }),
    /manifest disclosure_policy_id/
  );
  assert.throws(
    () => assertAtlasCountResponse(validCount, { ...manifest, disclosure_policy_id: "different-policy" }),
    /disclosure_policy_id values must match/
  );
  assert.throws(
    () =>
      assertAtlasCountResponse(validCount, {
        ...manifest,
        privacy: {
          ...manifest.privacy,
          count_disclosure: { ...manifest.privacy.count_disclosure, policy_id: "different-policy" }
        }
      }),
    /count_disclosure\.policy_id must match/
  );
  assert.throws(
    () => assertAtlasCountResponse(validCount, { ...manifest, count_semantics: undefined }),
    /count_semantics/
  );
  assert.throws(
    () => assertAtlasCountResponse({ ...validCount, source: "cohort_hint" }, { ...manifest, count_semantics: [...manifest.count_semantics, "cohort_hint"] }),
    /unsupported values: cohort_hint/
  );
  assert.throws(
    () => assertAtlasCountResponse(validCount, { ...manifest, count_response_shape: undefined }),
    /count_response_shape/
  );
  assert.throws(
    () => assertAtlasCountResponse({ value: 100 }, { ...manifest, count_response_shape: ["value"] }),
    /count_response_shape missing required fields/
  );
  assert.throws(() => assertAtlasCountResponse({ ...validCount, method: "" }, manifest), /method/);
  assert.throws(() => assertAtlasCountResponse({ ...validCount, value: -1 }, manifest), /non-negative/);
  assert.throws(() => assertAtlasCountResponse({ ...validCount, value: 0.25 }, manifest), /integer count/);
  assert.throws(() => assertAtlasCountResponse({ ...validCount, exact_member_ids: ["MBR-0000042"] }, manifest), /exact_member_ids/);
  assert.throws(() => assertAtlasCountResponse({ ...validCount, privacy_transform: "foo" }, manifest), /privacy_transform/);
  assert.throws(() => assertAtlasCountResponse({ ...validCount, exactness_scope: "bar" }, manifest), /exactness_scope/);
  assert.throws(
    () =>
      assertAtlasCountResponse(
        {
          ...validCount,
          source: "exact",
          privacy_transform: "exact_authorized",
          exactness_scope: "authorized_exact"
        },
        { ...manifest, privacy: { ...manifest.privacy, count_disclosure: { ...manifest.privacy.count_disclosure, mode: "suppression" } } }
      ),
    /approved_exact_internal/
  );
  assert.throws(
    () =>
      assertAtlasCountResponse(
        {
          ...validCount,
          source: "sampled",
          privacy_transform: "exact_authorized",
          exactness_scope: "authorized_exact"
        },
        {
          ...manifest,
          privacy: {
            ...manifest.privacy,
            count_disclosure: { ...manifest.privacy.count_disclosure, mode: "approved_exact_internal", allowed_exact_count_roles: ["analyst"] }
          }
        }
      ),
    /source exact/
  );
  assert.throws(
    () => assertAtlasCountResponse(validCount, { ...manifest, sourceKind: "production" }),
    /none_synthetic_only/
  );

  const internalTileManifest = {
    ...manifest,
    privacy: {
      ...manifest.privacy,
      public_tiles: "authenticated_internal",
      tile_service_scope: "authenticated_internal"
    },
    access_control: {
      ...manifest.access_control,
      tile_service_auth: "authenticated_internal"
    },
    source_field_mapping: manifest.source_field_mapping.map((entry) =>
      ["record_id", "groups[]"].includes(entry.manifest_field)
        ? { ...entry, public_tile_exposure: "authenticated_internal_only" }
        : entry
    ),
    publicTileSchema: {
      allowed_fields: ["tile_point_id", "record_id", "source_group_id", "x", "y", "aggregate_count"],
      forbidden_fields: ["raw_text"],
      production_behavior: "validate_before_publish"
    }
  };
  assert.deepEqual(
    validatePublicTilePayload(
      {
        tile_point_id: "tile_0123456789abcdef",
        record_id: "MBR-0000042",
        source_group_id: "topic:social-drivers",
        x: 0.1,
        y: 0.2,
        aggregate_count: validCount
      },
      internalTileManifest
    ),
    { ok: true, errors: [] }
  );
  assert.throws(
    () =>
      assertPublicTilePayload(
        {
          tile_point_id: "tile_0123456789abcdef",
          record_id: "MBR-0000042",
          source_group_id: "topic:social-drivers",
          x: 0.1,
          y: 0.2,
          aggregate_count: validCount
        },
        {
          ...internalTileManifest,
          source_field_mapping: internalTileManifest.source_field_mapping.map((entry) =>
            entry.manifest_field === "record_id" ? { ...entry, public_tile_exposure: "forbidden" } : entry
          )
        }
      ),
    /source_field_mapping: record_id/
  );
  assert.throws(
    () =>
      assertPublicTilePayload(
        {
          tile_point_id: "MBR-0000042",
          record_id: "MBR-0000042",
          source_group_id: "topic:social-drivers",
          x: 0.1,
          y: 0.2,
          aggregate_count: validCount
        },
        internalTileManifest
      ),
    /tile_point_id.*opaque render token/
  );
  assert.throws(
    () =>
      assertPublicTilePayload(
        {
          tile_point_id: "tile_0123456789abcdef",
          record_id: "MBR-0000042",
          source_group_id: "topic:social-drivers",
          group_token: "topic:social-drivers",
          x: 0.1,
          y: 0.2,
          aggregate_count: validCount
        },
        {
          ...internalTileManifest,
          publicTileSchema: {
            ...internalTileManifest.publicTileSchema,
            allowed_fields: [...internalTileManifest.publicTileSchema.allowed_fields, "group_token"]
          }
        }
      ),
    /group_token.*opaque render token/
  );
  assert.throws(
    () =>
      assertPublicTilePayload(
        {
          tile_point_id: "tile_0123456789abcdef",
          record_id: "MBR-0000042",
          source_group_id: "topic:social-drivers",
          x: 0.1,
          y: 0.2,
          aggregate_count: {
            ...validCount,
            source: "exact",
            privacy_transform: "exact_authorized",
            exactness_scope: "authorized_exact"
          }
        },
        internalTileManifest
      ),
    /aggregate_count.*tile payloads/
  );
  assert.throws(
    () => assertPublicTilePayload({ record_id: "MBR-0000042", raw_text: "not allowed" }, internalTileManifest),
    /raw_text/
  );
  assert.throws(
    () =>
      assertPublicTilePayload(
        { record_id: "MBR-0000042", source_group_id: "topic:social-drivers", x: 0.1, y: 0.2 },
        internalTileManifest
      ),
    /tile_point_id is required/
  );
  assert.throws(
    () =>
      assertPublicTilePayload(
        {
          tile_point_id: "tile_0123456789abcdef",
          record_id: "MBR-0000042",
          source_group_id: "topic:social-drivers",
          x: 0.1,
          y: 0.2,
          metadata: { sensitive_status: "hidden" }
        },
        { ...internalTileManifest, publicTileSchema: { ...internalTileManifest.publicTileSchema, allowed_fields: [...internalTileManifest.publicTileSchema.allowed_fields, "metadata"] } }
      ),
    /authenticated-internal tile carve-out: metadata/
  );
  assert.throws(
    () =>
      assertPublicTilePayload(
        {
          tile_point_id: "tile_0123456789abcdef",
          record_id: "MBR-0000042",
          source_group_id: "topic:social-drivers",
          x: 0.1,
          y: 0.2,
          rows: [{ approved: true, sensitive_status: "hidden" }]
        },
        { ...internalTileManifest, publicTileSchema: { ...internalTileManifest.publicTileSchema, allowed_fields: [...internalTileManifest.publicTileSchema.allowed_fields, "rows", "rows[].approved"] } }
      ),
    /authenticated-internal tile carve-out: rows, rows\[\]\.approved/
  );
  assert.throws(
    () =>
      assertPublicTilePayload(
        {
          tile_point_id: "tile_0123456789abcdef",
          x: 0.1,
          y: 0.2,
          raw_text: "not allowed even internally"
        },
        {
          ...internalTileManifest,
          publicTileSchema: {
            ...internalTileManifest.publicTileSchema,
            allowed_fields: [...internalTileManifest.publicTileSchema.allowed_fields, "raw_text"],
            forbidden_fields: []
          }
        }
      ),
    /non-overridable sensitive fields.*raw_text/
  );
  assert.throws(
    () =>
      assertPublicTilePayload(
        {
          tile_point_id: "tile_0123456789abcdef",
          x: 0.1,
          y: 0.2,
          member_id: "MBR-0000042"
        },
        {
          ...internalTileManifest,
          publicTileSchema: {
            ...internalTileManifest.publicTileSchema,
            allowed_fields: [...internalTileManifest.publicTileSchema.allowed_fields, "member_id"],
            forbidden_fields: []
          }
        }
      ),
    /non-overridable sensitive fields.*member_id/
  );
  assert.throws(
    () =>
      assertPublicTilePayload(
        { record_id: "MBR-0000042", source_group_id: "topic:social-drivers" },
        { ...internalTileManifest, access_control: { ...internalTileManifest.access_control, tile_service_auth: "public_render_safe" } }
      ),
    /required for public point tiles|record_id/
  );
});
