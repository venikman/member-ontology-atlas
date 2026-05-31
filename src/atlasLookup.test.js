import assert from "node:assert/strict";
import test from "node:test";
import { ONTOLOGY_CLUSTERS, TOTAL_DOCUMENTS } from "./memberAtlas.js";
import { buildAtlasManifest } from "./atlasManifest.js";
import { resolveAtlasLookup } from "./atlasLookup.js";

test("atlas lookup resolves document identifiers before topic text", () => {
  assert.deepEqual(resolveAtlasLookup("MBR-0000042"), {
    type: "record",
    query: "MBR-0000042",
    index: 41
  });

  assert.deepEqual(resolveAtlasLookup("DOC-68000000 Social drivers"), {
    type: "none",
    query: "DOC-68000000 Social drivers",
  });

  assert.deepEqual(resolveAtlasLookup("show DOC-68000000?"), {
    type: "record",
    query: "show DOC-68000000?",
    index: TOTAL_DOCUMENTS - 1
  });

  assert.deepEqual(resolveAtlasLookup("Review (MBR-0000042)."), {
    type: "none",
    query: "Review (MBR-0000042)."
  });

  assert.deepEqual(resolveAtlasLookup("why is DOC-68000000 important?"), {
    type: "none",
    query: "why is DOC-68000000 important?"
  });

  assert.deepEqual(resolveAtlasLookup("explain Evidence"), {
    type: "none",
    query: "explain Evidence"
  });

  assert.deepEqual(resolveAtlasLookup("explain FPF"), {
    type: "none",
    query: "explain FPF"
  });

  assert.deepEqual(resolveAtlasLookup("show DOC-68000000 social drivers"), {
    type: "none",
    query: "show DOC-68000000 social drivers"
  });
});

