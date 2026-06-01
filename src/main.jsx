import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  EMBEDDING_DIMENSIONS,
  ONTOLOGY_CLUSTERS,
  ATLAS_SAMPLE_SIZE,
  TOTAL_DOCUMENTS,
  clusterIndexForGroupId,
  familyForGroupId,
  formatInteger,
  generateAtlasData,
  groupIdForClusterIndex,
  hash01,
  makeMemberRecord,
  makeSampleMemberRecord,
  projectMemberCoordinates,
  resolveAtlasClusters,
  buildAtlasDataFromPoints
} from "./memberAtlas.js";
import { resolveAtlasLookup } from "./atlasLookup.js";
import { buildAtlasManifest } from "./atlasManifest.js";
import { resolveCanvasActivation } from "./atlasInteraction.js";
import { clamp, hitTestLabelTargets, labelFontSize, makeLabelHitTarget } from "./atlasLabels.js";
import AtlasDataWorker from "./atlasData.worker.js?worker&inline";
import { useAtlasAdapter, useAtlasBranding, useAtlasController, useAtlasManifest, useAtlasSessionAccess } from "./atlasContext.js";
import "./styles.css";

const OVERVIEW_POINT_BUDGET = 750_000;
const MAX_DIRECT_POINTS = 180_000;
const MIN_ZOOM = 0.55;
const MAX_ZOOM = 96;
const DIRECT_RENDER_ZOOM = 1.35;
const FAMILY_COLORS = {
  Thing: "#4e79a7",
  Description: "#76b7b2",
  Specification: "#edc949",
  Work: "#f28e2b",
  Evidence: "#59a14f",
  FPF: "#af7aa1"
};
const FPF_LAYER_STEPS = [
  { family: "Thing", label: "Thing", description: "Member twin points" },
  { family: "Description", label: "Description", description: "Labels and summaries" },
  { family: "Specification", label: "Spec", description: "Plan and rule surfaces" },
  { family: "Work", label: "Work", description: "Actions and queues" },
  { family: "Evidence", label: "Evidence family", description: "Claims and provenance" },
  { family: "FPF", label: "Promise / Ability / Performance / Evidence", description: "Separated claim states" }
];
const ONTOLOGY_COLORS = ONTOLOGY_CLUSTERS.map((cluster) => cluster.color);
const FILTER_PRESETS = [
  {
    key: "high-acuity",
    label: "High acuity",
    description: "Acuity >= 84"
  },
  {
    key: "continuity-risk",
    label: "Continuity risk",
    description: "Continuity <= 45"
  },
  {
    key: "complex-care",
    label: "Complex care",
    description: "Acuity >= 76 and continuity <= 56"
  }
];
const LENS_PRESETS = [
  {
    key: "ontology",
    label: "Ontology",
    viewMode: "ontology",
    colorMode: "ontology",
    pointSize: 1,
    pointAlpha: 0.96,
    labelsVisible: true,
    summary: "Thing / Description / Spec / Work / Evidence",
    note: "Semantic islands"
  },
  {
    key: "risk",
    label: "Risk",
    viewMode: "claims",
    colorMode: "acuity",
    pointSize: 1.2,
    pointAlpha: 0.84,
    labelsVisible: true,
    summary: "Acuity and continuity gradients",
    note: "Claims geometry"
  },
  {
    key: "coverage",
    label: "Coverage",
    viewMode: "coverage",
    colorMode: "continuity",
    pointSize: 1.1,
    pointAlpha: 0.88,
    labelsVisible: true,
    summary: "Benefits, access, and ability",
    note: "Specification focus"
  },
  {
    key: "work",
    label: "Work",
    viewMode: "work",
    colorMode: "family",
    pointSize: 1.25,
    pointAlpha: 0.76,
    labelsVisible: true,
    summary: "Queues, gaps, and actual work",
    note: "Performance focus"
  },
  {
    key: "fpf",
    label: "FPF",
    viewMode: "fpf",
    colorMode: "family",
    pointSize: 0.9,
    pointAlpha: 1,
    labelsVisible: true,
    summary: "Promise / Ability / Performance / Evidence",
    note: "Claim separation"
  }
];

function easeOutCubic(value) {
  return 1 - Math.pow(1 - value, 3);
}

function clusterAnchorForView(index, viewMode = "ontology", clusters = ONTOLOGY_CLUSTERS) {
  const cluster = clusters[index];
  if (!cluster) {
    return { x: 0, y: 0 };
  }
  // Adapter-resolved clusters carry real centroid anchors already in world
  // space and do not follow the synthetic family/key lens model, so use the
  // centroid directly (no inward pull) and keep reprojection as identity.
  if (clusters !== ONTOLOGY_CLUSTERS) {
    return { x: cluster.cx, y: cluster.cy };
  }
  return projectMemberCoordinates(
    {
      x: cluster.cx * 0.78,
      y: cluster.cy * 0.78,
      clusterIndex: index,
      acuity: 58,
      continuity: 62
    },
    viewMode
  );
}

function cameraForCluster(index, viewMode = "ontology", clusters = ONTOLOGY_CLUSTERS) {
  return { ...clusterAnchorForView(index, viewMode, clusters), zoom: 2.75 };
}

function familyCameraFromExtents(family, minX, maxX, minY, maxY) {
  const width = Math.max(1, maxX - minX);
  const height = Math.max(1, maxY - minY);
  const pad = Math.max(width, height) * 0.08;
  const paddedWidth = width + pad * 2;
  const paddedHeight = height + pad * 2;
  const zoom = clamp(Math.min(430 / Math.max(paddedWidth, paddedHeight), 2.8), 0.65, family === "FPF" ? 1.8 : 2.05);
  return { x: (minX + maxX) / 2, y: (minY + maxY) / 2, zoom };
}

function cameraForFamily(family, viewMode = "ontology", data = null) {
  const bounds = data?.familyBoundsByMode?.[viewMode]?.[family];
  if (bounds) {
    return familyCameraFromExtents(family, bounds.minX, bounds.maxX, bounds.minY, bounds.maxY);
  }

  const anchors = ONTOLOGY_CLUSTERS.map((cluster, index) => ({ cluster, point: clusterAnchorForView(index, viewMode) })).filter(
    ({ cluster }) => cluster.family === family
  );
  const extents = anchors.map(({ cluster, point }) => {
    const radius = cluster.spread * 1.65;
    return {
      minX: point.x - radius,
      maxX: point.x + radius,
      minY: point.y - radius,
      maxY: point.y + radius
    };
  });
  const minX = Math.min(...extents.map((extent) => extent.minX));
  const maxX = Math.max(...extents.map((extent) => extent.maxX));
  const minY = Math.min(...extents.map((extent) => extent.minY));
  const maxY = Math.max(...extents.map((extent) => extent.maxY));
  return familyCameraFromExtents(family, minX, maxX, minY, maxY);
}

function getCanvasTransform(canvas, camera, dockOpen = true) {
  const rect = canvas.getBoundingClientRect();
  const width = rect.width || 1;
  const height = rect.height || 1;
  const leftRail = 0;
  const rightDock = dockOpen && width >= 940 ? 372 : 0;
  const bottomDock = dockOpen && width < 940 ? (width <= 700 ? 276 : 292) : 0;
  const topBar = 0;
  const mapLeft = leftRail;
  const minMapWidth = Math.min(360, Math.max(1, width - mapLeft));
  const mapRight = Math.max(mapLeft + minMapWidth, width - rightDock);
  const mapTop = topBar;
  const mapBottom = Math.max(mapTop + 1, height - bottomDock);
  const scaleBase = Math.min(mapRight - mapLeft, mapBottom - mapTop) / 560;

  return {
    width,
    height,
    mapLeft,
    mapRight,
    mapTop,
    mapBottom,
    scale: scaleBase * camera.zoom,
    anchorX: mapLeft + (mapRight - mapLeft) * 0.52,
    anchorY: mapTop + (mapBottom - mapTop) * 0.52
  };
}

function getWorldViewport(transform, camera) {
  const left = transform.mapLeft ?? 0;
  const top = transform.mapTop ?? 0;
  const right = transform.mapRight ?? transform.width;
  const bottom = transform.mapBottom ?? transform.height;
  const topLeft = screenToWorld({ x: left - 16, y: top - 16 }, transform, camera);
  const bottomRight = screenToWorld({ x: right + 16, y: bottom + 16 }, transform, camera);
  return {
    minX: Math.min(topLeft.x, bottomRight.x),
    minY: Math.min(topLeft.y, bottomRight.y),
    maxX: Math.max(topLeft.x, bottomRight.x),
    maxY: Math.max(topLeft.y, bottomRight.y)
  };
}

function worldToScreen(point, transform, camera) {
  return {
    x: transform.anchorX + (point.x - camera.x) * transform.scale,
    y: transform.anchorY + (point.y - camera.y) * transform.scale
  };
}

function screenToWorld(point, transform, camera) {
  return {
    x: (point.x - transform.anchorX) / transform.scale + camera.x,
    y: (point.y - transform.anchorY) / transform.scale + camera.y
  };
}

function projectPoint(data, index, viewMode) {
  // Adapter data is already in world space and carries no synthetic lens
  // semantics, so reproject to identity. Non-ontology lenses must not index the
  // synthetic cluster table with adapter cluster indices (which can exceed the
  // synthetic taxonomy length and would otherwise throw).
  if (data.source === "adapter") {
    return { x: data.x[index], y: data.y[index] };
  }
  return projectMemberCoordinates(
    {
      x: data.x[index],
      y: data.y[index],
      clusterIndex: data.cluster[index],
      acuity: data.acuity[index],
      continuity: data.continuity[index]
    },
    viewMode
  );
}

function colorForPoint(data, index, colorMode) {
  const cluster = (data.clusters ?? ONTOLOGY_CLUSTERS)[data.cluster[index]];
  if (colorMode === "family") {
    return FAMILY_COLORS[cluster.family] ?? cluster.color;
  }
  if (colorMode === "acuity") {
    const value = data.acuity[index] / 100;
    return `rgb(${Math.round(89 + value * 130)}, ${Math.round(125 - value * 50)}, ${Math.round(105 - value * 42)})`;
  }
  if (colorMode === "continuity") {
    const value = data.continuity[index] / 100;
    return `rgb(${Math.round(76 - value * 18)}, ${Math.round(114 + value * 42)}, ${Math.round(160 - value * 70)})`;
  }
  return topicColor(cluster.color, index);
}

function parseHexColor(hex) {
  const value = hex.replace("#", "");
  return {
    r: Number.parseInt(value.slice(0, 2), 16),
    g: Number.parseInt(value.slice(2, 4), 16),
    b: Number.parseInt(value.slice(4, 6), 16)
  };
}

function topicColor(hex, index) {
  const base = parseHexColor(hex);
  const whiteMix = hash01(index, 101) * 0.16;
  const blackMix = hash01(index, 102) * 0.12;
  const mixChannel = (channel) => Math.round((channel + (255 - channel) * whiteMix) * (1 - blackMix));
  return `rgb(${mixChannel(base.r)}, ${mixChannel(base.g)}, ${mixChannel(base.b)})`;
}

function getFilterPreset(key) {
  return FILTER_PRESETS.find((filter) => filter.key === key) ?? null;
}

function findLensPreset(key) {
  return LENS_PRESETS.find((lens) => lens.key === key) ?? null;
}

function matchesFilter(data, index, filterKey) {
  if (!filterKey) {
    return true;
  }
  if (filterKey === "high-acuity") {
    return data.acuity[index] >= 84;
  }
  if (filterKey === "continuity-risk") {
    return data.continuity[index] <= 45;
  }
  if (filterKey === "complex-care") {
    return data.acuity[index] >= 76 && data.continuity[index] <= 56;
  }
  return true;
}

function pointInsideBounds(point, bounds) {
  if (!bounds) {
    return true;
  }
  return point.x >= bounds.minX && point.x <= bounds.maxX && point.y >= bounds.minY && point.y <= bounds.maxY;
}

function intersectBounds(first, second) {
  if (!first) {
    return second;
  }
  if (!second) {
    return first;
  }
  return {
    minX: Math.max(first.minX, second.minX),
    minY: Math.max(first.minY, second.minY),
    maxX: Math.min(first.maxX, second.maxX),
    maxY: Math.min(first.maxY, second.maxY)
  };
}

function boundsAreValid(bounds) {
  return bounds && bounds.minX <= bounds.maxX && bounds.minY <= bounds.maxY;
}

function matchesLasso(data, index, viewMode, bounds) {
  if (!bounds) {
    return true;
  }
  return pointInsideBounds(projectPoint(data, index, viewMode), bounds);
}

function countMatchingMembers(data, options) {
  if (!data) {
    return 0;
  }
  const { activeCluster, activeFamily, activeFilter, lassoBounds, viewMode } = options;
  let count = 0;
  const countIndex = (index) => {
    if (activeCluster !== null && data.cluster[index] !== activeCluster) {
      return;
    }
    if (activeFamily !== null && (data.clusters ?? ONTOLOGY_CLUSTERS)[data.cluster[index]].family !== activeFamily) {
      return;
    }
    if (!matchesFilter(data, index, activeFilter)) {
      return;
    }
    if (!matchesLasso(data, index, viewMode, lassoBounds)) {
      return;
    }
    count += 1;
  };

  if (lassoBounds) {
    const spatialIndex = data.spatialIndexes[viewMode] ?? data.spatialIndex;
    const minCellX = Math.floor(lassoBounds.minX / data.cellSize);
    const maxCellX = Math.floor(lassoBounds.maxX / data.cellSize);
    const minCellY = Math.floor(lassoBounds.minY / data.cellSize);
    const maxCellY = Math.floor(lassoBounds.maxY / data.cellSize);
    for (let cellX = minCellX; cellX <= maxCellX; cellX += 1) {
      for (let cellY = minCellY; cellY <= maxCellY; cellY += 1) {
        const bucket = spatialBucket(spatialIndex, cellX, cellY);
        if (bucket) {
          for (const index of bucket) {
            countIndex(index);
          }
        }
      }
    }
    return count;
  }

  for (let index = 0; index < data.count; index += 1) {
    countIndex(index);
  }
  return count;
}

function makeIndexSet(indexes) {
  return new Set(indexes ?? []);
}

function sortedIndexIncludes(indexes, index) {
  if (!indexes) {
    return false;
  }
  let low = 0;
  let high = indexes.length - 1;
  while (low <= high) {
    const mid = (low + high) >> 1;
    const value = indexes[mid];
    if (value === index) {
      return true;
    }
    if (value < index) {
      low = mid + 1;
    } else {
      high = mid - 1;
    }
  }
  return false;
}

function spatialBucket(spatialIndex, cellX, cellY) {
  if (!spatialIndex) {
    return null;
  }
  if (typeof spatialIndex.get === "function") {
    return spatialIndex.get(`${cellX},${cellY}`) ?? null;
  }
  const { cellX: cellsX, cellY: cellsY, offsets, indexes } = spatialIndex;
  if (!cellsX || !cellsY || !offsets || !indexes) {
    return null;
  }
  let low = 0;
  let high = cellsX.length - 1;
  while (low <= high) {
    const mid = (low + high) >> 1;
    const compare = cellsX[mid] - cellX || cellsY[mid] - cellY;
    if (compare === 0) {
      return indexes.subarray(offsets[mid], offsets[mid + 1]);
    }
    if (compare < 0) {
      low = mid + 1;
    } else {
      high = mid - 1;
    }
  }
  return null;
}

function estimateCorpusCount(data, sampleCount) {
  if (!data) {
    return sampleCount;
  }
  if (sampleCount <= 0) {
    return 0;
  }
  if (sampleCount >= data.sampleCount) {
    return data.corpusCount;
  }
  return Math.min(data.corpusCount, Math.max(1, Math.round(sampleCount * data.corpusScale)));
}

function recordProjection(record, viewMode) {
  return projectMemberCoordinates(
    {
      x: record.x,
      y: record.y,
      clusterIndex: record.clusterIndex,
      acuity: record.acuity,
      continuity: record.continuity
    },
    viewMode
  );
}

