/* @vitest-environment jsdom */
import React from "react";
import { afterEach, beforeEach, expect, test, vi } from "vitest";
import { cleanup, render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { App, protectedCountStateForWorkflows, protectedHoverRecord, protectedWorkflowStateForManifest } from "./main.jsx";
import { buildAtlasManifest } from "./atlasManifest.js";
import { generateAtlasData } from "./memberAtlas.js";

let canvasArcs = [];

function mockCanvasContext() {
  return {
    setTransform: vi.fn(),
    fillRect: vi.fn(),
    clearRect: vi.fn(),
    beginPath: vi.fn(),
    arc: vi.fn((x, y, radius) => {
      canvasArcs.push({ x, y, radius });
    }),
    fill: vi.fn(),
    stroke: vi.fn(),
    save: vi.fn(),
    restore: vi.fn(),
    drawImage: vi.fn(),
    setLineDash: vi.fn(),
    strokeRect: vi.fn(),
    fillText: vi.fn(),
    strokeText: vi.fn(),
    measureText: vi.fn(() => ({ width: 96 })),
    get imageSmoothingEnabled() {
      return true;
    },
    set imageSmoothingEnabled(_value) {},
    globalAlpha: 1,
    lineWidth: 1,
    fillStyle: "#000",
    strokeStyle: "#000",
    font: "",
    textAlign: "center",
    textBaseline: "middle",
    lineJoin: "round",
    shadowColor: "transparent",
    shadowBlur: 0,
    shadowOffsetX: 0,
    shadowOffsetY: 0
  };
}

beforeEach(() => {
  canvasArcs = [];
  window.localStorage.clear();
  window.requestAnimationFrame = (callback) => window.setTimeout(() => callback(window.performance.now()), 0);
  window.cancelAnimationFrame = (id) => window.clearTimeout(id);
  HTMLCanvasElement.prototype.getContext = vi.fn(() => mockCanvasContext());
  HTMLCanvasElement.prototype.getBoundingClientRect = vi.fn(() => ({
    x: 0,
    y: 0,
    left: 0,
    top: 0,
    right: 1000,
    bottom: 720,
    width: 1000,
    height: 720,
    toJSON: () => ({})
  }));
  globalThis.Worker = class AtlasWorkerMock {
    constructor() {
      queueMicrotask(() => {
        this.onmessage?.({ data: { type: "ready", data: generateAtlasData(2000) } });
      });
    }

    terminate() {}
  };
});

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
});

test("app loads without onboarding chrome and exposes atlas actions", async () => {
  render(<App />);

  await waitFor(() => expect(screen.getAllByText("Ready").length).toBeGreaterThan(0));

  expect(screen.queryByRole("dialog")).toBeNull();
  expect(screen.queryByRole("button", { name: "Guide" })).toBeNull();
  expect(screen.getByRole("button", { name: "Sample table" })).toBeTruthy();
  expect(screen.getAllByText("Export").length).toBeGreaterThan(0);
  expect(screen.getByText("Selection tools")).toBeTruthy();
  const scope = screen.getByRole("region", { name: "Selection scope" });
  expect(within(scope).getByText("Overview")).toBeTruthy();
  expect(within(scope).getByText("No scoped selection")).toBeTruthy();
  expect(within(scope).getByText("corpus total")).toBeTruthy();
});

