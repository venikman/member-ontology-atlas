export const TOTAL_DOCUMENTS = 68_000_000;
export const ATLAS_SAMPLE_SIZE = 1_000_000;

export const ONTOLOGY_CLUSTERS = [
  {
    key: "eligibility",
    label: "Eligibility and coverage",
    family: "Specification",
    cx: 130,
    cy: -172,
    spread: 34,
    color: "#B79762",
    terms: ["benefit rules", "coverage dates", "subscriber status", "plan contract"]
  },
  {
    key: "benefits",
    label: "Benefit design",
    family: "Specification",
    cx: 212,
    cy: -92,
    spread: 28,
    color: "#009271",
    terms: ["deductible", "copay", "coinsurance", "accumulator"]
  },
  {
    key: "claims",
    label: "Claims history",
    family: "Evidence",
    cx: 205,
    cy: 52,
    spread: 44,
    color: "#004D43",
    terms: ["medical claim", "allowed amount", "encounter", "billing code"]
  },
  {
    key: "pharmacy",
    label: "Pharmacy and formulary",
    family: "Work",
    cx: 148,
    cy: 157,
    spread: 36,
    color: "#5B4534",
    terms: ["rx claim", "formulary tier", "adherence", "prior fill"]
  },
  {
    key: "care-gaps",
    label: "Quality and care gaps",
    family: "Work",
    cx: 28,
    cy: 210,
    spread: 38,
    color: "#E83000",
    terms: ["hedis", "screening", "gap closure", "measure year"]
  },
  {
    key: "care-management",
    label: "Care management",
    family: "Work",
    cx: -102,
    cy: 196,
    spread: 36,
    color: "#008941",
    terms: ["case manager", "care plan", "outreach", "barrier"]
  },
  {
    key: "risk-adjustment",
    label: "Risk adjustment",
    family: "Description",
    cx: -205,
    cy: 115,
    spread: 32,
    color: "#549E79",
    terms: ["hcc", "risk score", "suspect condition", "coding evidence"]
  },
  {
    key: "utilization",
    label: "Utilization pattern",
    family: "Evidence",
    cx: -218,
    cy: -18,
    spread: 42,
    color: "#6F0062",
    terms: ["emergency", "inpatient", "specialist", "avoidable use"]
  },
  {
    key: "network",
    label: "Provider network",
    family: "Specification",
    cx: -167,
    cy: -137,
    spread: 34,
    color: "#006FA6",
    terms: ["pcp", "referral", "network tier", "provider panel"]
  },
  {
    key: "social-drivers",
    label: "Social drivers",
    family: "Thing",
    cx: -44,
    cy: -204,
    spread: 37,
    color: "#B65141",
    terms: ["housing", "transport", "food access", "community resource"]
  },
  {
    key: "behavioral-health",
    label: "Behavioral health",
    family: "Thing",
    cx: 52,
    cy: -94,
    spread: 44,
    color: "#A4E804",
    terms: ["depression", "substance use", "therapy", "crisis risk"]
  },
  {
    key: "cardiometabolic",
    label: "Cardiometabolic",
    family: "Thing",
    cx: 78,
    cy: 42,
    spread: 52,
    color: "#8FB0FF",
    terms: ["diabetes", "hypertension", "obesity", "lipids"]
  },
  {
    key: "respiratory",
    label: "Respiratory",
    family: "Thing",
    cx: -28,
    cy: 90,
    spread: 38,
    color: "#6B002C",
    terms: ["asthma", "copd", "oxygen", "exacerbation"]
  },
  {
    key: "kidney",
    label: "Kidney disease",
    family: "Thing",
    cx: -80,
    cy: 26,
    spread: 34,
    color: "#3B5DFF",
    terms: ["ckd", "dialysis", "egfr", "nephrology"]
  },
  {
    key: "oncology",
    label: "Oncology",
    family: "Thing",
    cx: -35,
    cy: -42,
    spread: 44,
    color: "#1CE6FF",
    terms: ["cancer", "infusion", "staging", "surveillance"]
  },
  {
    key: "maternal-child",
    label: "Maternal and child",
    family: "Thing",
    cx: 145,
    cy: -10,
    spread: 33,
    color: "#FF9408",
    terms: ["pregnancy", "nicu", "pediatric", "postpartum"]
  },
  {
    key: "prior-auth",
    label: "Prior authorization",
    family: "Work",
    cx: 56,
    cy: 135,
    spread: 33,
    color: "#BA0900",
    terms: ["authorization", "medical necessity", "appeal", "denial"]
  },
  {
    key: "member-experience",
    label: "Member experience",
    family: "Description",
    cx: -138,
    cy: -48,
    spread: 36,
    color: "#D790FF",
    terms: ["call center", "complaint", "portal", "language preference"]
  },
  {
    key: "interoperability",
    label: "Interoperability",
    family: "Description",
    cx: 0,
    cy: 0,
    spread: 28,
    color: "#0089A3",
    terms: ["fhir", "ccd", "adt", "lab feed"]
  },
  {
    key: "financial-risk",
    label: "Financial risk",
    family: "Evidence",
    cx: 118,
    cy: 86,
    spread: 32,
    color: "#4FC601",
    terms: ["premium", "cost trend", "stop loss", "outlier"]
  },
  {
    key: "promise",
    label: "Promise layer",
    family: "FPF",
    cx: -118,
    cy: 88,
    spread: 30,
    color: "#00FECF",
    terms: ["committed outcome", "sla", "contract promise", "external claim"]
  },
  {
    key: "ability",
    label: "Ability layer",
    family: "FPF",
    cx: 8,
    cy: -150,
    spread: 31,
    color: "#FFB500",
    terms: ["model capability", "available action", "integration", "tooling"]
  },
  {
    key: "performance",
    label: "Performance layer",
    family: "FPF",
    cx: -190,
    cy: 10,
    spread: 34,
    color: "#BC23FF",
    terms: ["actual work", "observed result", "lag", "throughput"]
  },
  {
    key: "evidence",
    label: "Evidence layer",
    family: "FPF",
    cx: 184,
    cy: 118,
    spread: 31,
    color: "#CC0744",
    terms: ["source fact", "claim support", "audit trail", "provenance"]
  }
];

