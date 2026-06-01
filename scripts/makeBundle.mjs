// Assemble a self-contained, vendorable bundle of @ontotwin/atlas-react.
//
// Output: bundle/atlas-react/ containing the built ESM bundle, type
// declarations, stylesheet, and a minimal runtime package.json whose `exports`
// resolve the files in place. Copy that folder into a consuming app and install
// it as a local path dependency ("@ontotwin/atlas-react": "file:vendor/atlas-react")
// — no registry publish required.
//
// Run via `npm run bundle` (which builds dist/ first).
import { mkdirSync, rmSync, copyFileSync, writeFileSync, readFileSync, existsSync } from "node:fs";
import { resolve, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const distDir = resolve(root, "dist");
const outDir = resolve(root, "bundle", "atlas-react");
const pkg = JSON.parse(readFileSync(resolve(root, "package.json"), "utf8"));

const files = ["index.js", "index.d.ts", "styles.css"];
for (const file of files) {
  if (!existsSync(resolve(distDir, file))) {
    throw new Error(`Missing dist/${file}. Run "npm run build:lib" first.`);
  }
}

rmSync(outDir, { recursive: true, force: true });
mkdirSync(outDir, { recursive: true });
for (const file of files) {
  copyFileSync(resolve(distDir, file), resolve(outDir, file));
}

// Ship the adoption guide alongside the bundle so "bundle + docs" travel together.
const adoptionDoc = resolve(root, "docs", "bundle-adoption.md");
if (existsSync(adoptionDoc)) {
  copyFileSync(adoptionDoc, resolve(outDir, "ADOPTION.md"));
}

// Runtime manifest: paths are relative to the bundle folder (no dist/ prefix).
const manifest = {
  name: pkg.name,
  version: pkg.version,
  type: "module",
  license: pkg.license,
  description: pkg.description,
  exports: {
    ".": { types: "./index.d.ts", import: "./index.js" },
    "./styles.css": "./styles.css"
  },
  types: "./index.d.ts",
  sideEffects: ["./styles.css"],
  peerDependencies: pkg.peerDependencies
};
const json = `${JSON.stringify(manifest, null, 2)}\n`;
writeFileSync(resolve(outDir, "package.json"), json);

console.log(`Bundle written to bundle/atlas-react (${pkg.name}@${pkg.version})`);
console.log(json);