test("protected workflow state fails closed without disclosure and authorization", () => {
  expect(protectedWorkflowStateForManifest({}).enabled).toBe(false);
  expect(
    protectedWorkflowStateForManifest({
      disclosure_policy_id: "policy",
      privacy: { disclosure_policy_id: "policy" },
      access_control: {
        auth_state: "required",
        authorization_state: "role_or_policy_checked",
        detail_table_lasso_export_auth: "required"
      }
    }).enabled
  ).toBe(false);
  const syntheticManifest = buildAtlasManifest({
    data: generateAtlasData(20),
    overviewPointBudget: 750_000,
    directViewportPointBudget: 180_000,
    generatedAt: "2026-05-31T00:00:00.000Z"
  });
  expect(protectedWorkflowStateForManifest(syntheticManifest).enabled).toBe(true);
  const productionReadyManifest = {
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
      {
        source_field: "source_record_identifier",
        manifest_field: "record_id",
        api_field: "detail_table",
        public_tile_exposure: "forbidden"
      },
      {
        source_field: "display_alias",
        manifest_field: "display_id",
        api_field: "detail_table",
        public_tile_exposure: "forbidden"
      },
      {
        source_field: "family_topic_cohort",
        manifest_field: "groups[]",
        api_field: "search_filter_table",
        public_tile_exposure: "opaque_token_only"
      },
      {
        source_field: "label_title",
        manifest_field: "labels[]",
        api_field: "label_search",
        public_tile_exposure: "opaque_token_only"
      },
      {
        source_field: "embedding_artifact",
        manifest_field: "artifacts.embedding_id",
        api_field: "manifest_detail_metadata",
        public_tile_exposure: "forbidden"
      },
      {
        source_field: "projected_coordinate",
        manifest_field: "tile.x_y",
        api_field: "tile",
        public_tile_exposure: "render_safe"
      },
      {
        source_field: "count_value",
        manifest_field: "count.value",
        api_field: "tile_lasso_table_export",
        public_tile_exposure: "disclosure_policy_only"
      }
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
    count_semantics: ["exact", "aggregate", "sampled", "estimated", "loaded_tile"],
    count_response_shape: ["value", "source", "method", "disclosure_policy_id", "privacy_transform", "exactness_scope"],
    groups: [
      {
        group_id: "topic:eligibility",
        kind: "topic",
        label: "Eligibility and coverage",
        search_terms: ["eligibility", "coverage"]
      }
    ],
    labels: [
      {
        label_id: "label:eligibility",
        target_group_id: "topic:eligibility",
        group_id: "topic:eligibility",
        short_map_label: "Eligibility"
      }
    ],
    color_modes: [{ id: "family", label: "Family" }]
  };
  const authorizedSessionAccess = {
    auth_state: "authenticated",
    authorization_state: "authorized",
    detail_table_lasso_export_auth: "authorized"
  };
  const productionEnabled = (manifest) => protectedWorkflowStateForManifest(manifest, authorizedSessionAccess).enabled;
  expect(protectedWorkflowStateForManifest(productionReadyManifest).enabled).toBe(false);
  expect(productionEnabled(productionReadyManifest)).toBe(true);
  const authenticatedInternalManifest = {
    ...productionReadyManifest,
    privacy: {
      ...productionReadyManifest.privacy,
      public_tiles: "authenticated_internal",
      tile_service_scope: "authenticated_internal",
      public_tile_tokens: {
        ...productionReadyManifest.privacy.public_tile_tokens,
        source_group_ids: "allowed_authenticated_internal",
        source_label_ids: "allowed_authenticated_internal"
      }
    },
    access_control: { ...productionReadyManifest.access_control, tile_service_auth: "authenticated_internal" },
    publicTileSchema: {
      ...productionReadyManifest.publicTileSchema,
      forbidden_fields: productionReadyManifest.publicTileSchema.forbidden_fields.filter(
        (field) => !["record_id", "group_id", "label_id"].includes(field)
      )
    }
  };
  expect(
    productionEnabled(authenticatedInternalManifest)
  ).toBe(true);
  const authenticatedInternalSourceTileManifest = {
    ...authenticatedInternalManifest,
    source_field_mapping: authenticatedInternalManifest.source_field_mapping.map((entry) => {
      if (["record_id", "groups[]", "labels[]"].includes(entry.manifest_field)) {
        return { ...entry, public_tile_exposure: "authenticated_internal_only" };
      }
      return entry;
    }),
    publicTileSchema: {
      ...authenticatedInternalManifest.publicTileSchema,
      allowed_fields: [
        ...authenticatedInternalManifest.publicTileSchema.allowed_fields,
        "record_id",
        "source_group_id",
        "source_label_id"
      ],
      forbidden_fields: authenticatedInternalManifest.publicTileSchema.forbidden_fields.filter(
        (field) => !["source_group_id", "sourceGroupId", "source_label_id", "sourceLabelId"].includes(field)
      )
    }
  };
  expect(
    productionEnabled(authenticatedInternalSourceTileManifest)
  ).toBe(true);
  expect(
    productionEnabled({
      ...authenticatedInternalSourceTileManifest,
      publicTileSchema: {
        ...authenticatedInternalSourceTileManifest.publicTileSchema,
        allowed_fields: authenticatedInternalSourceTileManifest.publicTileSchema.allowed_fields.filter(
          (field) => field !== "source_group_id"
        )
      }
    })
  ).toBe(false);
  expect(
    productionEnabled({
      ...authenticatedInternalManifest,
      publicTileSchema: { ...authenticatedInternalManifest.publicTileSchema, allowed_fields: undefined }
    })
  ).toBe(false);
  expect(
    productionEnabled({
      ...authenticatedInternalManifest,
      publicTileSchema: {
        ...authenticatedInternalManifest.publicTileSchema,
        allowed_fields: ["record_id", "source_group_id"]
      }
    })
  ).toBe(false);
  expect(
    productionEnabled({
      ...productionReadyManifest,
      privacy: { ...productionReadyManifest.privacy, disclosure_policy_id: "REPLACE_WITH_DISCLOSURE_POLICY_ID" }
    })
  ).toBe(false);
  expect(
    productionEnabled({
      ...productionReadyManifest,
      privacy: { ...productionReadyManifest.privacy, tile_service_scope: "REPLACE_WITH_TILE_SERVICE_SCOPE" }
    })
  ).toBe(false);
  expect(
    productionEnabled({
      ...productionReadyManifest,
      privacy: { ...productionReadyManifest.privacy, public_tiles: "authenticated_detail_tiles" }
    })
  ).toBe(false);
  expect(
    productionEnabled({
      ...productionReadyManifest,
      privacy: {
        ...productionReadyManifest.privacy,
        public_tile_tokens: { ...productionReadyManifest.privacy.public_tile_tokens, group: "source_group_id" }
      }
    })
  ).toBe(false);
  expect(
    productionEnabled({
      ...productionReadyManifest,
      audit: { ...productionReadyManifest.audit, log_redaction: "no_sensitive_values" }
    })
  ).toBe(false);
  expect(
    productionEnabled({
      ...productionReadyManifest,
      cache: { ...productionReadyManifest.cache, public_tile_cacheability: "cache_everything" }
    })
  ).toBe(false);
  expect(
    productionEnabled({
      ...productionReadyManifest,
      access_control: { ...productionReadyManifest.access_control, tile_service_auth: "public-render-safe" }
    })
  ).toBe(false);
  expect(
    productionEnabled({
      ...productionReadyManifest,
      api: { ...productionReadyManifest.api, exports: undefined }
    })
  ).toBe(false);
  expect(
    productionEnabled({
      ...productionReadyManifest,
      api: { ...productionReadyManifest.api, session_access: undefined }
    })
  ).toBe(false);
  expect(
    productionEnabled({
      ...productionReadyManifest,
      search: undefined
    })
  ).toBe(false);
  expect(
    productionEnabled({
      ...productionReadyManifest,
      search: { ...productionReadyManifest.search, record_identifier_patterns: ["REPLACE_WITH_RECORD_IDENTIFIER_REGEX"] }
    })
  ).toBe(false);
  expect(
    productionEnabled({
      ...productionReadyManifest,
      search: { ...productionReadyManifest.search, implemented_targets: ["none"] }
    })
  ).toBe(false);
  expect(
    productionEnabled({
      ...productionReadyManifest,
      search: { ...productionReadyManifest.search, identifier_first: false }
    })
  ).toBe(false);
  expect(
    productionEnabled({
      ...productionReadyManifest,
      access_control: { ...productionReadyManifest.access_control, production_behavior: undefined }
    })
  ).toBe(false);
  expect(
    productionEnabled({
      ...productionReadyManifest,
      publicTileSchema: { ...productionReadyManifest.publicTileSchema, production_behavior: undefined }
    })
  ).toBe(false);
  expect(
    productionEnabled({
      ...productionReadyManifest,
      publicTileSchema: {
        ...productionReadyManifest.publicTileSchema,
        allowed_fields: [...productionReadyManifest.publicTileSchema.allowed_fields, "metadata"]
      }
    })
  ).toBe(false);
  expect(
    productionEnabled({
      ...productionReadyManifest,
      publicTileSchema: {
        ...productionReadyManifest.publicTileSchema,
        allowed_fields: ["tile_point_id", "x", "y", "style_token", "group_token"]
      }
    })
  ).toBe(true);
  expect(
    productionEnabled({
      ...productionReadyManifest,
      source_field_mapping: productionReadyManifest.source_field_mapping.filter(
        (entry) => entry.manifest_field !== "record_id"
      )
    })
  ).toBe(false);
  expect(
    productionEnabled({
      ...productionReadyManifest,
      source_field_mapping: productionReadyManifest.source_field_mapping.map((entry) =>
        entry.manifest_field === "record_id" ? { ...entry, public_tile_exposure: "render_safe" } : entry
      )
    })
  ).toBe(false);
  expect(
    productionEnabled({
      ...productionReadyManifest,
      source_field_mapping: productionReadyManifest.source_field_mapping.map((entry) =>
        entry.manifest_field === "artifacts.embedding_id" ? { ...entry, public_tile_exposure: "opaque_token_only" } : entry
      )
    })
  ).toBe(false);
  expect(
    productionEnabled({
      ...productionReadyManifest,
      source_field_mapping: [
        ...productionReadyManifest.source_field_mapping,
        {
          source_field: "source_record_identifier_duplicate",
          manifest_field: "record_id",
          api_field: "tile",
          public_tile_exposure: "render_safe"
        }
      ]
    })
  ).toBe(false);
  expect(
    productionEnabled({
      ...productionReadyManifest,
      source_field_mapping: productionReadyManifest.source_field_mapping.filter(
        (entry) => entry.manifest_field !== "display_id"
      )
    })
  ).toBe(true);
  expect(
    productionEnabled({
      ...productionReadyManifest,
      source_field_mapping: productionReadyManifest.source_field_mapping.map((entry) =>
        entry.manifest_field === "display_id" ? { ...entry, public_tile_exposure: "render_safe" } : entry
      )
    })
  ).toBe(false);
  expect(
    productionEnabled({
      ...productionReadyManifest,
      artifacts: { ...productionReadyManifest.artifacts, embedding_id: undefined }
    })
  ).toBe(false);
  expect(
    productionEnabled({
      ...productionReadyManifest,
      representation: {
        ...productionReadyManifest.representation,
        aggregate_expansion_api: undefined,
        aggregate_expansion_behavior: undefined
      }
    })
  ).toBe(false);
  expect(
    productionEnabled({
      ...productionReadyManifest,
      representation: {
        ...productionReadyManifest.representation,
        aggregate_expansion_api: undefined,
        aggregate_expansion_behavior: "not_applicable_non_aggregate"
      }
    })
  ).toBe(true);
  expect(
    productionEnabled({
      ...productionReadyManifest,
      count_semantics: undefined
    })
  ).toBe(false);
  expect(
    productionEnabled({
      ...productionReadyManifest,
      count_semantics: [...productionReadyManifest.count_semantics, "cohort_hint"]
    })
  ).toBe(false);
  expect(
    productionEnabled({
      ...productionReadyManifest,
      count_response_shape: [...productionReadyManifest.count_response_shape, "sample_size"]
    })
  ).toBe(false);
  expect(
    productionEnabled({
      ...productionReadyManifest,
      privacy: {
        ...productionReadyManifest.privacy,
        count_disclosure: {
          ...productionReadyManifest.privacy.count_disclosure,
          policy_id: "other-policy"
        }
      }
    })
  ).toBe(false);
  expect(
    productionEnabled({
      ...productionReadyManifest,
      privacy: {
        ...productionReadyManifest.privacy,
        count_disclosure: {
          ...productionReadyManifest.privacy.count_disclosure,
          mode: "approved_exact_internal",
          allowed_exact_count_roles: []
        }
      }
    })
  ).toBe(false);
  expect(
    productionEnabled({
      ...productionReadyManifest,
      privacy: {
        ...productionReadyManifest.privacy,
        count_disclosure: {
          ...productionReadyManifest.privacy.count_disclosure,
          mode: "approved_exact_internal",
          allowed_exact_count_roles: ["authorized_count_reviewer"]
        }
      }
    })
  ).toBe(true);
  expect(
    productionEnabled({
      ...productionReadyManifest,
      groups: []
    })
  ).toBe(false);
  expect(
    productionEnabled({
      ...productionReadyManifest,
      labels: undefined
    })
  ).toBe(false);
  expect(
    productionEnabled({
      ...productionReadyManifest,
      color_modes: undefined
    })
  ).toBe(false);
  expect(
    productionEnabled({
      ...productionReadyManifest,
      groups: [{ id: "eligibility", label: "Eligibility and coverage" }]
    })
  ).toBe(false);
  expect(
    productionEnabled({
      ...productionReadyManifest,
      groups: [{ ...productionReadyManifest.groups[0], kind: "subtopic" }]
    })
  ).toBe(true);
  expect(
    productionEnabled({
      ...productionReadyManifest,
      groups: [{ ...productionReadyManifest.groups[0], kind: "unsupported_group_kind" }]
    })
  ).toBe(false);
  expect(
    productionEnabled({
      ...productionReadyManifest,
      labels: [{ id: "eligibility-label", group_id: "topic:eligibility", label: "Eligibility" }]
    })
  ).toBe(false);
  expect(
    productionEnabled({
      ...productionReadyManifest,
      deployment_gate: { ...productionReadyManifest.deployment_gate, legal_approval: "REPLACE_WITH_LEGAL_APPROVAL_ID" }
    })
  ).toBe(false);
  expect(
    productionEnabled({
      ...productionReadyManifest,
      deployment_gate: { ...productionReadyManifest.deployment_gate, legal_approval: "legal_denied" }
    })
  ).toBe(false);
  expect(
    productionEnabled({
      ...productionReadyManifest,
      retention: { ...productionReadyManifest.retention, logs: "configured_public_status" }
    })
  ).toBe(false);
  expect(
    productionEnabled({
      ...productionReadyManifest,
      retention: { ...productionReadyManifest.retention, exports_period: undefined }
    })
  ).toBe(false);
  const hoverRecord = { id: "MBR-0000001" };
  expect(protectedHoverRecord(hoverRecord, { enabled: true })).toBe(hoverRecord);
  expect(protectedHoverRecord(hoverRecord, { enabled: false })).toBe(null);
  expect(
    protectedCountStateForWorkflows(
      { activeCount: 100, activeCountEstimated: true, activeCountSource: "configured-corpus-count-estimate", corpusCount: 1000 },
      { enabled: false }
    )
  ).toEqual({
    activeCount: null,
    activeCountEstimated: false,
    activeCountSource: "disclosure-disabled",
    corpusCount: null
  });
});

