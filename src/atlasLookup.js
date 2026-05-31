import { buildAtlasManifest } from "./atlasManifest.js";
import { clusterIndexForGroupId, familyForGroupId, normalize, parseMemberId } from "./memberAtlas.js";

const QUESTION_START = /^(who|what|when|where|why|how|can|could|should|would|is|are|do|does|did|tell|explain)\b/i;
const DEFAULT_MANIFEST = buildAtlasManifest({ generatedAt: "static-search-index" });
const MANIFEST_LOOKUP_CACHE = new WeakMap();

function isQuestionLike(query) {
  return QUESTION_START.test(query);
}

function unwrapAtlasQuery(query) {
  let current = String(query ?? "").replace(/[?!.)\]]+$/g, "").trim();
  let next = current;
  do {
    current = next;
    next = current
      .replace(/^(?:can you|could you|would you|please)\s+/i, "")
      .replace(/^(?:tell me|show me|show|find|open|go to|what is|where is|where are|where's|is|are)\s+/i, "")
      .replace(/^(?:the|a|an)\s+/i, "")
      .replace(/\s+(?:here|in this atlas|in the atlas|on this map|on the map)$/i, "")
      .trim();
  } while (next && next !== current);
  return current;
}

function lookupTermVariants(term) {
  const normalized = normalize(term);
  if (!normalized) {
    return [];
  }
  const variants = [normalized];
  const tokens = normalized.split(" ").filter(Boolean);
  const finalToken = tokens[tokens.length - 1];
  if (tokens.length >= 2 && finalToken?.endsWith("s") && finalToken.length > 3) {
    variants.push([...tokens.slice(0, -1), finalToken.slice(0, -1)].join(" "));
  }
  return variants;
}

function addLookupTerm(lookup, term, group) {
  for (const variant of lookupTermVariants(term)) {
    const hasExisting = lookup.has(variant);
    const existing = lookup.get(variant);
    if (hasExisting && existing && existing.group_id !== group.group_id) {
      lookup.set(variant, null);
    } else if (!hasExisting) {
      lookup.set(variant, group);
    }
  }
}

function groupLookupForManifest(manifest) {
  if (MANIFEST_LOOKUP_CACHE.has(manifest)) {
    return MANIFEST_LOOKUP_CACHE.get(manifest);
  }
  const lookup = new Map();
  const groupsById = new Map();
  for (const group of manifest.groups ?? []) {
    groupsById.set(group.group_id, group);
    addLookupTerm(lookup, group.group_id, group);
    addLookupTerm(lookup, group.label, group);
    for (const term of group.search_terms ?? []) {
      addLookupTerm(lookup, term, group);
    }
  }
  for (const label of manifest.labels ?? []) {
    const groupId = label.target_group_id ?? label.group_id;
    const group = groupsById.get(groupId);
    if (!group) {
      continue;
    }
    addLookupTerm(lookup, label.short_map_label, group);
    addLookupTerm(lookup, label.canonical_title, group);
    addLookupTerm(lookup, label.label, group);
    for (const alias of label.aliases ?? []) {
      addLookupTerm(lookup, alias, group);
    }
    for (const token of label.search_tokens ?? []) {
      addLookupTerm(lookup, token, group);
    }
  }
  MANIFEST_LOOKUP_CACHE.set(manifest, lookup);
  return lookup;
}

function targetEnabled(manifest, target) {
  const targets = manifest.search?.implemented_targets ?? [];
  return targets.includes(target);
}

function manifestIsSyntheticDemo(manifest) {
  return manifest?.sourceKind === "synthetic-demo" || manifest?.corpus_snapshot_id === "synthetic_ontology_documents_2026_05_31";
}

function resolveManifestGroup(query, manifest) {
  if (!targetEnabled(manifest, "group")) {
    return null;
  }
  const group = groupLookupForManifest(manifest).get(normalize(query)) ?? null;
  if (!group) {
    return null;
  }
  const groupId = group.group_id;
  if (group.kind === "topic") {
    const clusterIndex = clusterIndexForGroupId(groupId);
    if (clusterIndex === null) {
      return {
        type: "group",
        groupKind: "topic",
        groupId,
        group
      };
    }
    return {
      type: "group",
      groupKind: "topic",
      groupId,
      clusterIndex
    };
  }
  if (group.kind === "family") {
    const family = familyForGroupId(groupId);
    if (!family) {
      return {
        type: "group",
        groupKind: "family",
        groupId,
        group
      };
    }
    return {
      type: "group",
      groupKind: "family",
      groupId,
      family
    };
  }
  return {
    type: "group",
    groupKind: group.kind ?? "group",
    groupId,
    group
  };
}

function resolveManifestRecord(query, manifest) {
  if (!targetEnabled(manifest, "record")) {
    return null;
  }
  const recordQuery = String(query ?? "").replace(/^[\s([{"']+/, "");
  for (const pattern of manifest.search?.record_identifier_patterns ?? []) {
    let matcher;
    try {
      matcher = new RegExp(pattern, "i");
    } catch {
      continue;
    }
    const matchResult = recordQuery.match(matcher);
    const match = matchResult?.[0] ?? null;
    if (!match || matchResult.index !== 0) {
      continue;
    }
    const unmatchedText = recordQuery.slice(match.length).replace(/[?!.)\]]+$/g, "").trim();
    if (unmatchedText) {
      continue;
    }
    const index = parseMemberId(match);
    if (index !== null && manifestIsSyntheticDemo(manifest)) {
      return { type: "record", index };
    }
    return { type: "record", recordId: match };
  }
  return null;
}

export function resolveAtlasLookup(rawQuery, manifest = DEFAULT_MANIFEST) {
  const searchManifest = manifest ?? DEFAULT_MANIFEST;
  const query = String(rawQuery ?? "").trim();
  if (!query) {
    return { type: "empty", query };
  }

  const lookupQuery = unwrapAtlasQuery(query);
  const punctuationStrippedQuery = query.replace(/[?!.)\]]+$/g, "").trim();
  if (isQuestionLike(query) && lookupQuery === punctuationStrippedQuery) {
    return { type: "none", query };
  }
  if (isQuestionLike(lookupQuery)) {
    return { type: "none", query };
  }

  const record = resolveManifestRecord(lookupQuery, searchManifest);
  if (record) {
    return { ...record, query };
  }

  const group = resolveManifestGroup(lookupQuery, searchManifest);
  if (group) {
    return { ...group, query };
  }

  return { type: "none", query };
}
