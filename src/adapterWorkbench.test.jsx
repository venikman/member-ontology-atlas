/* @vitest-environment jsdom */
import React from "react";
import { afterEach, beforeEach, expect, test, vi } from "vitest";
import { cleanup, render, screen, waitFor } from "@testing-library/react";
import { OntologyAtlas } from "./library.jsx";
import { createSyntheticDemoAdapter } from "./adapters.js";
import { generateAtlasData } from "./memberAtlas.js";

function mockCanvasContext() {
  return {
    setTransform: vi.fn(),
    fillRect: vi.fn(),
    clearRect: vi.fn(),
    beginPath: vi.fn(),
    arc: vi.fn(),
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

// A production-shaped adapter whose render-safe point tile carries real
// coordinates + group tokens, and whose manifest declares its own taxonomy.
function createRealAdapter() {
  const manifest = {
    atlas_version: "test_v1",
    sourceKind: "production",
    counts: { corpus: 5000 },
    groups: [
      { group_id: "g:members", kind: "topic", label: "Members", color: "#112233", search_terms: ["member"] },
      { group_id: "g:chunks", kind: "topic", label: "Document chunks", color: "#445566", search_terms: ["chunk"] }
    ],
    labels: [],
    color_modes: [{ id: "ontology", label: "Ontology" }]
  };
  return {
    async loadManifest() {
      return manifest;
    },
    async getSessionAccess() {
      return {
        auth_state: "authenticated",
        authorization_state: "authorized",
        detail_table_lasso_export_auth: "authorized"
      };
    },
    async loadPointTile() {
      return {
        points: [
          { x: 0, y: 0, group_token: "g:members" },
          { x: 1200, y: 640, group_token: "g:members" },
          { x: -800, y: 1500, group_token: "g:chunks" }
        ]
      };
    },
    async loadDensityTile() {
      return { points: [] };
    },
    async loadLabelTile() {
      return { labels: [] };
    },
    async search() {
      return { type: "none" };
    },
    async getRecord() {
      return {};
    },
    async getRecordsBatch() {
      return { records: [] };
    },
    async getTable() {
      return { rows: [] };
    },
    async refineLasso() {
      return { rows: [] };
    },
    async createExport() {
      return {};
    },
    async getExportStatus() {
      return {};
    }
  };
}

test("workbench renders a real adapter's taxonomy, not the synthetic one", async () => {
  render(<OntologyAtlas adapter={createRealAdapter()} branding={{ name: "Acme Atlas" }} />);

  // The region-label control reflects the adapter manifest's groups...
  await waitFor(
    () => {
      expect(screen.getByRole("option", { name: "Members" })).toBeTruthy();
      expect(screen.getByRole("option", { name: "Document chunks" })).toBeTruthy();
    },
    { timeout: 4000 }
  );

  // ...and the built-in synthetic taxonomy is gone once adapter data loads.
  expect(screen.queryByRole("option", { name: "Eligibility and coverage" })).toBeNull();
});

test("workbench still renders the built-in taxonomy for the synthetic demo adapter", async () => {
  render(<OntologyAtlas adapter={createSyntheticDemoAdapter()} />);

  await waitFor(
    () => expect(screen.getByRole("option", { name: "Eligibility and coverage" })).toBeTruthy(),
    { timeout: 4000 }
  );
  expect(screen.queryByRole("option", { name: "Members" })).toBeNull();
});
