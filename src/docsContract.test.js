import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";

const rootDir = resolve(dirname(fileURLToPath(import.meta.url)), "..");

function readProjectFile(relativePath) {
  return readFileSync(resolve(rootDir, relativePath), "utf8");
}

function assertIncludesAll(text, values, context) {
  values.forEach((value) => {
    assert.ok(text.includes(value), `${context} must include ${value}`);
  });
}

function assertSkillFrontmatter(text, relativePath) {
  assert.match(text, /^---\n[\s\S]*?\n---/u, `${relativePath} must have Claude Code frontmatter`);
  const frontmatterEnd = text.indexOf("\n---", 4);
  const frontmatter = text.slice(4, frontmatterEnd);
  assert.match(frontmatter, /^name: .+$/mu, `${relativePath} must have a frontmatter name`);
  assert.match(frontmatter, /^description: .+$/mu, `${relativePath} must have a frontmatter description`);
}

function countDeclaredTests(relativePath) {
  const text = readProjectFile(relativePath);
  return (text.match(/^test\(/gmu) ?? []).length;
}

test("Claude Code adoption skills keep FPF and review gates explicit", () => {
  const skillPaths = [
    ".claude/skills/ontotwin-library-adoption/SKILL.md",
    ".claude/skills/ontotwin-atlas-mapping/SKILL.md",
    ".claude/skills/ontotwin-atlas-styling/SKILL.md"
  ];

  skillPaths.forEach((skillPath) => {
    const skill = readProjectFile(skillPath);
    assertSkillFrontmatter(skill, skillPath);
    assertIncludesAll(
      skill,
      ["get_fpf_index_status", "query_fpf_spec", "A.7", "A.15", "E.10", "F.18", "Do not claim autoreview clean"],
      skillPath
    );
  });

  const adoptionSkill = readProjectFile(".claude/skills/ontotwin-library-adoption/SKILL.md");
  assertIncludesAll(
    adoptionSkill,
    [
      "root package exposes a locally packable `@ontotwin/atlas-react` entrypoint",
      "package.json",
      "src/index.d.ts",
      "exports",
      "types",
      "license",
      "files",
      "peer dependencies",
      "./styles.css",
      "AtlasSessionAccess",
      "ExportStatusRequest",
      "resolveCanvasActivation"
    ],
    "library adoption skill"
  );
});

test("Claude Code reviewer agents keep structural frontmatter and FBF review shape", () => {
  const agentDir = resolve(rootDir, ".claude/agents");
  const agentFiles = readdirSync(agentDir).filter((fileName) => fileName.endsWith(".md")).sort();
  const requiredAgents = [
    "analyst-workflow-ui-reviewer.md",
    "atlas-adapter-contract-reviewer.md",
    "atlas-vector-graph-reviewer.md",
    "deployment-licensing-reviewer.md",
    "health-ontology-steward.md",
    "health-privacy-disclosure-reviewer.md",
    "qa-evidence-gate-reviewer.md",
    "react-library-boundary-reviewer.md",
    "security-audit-boundary-reviewer.md"
  ];

  requiredAgents.forEach((agentFile) => {
    assert.ok(agentFiles.includes(agentFile), `.claude/agents/${agentFile} must exist`);
  });

  agentFiles.forEach((agentFile) => {
    const agentPath = `.claude/agents/${agentFile}`;
    const agent = readProjectFile(agentPath);
    assertSkillFrontmatter(agent, agentPath);
    assertIncludesAll(
      agent,
      ["tools: Read, Grep, Glob", "A.7", "A.15", "E.10", "E.10.D2", "F.18", "read-only reviewer role", "Use FBF", "Evidence:", "Gaps:", "Stop/Replan:"],
      agentPath
    );
  });
});

test("production schema docs match the executable privacy and manifest contract", () => {
  const schema = readProjectFile("docs/production-manifest-schema.md");

  assertIncludesAll(
    schema,
    [
      "requires_authenticated_session",
      "requires_authorized_session",
      "live_authorization_required",
      "production_target_contract",
      "`aggregate_expansion_api` is required only when a point can represent multiple source records",
      "`display_id` is optional",
      "server governance artifacts",
      "closed affirmative public-status enums",
      "must resolve to the same client-safe policy handle",
      "closed to the six fields",
      "Retention period fields are client-safe public policy handles",
      "logs_period",
      "exports_period",
      "screenshots_period",
      "Empty arrays are not readiness-valid",
      "allowed public tile fields, not mandatory public tile fields",
      "\"detail_table_lasso_export_auth\": \"authorized\"",
      "\"group_id\": \"topic:example\"",
      "\"kind\": \"topic\"",
      "\"search_terms\": [\"example topic\"]",
      "Group entries must use lookup-compatible",
      "validateAtlasCountResponse",
      "validatePublicTilePayload"
    ],
    "production manifest schema"
  );

  assertIncludesAll(
    schema,
    [
      "non-overridable tile-denylist fields",
      "display IDs",
      "member IDs",
      "generic group IDs",
      "generic label IDs",
      "exact small counts"
    ],
    "production manifest schema tile privacy"
  );

  const manifestSkeleton = schema.slice(schema.indexOf("```json"), schema.indexOf("`aggregate_expansion_api`"));
  assert.ok(
    !manifestSkeleton.includes("\"auth_state\": \"authenticated\""),
    "manifest skeleton must model production authorization as a live session requirement, not static manifest truth"
  );
});

test("library strategy keeps package metadata and fresh-playground proof mandatory", () => {
  const strategy = readProjectFile("docs/react-library-representation-strategy.md");
  const adapterContract = readProjectFile("docs/atlas-adapter-contract.md");

  assertIncludesAll(
    strategy,
    [
      "@ontotwin/atlas-react",
      "import \"@ontotwin/atlas-react/styles.css\"",
      "`exports`: root JavaScript/types export plus `./styles.css`",
      "`types`: declaration entry point",
      "`files`: built JavaScript, declarations, CSS, and license/readme assets only",
      "`license`: explicit SPDX license, or `UNLICENSED`",
      "GET  /api/atlas/{atlas_version}/session-access",
      "`peerDependencies`: `react` and `react-dom`",
      "createExport(request: ExportRequest): Promise<ExportResult>",
      "getSessionAccess(): Promise<AtlasSessionAccess>",
      "getExportStatus(request: ExportStatusRequest): Promise<ExportResult>",
      "resolveCanvasActivation",
      "must implement both `createExport` and `getExportStatus` when it claims workbench readiness",
      "family, topic, subtopic, cohort, record",
      "package build",
      "playground build",
      "fresh React playground"
    ],
    "React library strategy"
  );
  assertIncludesAll(
    adapterContract,
    [
      "getSessionAccess(): Promise<AtlasSessionAccess>",
      "GET  /api/atlas/{atlas_version}/session-access",
      "getExportStatus(request): Promise<ExportResult>",
      "\"disclosure_policy_id\": \"public_policy_handle\""
    ],
    "atlas adapter contract"
  );
  assert.ok(!adapterContract.includes("\"disclosure_policy_id\": \"job_supplied_policy\""), "adapter contract must not use validator-rejected policy sentinels in count examples");
});

test("default validation path names the documentation contract explicitly", () => {
  const packageJson = JSON.parse(readProjectFile("package.json"));

  assert.equal(packageJson.name, "@ontotwin/atlas-react");
  assert.equal(packageJson.private, false);
  assert.equal(packageJson.license, "UNLICENSED");
  assert.deepEqual(packageJson.exports["."], {
    types: "./dist/index.d.ts",
    import: "./dist/index.js"
  });
  assert.equal(packageJson.exports["./styles.css"], "./dist/styles.css");
  assert.equal(packageJson.types, "./dist/index.d.ts");
  assert.ok(packageJson.peerDependencies.react, "react must be a peer dependency");
  assert.ok(packageJson.peerDependencies["react-dom"], "react-dom must be a peer dependency");
  assert.match(packageJson.scripts["build:lib"], /vite build --config vite\.lib\.config\.js/u);
  assert.ok(!packageJson.scripts["build:lib"].includes("dist/assets/*.css"), "library build must not assume a wildcard CSS copy");
  assert.match(packageJson.scripts["pack:local"], /npm pack --dry-run/u);
  assert.match(packageJson.scripts.test, /src\/docsContract\.test\.js/u);
  assert.equal(packageJson.scripts["test:docs"], "node --test src/docsContract.test.js");
});

test("public declaration file names runtime package exports", () => {
  const entrypoint = readProjectFile("src/index.js");
  const declarations = readProjectFile("src/index.d.ts");
  const publicHelpers = [
    "resolveCanvasActivation",
    "clamp",
    "hitTestLabelTargets",
    "labelFontSize",
    "makeLabelHitTarget"
  ];

  publicHelpers.forEach((helper) => {
    assert.ok(entrypoint.includes(helper), `runtime entrypoint must export ${helper}`);
    assert.ok(declarations.includes(`function ${helper}`), `declaration entrypoint must declare ${helper}`);
  });
  assertIncludesAll(
    declarations,
    [
      "export type RecordRequest = { record_id: string",
      "export type ExportStatusRequest = { export_id: string",
      "export type LabelHitTarget",
      "export type CanvasActivation"
    ],
    "public declaration file"
  );
});

test("readiness evidence test-count claims match checked-in tests", () => {
  const packageJson = JSON.parse(readProjectFile("package.json"));
  const nodeTestFiles = [
    "src/adapters.test.js",
    "src/atlasInteraction.test.js",
    "src/atlasLabels.test.js",
    "src/atlasLookup.test.js",
    "src/atlasManifest.test.js",
    "src/memberAtlas.test.js",
    "src/atlasDataset.test.js",
    "src/docsContract.test.js"
  ];
  const vitestFiles = readdirSync(resolve(rootDir, "src"))
    .filter((fileName) => fileName.endsWith(".test.jsx"))
    .map((fileName) => `src/${fileName}`)
    .sort();
  const nodeTestCount = nodeTestFiles.reduce((total, testFile) => total + countDeclaredTests(testFile), 0);
  const vitestTestCount = vitestFiles.reduce((total, testFile) => total + countDeclaredTests(testFile), 0);
  const expectedClaim = `passed ${nodeTestCount} Node tests and ${vitestTestCount} Vitest tests`;
  const readiness = readProjectFile("docs/library-readiness-review.md");
  const evidence = readProjectFile("docs/review-evidence.md");

  nodeTestFiles.forEach((testFile) => {
    assert.ok(packageJson.scripts.test.includes(testFile), `npm test must include ${testFile}`);
  });
  assert.ok(readiness.includes(expectedClaim), `library readiness review must include current proof claim: ${expectedClaim}`);
  assert.ok(evidence.includes(expectedClaim), `review evidence must include current proof claim: ${expectedClaim}`);
});

test("review evidence records the latest continuation fixes and pending limits", () => {
  const evidence = readProjectFile("docs/review-evidence.md");

  assertIncludesAll(
    evidence,
    [
      "## Continuation Review Round",
      "### FPF Runtime",
      "Privacy/Runtime Consistency Subagent",
      "### Codex Autoreview",
      "Status: completed",
      "Findings accepted:",
      "Fixes applied:",
      "Validation after Run",
      "### Pending Subagents",
      "Do not treat pending subagents as approval."
    ],
    "review evidence"
  );

  assert.match(evidence, /#### Run \d+/u, "review evidence must keep at least one numbered autoreview run");
  assert.ok(!evidence.includes("019e7f5a-6c42-78d1-bf1e-eb4b97727e33`: manifest/schema/runtime privacy gate consistency."), "privacy/runtime subagent must not remain listed as pending");
});