export const ONTOLOGY_FAMILIES = [
  "Thing",
  "Description",
  "Specification",
  "Work",
  "Evidence",
  "FPF"
];

export const ATLAS_VIEW_MODES = ["ontology", "claims", "coverage", "work", "fpf"];

export const FILTER_KEYS = ["high-acuity", "continuity-risk", "complex-care"];

export const EMBEDDING_DIMENSIONS = [
  "clinical_state",
  "benefit_contract",
  "claims_cost",
  "care_work",
  "network_access",
  "member_context",
  "promise_ability",
  "performance_evidence"
];

const CLUSTER_LOOKUP = new Map(
  ONTOLOGY_CLUSTERS.flatMap((cluster, index) => {
    const terms = [cluster.key, cluster.label, ...cluster.terms];
    return terms.map((term) => [normalize(term), index]);
  })
);

const FAMILY_LOOKUP = new Map([
  ["thing", "Thing"],
  ["thing family", "Thing"],
  ["member", "Thing"],
  ["description", "Description"],
  ["description family", "Description"],
  ["desc", "Description"],
  ["specification", "Specification"],
  ["specification family", "Specification"],
  ["spec", "Specification"],
  ["work", "Work"],
  ["work family", "Work"],
  ["operations", "Work"],
  ["evidence", "Evidence"],
  ["evidence family", "Evidence"],
  ["proof", "Evidence"],
  ["fpf", "FPF"],
  ["fpf family", "FPF"],
  ["promise ability performance evidence", "FPF"],
  ["promise ability and performance evidence", "FPF"],
  ["promise ability performance and evidence", "FPF"],
  ["promise ability and performance and evidence", "FPF"]
]);

const BRIDGE_LINKS_BY_KEY = {
  eligibility: ["benefits", "network", "claims"],
  benefits: ["eligibility", "claims", "pharmacy"],
  claims: ["benefits", "financial-risk", "pharmacy", "utilization"],
  pharmacy: ["claims", "prior-auth", "care-gaps"],
  "care-gaps": ["care-management", "prior-auth", "cardiometabolic"],
  "care-management": ["care-gaps", "risk-adjustment", "promise"],
  "risk-adjustment": ["claims", "kidney", "cardiometabolic"],
  utilization: ["claims", "member-experience", "performance"],
  network: ["eligibility", "claims", "social-drivers"],
  "social-drivers": ["member-experience", "behavioral-health", "network"],
  "behavioral-health": ["social-drivers", "cardiometabolic", "care-management"],
  cardiometabolic: ["kidney", "respiratory", "claims", "care-gaps"],
  respiratory: ["cardiometabolic", "claims", "care-management"],
  kidney: ["cardiometabolic", "risk-adjustment", "claims"],
  oncology: ["prior-auth", "claims", "care-management"],
  "maternal-child": ["benefits", "claims", "care-gaps"],
  "prior-auth": ["pharmacy", "oncology", "benefits"],
  "member-experience": ["social-drivers", "utilization", "promise"],
  interoperability: ["evidence", "ability", "claims"],
  "financial-risk": ["claims", "performance", "evidence"],
  promise: ["ability", "performance", "evidence", "member-experience"],
  ability: ["promise", "interoperability", "evidence"],
  performance: ["promise", "financial-risk", "utilization"],
  evidence: ["interoperability", "claims", "performance", "promise"]
};

const BRIDGE_LINKS = ONTOLOGY_CLUSTERS.map((cluster) =>
  (BRIDGE_LINKS_BY_KEY[cluster.key] ?? [])
    .map((key) => ONTOLOGY_CLUSTERS.findIndex((candidate) => candidate.key === key))
    .filter((index) => index >= 0)
);

export function normalize(value) {
  return String(value).trim().toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();
}

export function groupIdForClusterIndex(index) {
  const cluster = ONTOLOGY_CLUSTERS[index];
  return cluster ? `topic:${cluster.key}` : null;
}

export function groupIdForFamily(family) {
  return ONTOLOGY_FAMILIES.includes(family) ? `family:${normalize(family).replaceAll(" ", "-")}` : null;
}

export function clusterIndexForGroupId(groupId) {
  const topicKey = String(groupId ?? "").match(/^topic:([a-z0-9-]+)$/)?.[1] ?? null;
  if (!topicKey) {
    return null;
  }
  const index = ONTOLOGY_CLUSTERS.findIndex((cluster) => cluster.key === topicKey);
  return index >= 0 ? index : null;
}

export function familyForGroupId(groupId) {
  return ONTOLOGY_FAMILIES.find((family) => groupIdForFamily(family) === groupId) ?? null;
}