test("sample table opens with focus, empty state, and focus return", async () => {
  const user = userEvent.setup();
  render(<App />);

  const tableButton = await screen.findByRole("button", { name: "Sample table" });
  await user.click(tableButton);

  expect(screen.getByText("Sample Preview")).toBeTruthy();
  expect(screen.getByText("No scoped selection; open a topic, filter, lasso, pin, or document search to preview rows.")).toBeTruthy();
  expect(screen.getByText("No rows for the current selection.")).toBeTruthy();
  expect(document.activeElement?.getAttribute("aria-label")).toBe("Close sample preview");

  await user.click(screen.getByRole("button", { name: "Close sample preview" }));
  await waitFor(() => expect(screen.queryByText("Sample Preview")).toBeNull());
  await waitFor(() => expect(document.activeElement).toBe(tableButton));
});

test("lens presets apply coordinated projection and render settings", async () => {
  const user = userEvent.setup();
  render(<App />);

  await waitFor(() => expect(screen.getAllByText("Ready").length).toBeGreaterThan(0));
  await waitFor(() => expect(canvasArcs.length).toBeGreaterThanOrEqual(2000));
  await user.click(screen.getByRole("button", { name: "View" }));

  const lensGroup = screen.getByRole("group", { name: "Lens" });
  expect(within(lensGroup).getByRole("button", { name: /Ontology/ })).toBeTruthy();
  expect(within(lensGroup).getByRole("button", { name: /Risk/ })).toBeTruthy();
  expect(within(lensGroup).getByRole("button", { name: /Coverage/ })).toBeTruthy();
  expect(within(lensGroup).getByRole("button", { name: /Work/ })).toBeTruthy();
  expect(within(lensGroup).getByRole("button", { name: /FPF/ })).toBeTruthy();

  const ontologyLayer = canvasArcs.slice(-2000);
  const ontologySignature = ontologyLayer.slice(0, 80).map(({ x, y }) => [Math.round(x), Math.round(y)]);
  const arcCountBeforeWorkLens = canvasArcs.length;

  await user.click(within(lensGroup).getByRole("button", { name: /Work/ }));

  await waitFor(() => expect(screen.getAllByText("Work lens applied").length).toBeGreaterThan(0));
  await waitFor(() => expect(canvasArcs.length - arcCountBeforeWorkLens).toBeGreaterThanOrEqual(2000));
  const workLayer = canvasArcs.slice(arcCountBeforeWorkLens, arcCountBeforeWorkLens + 2000);
  const workSignature = workLayer.slice(0, 80).map(({ x, y }) => [Math.round(x), Math.round(y)]);
  expect(workSignature).not.toEqual(ontologySignature);
  expect(screen.getByLabelText("Color by").value).toBe("family");
  expect(screen.getByLabelText("Point Size").value).toBe("1.25");
  expect(screen.getByLabelText("Point Opacity").value).toBe("0.76");
  expect(screen.getByText("work")).toBeTruthy();

  await user.selectOptions(screen.getByLabelText("Color by"), "acuity");
  expect(screen.getByText("Custom")).toBeTruthy();
  expect(within(lensGroup).getByRole("button", { name: "Work" }).getAttribute("aria-pressed")).toBe("false");
});