test("atlas lookup resolves ontology topics and families explicitly", () => {
  const socialDrivers = resolveAtlasLookup("Social drivers");
  assert.equal(socialDrivers.type, "group");
  assert.equal(socialDrivers.groupKind, "topic");
  assert.equal(socialDrivers.groupId, "topic:social-drivers");
  assert.equal(ONTOLOGY_CLUSTERS[socialDrivers.clusterIndex].key, "social-drivers");

  const socialDriver = resolveAtlasLookup("social driver");
  assert.equal(socialDriver.type, "group");
  assert.equal(socialDriver.groupKind, "topic");
  assert.equal(socialDriver.groupId, "topic:social-drivers");

  const careGap = resolveAtlasLookup("care gap");
  assert.equal(careGap.type, "group");
  assert.equal(careGap.groupKind, "topic");
  assert.equal(careGap.groupId, "topic:care-gaps");

  const evidenceLayer = resolveAtlasLookup("Evidence layer");
  assert.equal(evidenceLayer.type, "group");
  assert.equal(evidenceLayer.groupKind, "topic");
  assert.equal(evidenceLayer.groupId, "topic:evidence");
  assert.equal(ONTOLOGY_CLUSTERS[evidenceLayer.clusterIndex].key, "evidence");

  assert.deepEqual(resolveAtlasLookup("Evidence"), {
    type: "group",
    groupKind: "family",
    groupId: "family:evidence",
    query: "Evidence",
    family: "Evidence"
  });

  assert.deepEqual(resolveAtlasLookup("FPF"), {
    type: "group",
    groupKind: "family",
    groupId: "family:fpf",
    query: "FPF",
    family: "FPF"
  });

  assert.deepEqual(resolveAtlasLookup("FPF?"), {
    type: "group",
    groupKind: "family",
    groupId: "family:fpf",
    query: "FPF?",
    family: "FPF"
  });

  const ability = resolveAtlasLookup("Ability?");
  assert.equal(ability.type, "group");
  assert.equal(ability.groupKind, "topic");
  assert.equal(ability.groupId, "topic:ability");
  assert.equal(ONTOLOGY_CLUSTERS[ability.clusterIndex].key, "ability");

  const wrappedAbility = resolveAtlasLookup("tell me Ability");
  assert.equal(wrappedAbility.type, "group");
  assert.equal(wrappedAbility.groupKind, "topic");
  assert.equal(wrappedAbility.groupId, "topic:ability");
  assert.equal(ONTOLOGY_CLUSTERS[wrappedAbility.clusterIndex].key, "ability");

  assert.deepEqual(resolveAtlasLookup("what is FPF"), {
    type: "group",
    groupKind: "family",
    groupId: "family:fpf",
    query: "what is FPF",
    family: "FPF"
  });

  assert.deepEqual(resolveAtlasLookup("tell me what is FPF"), {
    type: "group",
    groupKind: "family",
    groupId: "family:fpf",
    query: "tell me what is FPF",
    family: "FPF"
  });

  assert.deepEqual(resolveAtlasLookup("could you show FPF"), {
    type: "group",
    groupKind: "family",
    groupId: "family:fpf",
    query: "could you show FPF",
    family: "FPF"
  });

  const modalAbility = resolveAtlasLookup("can you open Ability layer");
  assert.equal(modalAbility.type, "group");
  assert.equal(modalAbility.groupKind, "topic");
  assert.equal(modalAbility.groupId, "topic:ability");
  assert.equal(ONTOLOGY_CLUSTERS[modalAbility.clusterIndex].key, "ability");

  const whereAbility = resolveAtlasLookup("where is Ability layer");
  assert.equal(whereAbility.type, "group");
  assert.equal(whereAbility.groupKind, "topic");
  assert.equal(whereAbility.groupId, "topic:ability");
  assert.equal(ONTOLOGY_CLUSTERS[whereAbility.clusterIndex].key, "ability");

  const evidenceHere = resolveAtlasLookup("is Evidence layer here?");
  assert.equal(evidenceHere.type, "group");
  assert.equal(evidenceHere.groupKind, "topic");
  assert.equal(evidenceHere.groupId, "topic:evidence");
  assert.equal(ONTOLOGY_CLUSTERS[evidenceHere.clusterIndex].key, "evidence");

  assert.deepEqual(resolveAtlasLookup("what is the FPF family"), {
    type: "group",
    groupKind: "family",
    groupId: "family:fpf",
    query: "what is the FPF family",
    family: "FPF"
  });

  assert.deepEqual(resolveAtlasLookup("show Evidence"), {
    type: "group",
    groupKind: "family",
    groupId: "family:evidence",
    query: "show Evidence",
    family: "Evidence"
  });

  assert.deepEqual(resolveAtlasLookup("show the Evidence family"), {
    type: "group",
    groupKind: "family",
    groupId: "family:evidence",
    query: "show the Evidence family",
    family: "Evidence"
  });

  assert.deepEqual(resolveAtlasLookup("show FPF"), {
    type: "group",
    groupKind: "family",
    groupId: "family:fpf",
    query: "show FPF",
    family: "FPF"
  });

  assert.deepEqual(resolveAtlasLookup("show the FPF family"), {
    type: "group",
    groupKind: "family",
    groupId: "family:fpf",
    query: "show the FPF family",
    family: "FPF"
  });

  assert.deepEqual(resolveAtlasLookup("Promise / Ability / Performance / Evidence"), {
    type: "group",
    groupKind: "family",
    groupId: "family:fpf",
    query: "Promise / Ability / Performance / Evidence",
    family: "FPF"
  });

  assert.deepEqual(resolveAtlasLookup("Promise, Ability, and Performance Evidence"), {
    type: "group",
    groupKind: "family",
    groupId: "family:fpf",
    query: "Promise, Ability, and Performance Evidence",
    family: "FPF"
  });
});

test("atlas lookup does not pretend to answer natural-language questions", () => {
  assert.deepEqual(resolveAtlasLookup("why are high acuity claims clustered?"), {
    type: "none",
    query: "why are high acuity claims clustered?"
  });

  assert.deepEqual(resolveAtlasLookup("tell me why claims are clustered?"), {
    type: "none",
    query: "tell me why claims are clustered?"
  });

  assert.deepEqual(resolveAtlasLookup("explain why Evidence layer exists?"), {
    type: "none",
    query: "explain why Evidence layer exists?"
  });

  assert.deepEqual(resolveAtlasLookup("show social drivers near network"), {
    type: "none",
    query: "show social drivers near network"
  });

  assert.deepEqual(resolveAtlasLookup("what is the evidence of social drivers?"), {
    type: "none",
    query: "what is the evidence of social drivers?"
  });

  assert.deepEqual(resolveAtlasLookup(""), { type: "empty", query: "" });
});