function colorForRecord(record, colorMode) {
  if (colorMode === "family") {
    return FAMILY_COLORS[record.family] ?? record.color;
  }
  if (colorMode === "acuity") {
    const value = record.acuity / 100;
    return `rgb(${Math.round(89 + value * 130)}, ${Math.round(125 - value * 50)}, ${Math.round(105 - value * 42)})`;
  }
  if (colorMode === "continuity") {
    const value = record.continuity / 100;
    return `rgb(${Math.round(76 - value * 18)}, ${Math.round(114 + value * 42)}, ${Math.round(160 - value * 70)})`;
  }
  return topicColor(record.color, record.index);
}

function matchesRecordFilter(record, filterKey) {
  if (!filterKey) {
    return true;
  }
  if (filterKey === "high-acuity") {
    return record.acuity >= 84;
  }
  if (filterKey === "continuity-risk") {
    return record.continuity <= 45;
  }
  if (filterKey === "complex-care") {
    return record.acuity >= 76 && record.continuity <= 56;
  }
  return true;
}

function recordMatchesSelection(record, options) {
  if (!record) {
    return false;
  }
  if (options.activeCluster !== null && record.clusterIndex !== options.activeCluster) {
    return false;
  }
  if (options.activeFamily !== null && record.family !== options.activeFamily) {
    return false;
  }
  if (!matchesRecordFilter(record, options.activeFilter)) {
    return false;
  }
  if (options.lassoBounds && !pointInsideBounds(recordProjection(record, options.viewMode), options.lassoBounds)) {
    return false;
  }
  return true;
}

function sampleMemberRows(data, options) {
  if (!data) {
    return [];
  }
  const rows = [];
  const seen = new Set();
  const addRecord = (record) => {
    if (!record || seen.has(record.id) || rows.length >= 12) {
      return;
    }
    rows.push(record);
    seen.add(record.id);
  };

  const hasScopedSelection =
    options.activeCluster !== null || options.activeFamily !== null || options.activeFilter || options.lassoBounds;
  if (options.selected && options.selectedMode !== "pinned" && !hasScopedSelection) {
    addRecord(options.selected);
    return rows;
  }
  if (!hasScopedSelection) {
    options.pinnedMembers.forEach(addRecord);
    return rows;
  }

  options.pinnedMembers.filter((record) => recordMatchesSelection(record, options)).forEach(addRecord);
  if (recordMatchesSelection(options.selected, options)) {
    addRecord(options.selected);
  }

  const sourceIndexes =
    options.activeCluster !== null
      ? data.indexesByCluster[options.activeCluster] ?? []
      : options.activeFamily !== null
        ? data.indexesByFamily[options.activeFamily] ?? []
        : null;

  const visitCandidateIndexes = (visit) => {
    if (options.lassoBounds) {
      const spatialIndex = data.spatialIndexes[options.viewMode] ?? data.spatialIndex;
      const minCellX = Math.floor(options.lassoBounds.minX / data.cellSize);
      const maxCellX = Math.floor(options.lassoBounds.maxX / data.cellSize);
      const minCellY = Math.floor(options.lassoBounds.minY / data.cellSize);
      const maxCellY = Math.floor(options.lassoBounds.maxY / data.cellSize);
      for (let cellX = minCellX; cellX <= maxCellX; cellX += 1) {
        for (let cellY = minCellY; cellY <= maxCellY; cellY += 1) {
          const bucket = spatialBucket(spatialIndex, cellX, cellY);
          if (!bucket) {
            continue;
          }
          for (const index of bucket) {
            visit(index);
            if (rows.length >= 12) {
              return;
            }
          }
        }
      }
      return;
    }

    const sourceCount = sourceIndexes?.length ?? data.count;
    for (let offset = 0; offset < sourceCount; offset += 1) {
      visit(sourceIndexes ? sourceIndexes[offset] : offset);
      if (rows.length >= 12) {
        return;
      }
    }
  };

  visitCandidateIndexes((index) => {
    if (rows.length >= 12) {
      return;
    }
    if (options.activeCluster !== null && data.cluster[index] !== options.activeCluster) {
      return;
    }
    if (options.activeFamily !== null && (data.clusters ?? ONTOLOGY_CLUSTERS)[data.cluster[index]].family !== options.activeFamily) {
      return;
    }
    if (!matchesFilter(data, index, options.activeFilter)) {
      return;
    }
    if (!matchesLasso(data, index, options.viewMode, options.lassoBounds)) {
      return;
    }
    addRecord(makeSampleMemberRecord(data, index));
  });

  return rows;
}

function tablePreviewNoteFor({ selected, selectedMode, activeCluster, activeFamily, activeFilter, lassoBounds, pinnedMembers }) {
  const hasScopedSelection = activeCluster !== null || activeFamily !== null || activeFilter || lassoBounds;
  if (selected && selectedMode !== "pinned" && !hasScopedSelection) {
    return "Exact synthetic selected document row.";
  }
  if (pinnedMembers.length && !hasScopedSelection) {
    return "Pinned synthetic document rows.";
  }
  if (hasScopedSelection) {
    return "Up to 12 matching synthetic preview rows; corpus counts remain estimates.";
  }
  return "No scoped selection; open a topic, filter, lasso, pin, or document search to preview rows.";
}

function representedCountLabel(activeCount, estimated = false) {
  if (activeCount === null) {
    return "Count unavailable";
  }
  const noun = activeCount === 1 ? "doc" : "docs";
  return `${formatInteger(activeCount)} represented ${noun}${estimated ? " est." : ""}`;
}

function estimatedDocsLabel(value) {
  if (value === null) {
    return "Count unavailable";
  }
  return `${formatInteger(value)} docs est.`;
}

const COUNT_SOURCE_LABELS = {
  loading: "loading",
  "corpus-total": "corpus total",
  "synthetic-selected-record": "synthetic record",
  "synthetic-pinned-records": "pinned records",
  "sample-derived-lasso-estimate": "sample lasso estimate",
  "sample-derived-filter-estimate": "sample filter estimate",
  "configured-corpus-count-estimate": "configured corpus estimate",
  "disclosure-disabled": "disclosure disabled"
};

function countSourceLabel(source) {
  return COUNT_SOURCE_LABELS[source] ?? source?.replaceAll("-", " ") ?? "unknown";
}

function selectionToolLabel(selectionTool) {
  if (selectionTool === "filter") {
    return "Filter";
  }
  if (selectionTool === "lasso") {
    return "Lasso";
  }
  if (selectionTool === "pin") {
    return "Pin";
  }
  return "Explore";
}

function selectionScopeFor({
  selected,
  selectedMode,
  cluster,
  activeFamily,
  filter,
  lassoBounds,
  pinnedMembers = [],
  selectionTool,
  selectionBasis,
  activeCount,
  activeCountEstimated,
  activeCountSource
}) {
  const pinnedCount = pinnedMembers.length;
  const count = representedCountLabel(activeCount, activeCountEstimated);
  const source = countSourceLabel(activeCountSource);

  if (selected && selectedMode !== "pinned") {
    return {
      type: "Document",
      target: selected.id,
      basis: selectedMode === "document" ? "search result" : "point hit",
      work: selectionToolLabel(selectionTool),
      count,
      source
    };
  }

  if (lassoBounds) {
    return {
      type: "Cohort",
      target: "Lasso bounds",
      basis: "visible rectangle",
      work: selectionToolLabel(selectionTool),
      count,
      source
    };
  }

  if (cluster) {
    return {
      type: "Topic",
      target: cluster.label,
      basis: selectionBasis ?? "map label",
      work: "Inspect",
      count,
      source
    };
  }

  if (activeFamily) {
    return {
      type: "Family",
      target: activeFamily,
      basis: selectionBasis ?? "FPF layer",
      work: "Inspect",
      count,
      source
    };
  }

  if (filter) {
    return {
      type: "Filter",
      target: filter.label,
      basis: "preset",
      work: selectionToolLabel(selectionTool),
      count,
      source
    };
  }

  if (pinnedCount) {
    return {
      type: "Pinned set",
      target: `${formatInteger(pinnedCount)} ${pinnedCount === 1 ? "document" : "documents"}`,
      basis: "pin tool",
      work: selectionToolLabel(selectionTool),
      count,
      source
    };
  }

  return {
    type: "Overview",
    target: "No scoped selection",
    basis: "whole atlas",
    work: selectionToolLabel(selectionTool),
    count,
    source
  };
}

function Icon({ name }) {
  const paths = {
    back: "M15 18l-6-6 6-6",
    close: "M6 6l12 12M18 6L6 18",
    zoom: "M11 19a8 8 0 1 1 5.6-13.7A8 8 0 0 1 11 19zM21 21l-4.3-4.3M11 8v6M8 11h6",
    search: "M11 19a8 8 0 1 1 5.6-13.7A8 8 0 0 1 11 19zM21 21l-4.3-4.3",
    filter: "M3 5h18l-7 8v5l-4 2v-7L3 5z",
    lasso: "M6 9c4-5 15-3 14 3-1 6-15 7-17 2-1-2 0-4 3-5zM10 17c2 4 7 5 10 2",
    tag: "M20 13l-7 7-10-10V3h7l10 10zM7.5 7.5h.01",
    pin: "M12 3l6 6-4 4v5l-2 2-2-2v-5L6 9l6-6z",
    table: "M3 4h18v16H3zM3 10h18M9 4v16",
    download: "M12 3v12M12 15l-5-5M12 15l5-5M5 21h14",
    more: "M12 6h.01M12 12h.01M12 18h.01",
    plus: "M12 5v14M5 12h14",
    minus: "M5 12h14",
    locate: "M12 2v4M12 18v4M2 12h4M18 12h4M8 12a4 4 0 1 0 8 0 4 4 0 0 0-8 0z",
    eye: "M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12zM12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6z"
  };
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d={paths[name]} />
    </svg>
  );
}

function AtlasCommandBar({
  query,
  status,
  corpusCount,
  onQueryChange,
  onRunQuery
}) {
  const branding = useAtlasBranding();
  const brandName = branding?.name ?? "OntoTwin";
  const searchPlaceholder = branding?.searchPlaceholder ?? "Document/member ID, topic, or family";
  // Keep the accessible name in sync with the (possibly branded) placeholder so
  // white-labeled consumers don't expose the default label to screen readers.
  const searchLabel = branding?.searchPlaceholder ?? "Search by document/member ID, topic, or family";
  const searchHint = branding?.searchHint ?? "Examples: MBR-0000042, Social drivers, FPF";
  return (
    <section className="atlas-command" aria-label="Atlas finder">
      <form className="atlas-finder" onSubmit={onRunQuery}>
        <div className="finder-meta">
          <span>Search map</span>
          <output>{status}</output>
        </div>
        <div className="finder-control">
          <Icon name="search" />
          <input
            value={query}
            onChange={(event) => onQueryChange(event.target.value)}
            placeholder={searchPlaceholder}
            aria-label={searchLabel}
          />
          <button type="submit" title="Search map">
            <Icon name="search" />
            <span>Search</span>
          </button>
        </div>
        <p className="finder-hint">{searchHint}</p>
      </form>

      <div className="atlas-map-badge" aria-label="Atlas dataset">
        <strong>{brandName}</strong>
        <span>{corpusCount === null ? "Count unavailable" : `${formatInteger(corpusCount)} total docs`}</span>
      </div>
    </section>
  );
}

function ToolButton({ active, disabled = false, icon, label, onClick, title = label }) {
  return (
    <button
      aria-pressed={active}
      className={active ? "tool-button active" : "tool-button"}
      disabled={disabled}
      type="button"
      onClick={onClick}
      title={title}
    >
      <Icon name={icon} />
      <span>{label}</span>
    </button>
  );
}

