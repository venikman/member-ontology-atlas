import assert from "node:assert/strict";
import test from "node:test";
import {
  ATLAS_SAMPLE_SIZE,
  ATLAS_VIEW_MODES,
  ONTOLOGY_CLUSTERS,
  TOTAL_DOCUMENTS,
  coordinateForMember,
  embeddingVectorForMember,
  findFamily,
  findClusterIndex,
  generateAtlasData,
  makeMemberRecord,
  makeSampleMemberRecord,
  memberIdFromIndex,
  parseMemberId,
  projectMemberCoordinates
} from "./memberAtlas.js";

test("member IDs round trip across the 68 million document corpus", () => {
  assert.equal(TOTAL_DOCUMENTS, 68_000_000);
  assert.equal(ATLAS_SAMPLE_SIZE, 1_000_000);
  assert.equal(memberIdFromIndex(0), "MBR-0000001");
  assert.equal(memberIdFromIndex(999_999), "MBR-1000000");
  assert.equal(memberIdFromIndex(TOTAL_DOCUMENTS - 1), "MBR-68000000");
  assert.equal(parseMemberId("MBR-0000001"), 0);
  assert.equal(parseMemberId("mbr1000000"), 999_999);
  assert.equal(parseMemberId("DOC-68000000"), TOTAL_DOCUMENTS - 1);
  assert.equal(parseMemberId("MBR-68000001"), null);
});

test("atlas data generation is deterministic and counted", () => {
  const data = generateAtlasData(10_000);
  assert.equal(data.count, 10_000);
  assert.equal(data.sampleCount, 10_000);
  assert.equal(data.corpusCount, TOTAL_DOCUMENTS);
  assert.equal(data.docIndex.length, 10_000);
  assert.equal(data.x.length, 10_000);
  assert.equal(data.y.length, 10_000);
  assert.equal(data.cluster.length, 10_000);
  assert.equal(
    Array.from(data.clusterCounts).reduce((sum, value) => sum + value, 0),
    10_000
  );
  assert.equal(
    Array.from(data.clusterCorpusCounts).reduce((sum, value) => sum + value, 0),
    TOTAL_DOCUMENTS
  );
  assert.ok(data.spatialIndex.cellX.length > 0);
  assert.ok(data.spatialIndex.indexes.length > 0);
  assert.ok(data.spatialIndexes.claims.cellX.length > 0);
  assert.ok(data.spatialIndexes.claims.indexes.length > 0);
  assert.ok(data.spatialIndexes.coverage.cellX.length > 0);
  assert.ok(data.spatialIndexes.coverage.indexes.length > 0);
  assert.ok(data.spatialIndexes.work.cellX.length > 0);
  assert.ok(data.spatialIndexes.work.indexes.length > 0);
  assert.ok(data.spatialIndexes.fpf.cellX.length > 0);
  assert.ok(data.spatialIndexes.fpf.indexes.length > 0);
  assert.deepEqual(Object.keys(data.spatialIndexes), ATLAS_VIEW_MODES);
  assert.equal(data.visibleIndexes.length, 10_000);
  assert.equal(
    data.indexesByCluster.reduce((sum, indexes) => sum + indexes.length, 0),
    10_000
  );
  assert.equal(
    Object.values(data.indexesByFamily).reduce((sum, indexes) => sum + indexes.length, 0),
    10_000
  );
  assert.ok(data.boundsByMode.ontology.minX < data.boundsByMode.ontology.maxX);
  assert.deepEqual(coordinateForMember(12345), coordinateForMember(12345));
});

test("sparse atlas samples keep family bounds finite", () => {
  const data = generateAtlasData(1);
  for (const familyBoundsByMode of Object.values(data.familyBoundsByMode)) {
    for (const bounds of Object.values(familyBoundsByMode)) {
      assert.ok(Object.values(bounds).every(Number.isFinite));
      assert.ok(bounds.minX <= bounds.maxX);
      assert.ok(bounds.minY <= bounds.maxY);
    }
  }
});