test("atlas lookup fails closed outside the local manifest contract", () => {
  const manifestWithoutLocalRecordIds = buildAtlasManifest({ generatedAt: "2026-05-31T00:00:00.000Z" });
  manifestWithoutLocalRecordIds.search = {
    ...manifestWithoutLocalRecordIds.search,
    record_identifier_patterns: []
  };

  assert.deepEqual(resolveAtlasLookup("MBR-0000042", manifestWithoutLocalRecordIds), {
    type: "none",
    query: "MBR-0000042"
  });

  assert.deepEqual(resolveAtlasLookup("EXT-42", {
    groups: [],
    sourceKind: "production",
    search: { record_identifier_patterns: ["\\bEXT-\\d+\\b"], implemented_targets: ["record", "group", "none"] }
  }), {
    type: "record",
    query: "EXT-42",
    recordId: "EXT-42"
  });

  assert.deepEqual(resolveAtlasLookup("EXT-42", {
    groups: [],
    sourceKind: "production",
    search: { record_identifier_patterns: ["\\bEXT-\\d+\\b"], supported_targets: ["record", "group", "none"] }
  }), {
    type: "none",
    query: "EXT-42"
  });

  assert.deepEqual(resolveAtlasLookup("MBR-0000042", {
    groups: [],
    sourceKind: "production",
    search: { record_identifier_patterns: ["\\b(?:MBR|DOC)-?\\d{1,8}\\b"], implemented_targets: ["record", "group", "none"] }
  }), {
    type: "record",
    query: "MBR-0000042",
    recordId: "MBR-0000042"
  });

  assert.deepEqual(
    resolveAtlasLookup("external topic", {
      groups: [
        {
          group_id: "external:topic:1",
          kind: "topic",
          label: "External topic",
          search_terms: ["external topic"]
        }
      ],
      search: { record_identifier_patterns: [], implemented_targets: ["record", "group", "none"] }
    }),
    {
      type: "group",
      groupKind: "topic",
      groupId: "external:topic:1",
      query: "external topic",
      group: {
        group_id: "external:topic:1",
        kind: "topic",
        label: "External topic",
        search_terms: ["external topic"]
      }
    }
  );

  assert.deepEqual(
    resolveAtlasLookup("external family", {
      groups: [
        {
          group_id: "external:family:1",
          kind: "family",
          label: "External family",
          search_terms: ["external family"]
        }
      ],
      search: { record_identifier_patterns: [], implemented_targets: ["record", "group", "none"] }
    }),
    {
      type: "group",
      groupKind: "family",
      groupId: "external:family:1",
      query: "external family",
      group: {
        group_id: "external:family:1",
        kind: "family",
        label: "External family",
        search_terms: ["external family"]
      }
    }
  );

  assert.deepEqual(
    resolveAtlasLookup("eligibility alias", {
      groups: [
        {
          group_id: "external:topic:2",
          kind: "topic",
          label: "Eligibility topic",
          search_terms: []
        }
      ],
      labels: [
        {
          label_id: "label:eligibility",
          target_group_id: "external:topic:2",
          short_map_label: "Eligibility",
          aliases: ["eligibility alias"],
          search_tokens: ["coverage token"]
        }
      ],
      search: { record_identifier_patterns: [], implemented_targets: ["record", "group", "none"] }
    }),
    {
      type: "group",
      groupKind: "topic",
      groupId: "external:topic:2",
      query: "eligibility alias",
      group: {
        group_id: "external:topic:2",
        kind: "topic",
        label: "Eligibility topic",
        search_terms: []
      }
    }
  );

  assert.deepEqual(
    resolveAtlasLookup("shared alias", {
      groups: [
        { group_id: "external:topic:a", kind: "topic", label: "A", search_terms: ["shared alias"] },
        { group_id: "external:topic:b", kind: "topic", label: "B", search_terms: ["shared alias"] },
        { group_id: "external:topic:c", kind: "topic", label: "C", search_terms: ["shared alias"] }
      ],
      search: { record_identifier_patterns: [], implemented_targets: ["record", "group", "none"] }
    }),
    {
      type: "none",
      query: "shared alias"
    }
  );

  const disabledLocalSearchManifest = buildAtlasManifest({ generatedAt: "2026-05-31T00:00:00.000Z" });
  disabledLocalSearchManifest.search = {
    ...disabledLocalSearchManifest.search,
    implemented_targets: ["none"]
  };

  assert.deepEqual(resolveAtlasLookup("MBR-0000042", disabledLocalSearchManifest), {
    type: "none",
    query: "MBR-0000042"
  });

  assert.deepEqual(resolveAtlasLookup("Ability layer", disabledLocalSearchManifest), {
    type: "none",
    query: "Ability layer"
  });
});