function tokenSequenceIncludes(haystack, needle) {
  const haystackTokens = haystack.split(" ").filter(Boolean);
  const needleTokens = needle.split(" ").filter(Boolean);
  if (!needleTokens.length || needleTokens.length > haystackTokens.length) {
    return false;
  }
  for (let start = 0; start <= haystackTokens.length - needleTokens.length; start += 1) {
    let matches = true;
    for (let offset = 0; offset < needleTokens.length; offset += 1) {
      const haystackToken = haystackTokens[start + offset];
      const needleToken = needleTokens[offset];
      const finalToken = offset === needleTokens.length - 1;
      const tokenMatches =
        haystackToken === needleToken || (finalToken && `${needleToken}s` === haystackToken);
      if (!tokenMatches) {
        matches = false;
        break;
      }
    }
    if (matches) {
      return true;
    }
  }
  return false;
}

export function hash01(index, salt = 0) {
  let value = (index + 1) ^ Math.imul(salt + 17, 0x9e3779b1);
  value = Math.imul(value ^ (value >>> 16), 0x7feb352d);
  value = Math.imul(value ^ (value >>> 15), 0x846ca68b);
  value = (value ^ (value >>> 16)) >>> 0;
  return value / 4294967296;
}

export function clusterIndexForMember(index) {
  const base = Math.floor(hash01(index, 1) * ONTOLOGY_CLUSTERS.length);
  if (index % 19 === 0) {
    return ONTOLOGY_CLUSTERS.findIndex((cluster) => cluster.key === "evidence");
  }
  if (index % 23 === 0) {
    return ONTOLOGY_CLUSTERS.findIndex((cluster) => cluster.key === "promise");
  }
  return Math.min(base, ONTOLOGY_CLUSTERS.length - 1);
}

export function memberIdFromIndex(index) {
  return `MBR-${String(index + 1).padStart(7, "0")}`;
}

export function parseMemberId(value, total = TOTAL_DOCUMENTS) {
  const match = String(value).trim().toUpperCase().match(/^(?:MBR|DOC)-?(\d{1,8})$/);
  if (!match) {
    return null;
  }
  const index = Number.parseInt(match[1], 10) - 1;
  if (!Number.isInteger(index) || index < 0 || index >= total) {
    return null;
  }
  return index;
}

function clusterCenter(cluster) {
  return {
    x: cluster.cx * 0.78,
    y: cluster.cy * 0.78
  };
}

function bridgeTargetIndex(clusterIndex, index) {
  const links = BRIDGE_LINKS[clusterIndex];
  if (!links?.length) {
    return clusterIndex;
  }
  return links[Math.floor(hash01(index, 62) * links.length) % links.length];
}

function quadraticBezier(start, control, end, t) {
  const inverse = 1 - t;
  return {
    x: inverse * inverse * start.x + 2 * inverse * t * control.x + t * t * end.x,
    y: inverse * inverse * start.y + 2 * inverse * t * control.y + t * t * end.y
  };
}

export function coordinateForMember(index) {
  const clusterIndex = clusterIndexForMember(index);
  const cluster = ONTOLOGY_CLUSTERS[clusterIndex];
  const embedding = embeddingVectorForMember(index);
  const center = clusterCenter(cluster);
  const spread = cluster.spread * 0.94;

  if (hash01(index, 61) < 0.17) {
    const targetCluster = ONTOLOGY_CLUSTERS[bridgeTargetIndex(clusterIndex, index)];
    const target = clusterCenter(targetCluster);
    const dx = target.x - center.x;
    const dy = target.y - center.y;
    const distance = Math.max(1, Math.hypot(dx, dy));
    const perpendicular = { x: -dy / distance, y: dx / distance };
    const curvature = (hash01(clusterIndex + 1, 63) - 0.5) * distance * 0.42;
    const control = {
      x: (center.x + target.x) / 2 + perpendicular.x * curvature,
      y: (center.y + target.y) / 2 + perpendicular.y * curvature
    };
    const t = Math.pow(hash01(index, 64), 0.88);
    const bridge = quadraticBezier(center, control, target, t);
    const taper = 1 - Math.abs(t - 0.5) * 1.25;
    const width = spread * (0.035 + Math.max(0.16, taper) * 0.105);
    const alongJitter = (hash01(index, 65) - 0.5) * spread * 0.04;
    const crossJitter = (hash01(index, 66) - 0.5) * width;
    return {
      x: bridge.x + (dx / distance) * alongJitter + perpendicular.x * crossJitter,
      y: bridge.y + (dy / distance) * alongJitter + perpendicular.y * crossJitter,
      clusterIndex
    };
  }

  const subGroup = Math.floor(hash01(index, 4) * 9);
  const subAngle = (subGroup + hash01(clusterIndex, 44) * 0.65) * ((Math.PI * 2) / 9);
  const subRadius = spread * (0.16 + hash01(clusterIndex + subGroup, 45) * 0.32);
  const subX = Math.cos(subAngle) * subRadius;
  const subY = Math.sin(subAngle) * subRadius;
  const filamentAngle = hash01(clusterIndex * 31 + subGroup, 46) * Math.PI * 2;
  const along = (hash01(index, 2) - 0.5) * spread * (1.05 + hash01(subGroup, 47) * 0.5);
  const cross = (hash01(index, 3) - 0.5) * spread * (0.07 + hash01(subGroup, 48) * 0.06);
  const armX = Math.cos(filamentAngle) * along - Math.sin(filamentAngle) * cross;
  const armY = Math.sin(filamentAngle) * along + Math.cos(filamentAngle) * cross;
  const theta = hash01(index, 9) * Math.PI * 2;
  const radius = Math.pow(hash01(index, 10), 2.2) * spread * 0.16;
  const turbulence = (hash01(index, 5) - 0.5) * 4.5;
  const embeddingDriftX = (embedding[1] - embedding[4]) * spread * 0.16 + (embedding[6] - 0.5) * 6;
  const embeddingDriftY = (embedding[0] - embedding[2]) * spread * 0.14 + (embedding[7] - 0.5) * 6;
  return {
    x: center.x + subX + armX + Math.cos(theta) * radius + turbulence + embeddingDriftX,
    y: center.y + subY + armY + Math.sin(theta) * radius - turbulence * 0.35 + embeddingDriftY,
    clusterIndex
  };
}

