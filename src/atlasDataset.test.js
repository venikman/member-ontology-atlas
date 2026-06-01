import assert from "node:assert/strict";
import test from "node:test";
import {
  ONTOLOGY_CLUSTERS,
  ATLAS_VIEW_MODES,
  FILTER_KEYS,
  resolveAtlasClusters,
  buildAtlasDataFromPoints,
  projectMemberCoordinates
} from "./memberAtlas.js";
import { buildAtlasManifest } from "./atlasManifest.js";

const realManifest = {
  sourceKind: "production",
  groups: [
    { group_id: "family:clinical", kind: "family", label: "Clinical" },
    { group_id: "topic:members", kind: "topic", label: "Members", color: "#123456", search_terms: ["member"] },
    { group_id: "topic:chunks", kind: "topic" }
  ],
  labels: [{ target_group_id: "topic:chunks", short_map_label: "Doc chunks" }]
};

test("resolveAtlasClusters falls back to the synthetic constant by identity", () => {
  assert.equal(resolveAtlasClusters(null), ONTOLOGY_CLUSTERS);
  assert.equal(resolveAtlasClusters(buildAtlasManifest({})), ONTOLOGY_CLUSTERS);
  assert.equal(resolveAtlasClusters({ sourceKind: "production" }), ONTOLOGY_CLUSTERS);
  assert.equal(resolveAtlasClusters({ sourceKind: "production", groups: [] }), ONTOLOGY_CLUSTERS);
});

test("resolveAtlasClusters derives descriptors from a real manifest (tolerant of partial fields)", () => {
  const clusters = resolveAtlasClusters(realManifest);
  assert.equal(clusters.length, 2, "drops the family group, keeps point-level groups");
  assert.deepEqual(
    clusters.map((cluster) => cluster.key),
    ["topic:members", "topic:chunks"]
  );
  assert.equal(clusters[0].label, "Members");
  assert.equal(clusters[0].color, "#123456");
  assert.deepEqual(clusters[0].terms, ["member"]);
  // Missing label -> manifest labels[]; missing color -> palette fallback.
  assert.equal(clusters[1].label, "Doc chunks");
  assert.equal(typeof clusters[1].color, "string");
  assert.ok(clusters[1].color.startsWith("#"));
  // Fresh objects, not the shared constant.
  assert.notEqual(clusters, ONTOLOGY_CLUSTERS);
});

test("buildAtlasDataFromPoints assigns clusters across mixed point shapes", () => {
  const clusters = resolveAtlasClusters(realManifest);
  const points = [
    { x: 0, y: 0, group_token: "topic:members" },
    [10, 10, "topic:chunks"],
    { lng: 5, lat: 5, group_id: "topic:members" },
    { x: 2, y: 2, cluster: 1 },
    { x: 3, y: 3, group: "unknown-token" }
  ];
  const data = buildAtlasDataFromPoints(points, { clusters });
  assert.equal(data.count, 5);
  assert.equal(data.cluster.length, 5);
  assert.deepEqual([...data.cluster], [0, 1, 0, 1, 0]);
  assert.equal(data.clusterCounts[0], 3);
  assert.equal(data.clusterCounts[1], 2);
  assert.deepEqual([...data.indexesByCluster[0]], [0, 2, 4]);
  assert.deepEqual([...data.indexesByCluster[1]], [1, 3]);
  assert.equal(data.source, "adapter");

  // Public render-safe tiles carry opaque group tokens; when the manifest group
  // declares its token, points map to that cluster instead of collapsing to 0.
  const tokenClusters = resolveAtlasClusters({
    sourceKind: "production",
    groups: [
      { group_id: "g:a", kind: "topic", label: "A", group_token: "rtok_aaa" },
      { group_id: "g:b", kind: "topic", label: "B", group_token: "rtok_bbb" }
    ]
  });
  const tokenData = buildAtlasDataFromPoints(
    [
      { x: 0, y: 0, group_token: "rtok_bbb" },
      { x: 1, y: 1, group_token: "rtok_aaa" }
    ],
    { clusters: tokenClusters }
  );
  assert.deepEqual([...tokenData.cluster], [1, 0], "opaque render tokens map to the declaring group");
});

test("buildAtlasDataFromPoints rescales arbitrary coordinate ranges into the world span", () => {
  const clusters = resolveAtlasClusters(realManifest);
  const points = [
    { x: 0, y: 0, group_token: "topic:members" },
    { x: 10000, y: 8000, group_token: "topic:members" },
    { x: 5000, y: 4000, group_token: "topic:chunks" }
  ];
  const data = buildAtlasDataFromPoints(points, { clusters });
  for (const value of data.x) {
    assert.ok(Math.abs(value) <= 300.5, `x within world span, got ${value}`);
  }
  for (const value of data.y) {
    assert.ok(Math.abs(value) <= 300.5, `y within world span, got ${value}`);
  }
  // Aspect preserved: the wider axis fills the full span.
  const spanX = Math.max(...data.x) - Math.min(...data.x);
  assert.ok(spanX > 590 && spanX <= 600.001, `wider axis fills span, got ${spanX}`);
});

