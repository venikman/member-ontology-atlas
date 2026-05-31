import assert from "node:assert/strict";
import test from "node:test";
import { createHttpAtlasAdapter } from "./adapters.js";

function makeResponse(payload, ok = true) {
  return {
    ok,
    status: ok ? 200 : 500,
    async json() {
      return payload;
    }
  };
}

test("HTTP adapter rejects missing required record and export identifiers", async () => {
  let calls = 0;
  const adapter = createHttpAtlasAdapter({
    baseUrl: "/api/atlas",
    atlasVersion: "atlas_test",
    fetchImpl: async () => {
      calls += 1;
      return makeResponse({});
    }
  });

  await assert.rejects(() => adapter.getRecord({}), /getRecord requires record_id or recordId/u);
  await assert.rejects(() => adapter.getExportStatus({}), /getExportStatus requires export_id or exportId/u);
  assert.equal(calls, 0);
});

test("HTTP adapter encodes required record and export identifiers", async () => {
  const calls = [];
  const adapter = createHttpAtlasAdapter({
    baseUrl: "/api/atlas",
    atlasVersion: "atlas_test",
    fetchImpl: async (url) => {
      calls.push(url);
      if (String(url).endsWith("/manifest")) {
        return makeResponse({
          count_response_shape: ["value", "source", "method", "disclosure_policy_id", "privacy_transform", "exactness_scope"]
        });
      }
      return makeResponse({});
    }
  });

  await adapter.getRecord({ recordId: "DOC 123" });
  await adapter.getExportStatus({ export_id: "export 456" });

  assert.equal(calls[0], "/api/atlas/atlas_test/records/DOC%20123");
  assert.equal(calls[1], "/api/atlas/atlas_test/manifest");
  assert.equal(calls[2], "/api/atlas/atlas_test/exports/export%20456");
});