test("region labels have a keyboard-accessible selection control", async () => {
  const user = userEvent.setup();
  render(<App />);

  await waitFor(() => expect(screen.getAllByText("Ready").length).toBeGreaterThan(0));
  const regionSelect = screen.getByLabelText("Region label");
  const interoperabilityOption = Array.from(regionSelect.options).find((option) => option.textContent === "Interoperability");

  await user.selectOptions(regionSelect, interoperabilityOption.value);

  await waitFor(() => expect(screen.getAllByText("Interoperability selected").length).toBeGreaterThan(0));
  expect(screen.getByRole("heading", { name: "Interoperability" })).toBeTruthy();

  await user.selectOptions(regionSelect, "");

  await waitFor(() => expect(screen.getAllByText("Ready").length).toBeGreaterThan(0));
  expect(screen.queryByRole("heading", { name: "Interoperability" })).toBeNull();
  const scope = screen.getByRole("region", { name: "Selection scope" });
  expect(within(scope).getByText("Overview")).toBeTruthy();
  expect(within(scope).getByText("No scoped selection")).toBeTruthy();
});

test("Escape from the sample table closes without clearing selection", async () => {
  const user = userEvent.setup();
  render(<App />);

  await waitFor(() => expect(screen.getAllByText("Ready").length).toBeGreaterThan(0));
  await user.type(screen.getByLabelText("Search by document/member ID, topic, or family"), "MBR-0000042");
  await user.click(screen.getByRole("button", { name: "Search" }));

  await waitFor(() => expect(screen.getAllByText("MBR-0000042 selected").length).toBeGreaterThan(0));
  const tableButton = screen.getByRole("button", { name: "Sample table" });
  await user.click(tableButton);

  expect(screen.getByText("Sample Preview")).toBeTruthy();
  expect(screen.getByText("Exact synthetic selected document row.")).toBeTruthy();

  await user.keyboard("{Escape}");

  await waitFor(() => expect(screen.queryByText("Sample Preview")).toBeNull());
  expect(screen.getByRole("heading", { name: "MBR-0000042" })).toBeTruthy();
  const scope = screen.getByRole("region", { name: "Selection scope" });
  expect(within(scope).getByText("Document")).toBeTruthy();
  expect(within(scope).getByText("MBR-0000042")).toBeTruthy();
  expect(within(scope).getByText("search result")).toBeTruthy();
  await waitFor(() => expect(document.activeElement).toBe(tableButton));
});