export function embeddingVectorForMember(index) {
  const clusterIndex = clusterIndexForMember(index);
  const cluster = ONTOLOGY_CLUSTERS[clusterIndex];
  const familyBias = ONTOLOGY_FAMILIES.indexOf(cluster.family) / Math.max(1, ONTOLOGY_FAMILIES.length - 1);
  const vector = new Float32Array(EMBEDDING_DIMENSIONS.length);
  for (let dimension = 0; dimension < vector.length; dimension += 1) {
    const base = hash01(index, 20 + dimension);
    const clusterSignal = hash01(clusterIndex + 1, 40 + dimension);
    const familySignal = dimension >= 6 && cluster.family === "FPF" ? 0.28 : 0;
    vector[dimension] = Math.max(
      0,
      Math.min(1, base * 0.58 + clusterSignal * 0.28 + familyBias * 0.14 + familySignal)
    );
  }
  return vector;
}

export function projectMemberCoordinates({ x, y, clusterIndex, acuity, continuity }, viewMode) {
  // Coverage/Work/FPF read synthetic cluster metadata by index; if the index is
  // out of range (e.g. adapter data with more groups than the synthetic
  // taxonomy), fall back to identity instead of throwing on an undefined cluster.
  if ((viewMode === "coverage" || viewMode === "work" || viewMode === "fpf") && !ONTOLOGY_CLUSTERS[clusterIndex]) {
    return { x, y };
  }
  if (viewMode === "claims") {
    return {
      x: x * 0.52 + (acuity - 58) * 3.2,
      y: y * 0.38 + (continuity - 62) * 2.8
    };
  }
  if (viewMode === "coverage") {
    const cluster = ONTOLOGY_CLUSTERS[clusterIndex];
    const specificationPull = cluster.family === "Specification" ? 1.08 : cluster.key === "ability" ? 0.88 : 0.42;
    const accessPull = cluster.key === "network" || cluster.key === "eligibility" || cluster.key === "benefits" ? 1 : 0.32;
    const contractAxis = cluster.family === "Specification" ? -96 : cluster.key === "promise" || cluster.key === "ability" ? -48 : 42;
    return {
      x: x * specificationPull + (continuity - 62) * -1.75 + (accessPull - 0.5) * 74,
      y: y * (0.3 + accessPull * 0.32) + contractAxis + (acuity - 58) * 0.48
    };
  }
  if (viewMode === "work") {
    const cluster = ONTOLOGY_CLUSTERS[clusterIndex];
    const workPull = cluster.family === "Work" ? 1.16 : cluster.family === "Evidence" ? 0.7 : cluster.family === "FPF" ? 0.52 : 0.38;
    const queueAxis = cluster.family === "Work" ? 86 : cluster.key === "claims" || cluster.key === "utilization" ? 38 : -44;
    return {
      x: x * workPull + (acuity - continuity) * 1.55,
      y: y * (workPull * 0.72) + queueAxis + (100 - continuity) * 0.82
    };
  }
  if (viewMode === "fpf") {
    const cluster = ONTOLOGY_CLUSTERS[clusterIndex];
    const fpfPull = cluster.family === "FPF" ? 1.14 : cluster.family === "Evidence" ? 0.5 : 0.3;
    const evidenceAxis = cluster.key === "evidence" ? 34 : cluster.key === "performance" ? 18 : cluster.key === "promise" ? -24 : 0;
    return {
      x: x * fpfPull + (cluster.family === "FPF" ? (acuity - 58) * 0.45 : cluster.cx * 0.12),
      y: y * fpfPull + (cluster.family === "FPF" ? evidenceAxis + (continuity - 62) * 0.42 : cluster.cy * 0.12)
    };
  }
  return { x, y };
}

export function makeMemberRecord(index) {
  const safeIndex = Math.max(0, Math.min(TOTAL_DOCUMENTS - 1, index));
  const { x, y, clusterIndex } = coordinateForMember(safeIndex);
  const cluster = ONTOLOGY_CLUSTERS[clusterIndex];
  const acuity = Math.round(20 + hash01(safeIndex, 6) * 80);
  const continuity = Math.round(25 + hash01(safeIndex, 7) * 75);
  const planTypes = ["HMO", "PPO", "EPO", "Medicare Advantage", "Medicaid managed care"];
  const plan = planTypes[Math.floor(hash01(safeIndex, 8) * planTypes.length)];
  const recordId = memberIdFromIndex(safeIndex);
  return {
    id: recordId,
    recordId,
    displayId: recordId,
    recordKind: "synthetic-document",
    memberId: null,
    index: safeIndex,
    sampleIndex: null,
    inInteractiveSample: false,
    sourceKind: "synthetic-generated-document",
    detailSource: "local-synthetic-generator",
    projectionSource: "hash-derived-demo-feature-vector",
    x,
    y,
    clusterIndex,
    label: cluster.label,
    family: cluster.family,
    color: cluster.color,
    acuity,
    continuity,
    plan,
    terms: cluster.terms
  };
}

