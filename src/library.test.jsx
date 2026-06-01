/* @vitest-environment jsdom */
import React from "react";
import { readFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { afterEach, beforeEach, expect, test, vi } from "vitest";
import { cleanup, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { OntologyAtlas } from "./library.jsx";
import { createSyntheticDemoAdapter } from "./adapters.js";
import { generateAtlasData } from "./memberAtlas.js";
import {
  authorizedSessionAccess,
  productionReadyManifest,
  unauthorizedSessionAccess
} from "./atlasTestManifests.js";

const here = dirname(fileURLToPath(import.meta.url));
const readRepoFile = (relative) => readFileSync(resolve(here, "..", relative), "utf8");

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

function spyAdapterFrom(base, overrides = {}) {
  const adapter = { ...base, ...overrides };
  return {
    adapter: {
      ...adapter,
      loadManifest: vi.fn(adapter.loadManifest),
      getSessionAccess: vi.fn(adapter.getSessionAccess),
      search: vi.fn(adapter.search)
    }
  };
}

test("OntologyAtlas consumes the adapter: loadManifest and getSessionAccess run on mount", async () => {
  const { adapter } = spyAdapterFrom(createSyntheticDemoAdapter());
  render(<OntologyAtlas adapter={adapter} />);

  await waitFor(() => expect(adapter.loadManifest).toHaveBeenCalled());
  await waitFor(() => expect(adapter.getSessionAccess).toHaveBeenCalled());
});

test("OntologyAtlas routes the finder query through adapter.search and emits onEvent", async () => {
  const user = userEvent.setup();
  const events = [];
  const { adapter } = spyAdapterFrom(createSyntheticDemoAdapter());
  render(<OntologyAtlas adapter={adapter} onEvent={(event) => events.push(event.type)} />);

  await waitFor(() => expect(screen.getAllByText("Ready").length).toBeGreaterThan(0));
  await user.type(screen.getByLabelText("Search by document/member ID, topic, or family"), "MBR-0000042");
  await user.click(screen.getByRole("button", { name: "Search" }));

  await waitFor(() => expect(adapter.search).toHaveBeenCalledWith({ query: "MBR-0000042" }));
  expect(events).toContain("search");
});

test("sessionAccess prop measurably changes protected-workflow gating", async () => {
  const user = userEvent.setup();
  const productionAdapter = (sessionAccess) => ({
    ...createSyntheticDemoAdapter(),
    loadManifest: async () => productionReadyManifest,
    getSessionAccess: async () => sessionAccess,
    loadPointTile: async () => ({ points: [{ x: 0, y: 0 }, { x: 12, y: 8 }, { x: -7, y: 5 }] })
  });

  // Unauthorized live session → table workflow fails closed.
  const blocked = render(<OntologyAtlas adapter={productionAdapter(unauthorizedSessionAccess)} />);
  await waitFor(() => expect(screen.getAllByText("Ready").length).toBeGreaterThan(0));
  await user.click(screen.getByRole("button", { name: "Sample table" }));
  expect(screen.queryByText("Sample Preview")).toBeNull();
  blocked.unmount();
  cleanup();

  // Authorized live session → the same workflow is enabled.
  render(<OntologyAtlas adapter={productionAdapter(authorizedSessionAccess)} />);
  await waitFor(() => expect(screen.getAllByText("Ready").length).toBeGreaterThan(0));
  await user.click(screen.getByRole("button", { name: "Sample table" }));
  await waitFor(() => expect(screen.getByText("Sample Preview")).toBeTruthy());
});

test("library build config emits the documented styles.css artifact", () => {
  const viteLibConfig = readRepoFile("vite.lib.config.js");
  expect(viteLibConfig).toMatch(/endsWith\("\.css"\)/);
  expect(viteLibConfig).toContain('"styles.css"');

  const packageJson = JSON.parse(readRepoFile("package.json"));
  expect(packageJson.exports["./styles.css"]).toBe("./dist/styles.css");
  expect(packageJson.scripts["build:lib"]).toContain("test -f dist/styles.css");
});

test("public types document the OntologyAtlas adoption props", () => {
  const declarations = readRepoFile("src/index.d.ts");
  ["OntologyAtlasProps", "uiPreset", "initialView", "onEvent", "AtlasEvent"].forEach((token) => {
    expect(declarations).toContain(token);
  });
});
