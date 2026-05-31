import { generateAtlasData } from "./memberAtlas.js";

function addBuffer(buffers, seen, buffer) {
  if (buffer && !seen.has(buffer)) {
    seen.add(buffer);
    buffers.push(buffer);
  }
}

function addSpatialIndexBuffers(buffers, seen, spatialIndex) {
  if (!spatialIndex) {
    return;
  }
  addBuffer(buffers, seen, spatialIndex.cellX?.buffer);
  addBuffer(buffers, seen, spatialIndex.cellY?.buffer);
  addBuffer(buffers, seen, spatialIndex.offsets?.buffer);
  addBuffer(buffers, seen, spatialIndex.indexes?.buffer);
}

function transferableAtlasBuffers(data) {
  const buffers = [];
  const seen = new Set();
  [
    data.x,
    data.y,
    data.docIndex,
    data.cluster,
    data.acuity,
    data.continuity,
    data.clusterCounts,
    data.clusterCorpusCounts,
    data.visibleIndexes
  ].forEach((typedArray) => addBuffer(buffers, seen, typedArray.buffer));
  data.indexesByCluster.forEach((indexes) => addBuffer(buffers, seen, indexes.buffer));
  Object.values(data.indexesByFamily).forEach((indexes) => addBuffer(buffers, seen, indexes.buffer));
  addSpatialIndexBuffers(buffers, seen, data.spatialIndex);
  Object.values(data.spatialIndexes).forEach((spatialIndex) => addSpatialIndexBuffers(buffers, seen, spatialIndex));
  return buffers;
}

const data = generateAtlasData();
self.postMessage({ type: "ready", data }, transferableAtlasBuffers(data));