export function makeSampleMemberRecord(data, sampleIndex) {
  const corpusIndex = data.docIndex?.[sampleIndex] ?? sampleIndex;
  return {
    ...makeMemberRecord(corpusIndex),
    sampleIndex,
    inInteractiveSample: true
  };
}

function addSpatialPoint(spatialIndex, point, index, cellSize) {
  const key = `${Math.floor(point.x / cellSize)},${Math.floor(point.y / cellSize)}`;
  const bucket = spatialIndex.get(key);
  if (bucket) {
    bucket.push(index);
  } else {
    spatialIndex.set(key, [index]);
  }
}

function compactSpatialIndex(spatialIndex) {
  const entries = Array.from(spatialIndex, ([key, indexes]) => {
    const [cellX, cellY] = key.split(",").map(Number);
    return { cellX, cellY, indexes };
  }).sort((a, b) => a.cellX - b.cellX || a.cellY - b.cellY);
  const cellX = new Int32Array(entries.length);
  const cellY = new Int32Array(entries.length);
  const offsets = new Uint32Array(entries.length + 1);
  const totalIndexes = entries.reduce((sum, entry) => sum + entry.indexes.length, 0);
  const indexes = new Uint32Array(totalIndexes);
  let cursor = 0;
  entries.forEach((entry, entryIndex) => {
    cellX[entryIndex] = entry.cellX;
    cellY[entryIndex] = entry.cellY;
    offsets[entryIndex] = cursor;
    indexes.set(entry.indexes, cursor);
    cursor += entry.indexes.length;
  });
  offsets[entries.length] = cursor;
  return { cellX, cellY, offsets, indexes };
}

function makeEmptyBounds() {
  return { minX: Infinity, minY: Infinity, maxX: -Infinity, maxY: -Infinity };
}

function addBounds(bounds, point) {
  bounds.minX = Math.min(bounds.minX, point.x);
  bounds.minY = Math.min(bounds.minY, point.y);
  bounds.maxX = Math.max(bounds.maxX, point.x);
  bounds.maxY = Math.max(bounds.maxY, point.y);
}

function finalizeBounds(bounds, fallback = { minX: -1, minY: -1, maxX: 1, maxY: 1 }) {
  if (
    !Number.isFinite(bounds.minX) ||
    !Number.isFinite(bounds.minY) ||
    !Number.isFinite(bounds.maxX) ||
    !Number.isFinite(bounds.maxY)
  ) {
    return { ...fallback };
  }
  const width = Math.max(1, bounds.maxX - bounds.minX);
  const height = Math.max(1, bounds.maxY - bounds.minY);
  const padX = width * 0.06;
  const padY = height * 0.06;
  return {
    minX: bounds.minX - padX,
    minY: bounds.minY - padY,
    maxX: bounds.maxX + padX,
    maxY: bounds.maxY + padY
  };
}

function makeBudgetedIndexes(count, budget) {
  if (count <= budget) {
    const indexes = new Uint32Array(count);
    for (let index = 0; index < count; index += 1) {
      indexes[index] = index;
    }
    return indexes;
  }
  const indexes = new Uint32Array(budget);
  let writeIndex = 0;
  for (let index = 0; index < count; index += 1) {
    if (Math.floor(((index + 1) * budget) / count) !== Math.floor((index * budget) / count)) {
      indexes[writeIndex] = index;
      writeIndex += 1;
    }
  }
  return indexes;
}

function corpusIndexForSample(sampleIndex, sampleCount, corpusCount) {
  if (sampleCount >= corpusCount) {
    return sampleIndex;
  }
  return Math.min(corpusCount - 1, Math.floor(((sampleIndex + 0.5) * corpusCount) / sampleCount));
}

function scaleCountsToCorpus(sampleCounts, sampleTotal, corpusTotal) {
  const scaled = Array.from(sampleCounts, (count, index) => {
    const exact = (Number(count) / sampleTotal) * corpusTotal;
    return {
      index,
      floor: Math.floor(exact),
      remainder: exact - Math.floor(exact)
    };
  });
  let assigned = scaled.reduce((sum, entry) => sum + entry.floor, 0);
  const remaining = Math.max(0, Math.min(scaled.length, corpusTotal - assigned));
  scaled
    .slice()
    .sort((a, b) => b.remainder - a.remainder)
    .slice(0, remaining)
    .forEach((entry) => {
      scaled[entry.index].floor += 1;
      assigned += 1;
    });
  return Uint32Array.from(scaled.map((entry) => entry.floor));
}