test("document ID search selects a record in the preview", async () => {
  const user = userEvent.setup();
  render(<App />);

  await waitFor(() => expect(screen.getAllByText("Ready").length).toBeGreaterThan(0));
  await user.type(screen.getByLabelText("Search by document/member ID, topic, or family"), "MBR-0000042");
  await user.click(screen.getByRole("button", { name: "Search" }));

  await waitFor(() => expect(screen.getAllByText("MBR-0000042 selected").length).toBeGreaterThan(0));
  expect(screen.getByText("document record")).toBeTruthy();
  expect(screen.getByRole("heading", { name: "MBR-0000042" })).toBeTruthy();
  await user.click(screen.getByRole("button", { name: "Sample table" }));
  expect(screen.getByText("Exact synthetic selected document row.")).toBeTruthy();
  const scope = screen.getByRole("region", { name: "Selection scope" });
  expect(within(scope).getByText("Document")).toBeTruthy();
  expect(within(scope).getByText("MBR-0000042")).toBeTruthy();
  expect(within(scope).getByText("search result")).toBeTruthy();
  expect(within(scope).getByText("synthetic record")).toBeTruthy();
});

test("topic and family searches report finder provenance", async () => {
  const user = userEvent.setup();
  render(<App />);

  await waitFor(() => expect(screen.getAllByText("Ready").length).toBeGreaterThan(0));
  const finder = screen.getByLabelText("Search by document/member ID, topic, or family");
  await user.type(finder, "Ability");
  await user.click(screen.getByRole("button", { name: "Search" }));

  let scope = screen.getByRole("region", { name: "Selection scope" });
  await waitFor(() => expect(within(scope).getByText("Topic")).toBeTruthy());
  expect(within(scope).getByText("Ability layer")).toBeTruthy();
  expect(within(scope).getByText("search result")).toBeTruthy();

  await user.clear(finder);
  await user.type(finder, "FPF");
  await user.click(screen.getByRole("button", { name: "Search" }));

  scope = screen.getByRole("region", { name: "Selection scope" });
  await waitFor(() => expect(within(scope).getByText("Family")).toBeTruthy());
  expect(within(scope).getByText("FPF")).toBeTruthy();
  expect(within(scope).getByText("search result")).toBeTruthy();
});