test("member records stay inside the declared ontology", () => {
  const record = makeMemberRecord(424242);
  assert.match(record.id, /^MBR-\d{7}$/);
  assert.equal(record.recordId, record.id);
  assert.equal(record.displayId, record.id);
  assert.equal(record.recordKind, "synthetic-document");
  assert.equal(record.memberId, null);
  assert.equal(record.inInteractiveSample, false);
  assert.equal(record.sourceKind, "synthetic-generated-document");
  assert.equal(record.detailSource, "local-synthetic-generator");
  assert.equal(record.projectionSource, "hash-derived-demo-feature-vector");
  assert.ok(record.clusterIndex >= 0);
  assert.ok(record.clusterIndex < ONTOLOGY_CLUSTERS.length);
  assert.ok(record.acuity >= 20 && record.acuity <= 100);
  assert.ok(record.continuity >= 25 && record.continuity <= 100);
  assert.ok(record.terms.length > 0);
});

test("sample records preserve corpus provenance and sample membership", () => {
  const data = generateAtlasData(10);
  const record = makeSampleMemberRecord(data, 4);
  assert.equal(record.sampleIndex, 4);
  assert.equal(record.inInteractiveSample, true);
  assert.equal(record.recordKind, "synthetic-document");
  assert.equal(record.sourceKind, "synthetic-generated-document");
  assert.equal(record.detailSource, "local-synthetic-generator");
  assert.equal(record.projectionSource, "hash-derived-demo-feature-vector");
  assert.equal(record.index, data.docIndex[4]);
  assert.equal(data.cellSize, 9);
});

test("ontology search resolves labels, terms, and FPF layer names", () => {
  assert.equal(ONTOLOGY_CLUSTERS[findClusterIndex("FHIR")].key, "interoperability");
  assert.equal(ONTOLOGY_CLUSTERS[findClusterIndex("Promise")].key, "promise");
  assert.equal(ONTOLOGY_CLUSTERS[findClusterIndex("Evidence layer")].key, "evidence");
  assert.equal(ONTOLOGY_CLUSTERS[findClusterIndex("care gap")].key, "care-gaps");
  assert.equal(ONTOLOGY_CLUSTERS[findClusterIndex("social driver")].key, "social-drivers");
  assert.equal(findClusterIndex("plan"), null);
  assert.equal(findClusterIndex("support"), null);
  assert.equal(findClusterIndex("action"), null);
  assert.equal(findClusterIndex("Thing"), -1);
  assert.equal(findClusterIndex("work"), -1);
  assert.equal(findClusterIndex("evidence"), -1);
  assert.equal(findFamily("FPF"), "FPF");
  assert.equal(findFamily("work"), "Work");
  assert.equal(findFamily("evidence"), "Evidence");
  assert.equal(findFamily("evidence family"), "Evidence");
  assert.equal(findFamily("spec"), "Specification");
  assert.equal(findFamily("Promise / Ability / Performance / Evidence"), "FPF");
  assert.equal(findFamily("Promise, Ability, and Performance Evidence"), "FPF");
  assert.equal(findFamily("framework"), null);
});

test("alternate lens projections are deterministic", () => {
  const data = generateAtlasData(100);
  const point = {
    x: data.x[42],
    y: data.y[42],
    clusterIndex: data.cluster[42],
    acuity: data.acuity[42],
    continuity: data.continuity[42]
  };
  assert.deepEqual(projectMemberCoordinates(point, "claims"), projectMemberCoordinates(point, "claims"));
  assert.deepEqual(projectMemberCoordinates(point, "coverage"), projectMemberCoordinates(point, "coverage"));
  assert.deepEqual(projectMemberCoordinates(point, "work"), projectMemberCoordinates(point, "work"));
  assert.deepEqual(projectMemberCoordinates(point, "fpf"), projectMemberCoordinates(point, "fpf"));
  assert.notDeepEqual(projectMemberCoordinates(point, "coverage"), projectMemberCoordinates(point, "work"));
});

test("member projection is based on deterministic embedding vectors", () => {
  const vector = embeddingVectorForMember(42);
  assert.equal(vector.length, 8);
  assert.deepEqual(vector, embeddingVectorForMember(42));
  assert.ok(Array.from(vector).every((value) => value >= 0 && value <= 1));
});