export function generateAtlasData(count = ATLAS_SAMPLE_SIZE, options = {}) {
  const corpusCount = Math.max(1, Math.min(TOTAL_DOCUMENTS, options.corpusCount ?? TOTAL_DOCUMENTS));
  const safeCount = Math.max(1, Math.min(corpusCount, count));
  const cellSize = 9;
  const x = new Float32Array(safeCount);
  const y = new Float32Array(safeCount);
  const docIndex = new Uint32Array(safeCount);
  const cluster = new Uint8Array(safeCount);
  const acuity = new Uint8Array(safeCount);
  const continuity = new Uint8Array(safeCount);
  const clusterCounts = new Uint32Array(ONTOLOGY_CLUSTERS.length);
  const filterCounts = Object.fromEntries(FILTER_KEYS.map((key) => [key, 0]));
  const spatialIndexByMode = Object.fromEntries(ATLAS_VIEW_MODES.map((mode) => [mode, new Map()]));
  const rawClusterIndexes = ONTOLOGY_CLUSTERS.map(() => []);
  const rawFamilyIndexes = new Map(ONTOLOGY_FAMILIES.map((family) => [family, []]));
  const boundsByMode = Object.fromEntries(ATLAS_VIEW_MODES.map((mode) => [mode, makeEmptyBounds()]));
  const familyBoundsByMode = Object.fromEntries(
    ATLAS_VIEW_MODES.map((mode) => [
      mode,
      Object.fromEntries(ONTOLOGY_FAMILIES.map((family) => [family, makeEmptyBounds()]))
    ])
  );

  for (let index = 0; index < safeCount; index += 1) {
    const corpusIndex = corpusIndexForSample(index, safeCount, corpusCount);
    const point = coordinateForMember(corpusIndex);
    const pointAcuity = Math.round(20 + hash01(corpusIndex, 6) * 80);
    const pointContinuity = Math.round(25 + hash01(corpusIndex, 7) * 75);
    const clusterMeta = ONTOLOGY_CLUSTERS[point.clusterIndex];
    const projectionInput = { x: point.x, y: point.y, clusterIndex: point.clusterIndex, acuity: pointAcuity, continuity: pointContinuity };
    x[index] = point.x;
    y[index] = point.y;
    docIndex[index] = corpusIndex;
    cluster[index] = point.clusterIndex;
    acuity[index] = pointAcuity;
    continuity[index] = pointContinuity;
    clusterCounts[point.clusterIndex] += 1;
    if (pointAcuity >= 84) {
      filterCounts["high-acuity"] += 1;
    }
    if (pointContinuity <= 45) {
      filterCounts["continuity-risk"] += 1;
    }
    if (pointAcuity >= 76 && pointContinuity <= 56) {
      filterCounts["complex-care"] += 1;
    }
    rawClusterIndexes[point.clusterIndex].push(index);
    rawFamilyIndexes.get(clusterMeta.family).push(index);

    for (const mode of ATLAS_VIEW_MODES) {
      const projectedPoint = mode === "ontology" ? point : projectMemberCoordinates(projectionInput, mode);
      addBounds(boundsByMode[mode], projectedPoint);
      addBounds(familyBoundsByMode[mode][clusterMeta.family], projectedPoint);
      addSpatialPoint(spatialIndexByMode[mode], projectedPoint, index, cellSize);
    }
  }

  const compactSpatialIndexesByMode = Object.fromEntries(
    ATLAS_VIEW_MODES.map((mode) => [mode, compactSpatialIndex(spatialIndexByMode[mode])])
  );
  const finalizedBoundsByMode = Object.fromEntries(
    ATLAS_VIEW_MODES.map((mode) => [mode, finalizeBounds(boundsByMode[mode])])
  );

  return {
    count: safeCount,
    sampleCount: safeCount,
    corpusCount,
    corpusScale: corpusCount / safeCount,
    x,
    y,
    docIndex,
    cluster,
    acuity,
    continuity,
    clusterCounts,
    clusterCorpusCounts: scaleCountsToCorpus(clusterCounts, safeCount, corpusCount),
    visibleIndexes: makeBudgetedIndexes(safeCount, 750_000),
    indexesByCluster: rawClusterIndexes.map((indexes) => Uint32Array.from(indexes)),
    indexesByFamily: Object.fromEntries(
      Array.from(rawFamilyIndexes, ([family, indexes]) => [family, Uint32Array.from(indexes)])
    ),
    boundsByMode: finalizedBoundsByMode,
    familyBoundsByMode: Object.fromEntries(
      Object.entries(familyBoundsByMode).map(([mode, familyBounds]) => [
        mode,
        Object.fromEntries(
          Object.entries(familyBounds).map(([family, bounds]) => [family, finalizeBounds(bounds, finalizedBoundsByMode[mode])])
        )
      ])
    ),
    filterCounts,
    cellSize,
    spatialIndex: compactSpatialIndexesByMode.ontology,
    spatialIndexes: compactSpatialIndexesByMode
  };
}

export function findClusterIndex(query) {
  const normalized = normalize(query);
  if (!normalized) {
    return null;
  }
  if (FAMILY_LOOKUP.has(normalized)) {
    return -1;
  }
  if (CLUSTER_LOOKUP.has(normalized)) {
    return CLUSTER_LOOKUP.get(normalized);
  }
  const queryTokens = normalized.split(" ").filter(Boolean);
  if (queryTokens.length < 2) {
    return null;
  }
  const matchIndex = ONTOLOGY_CLUSTERS.findIndex((cluster) => {
    const haystack = normalize([cluster.label, ...cluster.terms].join(" "));
    return tokenSequenceIncludes(haystack, normalized);
  });
  return matchIndex >= 0 ? matchIndex : null;
}

export function findFamily(query) {
  const normalized = normalize(query);
  if (!normalized) {
    return null;
  }
  return FAMILY_LOOKUP.get(normalized) ?? null;
}

export function formatInteger(value) {
  return new Intl.NumberFormat("en-US", { maximumFractionDigits: 0 }).format(value);
}

// --- Adapter-driven dataset assembly (schema-tolerant) -----------------------
//
// buildAtlasDataFromPoints() turns an arbitrary, render-safe point set from a
// production AtlasAdapter into the SAME struct-of-arrays the workbench renderer
// consumes from generateAtlasData(). It is intentionally tolerant of input
// shape ("prepare for any"): coordinates may be {x,y}, [x,y], or {lng,lat}; the
// group/cluster may arrive under several key names or as a numeric index.
// Incoming coordinates are rescaled into the renderer's internal world span, so
// the camera, zoom limits, spatial hit-test grid, and label sizing — all tuned
// to the synthetic scale — behave identically on real data.
//
// generateAtlasData() is deliberately left untouched; the synthetic demo path
// (and its tests) are unaffected.