test("unsupported searches clear group-scoped selections", async () => {
  const user = userEvent.setup();
  render(<App />);

  await waitFor(() => expect(screen.getAllByText("Ready").length).toBeGreaterThan(0));
  const finder = screen.getByLabelText("Search by document/member ID, topic, or family");
  await user.type(finder, "Ability");
  await user.click(screen.getByRole("button", { name: "Search" }));

  await waitFor(() => expect(screen.getByRole("heading", { name: "Ability layer" })).toBeTruthy());

  await user.clear(finder);
  await user.type(finder, "show social drivers near network");
  await user.click(screen.getByRole("button", { name: "Search" }));

  await waitFor(() =>
    expect(screen.getAllByText(/No ID, topic, or family match for "show social drivers near network"; selection cleared/).length).toBeGreaterThan(0)
  );
  expect(screen.queryByRole("heading", { name: "Ability layer" })).toBeNull();
  const scope = screen.getByRole("region", { name: "Selection scope" });
  expect(within(scope).getByText("Overview")).toBeTruthy();
  expect(within(scope).getByText("No scoped selection")).toBeTruthy();
  expect(within(scope).getByText("corpus total")).toBeTruthy();
});

test("unsupported searches clear stale selection state", async () => {
  const user = userEvent.setup();
  render(<App />);

  await waitFor(() => expect(screen.getAllByText("Ready").length).toBeGreaterThan(0));
  const finder = screen.getByLabelText("Search by document/member ID, topic, or family");
  await user.type(finder, "MBR-0000042");
  await user.click(screen.getByRole("button", { name: "Search" }));

  await waitFor(() => expect(screen.getByRole("heading", { name: "MBR-0000042" })).toBeTruthy());

  await user.clear(finder);
  await user.type(finder, "show social drivers near network");
  await user.click(screen.getByRole("button", { name: "Search" }));

  await waitFor(() =>
    expect(screen.getAllByText(/No ID, topic, or family match for "show social drivers near network"; selection cleared/).length).toBeGreaterThan(0)
  );
  expect(screen.queryByRole("heading", { name: "MBR-0000042" })).toBeNull();
  const scope = screen.getByRole("region", { name: "Selection scope" });
  expect(within(scope).getByText("Overview")).toBeTruthy();
  expect(within(scope).getByText("No scoped selection")).toBeTruthy();
  expect(within(scope).getByText("corpus total")).toBeTruthy();
});

test("FPF layer selection updates scope evidence and table rows", async () => {
  const user = userEvent.setup();
  render(<App />);

  await waitFor(() => expect(screen.getAllByText("Ready").length).toBeGreaterThan(0));

  await user.click(screen.getByText("Layer map"));
  await user.click(screen.getByRole("button", { name: /Promise \/ Ability \/ Performance \/ Evidence/ }));

  const scope = screen.getByRole("region", { name: "Selection scope" });
  expect(within(scope).getByText("Family")).toBeTruthy();
  expect(within(scope).getByText("FPF")).toBeTruthy();
  expect(within(scope).getByText("FPF layer")).toBeTruthy();
  expect(within(scope).getByText("configured corpus estimate")).toBeTruthy();

  await user.click(screen.getByRole("button", { name: "Sample table" }));
  expect(screen.getByText("Sample Preview")).toBeTruthy();
  expect(screen.getByText("Up to 12 matching synthetic preview rows; corpus counts remain estimates.")).toBeTruthy();
  expect(within(screen.getByRole("table")).getAllByText("FPF").length).toBeGreaterThan(0);
});