test("buildAtlasDataFromPoints produces the full renderer struct-of-arrays", () => {
  const clusters = resolveAtlasClusters(realManifest);
  const data = buildAtlasDataFromPoints(
    [
      { x: 1, y: 1, group_token: "topic:members" },
      { x: 2, y: 2, group_token: "topic:chunks" }
    ],
    { clusters }
  );
  for (const mode of ATLAS_VIEW_MODES) {
    assert.ok(data.boundsByMode[mode], `boundsByMode.${mode}`);
    assert.ok(data.spatialIndexes[mode], `spatialIndexes.${mode}`);
    assert.ok(data.familyBoundsByMode[mode], `familyBoundsByMode.${mode}`);
  }
  assert.ok(data.spatialIndex.cellX instanceof Int32Array);
  assert.ok(data.spatialIndex.offsets instanceof Uint32Array);
  assert.ok(data.spatialIndex.indexes instanceof Uint32Array);
  assert.equal(data.cellSize, 9);
  for (const key of FILTER_KEYS) {
    assert.ok(key in data.filterCounts, `filterCounts.${key}`);
  }
  assert.equal(data.docIndex.length, 2);
  assert.equal(data.visibleIndexes.length, 2);
});

test("buildAtlasDataFromPoints scales counts to a declared corpus total", () => {
  const clusters = resolveAtlasClusters(realManifest);
  const points = Array.from({ length: 10 }, (_, i) => ({
    x: i,
    y: i,
    group_token: i % 2 === 0 ? "topic:members" : "topic:chunks"
  }));
  const data = buildAtlasDataFromPoints(points, { clusters, corpusCount: 1000 });
  assert.equal(data.corpusCount, 1000);
  assert.equal(data.corpusScale, 100);
  const totalCorpus = [...data.clusterCorpusCounts].reduce((sum, value) => sum + value, 0);
  assert.ok(Math.abs(totalCorpus - 1000) <= 1, `corpus counts sum ~ 1000, got ${totalCorpus}`);
});

test("buildAtlasDataFromPoints attaches centroids without mutating the synthetic constant", () => {
  const clusters = resolveAtlasClusters(realManifest);
  buildAtlasDataFromPoints(
    [
      { x: 100, y: 100, group_token: "topic:members" },
      { x: 100, y: 100, group_token: "topic:members" }
    ],
    { clusters }
  );
  assert.ok(Number.isFinite(clusters[0].cx) && Number.isFinite(clusters[0].cy));

  const eligibilityCx = ONTOLOGY_CLUSTERS[0].cx;
  const eligibilityCy = ONTOLOGY_CLUSTERS[0].cy;
  buildAtlasDataFromPoints([{ x: 9, y: 9, cluster: 0 }], { clusters: ONTOLOGY_CLUSTERS });
  assert.equal(ONTOLOGY_CLUSTERS[0].cx, eligibilityCx, "synthetic constant must not be mutated");
  assert.equal(ONTOLOGY_CLUSTERS[0].cy, eligibilityCy);
});

test("projectMemberCoordinates falls back to identity for out-of-range clusters", () => {
  // Adapter data can have more groups than the synthetic taxonomy; the lens
  // projectors must not throw when handed a cluster index past its end.
  const farIndex = ONTOLOGY_CLUSTERS.length + 50;
  for (const mode of ["coverage", "work", "fpf"]) {
    assert.deepEqual(
      projectMemberCoordinates({ x: 12, y: -7, clusterIndex: farIndex, acuity: 58, continuity: 62 }, mode),
      { x: 12, y: -7 },
      `${mode} returns identity for an out-of-range cluster`
    );
  }
  // In-range indices still project (no behavior change for synthetic data).
  const inRange = projectMemberCoordinates({ x: 12, y: -7, clusterIndex: 0, acuity: 58, continuity: 62 }, "coverage");
  assert.ok(Number.isFinite(inRange.x) && Number.isFinite(inRange.y));
});

test("buildAtlasDataFromPoints is empty-safe and defaults to the synthetic clusters", () => {
  const empty = buildAtlasDataFromPoints([], { clusters: resolveAtlasClusters(realManifest) });
  assert.equal(empty.count, 0);
  assert.equal(empty.x.length, 0);
  assert.equal(empty.clusterCounts.length, 2);
  assert.ok(empty.boundsByMode.ontology, "finalizeBounds fallback keeps a usable camera box");

  const defaulted = buildAtlasDataFromPoints([{ x: 0, y: 0, cluster: 0 }]);
  assert.equal(defaulted.count, 1);
  assert.equal(defaulted.clusterCounts.length, ONTOLOGY_CLUSTERS.length);
});