const ADAPTER_WORLD_HALF_EXTENT = 300; // matches the synthetic coordinate scale
const ADAPTER_CELL_SIZE = 9; // matches generateAtlasData's spatial-grid cell

function clampByte(value, fallback) {
  const num = Number(value);
  if (!Number.isFinite(num)) {
    return fallback;
  }
  return Math.max(0, Math.min(255, Math.round(num)));
}

function readPointXY(point) {
  if (Array.isArray(point)) {
    return { x: Number(point[0]) || 0, y: Number(point[1]) || 0 };
  }
  if (point && Array.isArray(point.coordinates)) {
    return { x: Number(point.coordinates[0]) || 0, y: Number(point.coordinates[1]) || 0 };
  }
  const x = point?.x ?? point?.lng ?? point?.longitude ?? point?.cx ?? 0;
  const y = point?.y ?? point?.lat ?? point?.latitude ?? point?.cy ?? 0;
  return { x: Number(x) || 0, y: Number(y) || 0 };
}

function readPointGroupToken(point) {
  if (Array.isArray(point)) {
    return point.length > 2 ? point[2] : null;
  }
  return (
    point?.group_token ?? point?.groupToken ?? point?.group_id ?? point?.groupId ??
    point?.group ?? point?.cluster_id ?? point?.clusterId ?? point?.key ?? null
  );
}

// Resolve the cluster/group descriptor set the renderer indexes by cluster id.
// Synthetic or absent manifest -> the built-in ONTOLOGY_CLUSTERS. A real
// manifest -> descriptors derived from its non-family groups (tolerant of
// partial label/color/family fields). Returned descriptors are fresh objects so
// buildAtlasDataFromPoints can attach centroid anchors without mutating the
// shared synthetic constant.
export function resolveAtlasClusters(manifest) {
  if (!manifest || manifest.sourceKind === "synthetic-demo" || !Array.isArray(manifest.groups)) {
    return ONTOLOGY_CLUSTERS;
  }
  const nonFamily = manifest.groups.filter((group) => group && group.kind && group.kind !== "family");
  const groups = nonFamily.length ? nonFamily : manifest.groups.filter(Boolean);
  if (!groups.length) {
    return ONTOLOGY_CLUSTERS;
  }
  const palette = ONTOLOGY_CLUSTERS.map((cluster) => cluster.color);
  const labelByGroup = new Map();
  (Array.isArray(manifest.labels) ? manifest.labels : []).forEach((label) => {
    const groupId = label?.target_group_id ?? label?.group_id;
    const text = label?.short_map_label ?? label?.label;
    if (groupId != null && text) {
      labelByGroup.set(String(groupId), String(text));
    }
  });
  return groups.map((group, index) => {
    const key = String(group.group_id ?? group.id ?? group.key ?? `group-${index}`);
    const label = group.label ?? labelByGroup.get(key) ?? key;
    const family = group.family ?? group.family_label ?? group.parent_group_id ?? group.kind ?? "Group";
    const color = typeof group.color === "string" ? group.color : palette[index % palette.length];
    // Public render-safe tiles reference groups by an opaque token, not the
    // source group id; capture it so tile points can map back to this cluster.
    const token = group.group_token ?? group.groupToken ?? group.token ?? group.render_token ?? group.renderToken ?? null;
    const terms = Array.isArray(group.search_terms)
      ? group.search_terms
      : Array.isArray(group.terms)
        ? group.terms
        : [];
    return {
      key,
      groupId: key,
      token,
      label: String(label),
      family: String(family),
      color,
      cx: 0,
      cy: 0,
      spread: 40,
      terms
    };
  });
}