export function protectedWorkflowStateForManifest(manifest, sessionAccess = null) {
  const unresolvedGovernanceValues = new Set([
    "required",
    "job_supplied",
    "job_supplied_owner",
    "job_supplied_retention_period",
    "job_supplied_or_not_applicable",
    "deployment_policy"
  ]);
  const isResolvedGovernanceValue = (value) =>
    typeof value === "string" &&
    value.length > 0 &&
    !unresolvedGovernanceValues.has(value) &&
    !value.startsWith("REPLACE_WITH_") &&
    !value.startsWith("approved_") &&
    !value.includes("|") &&
    !value.toLowerCase().includes("placeholder");
  const isSyntheticManifest = manifest?.sourceKind === "synthetic-demo";
  const requiredCountShape = ["value", "source", "method", "disclosure_policy_id", "privacy_transform", "exactness_scope"];
  const requiredCountSemantics = ["exact", "aggregate", "sampled", "estimated", "loaded_tile"];
  const requiredPublicTileFields = ["tile_point_id", "x", "y", "style_token", "group_token"];
  const publicRenderSafeTileAllowedFields = [...requiredPublicTileFields, "label_token", "aggregate_count"];
  const requiredTileRenderFields = ["tile_point_id", "x", "y"];
  const nonOverridableTileForbiddenFields = [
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
  const requiredSearchTargets = ["record", "group", "region", "multi_region", "none"];
  const requiredImplementedSearchTargets = ["record", "group", "none"];
  const requiredSupportedSearchTargets = isSyntheticManifest ? requiredImplementedSearchTargets : requiredSearchTargets;
  const supportedGroupKinds = ["family", "topic", "subtopic", "cohort", "record"];
  const requiredSourceMappingManifestFields = [
    "record_id",
    "groups[]",
    "labels[]",
    "artifacts.embedding_id",
    "tile.x_y",
    "count.value"
  ];
  const publicSourceMappingExposure = {
    record_id: "forbidden",
    display_id: "forbidden",
    "groups[]": "opaque_token_only",
    "labels[]": "opaque_token_only",
    "artifacts.embedding_id": "forbidden",
    "tile.x_y": "render_safe",
    "count.value": "disclosure_policy_only"
  };
  const allowedSourceMappingExposure = [
    "forbidden",
    "opaque_token_only",
    "render_safe",
    "disclosure_policy_only",
    "authenticated_internal_only"
  ];
  const requiredTileForbiddenFields = [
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
  ];
  const topLevelDisclosureId = manifest?.disclosure_policy_id;
  const privacyDisclosureId = manifest?.privacy?.disclosure_policy_id;
  const disclosureId = privacyDisclosureId ?? topLevelDisclosureId;
  const accessControl = manifest?.access_control;
  const countDisclosure = manifest?.privacy?.count_disclosure;
  const publicTileTokens = manifest?.privacy?.public_tile_tokens;
  const countDisclosureModeOk = isSyntheticManifest
    ? countDisclosure?.mode === "synthetic_demo"
    : ["suppression", "rounding", "noise", "bucketed", "approved_exact_internal"].includes(countDisclosure?.mode);
  const tileServiceScopeOk = isSyntheticManifest
    ? manifest?.privacy?.tile_service_scope === "synthetic_demo_local_only"
    : ["public_render_safe", "authenticated_internal"].includes(manifest?.privacy?.tile_service_scope);
  const authenticatedInternalTileMode =
    manifest?.privacy?.public_tiles === "authenticated_internal" &&
    manifest?.privacy?.tile_service_scope === "authenticated_internal" &&
    accessControl?.tile_service_auth === "authenticated_internal";
  const privacyBoundaryOk = manifest?.privacy?.public_tiles === "render_safe_only" || authenticatedInternalTileMode;
  const publicTileTokensOk =
    authenticatedInternalTileMode ||
    (publicTileTokens?.source_group_ids === "not_allowed_in_public_tiles" &&
      publicTileTokens?.source_label_ids === "not_allowed_in_public_tiles" &&
      ["opaque_render_token", "opaque_render_token_required"].includes(publicTileTokens?.group) &&
      ["opaque_render_token", "opaque_render_token_required"].includes(publicTileTokens?.label) &&
      ["opaque_render_token", "opaque_render_token_required"].includes(publicTileTokens?.style));
  const accessProductionBehaviorOk = isSyntheticManifest
    ? accessControl?.production_behavior === "fail_closed_when_missing"
    : accessControl?.production_behavior === "fail_closed_when_missing_or_unauthorized";
  const tileServiceAuthOk = isSyntheticManifest
    ? accessControl?.tile_service_auth === "not_applicable_synthetic_demo"
    : ["public_render_safe", "authenticated_internal"].includes(accessControl?.tile_service_auth);
  const auditPoliciesOk =
    manifest?.audit?.log_redaction === "no_raw_text_no_embeddings_no_protected_metadata" &&
    manifest?.audit?.screenshot_policy === "no_sensitive_tiles_or_details_without_approval";
  const cachePoliciesOk =
    manifest?.cache?.public_tile_cacheability === "render_safe_only" &&
    manifest?.cache?.protected_response_cacheability === "no_store" &&
    manifest?.cache?.cache_key_redaction === "no_identifiers_or_sensitive_query_text";
  const requiredRetentionStatus = {
    owner: "retention_owner_assigned",
    logs: "retention_logs_configured",
    exports: "retention_exports_configured",
    screenshots: "retention_screenshots_configured",
    logs_period: "retention_logs_period_policy_bound",
    exports_period: "retention_exports_period_policy_bound",
    screenshots_period: "retention_screenshots_period_policy_bound"
  };
  const requiredDeploymentGateStatus = {
    hosting_topology: "hosting_topology_reviewed",
    data_residency: "data_residency_reviewed",
    observability: "observability_configured",
    cost_owner: "cost_owner_assigned",
    support_owner: "support_owner_assigned",
    legal_approval: "legal_approved",
    security_approval: "security_approved",
    privacy_approval: "privacy_approved",
    operations_approval: "operations_approved"
  };
  const retentionPoliciesOk = isSyntheticManifest
    ? Boolean(
        manifest?.retention?.owner === "synthetic_demo_local_only" &&
          manifest?.retention?.logs === "synthetic_demo_local_only" &&
          manifest?.retention?.exports === "synthetic_demo_local_only" &&
          manifest?.retention?.screenshots === "synthetic_demo_local_only" &&
          manifest?.retention?.logs_period === "synthetic_demo_local_only" &&
          manifest?.retention?.exports_period === "synthetic_demo_local_only" &&
          manifest?.retention?.screenshots_period === "synthetic_demo_local_only"
      )
    : Object.entries(requiredRetentionStatus).every(([field, status]) => manifest?.retention?.[field] === status);
  const deploymentGateOk = isSyntheticManifest
    ? Object.keys(requiredDeploymentGateStatus).every((field) => manifest?.deployment_gate?.[field] === "synthetic_demo_local_only")
    : Object.entries(requiredDeploymentGateStatus).every(([field, status]) => manifest?.deployment_gate?.[field] === status);
  const exactCountRolesOk =
    countDisclosure?.mode === "approved_exact_internal"
      ? Array.isArray(countDisclosure?.allowed_exact_count_roles) &&
        countDisclosure.allowed_exact_count_roles.some((role) => isResolvedGovernanceValue(role))
      : Array.isArray(countDisclosure?.allowed_exact_count_roles);
  const publicTileSchemaBehaviorOk = manifest?.publicTileSchema?.production_behavior === "validate_before_publish";
  const publicTileAllowedFields = manifest?.publicTileSchema?.allowed_fields;
  const publicTileForbiddenFields = manifest?.publicTileSchema?.forbidden_fields;
  const internalTileExposureField = {
    record_id: "record_id",
    "groups[]": "source_group_id",
    "labels[]": "source_label_id"
  };
  const expectedSourceMappingExposure = (manifestField) => {
    const internalTileField = internalTileExposureField[manifestField];
    if (authenticatedInternalTileMode && internalTileField && publicTileAllowedFields?.includes(internalTileField)) {
      return "authenticated_internal_only";
    }
    return publicSourceMappingExposure[manifestField];
  };
  const sourceMappingExposureMatchesTileSchema = (entry) => {
    if (entry?.public_tile_exposure !== "authenticated_internal_only") {
      return true;
    }
    const tileField = internalTileExposureField[entry?.manifest_field];
    return authenticatedInternalTileMode && Boolean(tileField) && publicTileAllowedFields?.includes(tileField);
  };
  const nonOverridableTileAllowlistOk =
    Array.isArray(publicTileAllowedFields) &&
    publicTileAllowedFields.every((field) => !nonOverridableTileForbiddenFields.includes(field));
  const publicTileSchemaContractOk =
    (authenticatedInternalTileMode &&
      Array.isArray(publicTileAllowedFields) &&
      requiredTileRenderFields.every((field) => publicTileAllowedFields.includes(field)) &&
      Array.isArray(publicTileForbiddenFields) &&
      nonOverridableTileAllowlistOk &&
      publicTileSchemaBehaviorOk) ||
    (Array.isArray(publicTileAllowedFields) &&
      requiredPublicTileFields.every((field) => publicTileAllowedFields.includes(field)) &&
      publicTileAllowedFields.every((field) => publicRenderSafeTileAllowedFields.includes(field)) &&
      Array.isArray(publicTileForbiddenFields) &&
      requiredTileForbiddenFields.every((field) => publicTileForbiddenFields.includes(field)) &&
      nonOverridableTileAllowlistOk &&
      publicTileSchemaBehaviorOk);
  const countSemanticsOk =
    Array.isArray(manifest?.count_semantics) &&
    requiredCountSemantics.every((source) => manifest.count_semantics.includes(source)) &&
    manifest.count_semantics.every((source) => requiredCountSemantics.includes(source));
  const countResponseShapeOk =
    Array.isArray(manifest?.count_response_shape) &&
    requiredCountShape.every((field) => manifest.count_response_shape.includes(field)) &&
    manifest.count_response_shape.every((field) => requiredCountShape.includes(field));
  const disclosurePolicyIdsOk =
    isResolvedGovernanceValue(disclosureId) &&
    (!topLevelDisclosureId || topLevelDisclosureId === disclosureId) &&
    (!privacyDisclosureId || privacyDisclosureId === disclosureId) &&
    countDisclosure?.policy_id === disclosureId;
  const sourceFieldMappingOk =
    Array.isArray(manifest?.source_field_mapping) &&
    manifest.source_field_mapping.every((entry) => {
      const expectedExposure =
        expectedSourceMappingExposure(entry?.manifest_field);
      if (expectedExposure) {
        return entry.public_tile_exposure === expectedExposure && sourceMappingExposureMatchesTileSchema(entry);
      }
      return allowedSourceMappingExposure.includes(entry?.public_tile_exposure);
    }) &&
    requiredSourceMappingManifestFields.every((manifestField) =>
      manifest.source_field_mapping.some(
        (entry) =>
          entry?.manifest_field === manifestField &&
          isResolvedGovernanceValue(entry.source_field) &&
          isResolvedGovernanceValue(entry.api_field) &&
          entry.public_tile_exposure === expectedSourceMappingExposure(manifestField)
      )
    );
  const aggregateExpansionOk =
    isResolvedGovernanceValue(manifest?.representation?.aggregate_expansion_api) ||
    (manifest?.representation?.point_unit === "ontology_document" &&
      ["not_applicable_non_aggregate", "not_applicable_non_aggregate_synthetic_demo"].includes(
        manifest?.representation?.aggregate_expansion_behavior
      ));
  const isConcreteSearchPattern = (pattern) =>
    typeof pattern === "string" &&
    pattern.length > 0 &&
    !pattern.startsWith("REPLACE_WITH_") &&
    !pattern.toLowerCase().includes("placeholder");
  const validRecordIdentifierPatterns =
    Array.isArray(manifest?.search?.record_identifier_patterns) &&
    manifest.search.record_identifier_patterns.length > 0 &&
    manifest.search.record_identifier_patterns.every((pattern) => {
      if (!isConcreteSearchPattern(pattern)) {
        return false;
      }
      try {
        new RegExp(pattern);
        return true;
      } catch {
        return false;
      }
    });
  const searchContractOk =
    validRecordIdentifierPatterns &&
    manifest?.search?.identifier_first === true &&
    Array.isArray(manifest?.search?.supported_targets) &&
    requiredSupportedSearchTargets.every((target) => manifest.search.supported_targets.includes(target)) &&
    Array.isArray(manifest?.search?.implemented_targets) &&
    requiredImplementedSearchTargets.every((target) => manifest.search.implemented_targets.includes(target)) &&
    manifest.search.implemented_targets.every((target) => manifest.search.supported_targets.includes(target)) &&
    Array.isArray(manifest?.search?.production_target_contract) &&
    requiredSearchTargets.every((target) => manifest.search.production_target_contract.includes(target));
  const apiRoutesOk =
    isSyntheticManifest
      ? isResolvedGovernanceValue(manifest?.api?.session_access) && isResolvedGovernanceValue(manifest?.api?.exports)
      : ["tiles", "search", "records", "table", "lasso", "session_access", "exports"].every((route) =>
          isResolvedGovernanceValue(manifest?.api?.[route])
        );
  const groupConfigOk =
    Array.isArray(manifest?.groups) &&
    manifest.groups.length > 0 &&
    manifest.groups.every(
      (group) =>
        isResolvedGovernanceValue(group?.group_id) &&
        supportedGroupKinds.includes(group?.kind) &&
        isResolvedGovernanceValue(group?.label) &&
        Array.isArray(group?.search_terms) &&
        group.search_terms.some((term) => isResolvedGovernanceValue(term))
    );
  const labelConfigOk =
    Array.isArray(manifest?.labels) &&
    manifest.labels.length > 0 &&
    manifest.labels.every(
      (label) =>
        isResolvedGovernanceValue(label?.label_id) &&
        isResolvedGovernanceValue(label?.group_id ?? label?.target_group_id) &&
        isResolvedGovernanceValue(label?.short_map_label ?? label?.label)
    );
  const colorModesOk =
    Array.isArray(manifest?.color_modes) &&
    manifest.color_modes.length > 0 &&
    manifest.color_modes.every((mode) => isResolvedGovernanceValue(mode?.id) && isResolvedGovernanceValue(mode?.label));
  const atlasConfigSectionsOk =
    groupConfigOk &&
    labelConfigOk &&
    colorModesOk;
  const hasGovernance =
    Boolean(
      isResolvedGovernanceValue(countDisclosure?.policy_id) &&
        isResolvedGovernanceValue(countDisclosure?.parameters_source) &&
        isResolvedGovernanceValue(countDisclosure?.min_cell_size) &&
        isResolvedGovernanceValue(countDisclosure?.rounding_interval) &&
        isResolvedGovernanceValue(countDisclosure?.noise_mode) &&
        isResolvedGovernanceValue(countDisclosure?.export_limits) &&
        countDisclosureModeOk &&
        exactCountRolesOk &&
        (isSyntheticManifest || countDisclosure?.audit_required === true)
    ) &&
    disclosurePolicyIdsOk &&
    privacyBoundaryOk &&
    tileServiceScopeOk &&
    publicTileTokensOk &&
    tileServiceAuthOk &&
    isResolvedGovernanceValue(accessControl?.detail_table_lasso_export_auth) &&
    accessProductionBehaviorOk &&
    apiRoutesOk &&
    Array.isArray(manifest?.audit?.required_events) &&
    manifest.audit.required_events.includes("record_detail") &&
    manifest.audit.required_events.includes("table") &&
    manifest.audit.required_events.includes("lasso") &&
    manifest.audit.required_events.includes("export") &&
    manifest.audit.required_events.includes("exact_count") &&
    auditPoliciesOk &&
    cachePoliciesOk &&
    retentionPoliciesOk &&
    deploymentGateOk &&
    publicTileSchemaContractOk &&
    atlasConfigSectionsOk &&
    sourceFieldMappingOk &&
    isResolvedGovernanceValue(manifest?.atlas_version) &&
    isResolvedGovernanceValue(manifest?.corpus_snapshot_id) &&
    isResolvedGovernanceValue(manifest?.representation?.point_unit) &&
    isResolvedGovernanceValue(manifest?.representation?.coordinate_space) &&
    Number.isInteger(manifest?.representation?.count_weight_default) &&
    manifest.representation.count_weight_default > 0 &&
    aggregateExpansionOk &&
    isResolvedGovernanceValue(manifest?.artifacts?.embedding_id) &&
    isResolvedGovernanceValue(manifest?.artifacts?.graph_id) &&
    isResolvedGovernanceValue(manifest?.artifacts?.projection_id) &&
    isResolvedGovernanceValue(manifest?.artifacts?.tile_pyramid_id) &&
    searchContractOk &&
    countSemanticsOk &&
    countResponseShapeOk;
  const syntheticDemoAllowed =
    manifest?.sourceKind === "synthetic-demo" &&
    manifest?.disclosurePolicy?.status === "synthetic-demo-only" &&
    accessControl?.auth_state === "none_synthetic_local_only" &&
    accessControl?.authorization_state === "not_production";
  const productionManifestRequiresLiveAccess =
    accessControl?.auth_state === "requires_authenticated_session" &&
    accessControl?.authorization_state === "requires_authorized_session" &&
    accessControl?.detail_table_lasso_export_auth === "live_authorization_required";
  const productionSessionAllowed =
    sessionAccess?.auth_state === "authenticated" &&
    sessionAccess?.authorization_state === "authorized" &&
    sessionAccess?.detail_table_lasso_export_auth === "authorized";

  if (hasGovernance && (syntheticDemoAllowed || (productionManifestRequiresLiveAccess && productionSessionAllowed))) {
    return { enabled: true, reason: "protected workflows enabled by manifest" };
  }

  return {
    enabled: false,
    reason: "Protected atlas workflows disabled until disclosure, access-control, audit, cache, retention, and deployment gates are bound"
  };
}

export function protectedHoverRecord(record, protectedWorkflows) {
  return protectedWorkflows?.enabled ? record : null;
}

export function protectedCountStateForWorkflows(
  { activeCount, activeCountEstimated, activeCountSource, corpusCount },
  protectedWorkflows
) {
  if (protectedWorkflows?.enabled) {
    return { activeCount, activeCountEstimated, activeCountSource, corpusCount };
  }
  return {
    activeCount: null,
    activeCountEstimated: false,
    activeCountSource: "disclosure-disabled",
    corpusCount: null
  };
}

function EmptySelectionArt() {
  return (
    <svg className="empty-selection-art" viewBox="0 0 260 190" aria-hidden="true">
      <path d="M41 133c-20-14-25-41 3-51 43-16 65 63 106 41" />
      <path d="M115 38c33 36 71 50 92 36 24-16-9-55-57-35" />
      <path d="M93 68l60 50M154 118l-12-2M154 118l-5-12M170 34l28 40M198 74l-4-13M198 74l-14-1" />
      <text x="50" y="95">Create a selection</text>
      <text x="60" y="133">Explore the map</text>
    </svg>
  );
}

function FpfLayerStrip({ activeFamily, onFamily }) {
  return (
    <div className="fpf-layer-strip" aria-label="FPF layer map">
      <strong>FPF layer map</strong>
      <div>
        {FPF_LAYER_STEPS.map((step) => (
          <button
            aria-pressed={activeFamily === step.family}
            className={activeFamily === step.family ? "active" : ""}
            type="button"
            key={step.family}
            onClick={() => onFamily(step.family)}
          >
            <span style={{ backgroundColor: FAMILY_COLORS[step.family] }} />
            <em>{step.label}</em>
            <small>{step.description}</small>
          </button>
        ))}
      </div>
    </div>
  );
}

function SelectionEditor({
  selectionTool,
  activeFilter,
  onFilter,
  onSettings,
  onClearTool
}) {
  if (selectionTool === "filter") {
    return (
      <div className="selection-editor">
        <div className="condition-row">
          <span />
          <strong>Filter</strong>
          <button type="button" aria-label="Remove filter" onClick={onClearTool}>
            x
          </button>
        </div>
        <div className="filter-preset-list">
          {FILTER_PRESETS.map((filter) => (
            <button
              aria-pressed={activeFilter === filter.key}
              className={activeFilter === filter.key ? "active" : ""}
              type="button"
              key={filter.key}
              onClick={() => onFilter(filter.key)}
            >
              <strong>{filter.label}</strong>
              <span>{filter.description}</span>
            </button>
          ))}
        </div>
        <button type="button" onClick={onSettings}>
          Open render settings
        </button>
      </div>
    );
  }

  if (selectionTool === "lasso") {
    return (
      <div className="selection-editor">
        <div className="condition-row">
          <span />
          <strong>Lasso</strong>
          <button type="button" aria-label="Remove lasso" onClick={onClearTool}>
            x
          </button>
        </div>
        <p>Drag a rectangle around points to create a cohort.</p>
      </div>
    );
  }

  if (selectionTool === "pin") {
    return (
      <div className="selection-editor">
        <div className="condition-row">
          <span />
          <strong>Pin document</strong>
          <button type="button" aria-label="Remove pin document" onClick={onClearTool}>
            x
          </button>
        </div>
        <p>Click a dot to pin a document.</p>
      </div>
    );
  }

  return null;
}

function SelectionScopeCard({ scope }) {
  return (
    <section className="selection-scope-card" aria-label="Selection scope">
      <div>
        <span>{scope.type}</span>
        <strong>{scope.target}</strong>
      </div>
      <dl>
        <div>
          <dt>Count</dt>
          <dd>{scope.count}</dd>
        </div>
        <div>
          <dt>Source</dt>
          <dd>{scope.source}</dd>
        </div>
        <div>
          <dt>Work</dt>
          <dd>{scope.work}</dd>
        </div>
        <div>
          <dt>Basis</dt>
          <dd>{scope.basis}</dd>
        </div>
      </dl>
    </section>
  );
}

function AtlasSidecar({
  data,
  open,
  mode,
  panelId,
  reopenButtonRef,
  collapseButtonRef,
  selected,
  activeCluster,
  activeFamily,
  activeFilter,
  lassoBounds,
  selectionTool,
  selectionBasis,
  selectedMode,
  pinnedMembers = [],
  activeCount,
  activeCountSource,
  activeCountEstimated,
  colorMode,
  pointSize,
  pointAlpha,
  labelsVisible,
  viewMode,
  activeLens,
  selectionCollapsed,
  previewCollapsed,
  selectionToolsOpen,
  layerMapOpen,
  onOpen,
  onClose,
  onMode,
  onSelectionTool,
  onSettings,
  onExport,
  exportDisabled,
  detailPreviewDisabled,
  protectedWorkflowStatus,
  onTable,
  tableDisabled,
  lassoDisabled,
  tableButtonRef,
  onColorMode,
  onPointSize,
  onPointAlpha,
  onLabelsVisible,
  onLens,
  onCluster,
  onFamily,
  onFilter,
  onClear,
  onClearTool,
  onToggleSelectionCollapsed,
  onTogglePreviewCollapsed,
  onSelectionToolsOpenChange,
  onLayerMapOpenChange
}) {
  const cluster = activeCluster !== null ? (data?.clusters ?? ONTOLOGY_CLUSTERS)[activeCluster] : null;
  const filter = getFilterPreset(activeFilter);
  const title = selected?.id ?? (lassoBounds ? "Lasso cohort" : cluster?.label ?? activeFamily ?? filter?.label ?? null);
  const selectionRegionId = `${panelId}-selection-content`;
  const previewRegionId = `${panelId}-preview-content`;
  const selectionScope = selectionScopeFor({
    selected,
    selectedMode,
    cluster,
    activeFamily,
    filter,
    lassoBounds,
    pinnedMembers,
    selectionTool,
    selectionBasis,
    activeCount,
    activeCountEstimated,
    activeCountSource
  });
  const subtitle = selected
    ? `${selected.plan} · ${selected.label}`
    : lassoBounds
      ? `${estimatedDocsLabel(activeCount)} inside visible selection`
      : cluster
      ? `${cluster.family} topic · ${estimatedDocsLabel(activeCount)}`
      : activeFamily
        ? `${estimatedDocsLabel(activeCount)} selected by family`
        : filter
          ? `${filter.description} · ${estimatedDocsLabel(activeCount)}`
          : lassoBounds
            ? `${estimatedDocsLabel(activeCount)} inside drawn bounds`
        : null;
  const activeMode = mode === "settings" ? "settings" : "explorer";
  const modeTitle = activeMode === "settings" ? "View settings" : "Inspector";
  const detailBlocked = Boolean(selected && detailPreviewDisabled);

  if (!open) {
    return (
      <button
        ref={reopenButtonRef}
        className="sidecar-reopen"
        type="button"
        aria-controls={panelId}
        aria-expanded="false"
        onClick={onOpen}
      >
        Atlas tools
      </button>
    );
  }

  return (
    <aside id={panelId} className="atlas-rail" aria-label="Atlas workspace">
      <header className="sidecar-header">
        <div>
          <span>Member ontology</span>
          <h2>{modeTitle}</h2>
        </div>
        <button
          ref={collapseButtonRef}
          type="button"
          aria-label="Collapse atlas tools"
          aria-controls={panelId}
          aria-expanded="true"
          onClick={onClose}
        >
          ^
        </button>
      </header>

      <nav className="sidecar-tabs" aria-label="Atlas sidecar mode">
        <button
          aria-pressed={activeMode === "explorer"}
          className={activeMode === "explorer" ? "active" : ""}
          type="button"
          onClick={() => onMode("explorer")}
        >
          Inspect
        </button>
        <button
          aria-pressed={activeMode === "settings"}
          className={activeMode === "settings" ? "active" : ""}
          type="button"
          onClick={() => onMode("settings")}
        >
          View
        </button>
      </nav>

      <details className="sidecar-more">
        <summary>
          <Icon name="more" />
          <span>Export</span>
        </summary>
        <div className="sidecar-actions" aria-label="Atlas utilities">
          <button type="button" onClick={onExport} disabled={exportDisabled} title={exportDisabled ? protectedWorkflowStatus : undefined}>
            <Icon name="download" />
            Export demo manifest
          </button>
        </div>
      </details>

      {activeMode === "explorer" ? (
        <>
          <section className={selectionCollapsed ? "rail-section collapsed" : "rail-section"}>
            <header>
              <h2>Selection</h2>
              <button
                type="button"
                aria-label={selectionCollapsed ? "Expand selection" : "Collapse selection"}
                aria-controls={selectionRegionId}
                aria-expanded={!selectionCollapsed}
                onClick={onToggleSelectionCollapsed}
              >
                {selectionCollapsed ? "v" : "^"}
              </button>
            </header>
            <div id={selectionRegionId} hidden={selectionCollapsed}>
                <SelectionScopeCard scope={selectionScope} />
                <button
                  ref={tableButtonRef}
                  className="rail-action-button"
                  type="button"
                  onClick={onTable}
                  disabled={tableDisabled}
                  title={tableDisabled ? protectedWorkflowStatus : undefined}
                >
                  <Icon name="table" />
                  Sample table
                </button>
                <details
                  className="rail-disclosure"
                  open={selectionToolsOpen}
                  onToggle={(event) => onSelectionToolsOpenChange(event.currentTarget.open)}
                >
                  <summary>
                    <span>Selection tools</span>
                    <small>Filter, lasso, pin</small>
                  </summary>
                  <div className="tool-row">
                    <ToolButton
                      active={selectionTool === "filter"}
                      icon="filter"
                      label="Filters"
                      onClick={() => onSelectionTool("filter")}
                    />
                    <ToolButton
                      active={selectionTool === "lasso"}
                      disabled={lassoDisabled}
                      icon="lasso"
                      label="Lasso"
                      title={lassoDisabled ? protectedWorkflowStatus : "Lasso"}
                      onClick={() => onSelectionTool("lasso")}
                    />
                    <ToolButton active={selectionTool === "pin"} icon="pin" label="Pin" onClick={() => onSelectionTool("pin")} />
                  </div>
                  <SelectionEditor
                    selectionTool={selectionTool}
                    activeFilter={activeFilter}
                    onFilter={onFilter}
                    onSettings={onSettings}
                    onClearTool={onClearTool}
                  />
                </details>
                <details
                  className="rail-disclosure"
                  open={layerMapOpen}
                  onToggle={(event) => onLayerMapOpenChange(event.currentTarget.open)}
                >
                  <summary>
                    <span>Layer map</span>
                    <small>Family selectors</small>
                  </summary>
                  <FpfLayerStrip activeFamily={activeFamily} onFamily={onFamily} />
                </details>
            </div>
          </section>

          <section className={previewCollapsed ? "rail-section data-preview-section collapsed" : "rail-section data-preview-section"}>
            <header>
              <h2>Data Preview</h2>
              <button
                type="button"
                aria-label={previewCollapsed ? "Expand data preview" : "Collapse data preview"}
                aria-controls={previewRegionId}
                aria-expanded={!previewCollapsed}
                onClick={onTogglePreviewCollapsed}
              >
                {previewCollapsed ? "v" : "^"}
              </button>
            </header>
            <div id={previewRegionId} hidden={previewCollapsed}>
              {title ? (
                <div className="preview-card">
                  <small>{detailBlocked ? "protected detail" : selected ? "document record" : "selection"}</small>
                  <h3>{detailBlocked ? "Protected document" : title}</h3>
                  <p>{detailBlocked ? protectedWorkflowStatus : subtitle}</p>
                  {selected && !detailBlocked ? (
                    <dl>
                      <div>
                        <dt>Acuity</dt>
                        <dd>{selected.acuity}</dd>
                      </div>
                      <div>
                        <dt>Continuity</dt>
                        <dd>{selected.continuity}</dd>
                      </div>
                      <div>
                        <dt>Feature vector</dt>
                        <dd>{EMBEDDING_DIMENSIONS.length}D demo</dd>
                      </div>
                    </dl>
                  ) : null}
                  <button type="button" onClick={onClear}>
                    Clear selection
                  </button>
                </div>
              ) : (
                <div className="empty-selection">
                  <EmptySelectionArt />
                </div>
              )}
            </div>
          </section>
        </>
      ) : null}

      {activeMode === "settings" ? (
        <section className="rail-section sidecar-main">
          <ViewSettingsPanel
            colorMode={colorMode}
            pointSize={pointSize}
            pointAlpha={pointAlpha}
            labelsVisible={labelsVisible}
            viewMode={viewMode}
            activeLens={activeLens}
            onLens={onLens}
            onColorMode={onColorMode}
            onPointSize={onPointSize}
            onPointAlpha={onPointAlpha}
            onLabelsVisible={onLabelsVisible}
          />
        </section>
      ) : null}

    </aside>
  );
}

function Toggle({ checked, onChange, label }) {
  return (
    <label className="toggle-control">
      <input type="checkbox" checked={checked} onChange={(event) => onChange(event.target.checked)} />
      <span />
      <strong>{label}</strong>
    </label>
  );
}

function ColorSwatches() {
  return (
    <div className="swatches" aria-label="ontology categorical palette">
      {ONTOLOGY_COLORS.map((color) => (
        <span key={color} style={{ backgroundColor: color }} />
      ))}
    </div>
  );
}

function ViewSettingsPanel({
  colorMode,
  pointSize,
  pointAlpha,
  labelsVisible,
  viewMode,
  activeLens,
  onLens,
  onColorMode,
  onPointSize,
  onPointAlpha,
  onLabelsVisible
}) {
  const currentLens = findLensPreset(activeLens);
  return (
    <div className="settings-panel">
      <fieldset className="lens-presets">
        <legend>Lens</legend>
        <div>
          {LENS_PRESETS.map((lens) => (
            <button
              key={lens.key}
              data-lens={lens.key}
              type="button"
              className={lens.key === currentLens?.key ? "active" : ""}
              aria-label={lens.label}
              aria-pressed={lens.key === currentLens?.key}
              onClick={() => onLens(lens.key)}
            >
              <span className={`lens-preview ${lens.key}`} aria-hidden="true">
                <i />
                <i />
                <i />
                <i />
              </span>
              <span>
                <strong>{lens.label}</strong>
                <em>{lens.summary}</em>
                <small>{lens.note}</small>
              </span>
            </button>
          ))}
        </div>
      </fieldset>
      <label>
        Color by
        <select value={colorMode} onChange={(event) => onColorMode(event.target.value)}>
          <option value="ontology">Demo topic: specific</option>
          <option value="family">FPF ontology family</option>
          <option value="acuity">Acuity score</option>
          <option value="continuity">Care continuity</option>
        </select>
      </label>
      <label>
        Color Scheme
        <div className="scheme-select">
          <span>ontology categorical</span>
          <ColorSwatches />
        </div>
      </label>
      <div className="lens-state" aria-label="Current lens projection">
        <span>Projection</span>
        <strong>{viewMode}</strong>
        <small>{currentLens?.label ?? "Custom"}</small>
      </div>
      <label>
        Point Size
        <input
          type="range"
          min="0.55"
          max="2.4"
          step="0.05"
          value={pointSize}
          onChange={(event) => onPointSize(Number(event.target.value))}
        />
      </label>
      <label>
        Point Opacity
        <input
          type="range"
          min="0.28"
          max="1"
          step="0.04"
          value={pointAlpha}
          onChange={(event) => onPointAlpha(Number(event.target.value))}
        />
      </label>
      <Toggle checked={labelsVisible} onChange={onLabelsVisible} label="Show ontology region labels" />
    </div>
  );
}

function Tooltip({ record, point }) {
  if (!record || !point) {
    return null;
  }
  const left = typeof window === "undefined" ? point.x + 14 : Math.min(point.x + 14, window.innerWidth - 292);
  const top = typeof window === "undefined" ? point.y + 14 : Math.min(point.y + 14, window.innerHeight - 128);
  return (
    <div className="tooltip" style={{ left: Math.max(8, left), top: Math.max(64, top) }}>
      <strong>{record.id}</strong>
      <span>{record.label}</span>
      <em>
        {record.plan}, acuity {record.acuity}, continuity {record.continuity}
      </em>
    </div>
  );
}

function MapControls({ zoomLevel, onZoomIn, onZoomOut, onReset }) {
  return (
    <div className="map-controls" aria-label="Map controls">
      <output aria-label="Zoom level">{zoomLevel.toFixed(1)}x</output>
      <button type="button" onClick={onZoomIn} aria-label="Zoom in">
        <Icon name="plus" />
      </button>
      <button type="button" onClick={onZoomOut} aria-label="Zoom out">
        <Icon name="minus" />
      </button>
      <button type="button" onClick={onReset} aria-label="Fit map">
        <Icon name="locate" />
      </button>
    </div>
  );
}

function TablePanel({ open, rows, tableNote, onClose }) {
  const closeRef = useRef(null);
  const headingId = "document-table-heading";

  useEffect(() => {
    if (open) {
      window.requestAnimationFrame(() => closeRef.current?.focus());
    }
  }, [open]);

  if (!open) {
    return null;
  }

  const onKeyDown = (event) => {
    if (event.key === "Escape") {
      event.preventDefault();
      onClose();
    }
  };

  return (
    <section className="table-panel" aria-labelledby={headingId} onKeyDown={onKeyDown}>
      <header>
        <div>
          <strong id={headingId}>Sample Preview</strong>
          <span>{tableNote}</span>
        </div>
        <button ref={closeRef} type="button" onClick={onClose} aria-label="Close sample preview">
          <Icon name="close" />
        </button>
      </header>
      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              <th>Document</th>
              <th>Topic</th>
              <th>Family</th>
              <th>Plan</th>
              <th>Acuity</th>
              <th>Continuity</th>
            </tr>
          </thead>
          <tbody>
            {rows.length ? (
              rows.map((row) => (
                <tr key={row.id}>
                  <td>{row.id}</td>
                  <td>{row.label}</td>
                  <td>{row.family}</td>
                  <td>{row.plan}</td>
                  <td>{row.acuity}</td>
                  <td>{row.continuity}</td>
                </tr>
              ))
            ) : (
              <tr>
                <td className="table-empty-row" colSpan="6">No rows for the current selection.</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </section>
  );
}

function drawTopicLabel(ctx, clusterIndex, label, screen, cameraZoom) {
  const fontSize = labelFontSize(cameraZoom);
  ctx.save();
  ctx.font = `700 ${fontSize}px Inter, Arial, sans-serif`;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.lineJoin = "round";
  ctx.shadowColor = "rgba(31, 41, 55, 0.55)";
  ctx.shadowBlur = 10;
  ctx.shadowOffsetX = 0;
  ctx.shadowOffsetY = 2;
  ctx.strokeStyle = "rgba(255, 255, 255, 0.98)";
  ctx.lineWidth = 4.6;
  ctx.strokeText(label, screen.x, screen.y);
  ctx.fillStyle = "rgba(83, 91, 95, 0.98)";
  ctx.fillText(label, screen.x, screen.y);
  const target = makeLabelHitTarget({
    clusterIndex,
    groupId: groupIdForClusterIndex(clusterIndex),
    labelId: `label:${ONTOLOGY_CLUSTERS[clusterIndex]?.key ?? clusterIndex}`,
    label,
    screen,
    cameraZoom,
    textWidth: ctx.measureText(label).width
  });
  ctx.restore();
  return target;
}

function indexesForSelection(data, activeCluster, activeFamily) {
  if (activeCluster !== null) {
    return data.indexesByCluster[activeCluster] ?? new Uint32Array();
  }
  if (activeFamily !== null) {
    return data.indexesByFamily[activeFamily] ?? new Uint32Array();
  }
  return data.visibleIndexes;
}

function isRenderableIndex(data, index, options) {
  const { active, family, filterKey, lassoBounds, mode, selectedIndex } = options;
  const clusterIndex = data.cluster[index];
  const clusterFamily = (data.clusters ?? ONTOLOGY_CLUSTERS)[clusterIndex].family;
  if (active !== null && clusterIndex !== active && index !== selectedIndex) {
    return false;
  }
  if (family !== null && clusterFamily !== family && index !== selectedIndex) {
    return false;
  }
  if (!matchesFilter(data, index, filterKey)) {
    return false;
  }
  if (!matchesLasso(data, index, mode, lassoBounds)) {
    return false;
  }
  return true;
}

function overviewPointSizeBucket(pointSize) {
  return Math.round(pointSize * 4) / 4;
}

function makeLayerKey({ activeCluster, activeFamily, colorMode, pointSize, viewMode }) {
  return [activeCluster ?? "all", activeFamily ?? "all", colorMode, overviewPointSizeBucket(pointSize), viewMode].join("|");
}

function createPointLayer(data, indexes, viewMode, colorMode, pointSize) {
  const bounds = data.boundsByMode[viewMode] ?? data.boundsByMode.ontology;
  const edge = Math.min(1800, Math.max(900, Math.ceil(Math.sqrt(indexes.length) * 2.1)));
  const canvas = document.createElement("canvas");
  canvas.width = edge;
  canvas.height = edge;
  const ctx = canvas.getContext("2d");
  const width = Math.max(1, bounds.maxX - bounds.minX);
  const height = Math.max(1, bounds.maxY - bounds.minY);
  const markSize = Math.max(0.7, Math.min(2.2, overviewPointSizeBucket(pointSize) * 1.1));
  ctx.globalAlpha = 1;

  for (let cursor = 0; cursor < indexes.length; cursor += 1) {
    const index = indexes[cursor];
    const projected = projectPoint(data, index, viewMode);
    const x = ((projected.x - bounds.minX) / width) * edge;
    const y = ((projected.y - bounds.minY) / height) * edge;
    ctx.fillStyle = colorForPoint(data, index, colorMode);
    ctx.beginPath();
    ctx.arc(x, y, markSize / 2, 0, Math.PI * 2);
    ctx.fill();
  }

  return { bounds, canvas };
}

function drawPointLayer(ctx, layer, transform, camera, pointAlpha) {
  const topLeft = worldToScreen({ x: layer.bounds.minX, y: layer.bounds.minY }, transform, camera);
  const bottomRight = worldToScreen({ x: layer.bounds.maxX, y: layer.bounds.maxY }, transform, camera);
  ctx.globalAlpha = pointAlpha;
  ctx.imageSmoothingEnabled = false;
  ctx.drawImage(layer.canvas, topLeft.x, topLeft.y, bottomRight.x - topLeft.x, bottomRight.y - topLeft.y);
  ctx.imageSmoothingEnabled = true;
  ctx.globalAlpha = 1;
}

function collectVisibleIndexes(data, mode, transform, camera, renderOptions, budget = Infinity, selectedIndex = null) {
  const bounds = getWorldViewport(transform, camera);
  const scanBounds = intersectBounds(bounds, renderOptions.lassoBounds);
  if (!boundsAreValid(scanBounds)) {
    return [];
  }
  const spatialIndex = data.spatialIndexes[mode] ?? data.spatialIndex;
  const minCellX = Math.floor(scanBounds.minX / data.cellSize);
  const maxCellX = Math.floor(scanBounds.maxX / data.cellSize);
  const minCellY = Math.floor(scanBounds.minY / data.cellSize);
  const maxCellY = Math.floor(scanBounds.maxY / data.cellSize);
  const indexes = [];
  const buckets = [];
  const scopedRender =
    renderOptions.active !== null || renderOptions.family !== null || renderOptions.filterKey || renderOptions.lassoBounds;
  const isVisibleRenderableIndex = (index) =>
    pointInsideBounds(projectPoint(data, index, mode), bounds) && isRenderableIndex(data, index, renderOptions);

  for (let cellX = minCellX; cellX <= maxCellX; cellX += 1) {
    for (let cellY = minCellY; cellY <= maxCellY; cellY += 1) {
      const bucket = spatialBucket(spatialIndex, cellX, cellY);
      if (bucket) {
        buckets.push({ bucket, cellX, cellY });
      }
    }
  }

  if (Number.isFinite(budget) && scopedRender) {
    let seenMatches = 0;
    for (const { bucket } of buckets) {
      for (const index of bucket) {
        if (!isVisibleRenderableIndex(index)) {
          continue;
        }
        seenMatches += 1;
        if (indexes.length < budget) {
          indexes.push(index);
        } else {
          const replacement = Math.floor(hash01(index, 701) * seenMatches);
          if (replacement < budget) {
            indexes[replacement] = index;
          }
        }
      }
    }
  } else if (Number.isFinite(budget)) {
    const perBucketBudget = Math.max(1, Math.ceil(budget / Math.max(1, buckets.length)));
    for (const { bucket, cellX, cellY } of buckets) {
      if (indexes.length >= budget) {
        break;
      }
      const start = bucket.length <= 1 ? 0 : Math.abs((cellX * 73856093) ^ (cellY * 19349663)) % bucket.length;
      let addedForBucket = 0;
      for (let visited = 0; visited < bucket.length && addedForBucket < perBucketBudget && indexes.length < budget; visited += 1) {
        const cursor = (start + visited) % bucket.length;
        const index = bucket[cursor];
        if (isVisibleRenderableIndex(index)) {
          indexes.push(index);
          addedForBucket += 1;
        }
      }
    }
  } else {
    for (const { bucket } of buckets) {
      for (const index of bucket) {
        if (isVisibleRenderableIndex(index)) {
          indexes.push(index);
        }
      }
    }
  }

  if (
    Number.isInteger(selectedIndex) &&
    selectedIndex >= 0 &&
    selectedIndex < data.count &&
    !indexes.includes(selectedIndex) &&
    isRenderableIndex(data, selectedIndex, renderOptions) &&
    pointInsideBounds(projectPoint(data, selectedIndex, mode), bounds)
  ) {
    if (indexes.length >= budget) {
      indexes[indexes.length - 1] = selectedIndex;
    } else {
      indexes.push(selectedIndex);
    }
  }

  return indexes;
}

function drawDirectPoints(ctx, data, indexes, options) {
  const { colorMode, mode, pointAlpha, pointSize, transform, camera } = options;
  const radius = clamp(0.48 + Math.sqrt(camera.zoom) * 0.62, 0.7, 5.2) * pointSize;
  const outlineMode = camera.zoom >= 8 || radius >= 3.4;
  ctx.globalAlpha = pointAlpha;
  ctx.lineWidth = clamp(radius * 0.28, 0.7, 1.4);
  ctx.strokeStyle = "rgba(255, 255, 255, 0.9)";

  for (let cursor = 0; cursor < indexes.length; cursor += 1) {
    const index = indexes[cursor];
    const projected = projectPoint(data, index, mode);
    const screen = worldToScreen(projected, transform, camera);
    if (screen.x < -8 || screen.x > transform.width + 8 || screen.y < -8 || screen.y > transform.height + 8) {
      continue;
    }
    const x = Math.round(screen.x);
    const y = Math.round(screen.y);
    ctx.fillStyle = colorForPoint(data, index, colorMode);
    ctx.beginPath();
    ctx.arc(x, y, radius, 0, Math.PI * 2);
    ctx.fill();
    if (outlineMode) {
      ctx.stroke();
    }
  }
  ctx.globalAlpha = 1;
}

function drawMemberHalo(ctx, data, record, mode, transform, camera, colorMode, ringColor) {
  const sampleIndex = record?.sampleIndex;
  const hasSamplePoint = Number.isInteger(sampleIndex) && sampleIndex >= 0 && sampleIndex < data.count;
  const projected = hasSamplePoint ? projectPoint(data, sampleIndex, mode) : recordProjection(record, mode);
  const screen = worldToScreen(projected, transform, camera);
  if (screen.x < -24 || screen.x > transform.width + 24 || screen.y < 40 || screen.y > transform.height + 24) {
    return;
  }
  const radius = clamp(1.4 + Math.sqrt(camera.zoom) * 0.74, 2.6, 6.2);
  ctx.save();
  ctx.fillStyle = hasSamplePoint ? colorForPoint(data, sampleIndex, colorMode) : colorForRecord(record, colorMode);
  ctx.strokeStyle = "rgba(255, 255, 255, 0.95)";
  ctx.lineWidth = 1.25;
  ctx.beginPath();
  ctx.arc(screen.x, screen.y, radius, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.strokeStyle = ringColor;
  ctx.lineWidth = 2.6;
  ctx.shadowColor = ringColor;
  ctx.shadowBlur = 10;
  ctx.beginPath();
  ctx.arc(screen.x, screen.y, radius + 7, 0, Math.PI * 2);
  ctx.stroke();
  ctx.restore();
}

function drawLassoDraft(ctx, draft) {
  if (!draft) {
    return;
  }
  const x = Math.min(draft.start.x, draft.current.x);
  const y = Math.min(draft.start.y, draft.current.y);
  const width = Math.abs(draft.current.x - draft.start.x);
  const height = Math.abs(draft.current.y - draft.start.y);
  ctx.save();
  ctx.setLineDash([6, 4]);
  ctx.strokeStyle = "#0e7490";
  ctx.lineWidth = 1.5;
  ctx.fillStyle = "rgba(8, 145, 178, 0.08)";
  ctx.fillRect(x, y, width, height);
  ctx.strokeRect(x, y, width, height);
  ctx.restore();
}

function AtlasCanvas({
  data,
  activeCluster,
  activeFamily,
  activeFilter,
  lassoBounds,
  colorMode,
  pointSize,
  pointAlpha,
  labelsVisible,
  viewMode,
  selectionTool,
  selected,
  pinnedMembers,
  setSelected,
  setHover,
  setHoverPoint,
  setSelectedMode,
  onSelectMember,
  onLasso,
  onPinMember,
  onClusterLabel,
  onClearSelection,
  onCanvasStatus,
  onZoomChange,
  cameraIntent,
  dockOpen,
  mapCommand
}) {
  const canvasRef = useRef(null);
  const cameraRef = useRef({ x: 20, y: -6, zoom: 1 });
  const draggingRef = useRef(null);
  const lassoDraftRef = useRef(null);
  const frameRef = useRef(null);
  const animationRef = useRef(null);
  const layerCacheRef = useRef(null);
  const labelTargetsRef = useRef([]);
  const lastCameraIntentNonceRef = useRef(null);
  const lastMapCommandNonceRef = useRef(null);
  const zoomLevelRef = useRef(1);
  const stateRef = useRef({
    activeCluster,
    activeFamily,
    activeFilter,
    lassoBounds,
    colorMode,
    pointSize,
    pointAlpha,
    labelsVisible,
    dockOpen,
    viewMode,
    selectionTool,
    pinnedMembers,
    selected
  });

  stateRef.current.activeCluster = activeCluster;
  stateRef.current.activeFamily = activeFamily;
  stateRef.current.activeFilter = activeFilter;
  stateRef.current.lassoBounds = lassoBounds;
  stateRef.current.colorMode = colorMode;
  stateRef.current.pointSize = pointSize;
  stateRef.current.pointAlpha = pointAlpha;
  stateRef.current.labelsVisible = labelsVisible;
  stateRef.current.dockOpen = dockOpen;
  stateRef.current.viewMode = viewMode;
  stateRef.current.selectionTool = selectionTool;
  stateRef.current.pinnedMembers = pinnedMembers;
  stateRef.current.selected = selected;

  const setCamera = useCallback(
    (camera) => {
      cameraRef.current = camera;
      const roundedZoom = Math.round(camera.zoom * 100) / 100;
      if (roundedZoom !== zoomLevelRef.current) {
        zoomLevelRef.current = roundedZoom;
        onZoomChange?.(roundedZoom);
      }
    },
    [onZoomChange]
  );

  // Invalidate the cached offscreen point layer whenever the dataset changes
  // (e.g. synthetic -> adapter), so a draw with unchanged lens/filter settings
  // never reuses the previous dataset's layer.
  useEffect(() => {
    layerCacheRef.current = null;
  }, [data]);

  const draw = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) {
      return;
    }
    const ctx = canvas.getContext("2d", { alpha: false });
    const rect = canvas.getBoundingClientRect();
    const dpr = window.devicePixelRatio || 1;
    const width = Math.max(1, Math.round(rect.width * dpr));
    const height = Math.max(1, Math.round(rect.height * dpr));
    if (canvas.width !== width || canvas.height !== height) {
      canvas.width = width;
      canvas.height = height;
    }

    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, 0, rect.width, rect.height);

    const camera = cameraRef.current;
    const transform = getCanvasTransform(canvas, camera, stateRef.current.dockOpen);
    const active = stateRef.current.activeCluster;
    const family = stateRef.current.activeFamily;
    const filterKey = stateRef.current.activeFilter;
    const currentLassoBounds = stateRef.current.lassoBounds;
    const mode = stateRef.current.viewMode;
    const selectedIndex = stateRef.current.selected?.sampleIndex ?? null;
    const directRender = camera.zoom > DIRECT_RENDER_ZOOM || filterKey !== null || currentLassoBounds !== null;
      if (directRender) {
      const renderOptions = {
        active,
        family,
        filterKey,
        lassoBounds: currentLassoBounds,
        mode,
        selectedIndex
      };
      const drawnIndexes = collectVisibleIndexes(data, mode, transform, camera, renderOptions, MAX_DIRECT_POINTS, selectedIndex);
      layerCacheRef.current = {
        key: `direct|${mode}|${active ?? "all"}|${family ?? "all"}|${filterKey ?? "all"}|${currentLassoBounds ? "lasso" : "all"}`,
        directIndexes: drawnIndexes,
        indexSet: makeIndexSet(drawnIndexes)
      };
      drawDirectPoints(ctx, data, drawnIndexes, {
        colorMode: stateRef.current.colorMode,
        mode,
        pointAlpha: stateRef.current.pointAlpha,
        pointSize: stateRef.current.pointSize,
        transform,
        camera
      });
    } else {
      const layerKey = makeLayerKey({
        activeCluster: active,
        activeFamily: family,
        colorMode: stateRef.current.colorMode,
        pointSize: stateRef.current.pointSize,
        viewMode: mode
      });
      if (layerCacheRef.current?.key !== layerKey) {
        const layerIndexes = indexesForSelection(data, active, family);
        layerCacheRef.current = {
          key: layerKey,
          layer: createPointLayer(data, layerIndexes, mode, stateRef.current.colorMode, stateRef.current.pointSize),
          layerIndexes,
          indexSet: null
        };
      }
      drawPointLayer(ctx, layerCacheRef.current.layer, transform, camera, stateRef.current.pointAlpha);
    }

    ctx.globalAlpha = 1;
    const nextLabelTargets = [];
    if (stateRef.current.labelsVisible) {
      (data.clusters ?? ONTOLOGY_CLUSTERS).forEach((cluster, index) => {
        if (active !== null && active !== index) {
          return;
        }
        if (family !== null && cluster.family !== family) {
          return;
        }
        const screen = worldToScreen(clusterAnchorForView(index, mode, data.clusters ?? ONTOLOGY_CLUSTERS), transform, camera);
        if (screen.x < -120 || screen.x > transform.width + 120 || screen.y < 44 || screen.y > transform.height + 80) {
          return;
        }
        nextLabelTargets.push(drawTopicLabel(ctx, index, cluster.label, screen, camera.zoom));
      });
    }
    labelTargetsRef.current = nextLabelTargets;

    (stateRef.current.pinnedMembers ?? []).forEach((record) => {
      drawMemberHalo(ctx, data, record, mode, transform, camera, stateRef.current.colorMode, "#f59e0b");
    });

    if (stateRef.current.selected) {
      drawMemberHalo(ctx, data, stateRef.current.selected, mode, transform, camera, stateRef.current.colorMode, "#0e7490");
    }
    drawLassoDraft(ctx, lassoDraftRef.current);
  }, [data]);

  const scheduleDraw = useCallback(() => {
    if (frameRef.current) {
      return;
    }
    frameRef.current = window.requestAnimationFrame(() => {
      frameRef.current = null;
      draw();
    });
  }, [draw]);

  const cancelAnimation = useCallback(() => {
    if (animationRef.current) {
      window.cancelAnimationFrame(animationRef.current);
      animationRef.current = null;
    }
  }, []);

  const animateCameraTo = useCallback(
    (target, duration = 650) => {
      cancelAnimation();
      const start = { ...cameraRef.current };
      const startedAt = performance.now();
      const step = (now) => {
        const t = clamp((now - startedAt) / duration, 0, 1);
        const eased = easeOutCubic(t);
        setCamera({
          x: start.x + (target.x - start.x) * eased,
          y: start.y + (target.y - start.y) * eased,
          zoom: start.zoom + (target.zoom - start.zoom) * eased
        });
        scheduleDraw();
        if (t < 1) {
          animationRef.current = window.requestAnimationFrame(step);
        } else {
          animationRef.current = null;
        }
      };
      animationRef.current = window.requestAnimationFrame(step);
    },
    [cancelAnimation, scheduleDraw, setCamera]
  );

  const hitTestAtPoint = useCallback(
    (point) => {
      const canvas = canvasRef.current;
      if (!canvas) {
        return null;
      }
      const camera = cameraRef.current;
      const transform = getCanvasTransform(canvas, camera, stateRef.current.dockOpen);
      const world = screenToWorld(point, transform, camera);
      const active = stateRef.current.activeCluster;
      const family = stateRef.current.activeFamily;
      const filterKey = stateRef.current.activeFilter;
      const currentLassoBounds = stateRef.current.lassoBounds;
      const mode = stateRef.current.viewMode;
      const selectedIndex = stateRef.current.selected?.sampleIndex ?? null;
      const directRender = camera.zoom > DIRECT_RENDER_ZOOM || filterKey !== null || currentLassoBounds !== null;
      const renderOptions = {
        active,
        family,
        filterKey,
        lassoBounds: currentLassoBounds,
        mode,
        selectedIndex
      };
      const threshold = directRender ? 10 / transform.scale : Math.max(9 / transform.scale, 2.5);
      const radiusCells = Math.max(1, Math.ceil(threshold / data.cellSize));
      let nearestIndex = null;
      let nearestRecord = null;
      let nearestDistance = threshold * threshold;
      const highlightedRecords = [
        ...(stateRef.current.pinnedMembers ?? []),
        stateRef.current.selected
      ].filter(Boolean);
      highlightedRecords.forEach((record) => {
        const projected = recordProjection(record, mode);
        const dx = projected.x - world.x;
        const dy = projected.y - world.y;
        const distance = dx * dx + dy * dy;
        if (distance < nearestDistance) {
          nearestDistance = distance;
          nearestRecord = record;
          nearestIndex = null;
        }
      });
      const gx = Math.floor(world.x / data.cellSize);
      const gy = Math.floor(world.y / data.cellSize);
      const spatialIndex = data.spatialIndexes[mode] ?? data.spatialIndex;
      const layerCache = layerCacheRef.current;
      if (directRender && !layerCache?.directIndexes) {
        return null;
      }
      let renderedIndexes = directRender ? null : layerCache?.layerIndexes;
      let renderedIndexSet = directRender ? layerCache?.indexSet : null;
      if (directRender && layerCache?.directIndexes) {
        renderedIndexes = layerCache.directIndexes;
      }
      if (directRender && !renderedIndexSet && renderedIndexes) {
        renderedIndexSet = makeIndexSet(renderedIndexes);
        layerCache.indexSet = renderedIndexSet;
      }
      if (!renderedIndexes) {
        return null;
      }

      for (let offsetX = -radiusCells; offsetX <= radiusCells; offsetX += 1) {
        for (let offsetY = -radiusCells; offsetY <= radiusCells; offsetY += 1) {
          const bucket = spatialBucket(spatialIndex, gx + offsetX, gy + offsetY);
          if (!bucket) {
            continue;
          }
          for (const index of bucket) {
            const wasRendered = directRender ? renderedIndexSet.has(index) : sortedIndexIncludes(renderedIndexes, index);
            if (!wasRendered) {
              continue;
            }
            if (!isRenderableIndex(data, index, renderOptions)) {
              continue;
            }
            const projected = projectPoint(data, index, mode);
            const dx = projected.x - world.x;
            const dy = projected.y - world.y;
            const distance = dx * dx + dy * dy;
            if (distance < nearestDistance) {
              nearestDistance = distance;
              nearestIndex = index;
              nearestRecord = null;
            }
          }
        }
      }

      if (nearestRecord) {
        return { record: nearestRecord, point };
      }
      if (nearestIndex === null) {
        return null;
      }
      return { record: makeSampleMemberRecord(data, nearestIndex), point };
    },
    [data]
  );

  const hitTest = useCallback(
    (event) => {
      const canvas = canvasRef.current;
      if (!canvas) {
        return null;
      }
      const rect = canvas.getBoundingClientRect();
      return hitTestAtPoint({ x: event.clientX - rect.left, y: event.clientY - rect.top });
    },
    [hitTestAtPoint]
  );

  const labelHitTestAtPoint = useCallback((point) => hitTestLabelTargets(point, labelTargetsRef.current), []);

  useEffect(() => {
    draw();
    const onResize = () => scheduleDraw();
    window.addEventListener("resize", onResize);
    return () => {
      window.removeEventListener("resize", onResize);
      cancelAnimation();
      if (frameRef.current) {
        window.cancelAnimationFrame(frameRef.current);
      }
    };
  }, [cancelAnimation, draw, scheduleDraw]);

  useEffect(() => {
    if (!cameraIntent) {
      scheduleDraw();
      return;
    }
    if (lastCameraIntentNonceRef.current === cameraIntent.nonce) {
      scheduleDraw();
      return;
    }
    lastCameraIntentNonceRef.current = cameraIntent.nonce;
    animateCameraTo({ x: cameraIntent.x, y: cameraIntent.y, zoom: cameraIntent.zoom });
  }, [animateCameraTo, cameraIntent, scheduleDraw]);

  useEffect(() => {
    if (!mapCommand) {
      return;
    }
    if (lastMapCommandNonceRef.current === mapCommand.nonce) {
      return;
    }
    lastMapCommandNonceRef.current = mapCommand.nonce;
    const camera = cameraRef.current;
    if (mapCommand.type === "zoom") {
      animateCameraTo({ ...camera, zoom: clamp(camera.zoom * mapCommand.factor, MIN_ZOOM, MAX_ZOOM) }, 340);
    }
    if (mapCommand.type === "reset") {
      animateCameraTo({ x: 20, y: -6, zoom: 1 }, 520);
    }
  }, [animateCameraTo, mapCommand]);

  useEffect(() => {
    scheduleDraw();
  }, [
    activeCluster,
    activeFamily,
    activeFilter,
    colorMode,
    dockOpen,
    labelsVisible,
    lassoBounds,
    pinnedMembers,
    pointAlpha,
    pointSize,
    selected,
    selectionTool,
    scheduleDraw,
    viewMode
  ]);

  const onWheel = (event) => {
    event.preventDefault();
    cancelAnimation();
    const canvas = canvasRef.current;
    if (!canvas) {
      return;
    }
    const rect = canvas.getBoundingClientRect();
    const camera = cameraRef.current;
    const transform = getCanvasTransform(canvas, camera, stateRef.current.dockOpen);
    const cursor = { x: event.clientX - rect.left, y: event.clientY - rect.top };
    const before = screenToWorld(cursor, transform, camera);
    const nextZoom = clamp(camera.zoom * Math.exp(-event.deltaY * 0.0021), MIN_ZOOM, MAX_ZOOM);
    const nextCamera = { ...camera, zoom: nextZoom };
    const nextTransform = getCanvasTransform(canvas, nextCamera, stateRef.current.dockOpen);
    const after = screenToWorld(cursor, nextTransform, nextCamera);
    setCamera({
      x: camera.x + before.x - after.x,
      y: camera.y + before.y - after.y,
      zoom: nextZoom
    });
    scheduleDraw();
  };

  const onPointerDown = (event) => {
    cancelAnimation();
    const canvas = canvasRef.current;
    if (!canvas) {
      return;
    }
    const rect = canvas.getBoundingClientRect();
    const point = { x: event.clientX - rect.left, y: event.clientY - rect.top };
    if (stateRef.current.selectionTool === "lasso") {
      draggingRef.current = {
        type: "lasso",
        start: point,
        current: point,
        moved: false
      };
      lassoDraftRef.current = { start: point, current: point };
      event.currentTarget.setPointerCapture(event.pointerId);
      scheduleDraw();
      return;
    }
    draggingRef.current = {
      type: "pan",
      x: event.clientX,
      y: event.clientY,
      camera: { ...cameraRef.current },
      moved: false
    };
    event.currentTarget.setPointerCapture(event.pointerId);
  };

  const onPointerMove = (event) => {
    const drag = draggingRef.current;
    const canvas = canvasRef.current;
    if (!canvas) {
      return;
    }
    if (drag) {
      if (drag.type === "lasso") {
        const rect = canvas.getBoundingClientRect();
        const current = { x: event.clientX - rect.left, y: event.clientY - rect.top };
        draggingRef.current = {
          ...drag,
          current,
          moved: drag.moved || Math.abs(current.x - drag.start.x) + Math.abs(current.y - drag.start.y) > 8
        };
        lassoDraftRef.current = { start: drag.start, current };
        scheduleDraw();
        return;
      }
      const transform = getCanvasTransform(canvas, drag.camera, stateRef.current.dockOpen);
      const dx = (event.clientX - drag.x) / transform.scale;
      const dy = (event.clientY - drag.y) / transform.scale;
      draggingRef.current.moved = draggingRef.current.moved || Math.abs(dx) + Math.abs(dy) > 1.5;
      setCamera({
        ...drag.camera,
        x: drag.camera.x - dx,
        y: drag.camera.y - dy
      });
      scheduleDraw();
      return;
    }
    const rect = canvas.getBoundingClientRect();
    const point = { x: event.clientX - rect.left, y: event.clientY - rect.top };
    const pointHitPriority = cameraRef.current.zoom >= 7 || stateRef.current.selectionTool === "pin";
    if (pointHitPriority) {
      const hit = hitTest(event);
      if (hit?.record) {
        canvas.style.cursor = "pointer";
        setHover(hit.record);
        setHoverPoint(hit.point);
        return;
      }
    }
    const labelHit = labelHitTestAtPoint(point);
    if (labelHit) {
      canvas.style.cursor = "pointer";
      setHover(null);
      setHoverPoint(null);
      return;
    }
    const hit = pointHitPriority ? null : hitTest(event);
    canvas.style.cursor = hit?.record ? "pointer" : "grab";
    setHover(hit?.record ?? null);
    setHoverPoint(hit?.point ?? null);
  };

  const onPointerUp = (event) => {
    const drag = draggingRef.current;
    draggingRef.current = null;
    if (drag?.type === "lasso") {
      const canvas = canvasRef.current;
      if (!canvas) {
        return;
      }
      const rect = canvas.getBoundingClientRect();
      const current = { x: event.clientX - rect.left, y: event.clientY - rect.top };
      lassoDraftRef.current = null;
      if (drag.moved) {
        const transform = getCanvasTransform(canvas, cameraRef.current, stateRef.current.dockOpen);
        const first = screenToWorld(drag.start, transform, cameraRef.current);
        const second = screenToWorld(current, transform, cameraRef.current);
        onLasso({
          minX: Math.min(first.x, second.x),
          minY: Math.min(first.y, second.y),
          maxX: Math.max(first.x, second.x),
          maxY: Math.max(first.y, second.y)
        });
      }
      scheduleDraw();
      return;
    }
    if (drag && !drag.moved) {
      const canvas = canvasRef.current;
      if (!canvas) {
        return;
      }
      const rect = canvas.getBoundingClientRect();
      const point = { x: event.clientX - rect.left, y: event.clientY - rect.top };
      const activation = resolveCanvasActivation({
        point,
        labelTargets: labelTargetsRef.current,
        getPointHit: () => hitTest(event),
        selectionTool: stateRef.current.selectionTool,
        preferPointHit: cameraRef.current.zoom >= 7 || stateRef.current.selectionTool === "pin"
      });
      if (activation.type === "cluster-label") {
        setHover(null);
        setHoverPoint(null);
        onClusterLabel(activation.groupId, "map label", activation.clusterIndex);
        return;
      }
      if (activation.type === "pin-record") {
        onPinMember(activation.record);
      } else if (activation.type === "select-record") {
        onSelectMember?.(activation.record);
        onCanvasStatus?.(`${activation.record.id} selected`);
      }
    }
  };

  const onKeyDown = (event) => {
    cancelAnimation();
    const camera = cameraRef.current;
    const pan = 24 / camera.zoom;
    if (event.key === "Escape") {
      event.preventDefault();
      draggingRef.current = null;
      lassoDraftRef.current = null;
      setHover(null);
      setHoverPoint(null);
      if (onClearSelection) {
        onClearSelection();
      } else {
        setSelected(null);
        setSelectedMode?.(null);
      }
      onCanvasStatus?.("Canvas selection cleared");
      scheduleDraw();
      return;
    }
    if (event.key === "Home" || event.key === "0") {
      event.preventDefault();
      animateCameraTo({ x: 20, y: -6, zoom: 1 }, 360);
      onCanvasStatus?.("Map fit reset");
      return;
    }
    if (event.key === "Enter" || event.key.toLowerCase() === "c") {
      event.preventDefault();
      const canvas = canvasRef.current;
      if (!canvas) {
        return;
      }
      const transform = getCanvasTransform(canvas, cameraRef.current, stateRef.current.dockOpen);
      const centerPoint = { x: transform.anchorX, y: transform.anchorY };
      const activation = resolveCanvasActivation({
        point: centerPoint,
        labelTargets: labelTargetsRef.current,
        getPointHit: () => hitTestAtPoint(centerPoint),
        selectionTool: event.key.toLowerCase() === "c" ? "pin" : stateRef.current.selectionTool,
        preferPointHit: cameraRef.current.zoom >= 7 || event.key.toLowerCase() === "c" || stateRef.current.selectionTool === "pin"
      });
      if (activation.type === "cluster-label") {
        setHover(null);
        setHoverPoint(null);
        onClusterLabel(activation.groupId, "map label", activation.clusterIndex);
        scheduleDraw();
        return;
      }
      if (activation.type === "empty") {
        onCanvasStatus?.("No document at viewport center");
        return;
      }
      if (activation.type === "pin-record") {
        onPinMember(activation.record);
      } else {
        onSelectMember?.(activation.record);
        onCanvasStatus?.(`${activation.record.id} selected`);
      }
      setHover(activation.record);
      setHoverPoint(activation.point);
      scheduleDraw();
      return;
    }
    if (event.key === "ArrowUp") {
      event.preventDefault();
      setCamera({ ...camera, y: camera.y - pan });
    } else if (event.key === "ArrowDown") {
      event.preventDefault();
      setCamera({ ...camera, y: camera.y + pan });
    } else if (event.key === "ArrowLeft") {
      event.preventDefault();
      setCamera({ ...camera, x: camera.x - pan });
    } else if (event.key === "ArrowRight") {
      event.preventDefault();
      setCamera({ ...camera, x: camera.x + pan });
    } else if (event.key === "+" || event.key === "=") {
      event.preventDefault();
      setCamera({ ...camera, zoom: clamp(camera.zoom * 1.45, MIN_ZOOM, MAX_ZOOM) });
    } else if (event.key === "-" || event.key === "_") {
      event.preventDefault();
      setCamera({ ...camera, zoom: clamp(camera.zoom / 1.45, MIN_ZOOM, MAX_ZOOM) });
    } else {
      return;
    }
    scheduleDraw();
  };

  return (
    <>
      <label className="cluster-shortcut-select">
        <span>Region label</span>
        <select
          value={activeCluster ?? ""}
          onChange={(event) => {
            if (event.target.value === "") {
              onClearSelection?.();
              return;
            }
            const nextCluster = Number(event.target.value);
            if (Number.isInteger(nextCluster) && nextCluster >= 0 && nextCluster < (data?.clusters ?? ONTOLOGY_CLUSTERS).length) {
              onClusterLabel(groupIdForClusterIndex(nextCluster), "map label", nextCluster);
            }
          }}
        >
          <option value="">Select region label</option>
          {(data?.clusters ?? ONTOLOGY_CLUSTERS).map((cluster, index) => (
            <option key={cluster.key} value={index}>
              {cluster.label}
            </option>
          ))}
        </select>
      </label>
      <canvas
        ref={canvasRef}
        className="atlas-canvas"
        onWheel={onWheel}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerLeave={() => {
          if (draggingRef.current) {
            return;
          }
          draggingRef.current = null;
          lassoDraftRef.current = null;
          if (canvasRef.current) {
            canvasRef.current.style.cursor = "";
          }
          setHover(null);
          setHoverPoint(null);
          scheduleDraw();
        }}
        onPointerCancel={() => {
          draggingRef.current = null;
          lassoDraftRef.current = null;
          if (canvasRef.current) {
            canvasRef.current.style.cursor = "";
          }
          setHover(null);
          setHoverPoint(null);
          scheduleDraw();
        }}
        onLostPointerCapture={() => {
          if (!draggingRef.current) {
            return;
          }
          draggingRef.current = null;
          lassoDraftRef.current = null;
          scheduleDraw();
        }}
        onKeyDown={onKeyDown}
        tabIndex={0}
        aria-label="Sixty-eight million document ontology atlas"
        aria-describedby="atlas-canvas-help"
      />
      <p id="atlas-canvas-help" className="sr-only">
        Use arrow keys to pan, plus and minus to zoom, Enter to select the center label or point, C to pin the center point, and Escape to clear selection.
      </p>
    </>
  );
}

