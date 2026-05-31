import { buildAtlasManifest, assertAtlasCountResponse, assertPublicTilePayload } from "./atlasManifest.js";
import { resolveAtlasLookup } from "./atlasLookup.js";

async function readJson(response) {
  if (!response.ok) {
    throw new Error(`Atlas adapter request failed: ${response.status}`);
  }
  return response.json();
}

function joinUrl(baseUrl, path) {
  return `${String(baseUrl).replace(/\/+$/u, "")}/${String(path).replace(/^\/+/u, "")}`;
}

function withQuery(url, params) {
  const next = new URL(url, "http://atlas.local");
  Object.entries(params ?? {}).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== "") {
      next.searchParams.set(key, String(value));
    }
  });
  return url.startsWith("http") ? next.toString() : `${next.pathname}${next.search}`;
}

function readRequiredId(request, snakeKey, camelKey, label) {
  const value = request?.[snakeKey] ?? request?.[camelKey];
  if (typeof value !== "string" || value.trim() === "") {
    throw new Error(`${label} requires ${snakeKey} or ${camelKey}`);
  }
  return value;
}

export function createSyntheticDemoAdapter(options = {}) {
  const manifest = buildAtlasManifest(options.manifestOptions ?? {});
  const adapter = {
    async loadManifest() {
      return manifest;
    },
    async getSessionAccess() {
      return {
        auth_state: "none_synthetic_local_only",
        authorization_state: "not_production",
        detail_table_lasso_export_auth: "required_for_production"
      };
    },
    async loadDensityTile() {
      return { atlas_version: manifest.atlas_version, points: [] };
    },
    async loadPointTile() {
      return { atlas_version: manifest.atlas_version, points: [] };
    },
    async loadLabelTile() {
      return { atlas_version: manifest.atlas_version, labels: manifest.labels };
    },
    async search({ query }) {
      return resolveAtlasLookup(query, manifest);
    },
    async getRecord() {
      throw new Error("Synthetic demo adapter does not expose production record detail");
    },
    async getRecordsBatch() {
      return { atlas_version: manifest.atlas_version, records: [] };
    },
    async getTable() {
      return { atlas_version: manifest.atlas_version, rows: [], count: manifest.counts.interactiveSample };
    },
    async refineLasso() {
      return { atlas_version: manifest.atlas_version, count: manifest.counts.interactiveSample, rows: [] };
    },
    async createExport() {
      return {
        atlas_version: manifest.atlas_version,
        export_id: "synthetic_demo_manifest_export",
        status: "ready",
        format: "json",
        disclosure_policy_id: manifest.disclosure_policy_id,
        count: manifest.counts.interactiveSample,
        download_url: null,
        audit_event_id: "synthetic_demo_local_only"
      };
    },
    async getExportStatus(request = {}) {
      return adapter.createExport(request);
    }
  };
  return adapter;
}

export function createHttpAtlasAdapter({ baseUrl, atlasVersion, fetchImpl = globalThis.fetch }) {
  if (!baseUrl) {
    throw new Error("createHttpAtlasAdapter requires baseUrl");
  }
  if (!atlasVersion) {
    throw new Error("createHttpAtlasAdapter requires atlasVersion");
  }
  if (!fetchImpl) {
    throw new Error("createHttpAtlasAdapter requires fetch");
  }
  const prefix = joinUrl(baseUrl, atlasVersion);
  let manifestPromise = null;
  const loadManifest = async () => {
    manifestPromise ??= fetchImpl(joinUrl(prefix, "manifest")).then(readJson);
    return manifestPromise;
  };
  const postJson = async (path, body) =>
    readJson(
      await fetchImpl(joinUrl(prefix, path), {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify(body ?? {})
      })
    );

  return {
    loadManifest,
    async getSessionAccess() {
      return readJson(await fetchImpl(joinUrl(prefix, "session-access")));
    },
    async loadDensityTile(request) {
      return readJson(await fetchImpl(joinUrl(prefix, `tiles/density/${request.z}/${request.x}/${request.y}`)));
    },
    async loadPointTile(request) {
      const manifest = await loadManifest();
      const payload = await readJson(await fetchImpl(joinUrl(prefix, `tiles/points/${request.z}/${request.x}/${request.y}`)));
      assertPublicTilePayload(payload.points ?? payload, manifest);
      return payload;
    },
    async loadLabelTile(request) {
      return readJson(await fetchImpl(joinUrl(prefix, `tiles/labels/${request.z}/${request.x}/${request.y}`)));
    },
    async search(request) {
      return readJson(await fetchImpl(withQuery(joinUrl(prefix, "search"), { q: request.query, mode: request.mode })));
    },
    async getRecord(request) {
      const recordId = readRequiredId(request, "record_id", "recordId", "getRecord");
      return readJson(await fetchImpl(joinUrl(prefix, `records/${encodeURIComponent(recordId)}`)));
    },
    async getRecordsBatch(request) {
      return postJson("records:batch", request);
    },
    async getTable(request) {
      const manifest = await loadManifest();
      const result = await postJson("table", request);
      if (result.count) {
        assertAtlasCountResponse(result.count, manifest);
      }
      return result;
    },
    async refineLasso(request) {
      const manifest = await loadManifest();
      const result = await postJson("lasso", request);
      if (result.count) {
        assertAtlasCountResponse(result.count, manifest);
      }
      return result;
    },
    async createExport(request) {
      const manifest = await loadManifest();
      const result = await postJson("exports", request);
      if (result.count) {
        assertAtlasCountResponse(result.count, manifest);
      }
      return result;
    },
    async getExportStatus(request) {
      const exportId = encodeURIComponent(readRequiredId(request, "export_id", "exportId", "getExportStatus"));
      const manifest = await loadManifest();
      const result = await readJson(await fetchImpl(joinUrl(prefix, `exports/${exportId}`)));
      if (result.count) {
        assertAtlasCountResponse(result.count, manifest);
      }
      return result;
    }
  };
}