export function buildAtlasDataFromPoints(rawPoints, options = {}) {
  const clusters = Array.isArray(options.clusters) && options.clusters.length ? options.clusters : ONTOLOGY_CLUSTERS;
  const points = Array.isArray(rawPoints) ? rawPoints : [];
  const safeCount = points.length;
  const clusterCount = clusters.length;
  const families = Array.from(new Set(clusters.map((cluster) => cluster.family).filter((family) => family != null)));

  const indexByToken = new Map();
  clusters.forEach((cluster, index) => {
    [cluster.key, cluster.groupId, cluster.group_id, cluster.id, cluster.label, cluster.token].forEach((token) => {
      if (token != null && !indexByToken.has(String(token))) {
        indexByToken.set(String(token), index);
      }
    });
  });
  const resolveClusterIndex = (point) => {
    const numeric = Number.isInteger(point?.cluster)
      ? point.cluster
      : Number.isInteger(point?.clusterIndex)
        ? point.clusterIndex
        : null;
    if (numeric != null && numeric >= 0 && numeric < clusterCount) {
      return numeric;
    }
    const token = readPointGroupToken(point);
    if (token != null && indexByToken.has(String(token))) {
      return indexByToken.get(String(token));
    }
    return 0;
  };

  // Pass 1: read raw coords + clusters, track raw bounds for rescale.
  const rawX = new Float64Array(safeCount);
  const rawY = new Float64Array(safeCount);
  const cluster = new Uint16Array(safeCount);
  let rawMinX = Infinity;
  let rawMinY = Infinity;
  let rawMaxX = -Infinity;
  let rawMaxY = -Infinity;
  for (let i = 0; i < safeCount; i += 1) {
    const { x: px, y: py } = readPointXY(points[i]);
    rawX[i] = px;
    rawY[i] = py;
    cluster[i] = clusterCount ? Math.max(0, Math.min(clusterCount - 1, resolveClusterIndex(points[i]))) : 0;
    if (px < rawMinX) rawMinX = px;
    if (py < rawMinY) rawMinY = py;
    if (px > rawMaxX) rawMaxX = px;
    if (py > rawMaxY) rawMaxY = py;
  }
  const rawWidth = Number.isFinite(rawMaxX - rawMinX) ? rawMaxX - rawMinX : 0;
  const rawHeight = Number.isFinite(rawMaxY - rawMinY) ? rawMaxY - rawMinY : 0;
  const scale = (2 * ADAPTER_WORLD_HALF_EXTENT) / Math.max(rawWidth, rawHeight, 1e-9);
  const rawCenterX = Number.isFinite(rawMinX) ? (rawMinX + rawMaxX) / 2 : 0;
  const rawCenterY = Number.isFinite(rawMinY) ? (rawMinY + rawMaxY) / 2 : 0;

  // Pass 2: rescale + assemble the struct-of-arrays.
  const x = new Float32Array(safeCount);
  const y = new Float32Array(safeCount);
  const docIndex = new Uint32Array(safeCount);
  const acuity = new Uint8Array(safeCount);
  const continuity = new Uint8Array(safeCount);
  const clusterCounts = new Uint32Array(clusterCount);
  const clusterSumX = new Float64Array(clusterCount);
  const clusterSumY = new Float64Array(clusterCount);
  const filterCounts = Object.fromEntries(FILTER_KEYS.map((key) => [key, 0]));
  const rawClusterIndexes = clusters.map(() => []);
  const rawFamilyIndexes = new Map(families.map((family) => [family, []]));
  const familyBounds = new Map(families.map((family) => [family, makeEmptyBounds()]));
  const spatialIndex = new Map();
  const bounds = makeEmptyBounds();

  for (let i = 0; i < safeCount; i += 1) {
    const px = (rawX[i] - rawCenterX) * scale;
    const py = (rawY[i] - rawCenterY) * scale;
    const clusterIndex = cluster[i];
    const point = points[i];
    const pointAcuity = clampByte(point?.acuity, 58);
    const pointContinuity = clampByte(point?.continuity, 62);
    x[i] = px;
    y[i] = py;
    docIndex[i] = Number.isInteger(point?.docIndex) ? point.docIndex : i;
    acuity[i] = pointAcuity;
    continuity[i] = pointContinuity;
    clusterCounts[clusterIndex] += 1;
    clusterSumX[clusterIndex] += px;
    clusterSumY[clusterIndex] += py;
    if (pointAcuity >= 84) filterCounts["high-acuity"] += 1;
    if (pointContinuity <= 45) filterCounts["continuity-risk"] += 1;
    if (pointAcuity >= 76 && pointContinuity <= 56) filterCounts["complex-care"] += 1;
    rawClusterIndexes[clusterIndex].push(i);
    const family = clusters[clusterIndex]?.family;
    if (family != null && rawFamilyIndexes.has(family)) {
      rawFamilyIndexes.get(family).push(i);
      addBounds(familyBounds.get(family), { x: px, y: py });
    }
    addBounds(bounds, { x: px, y: py });
    addSpatialPoint(spatialIndex, { x: px, y: py }, i, ADAPTER_CELL_SIZE);
  }

  // Attach centroid anchors so clusterAnchorForView / cameraForCluster aim at
  // real regions. Never mutate the shared synthetic ONTOLOGY_CLUSTERS constant.
  if (clusters !== ONTOLOGY_CLUSTERS) {
    clusters.forEach((descriptor, index) => {
      const count = clusterCounts[index];
      if (count > 0) {
        descriptor.cx = clusterSumX[index] / count;
        descriptor.cy = clusterSumY[index] / count;
      }
    });
  }

  const finalizedBounds = finalizeBounds(bounds);
  const compactIndex = compactSpatialIndex(spatialIndex);
  const boundsByMode = Object.fromEntries(ATLAS_VIEW_MODES.map((mode) => [mode, { ...finalizedBounds }]));
  const spatialIndexes = Object.fromEntries(ATLAS_VIEW_MODES.map((mode) => [mode, compactIndex]));
  const familyBoundsByMode = Object.fromEntries(
    ATLAS_VIEW_MODES.map((mode) => [
      mode,
      Object.fromEntries(families.map((family) => [family, finalizeBounds(familyBounds.get(family), finalizedBounds)]))
    ])
  );
  const corpusCount = Math.max(safeCount, Math.round(Number(options.corpusCount) || safeCount));

  return {
    count: safeCount,
    sampleCount: safeCount,
    corpusCount,
    corpusScale: safeCount > 0 ? corpusCount / safeCount : 1,
    x,
    y,
    docIndex,
    cluster,
    acuity,
    continuity,
    clusterCounts,
    clusterCorpusCounts:
      corpusCount > safeCount
        ? scaleCountsToCorpus(clusterCounts, Math.max(1, safeCount), corpusCount)
        : Uint32Array.from(clusterCounts),
    visibleIndexes: makeBudgetedIndexes(safeCount, 750_000),
    indexesByCluster: rawClusterIndexes.map((indexes) => Uint32Array.from(indexes)),
    indexesByFamily: Object.fromEntries(
      Array.from(rawFamilyIndexes, ([family, indexes]) => [family, Uint32Array.from(indexes)])
    ),
    boundsByMode,
    familyBoundsByMode,
    filterCounts,
    cellSize: ADAPTER_CELL_SIZE,
    spatialIndex: compactIndex,
    spatialIndexes,
    clusters,
    source: "adapter"
  };
}