export function App({ initialView = null } = {}) {
  const sidecarPanelId = "atlas-sidecar";
  const sidecarReopenRef = useRef(null);
  const sidecarCollapseRef = useRef(null);
  const tableButtonRef = useRef(null);
  const [data, setData] = useState(null);
  const [dockOpen, setDockOpen] = useState(true);
  const [dockTab, setDockTab] = useState("explorer");
  const [query, setQuery] = useState("");
  const [colorMode, setColorMode] = useState("ontology");
  const [pointSize, setPointSize] = useState(1);
  const [pointAlpha, setPointAlpha] = useState(1);
  const [labelsVisible, setLabelsVisible] = useState(true);
  const [viewMode, setViewMode] = useState("ontology");
  const [activeLens, setActiveLens] = useState("ontology");
  const [activeCluster, setActiveCluster] = useState(null);
  const [activeFamily, setActiveFamily] = useState(null);
  const [activeFilter, setActiveFilter] = useState(null);
  const [lassoBounds, setLassoBounds] = useState(null);
  const [lassoCount, setLassoCount] = useState(0);
  const [pinnedMembers, setPinnedMembers] = useState([]);
  const [tableOpen, setTableOpen] = useState(false);
  const [selectionCollapsed, setSelectionCollapsed] = useState(false);
  const [previewCollapsed, setPreviewCollapsed] = useState(false);
  const [selectionToolsOpen, setSelectionToolsOpen] = useState(true);
  const [layerMapOpen, setLayerMapOpen] = useState(false);
  const [selectionTool, setSelectionTool] = useState("explore");
  const [selectionBasis, setSelectionBasis] = useState(null);
  const [selected, setSelected] = useState(null);
  const [selectedMode, setSelectedMode] = useState(null);
  const [hover, setHover] = useState(null);
  const [hoverPoint, setHoverPoint] = useState(null);
  const [cameraIntent, setCameraIntent] = useState(null);
  const [mapCommand, setMapCommand] = useState(null);
  const [zoomLevel, setZoomLevel] = useState(1);
  const [status, setStatus] = useState("Preparing 68,000,000-document demo sample");

  // Atlas context (present only when rendered through <OntologyAtlas>/<AtlasProvider>).
  // Each hook fails closed to null when the demo runs standalone, so this shell
  // behaves identically with or without a provider.
  const atlasController = useAtlasController();
  const contextAdapter = useAtlasAdapter();
  const contextManifest = useAtlasManifest();
  const contextSessionAccess = useAtlasSessionAccess();
  const initialViewRef = useRef(false);
  const dataRef = useRef(null);
  // Cluster/group descriptors that drive colors, legend, labels and anchors.
  // Adapter data attaches its resolved descriptors to the SoA; the synthetic
  // path has none, so this falls back to the built-in constant unchanged.
  const resolvedClusters = data?.clusters ?? ONTOLOGY_CLUSTERS;

  const clearHoverState = () => {
    setHover(null);
    setHoverPoint(null);
  };

  // Mirror the loaded dataset into a ref so the loader can tell whether data has
  // actually arrived, without depending on `data` (which would re-run the loader).
  useEffect(() => {
    dataRef.current = data;
  }, [data]);

  useEffect(() => {
    let cancelled = false;
    // Adapter-backed data path: when a real (non-synthetic) adapter + manifest
    // are present, render the adapter's render-safe points instead of the
    // built-in synthetic sample. Schema/coordinate normalization lives in
    // buildAtlasDataFromPoints.
    const useAdapterData =
      contextAdapter &&
      contextManifest &&
      contextManifest.sourceKind !== "synthetic-demo" &&
      typeof contextAdapter.loadPointTile === "function";
    if (useAdapterData) {
      setStatus("Loading atlas data");
      Promise.resolve(contextAdapter.loadPointTile({ z: 0, x: 0, y: 0 }))
        .then((payload) => {
          if (cancelled) {
            return;
          }
          const clusters = resolveAtlasClusters(contextManifest);
          const rawList = Array.isArray(payload)
            ? payload
            : payload?.points ?? payload?.data ?? payload?.features ?? [];
          // Normalize GeoJSON-style features (coordinates under `geometry`,
          // attributes under `properties`) into the flat render-safe point shape
          // buildAtlasDataFromPoints expects; non-feature entries pass through.
          const points = (Array.isArray(rawList) ? rawList : []).map((entry) =>
            entry && entry.geometry && Array.isArray(entry.geometry.coordinates)
              ? { ...(entry.properties ?? {}), x: entry.geometry.coordinates[0], y: entry.geometry.coordinates[1] }
              : entry
          );
          const corpusCount =
            Number(
              contextManifest?.counts?.corpus ??
                contextManifest?.counts?.total ??
                contextManifest?.corpusCount
            ) || points.length;
          setData(buildAtlasDataFromPoints(points, { clusters, corpusCount }));
          setStatus(points.length ? "Ready" : "Adapter returned no points");
        })
        .catch(() => {
          if (!cancelled) {
            // Fail closed: clear any data (e.g. synthetic data loaded before an
            // adapter was attached) so a failed production tile load never leaves
            // stale demo points rendered under the production adapter shell.
            setData(null);
            setStatus("Atlas adapter data failed");
          }
        });
      return () => {
        cancelled = true;
      };
    }

    // If an adapter is present, wait for its manifest before falling back to the
    // synthetic worker, so a real-adapter consumer never spins up (and discards)
    // the heavy synthetic sample.
    if (contextAdapter && !contextManifest) {
      return undefined;
    }

    // Synthetic demo path. Load only while no data is present yet, so a re-run
    // (when the manifest resolves) never restarts a completed load — yet a worker
    // terminated before it posted can still be retried (dataRef stays null until
    // data actually arrives).
    if (dataRef.current) {
      return undefined;
    }
    let worker = null;
    const loadOnMainThread = () => {
      if (cancelled) {
        return;
      }
      try {
        setData(generateAtlasData());
        setStatus("Ready");
      } catch {
        setStatus("Atlas worker failed");
      }
    };
    try {
      worker = new AtlasDataWorker();
    } catch {
      loadOnMainThread();
      return () => {
        cancelled = true;
      };
    }
    worker.onmessage = (event) => {
      if (!cancelled && event.data?.type === "ready") {
        setData(event.data.data);
        setStatus("Ready");
      }
      worker.terminate();
    };
    worker.onerror = () => {
      if (!cancelled) {
        loadOnMainThread();
      }
      worker.terminate();
    };
    return () => {
      cancelled = true;
      worker?.terminate();
    };
  }, [contextAdapter, contextManifest]);

  const applyCluster = (index, basis = "map label") => {
    setActiveCluster(index);
    setActiveFamily(null);
    setActiveFilter(null);
    setLassoBounds(null);
    setLassoCount(0);
    setSelected(null);
    setSelectedMode(null);
    setSelectionBasis(basis);
    setPinnedMembers([]);
    clearHoverState();
    setSelectionTool("explore");
    setCameraIntent({ ...cameraForCluster(index, viewMode, resolvedClusters), nonce: Date.now() });
    setStatus(`${(resolvedClusters[index] ?? ONTOLOGY_CLUSTERS[index])?.label ?? "Region"} selected`);
  };

  const applyGroupTarget = (groupId, basis = "map label", fallbackClusterIndex = null) => {
    // Resolve against the active (possibly adapter) cluster set first, so a
    // production group id maps to its real index rather than a coincidental
    // synthetic one; fall back to the synthetic helper for the demo.
    const resolvedIndex = resolvedClusters.findIndex(
      (cluster) => cluster.groupId === groupId || cluster.key === groupId || `topic:${cluster.key}` === groupId
    );
    if (resolvedIndex >= 0) {
      applyCluster(resolvedIndex, basis);
      return true;
    }
    const clusterIndex = clusterIndexForGroupId(groupId);
    if (clusterIndex !== null) {
      applyCluster(clusterIndex, basis);
      return true;
    }

    const family = familyForGroupId(groupId);
    if (family) {
      applyFamily(family, basis);
      return true;
    }

    if (Number.isInteger(fallbackClusterIndex)) {
      applyCluster(fallbackClusterIndex, basis);
      return true;
    }

    return false;
  };

  const applyFamily = (family, basis = "FPF layer") => {
    setActiveCluster(null);
    setActiveFamily(family);
    setActiveFilter(null);
    setLassoBounds(null);
    setLassoCount(0);
    setSelected(null);
    setSelectedMode(null);
    setSelectionBasis(basis);
    setPinnedMembers([]);
    clearHoverState();
    setSelectionTool("explore");
    setCameraIntent({ ...cameraForFamily(family, viewMode, data), nonce: Date.now() });
    setStatus(`${family} family selected`);
  };

  const applyMemberIndex = (index) => {
    const record = makeMemberRecord(index);
    const cameraPoint = recordProjection(record, viewMode);
    setSelected(record);
    setSelectedMode("document");
    setSelectionBasis("search result");
    setActiveCluster(null);
    setActiveFamily(null);
    setActiveFilter(null);
    setLassoBounds(null);
    setLassoCount(0);
    setPinnedMembers([]);
    clearHoverState();
    setSelectionTool("explore");
    setCameraIntent({ x: cameraPoint.x, y: cameraPoint.y, zoom: 12, nonce: Date.now() });
    setStatus(`${record.id} selected`);
  };

  const clearSelection = () => {
    setActiveCluster(null);
    setActiveFamily(null);
    setActiveFilter(null);
    setLassoBounds(null);
    setLassoCount(0);
    setSelected(null);
    setSelectedMode(null);
    setSelectionBasis(null);
    setPinnedMembers([]);
    setQuery("");
    setTableOpen(false);
    clearHoverState();
    setSelectionTool("explore");
    setCameraIntent({ x: 20, y: -6, zoom: 1, nonce: Date.now() });
    setStatus(data ? "Ready" : "Preparing 68,000,000-document demo sample");
  };

  const clearResolvedSelection = () => {
    setActiveCluster(null);
    setActiveFamily(null);
    setActiveFilter(null);
    setLassoBounds(null);
    setLassoCount(0);
    setSelected(null);
    setSelectedMode(null);
    setSelectionBasis(null);
    setPinnedMembers([]);
    setTableOpen(false);
    clearHoverState();
    setSelectionTool("explore");
    setCameraIntent({ x: 20, y: -6, zoom: 1, nonce: Date.now() });
  };

  const clearToolSelection = () => {
    setActiveFilter(null);
    setLassoBounds(null);
    setLassoCount(0);
    if (selectionTool === "pin") {
      setPinnedMembers([]);
      setSelected(null);
      setSelectedMode(null);
      setSelectionBasis(null);
    }
    setTableOpen(false);
    clearHoverState();
    setSelectionTool("explore");
    setQuery("");
    setStatus(data ? "Ready" : "Preparing 68,000,000-document demo sample");
  };

  const applyFilter = (filterKey) => {
    const filter = getFilterPreset(filterKey);
    setActiveCluster(null);
    setActiveFamily(null);
    setSelected(null);
    setSelectedMode(null);
    setSelectionBasis(null);
    setPinnedMembers([]);
    setLassoBounds(null);
    setLassoCount(0);
    setActiveFilter(filterKey);
    clearHoverState();
    setSelectionTool("filter");
    setStatus(`${filter?.label ?? "Filter"} selected`);
  };

  const applyLasso = (bounds) => {
    if (!data) {
      return;
    }
    if (!protectedWorkflows.enabled) {
      setLassoBounds(null);
      setLassoCount(0);
      setSelectionTool("explore");
      setStatus(protectedWorkflows.reason);
      return;
    }
    const count = countMatchingMembers(data, {
      activeCluster: null,
      activeFamily: null,
      activeFilter: null,
      lassoBounds: bounds,
      viewMode
    });
    setActiveCluster(null);
    setActiveFamily(null);
    setActiveFilter(null);
    setSelected(null);
    setSelectedMode(null);
    setSelectionBasis(null);
    setPinnedMembers([]);
    setLassoBounds(bounds);
    setLassoCount(count);
    clearHoverState();
    setSelectionTool("lasso");
    setStatus(`Lasso cohort selected (${formatInteger(estimateCorpusCount(data, count))} docs est.)`);
  };

  const pinMember = (record) => {
    setSelected(record);
    setSelectedMode("pinned");
    setSelectionBasis("pin tool");
    setActiveCluster(null);
    setActiveFamily(null);
    setActiveFilter(null);
    setLassoBounds(null);
    setLassoCount(0);
    clearHoverState();
    setPinnedMembers((current) => [record, ...current.filter((member) => member.index !== record.index)].slice(0, 8));
    setStatus(`${record.id} pinned`);
  };

  const selectMember = (record) => {
    setSelected(record);
    setSelectedMode("point");
    setSelectionBasis("point hit");
    setActiveCluster(null);
    setActiveFamily(null);
    setActiveFilter(null);
    setLassoBounds(null);
    setLassoCount(0);
    setPinnedMembers([]);
    setSelectionTool("explore");
  };

  const openDockWithFocus = useCallback(() => {
    setDockOpen(true);
    window.requestAnimationFrame(() => sidecarCollapseRef.current?.focus());
  }, []);

  const closeDockWithFocus = useCallback(() => {
    setDockOpen(false);
    window.requestAnimationFrame(() => sidecarReopenRef.current?.focus());
  }, []);

  const closeTable = useCallback(() => {
    setTableOpen(false);
    window.requestAnimationFrame(() => tableButtonRef.current?.focus());
  }, []);

  const runQuery = (rawQuery) => {
    // When an adapter is wired through the provider, route the query to it so the
    // production search path (and onEvent telemetry) actually runs. The local
    // synthetic resolution below still drives the demo UI.
    if (atlasController?.search) {
      atlasController.search(rawQuery).catch(() => {});
    }
    const lookup = resolveAtlasLookup(rawQuery, atlasManifest);
    if (lookup.type === "empty") {
      clearSelection();
      return;
    }

    if (lookup.type === "record") {
      if (Number.isInteger(lookup.index)) {
        applyMemberIndex(lookup.index);
      } else {
        clearResolvedSelection();
        setStatus(`Record target "${lookup.recordId}" requires a production record adapter`);
      }
      return;
    }

    if (lookup.type === "group" && lookup.groupKind === "topic") {
      if (applyGroupTarget(lookup.groupId, "search result", lookup.clusterIndex)) {
        return;
      }
    }

    if (lookup.type === "group" && lookup.groupKind === "family") {
      if (applyGroupTarget(lookup.groupId, "search result")) {
        return;
      }
    }

    if (lookup.type === "group") {
      clearResolvedSelection();
      setStatus(`Group target "${lookup.groupId}" requires production manifest mapping`);
      return;
    }

    if (lookup.type === "region" || lookup.type === "multi_region") {
      clearResolvedSelection();
      setStatus(
        `${lookup.type === "region" ? "Region" : "Multi-region"} target requires a production search adapter`
      );
      return;
    }

    clearResolvedSelection();
    setStatus(`No ID, topic, or family match for "${lookup.query}"; selection cleared`);
  };

  const onAsk = (event) => {
    event.preventDefault();
    runQuery(query);
  };

  const changeViewMode = (nextViewMode, nextStatus = null) => {
    setViewMode(nextViewMode);
    if (lassoBounds) {
      setLassoBounds(null);
      setLassoCount(0);
      setSelectionTool("explore");
      setStatus(nextStatus ? `${nextStatus}; lasso cohort cleared` : "Lens changed; lasso cohort cleared");
    } else if (nextStatus) {
      setStatus(nextStatus);
    }
    if (selected && data) {
      const sampleIndex = selected.sampleIndex;
      const hasSamplePoint = Number.isInteger(sampleIndex) && sampleIndex >= 0 && sampleIndex < data.count;
      const cameraPoint = hasSamplePoint ? projectPoint(data, sampleIndex, nextViewMode) : recordProjection(selected, nextViewMode);
      setCameraIntent({ x: cameraPoint.x, y: cameraPoint.y, zoom: 12, nonce: Date.now() });
    } else if (activeCluster !== null) {
      setCameraIntent({ ...cameraForCluster(activeCluster, nextViewMode, resolvedClusters), nonce: Date.now() });
    } else if (activeFamily !== null) {
      setCameraIntent({ ...cameraForFamily(activeFamily, nextViewMode, data), nonce: Date.now() });
    }
  };

  const applyLensPreset = (lensKey) => {
    const lens = findLensPreset(lensKey) ?? LENS_PRESETS[0];
    setActiveLens(lens.key);
    setColorMode(lens.colorMode);
    setPointSize(lens.pointSize);
    setPointAlpha(lens.pointAlpha);
    setLabelsVisible(lens.labelsVisible);
    changeViewMode(lens.viewMode, `${lens.label} lens applied`);
  };

  // Seed the requested lens once the sample is ready when a library consumer
  // passes `initialView` to <OntologyAtlas>. No-op for the standalone demo.
  useEffect(() => {
    if (initialViewRef.current || !data || !initialView?.lens) {
      return;
    }
    initialViewRef.current = true;
    applyLensPreset(initialView.lens);
  }, [data, initialView]);

  const onSelectionTool = (tool) => {
    if ((tool === "lasso" || tool === "table") && !protectedWorkflows.enabled) {
      setTableOpen(false);
      setLassoBounds(null);
      setLassoCount(0);
      setSelectionTool("explore");
      setStatus(protectedWorkflows.reason);
      return;
    }
    setSelectionTool(tool);
    if (tool === "filter" || tool === "lasso" || tool === "pin") {
      setSelectionToolsOpen(true);
    }
    if (tool !== "table") {
      setDockOpen(true);
      setDockTab("explorer");
    }
    if (tool === "lasso") {
      setStatus("Lasso selection ready");
    } else if (tool === "pin") {
      setStatus("Pin mode ready");
    } else if (tool === "table") {
      setTableOpen(true);
      setStatus("Table preview opened");
    }
  };

  const activeCount = useMemo(() => {
    if (!data) {
      return 0;
    }
    if (lassoBounds) {
      return estimateCorpusCount(data, lassoCount);
    }
    if (activeFilter) {
      const sampleMatches = data.filterCounts?.[activeFilter] ?? 0;
      return estimateCorpusCount(data, sampleMatches);
    }
    if (activeCluster !== null) {
      return Number(data.clusterCorpusCounts?.[activeCluster] ?? data.clusterCounts[activeCluster] ?? 0);
    }
    if (activeFamily !== null) {
      return resolvedClusters.reduce(
        (sum, cluster, index) =>
          sum + (cluster.family === activeFamily ? Number(data.clusterCorpusCounts?.[index] ?? data.clusterCounts[index]) : 0),
        0
      );
    }
    if (selected && selectedMode !== "pinned") {
      return 1;
    }
    if (pinnedMembers.length) {
      const ids = new Set(pinnedMembers.map((member) => member.id));
      return ids.size;
    }
    return data.corpusCount;
  }, [activeCluster, activeFamily, activeFilter, data, lassoBounds, lassoCount, pinnedMembers, selected, selectedMode, viewMode]);

  const activeCountEstimated = Boolean(lassoBounds || activeFilter || activeCluster !== null || activeFamily !== null);
  const activeCountSource = useMemo(() => {
    if (!data) {
      return "loading";
    }
    if (selected && selectedMode !== "pinned" && !lassoBounds && !activeFilter && activeCluster === null && activeFamily === null) {
      return "synthetic-selected-record";
    }
    if (pinnedMembers.length && !lassoBounds && !activeFilter && activeCluster === null && activeFamily === null) {
      return "synthetic-pinned-records";
    }
    if (lassoBounds) {
      return "sample-derived-lasso-estimate";
    }
    if (activeFilter) {
      return "sample-derived-filter-estimate";
    }
    if (activeCluster !== null || activeFamily !== null) {
      return "configured-corpus-count-estimate";
    }
    return "corpus-total";
  }, [activeCluster, activeFamily, activeFilter, data, lassoBounds, pinnedMembers, selected, selectedMode]);

  const atlasManifest = useMemo(
    () =>
      buildAtlasManifest({
        data,
        selected,
        activeCluster: activeCluster !== null ? (resolvedClusters[activeCluster] ?? ONTOLOGY_CLUSTERS[activeCluster])?.key ?? null : null,
        activeFamily,
        activeFilter: activeFilter ?? null,
        lassoBounds,
        activeCount,
        activeCountSource,
        activeCountEstimated,
        pinnedMembers,
        activeLens,
        viewMode,
        overviewPointBudget: OVERVIEW_POINT_BUDGET,
        directViewportPointBudget: MAX_DIRECT_POINTS
      }),
    [
      activeCluster,
      activeCount,
      activeCountEstimated,
      activeCountSource,
      activeFamily,
      activeFilter,
      activeLens,
      data,
      lassoBounds,
      pinnedMembers,
      selected,
      viewMode
    ]
  );
  // Gate protected workflows on the adapter-provided manifest and live session
  // access when present; fall back to the synthetic manifest for the standalone
  // demo. This is what makes the `sessionAccess` prop actually change gating.
  const gatingManifest = contextManifest ?? atlasManifest;
  const protectedWorkflows = useMemo(
    () => protectedWorkflowStateForManifest(gatingManifest, contextSessionAccess),
    [gatingManifest, contextSessionAccess]
  );
  const displayedCounts = protectedCountStateForWorkflows(
    {
      activeCount,
      activeCountEstimated,
      activeCountSource,
      corpusCount: data?.corpusCount ?? TOTAL_DOCUMENTS
    },
    protectedWorkflows
  );

  const openTable = useCallback(() => {
    if (!protectedWorkflows.enabled) {
      setTableOpen(false);
      setStatus(protectedWorkflows.reason);
      return;
    }
    setTableOpen(true);
    setStatus("Table preview opened");
  }, [protectedWorkflows.enabled, protectedWorkflows.reason]);

  const exportAtlasManifest = useCallback(() => {
    if (!protectedWorkflows.enabled) {
      setStatus(protectedWorkflows.reason);
      return;
    }
    const blob = new Blob([JSON.stringify(atlasManifest, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "ontotwin-document-atlas-manifest.json";
    link.click();
    window.setTimeout(() => URL.revokeObjectURL(url), 0);
    setStatus("Demo atlas manifest exported");
  }, [atlasManifest, protectedWorkflows.enabled, protectedWorkflows.reason]);

  const tableRows = useMemo(
    () =>
      tableOpen
        ? sampleMemberRows(data, {
        activeCluster,
        activeFamily,
        activeFilter,
        lassoBounds,
        pinnedMembers,
        selected,
        selectedMode,
        viewMode
      })
        : [],
    [activeCluster, activeFamily, activeFilter, data, lassoBounds, pinnedMembers, selected, selectedMode, tableOpen, viewMode]
  );
  const tableNote = tablePreviewNoteFor({
    selected,
    selectedMode,
    activeCluster,
    activeFamily,
    activeFilter,
    lassoBounds,
    pinnedMembers
  });

  const issueMapCommand = (command) => setMapCommand((previous) => ({ ...command, nonce: (previous?.nonce ?? 0) + 1 }));
  const applyCustomRenderSetting = (setter, value) => {
    setter(value);
    setActiveLens("custom");
    setStatus("Custom lens settings");
  };

  return (
    <main className={dockOpen ? "" : "rail-collapsed"}>
      {data ? (
        <AtlasCanvas
          data={data}
          activeCluster={activeCluster}
          activeFamily={activeFamily}
          activeFilter={activeFilter}
          lassoBounds={lassoBounds}
          colorMode={colorMode}
          pointSize={pointSize}
          pointAlpha={pointAlpha}
          labelsVisible={labelsVisible}
          viewMode={viewMode}
          selectionTool={selectionTool}
          selected={selected}
          pinnedMembers={pinnedMembers}
          setSelected={setSelected}
          setHover={setHover}
          setHoverPoint={setHoverPoint}
          setSelectedMode={setSelectedMode}
          onSelectMember={selectMember}
          onLasso={applyLasso}
          onPinMember={pinMember}
          onClusterLabel={applyGroupTarget}
          onClearSelection={clearSelection}
          onCanvasStatus={setStatus}
          onZoomChange={setZoomLevel}
          cameraIntent={cameraIntent}
          dockOpen={dockOpen}
          mapCommand={mapCommand}
        />
      ) : (
        <div className="atlas-loading" aria-label="Preparing sixty-eight million document demo sample">
          <span />
          <strong>Preparing synthetic sample...</strong>
        </div>
      )}
      <AtlasCommandBar
        query={query}
        status={status}
        corpusCount={displayedCounts.corpusCount}
        onQueryChange={setQuery}
        onRunQuery={onAsk}
      />
      <AtlasSidecar
        data={data}
        open={dockOpen}
        mode={dockTab}
        panelId={sidecarPanelId}
        reopenButtonRef={sidecarReopenRef}
        collapseButtonRef={sidecarCollapseRef}
        selected={selected}
        activeCluster={activeCluster}
        activeFamily={activeFamily}
        activeFilter={activeFilter}
        lassoBounds={lassoBounds}
        selectionTool={selectionTool}
        selectionBasis={selectionBasis}
        selectedMode={selectedMode}
        pinnedMembers={pinnedMembers}
        activeCount={displayedCounts.activeCount}
        activeCountSource={displayedCounts.activeCountSource}
        activeCountEstimated={displayedCounts.activeCountEstimated}
        colorMode={colorMode}
        pointSize={pointSize}
        pointAlpha={pointAlpha}
        labelsVisible={labelsVisible}
        viewMode={viewMode}
        activeLens={activeLens}
        selectionCollapsed={selectionCollapsed}
        previewCollapsed={previewCollapsed}
        selectionToolsOpen={selectionToolsOpen}
        layerMapOpen={layerMapOpen}
        onOpen={openDockWithFocus}
        onClose={closeDockWithFocus}
        onMode={setDockTab}
        onSelectionTool={onSelectionTool}
        onSettings={() => {
          setDockOpen(true);
          setDockTab("settings");
        }}
        onExport={exportAtlasManifest}
        exportDisabled={!protectedWorkflows.enabled}
        detailPreviewDisabled={!protectedWorkflows.enabled}
        protectedWorkflowStatus={protectedWorkflows.reason}
        onTable={openTable}
        tableDisabled={!protectedWorkflows.enabled}
        lassoDisabled={!protectedWorkflows.enabled}
        tableButtonRef={tableButtonRef}
        onColorMode={(value) => applyCustomRenderSetting(setColorMode, value)}
        onPointSize={(value) => applyCustomRenderSetting(setPointSize, value)}
        onPointAlpha={(value) => applyCustomRenderSetting(setPointAlpha, value)}
        onLabelsVisible={(value) => applyCustomRenderSetting(setLabelsVisible, value)}
        onLens={applyLensPreset}
        onCluster={applyCluster}
        onFamily={applyFamily}
        onFilter={applyFilter}
        onClear={clearSelection}
        onClearTool={clearToolSelection}
        onToggleSelectionCollapsed={() => setSelectionCollapsed((collapsed) => !collapsed)}
        onTogglePreviewCollapsed={() => setPreviewCollapsed((collapsed) => !collapsed)}
        onSelectionToolsOpenChange={setSelectionToolsOpen}
        onLayerMapOpenChange={setLayerMapOpen}
      />
      <MapControls
        zoomLevel={zoomLevel}
        onZoomIn={() => issueMapCommand({ type: "zoom", factor: 1.7 })}
        onZoomOut={() => issueMapCommand({ type: "zoom", factor: 1 / 1.7 })}
        onReset={() => {
          setStatus("Map fit reset");
          issueMapCommand({ type: "reset" });
        }}
      />
      <div className="status-pill" aria-live="polite">
        <strong>{status}</strong>
        <span>{representedCountLabel(displayedCounts.activeCount, displayedCounts.activeCountEstimated)}</span>
      </div>
      <TablePanel open={tableOpen} rows={tableRows} tableNote={tableNote} onClose={closeTable} />
      <Tooltip record={protectedHoverRecord(hover, protectedWorkflows)} point={hoverPoint} />
    </main>
  );
}
