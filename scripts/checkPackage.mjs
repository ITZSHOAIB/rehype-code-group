import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { readFile } from "node:fs/promises";
import { createRequire } from "node:module";
import path from "node:path";
import { pathToFileURL } from "node:url";

const projectRoot = path.resolve(import.meta.dirname, "..");
const packageJson = JSON.parse(
  await readFile(path.join(projectRoot, "package.json"), "utf8"),
);

const exportedFiles = new Set();
for (const entry of Object.values(packageJson.exports)) {
  if (typeof entry === "string") {
    exportedFiles.add(entry);
    continue;
  }
  for (const target of Object.values(entry)) exportedFiles.add(target);
}

for (const relativeFile of exportedFiles) {
  const absoluteFile = path.join(projectRoot, relativeFile);
  const contents = await readFile(absoluteFile, "utf8");
  assert(contents.length > 0, `${relativeFile} must not be empty`);
  if (relativeFile.endsWith(".js")) await import(pathToFileURL(absoluteFile));
}

// Loaders that resolve without the "import" condition, such as the jiti loader
// Docusaurus uses for its config, fall back to "default". Every JavaScript
// entry therefore needs a "default" target, otherwise they fail with
// ERR_PACKAGE_PATH_NOT_EXPORTED.
const requireFromPackage = createRequire(
  path.join(projectRoot, "package.json"),
);
for (const [subpath, entry] of Object.entries(packageJson.exports)) {
  if (typeof entry === "string") continue;
  if (!Object.values(entry).some((target) => target.endsWith(".js"))) continue;
  const specifier =
    subpath === "." ? packageJson.name : packageJson.name + subpath.slice(1);
  assert(entry.default, `exports["${subpath}"] needs a "default" target`);
  if (entry.import) {
    assert.equal(
      entry.default,
      entry.import,
      `exports["${subpath}"] must use the same file for "default" and "import"`,
    );
  }
  let resolved;
  try {
    resolved = requireFromPackage.resolve(specifier);
  } catch (error) {
    assert.fail(
      specifier +
        ' cannot be resolved without the "import" condition (' +
        error.code +
        '); add a "default" target to exports["' +
        subpath +
        '"]',
    );
  }
  assert.equal(
    resolved,
    path.join(projectRoot, entry.default),
    specifier +
      ' must resolve to the same file with and without the "import" condition',
  );
}

const rootModule = await readFile(
  path.join(projectRoot, "dist/index.js"),
  "utf8",
);
assert(
  !rootModule.includes("node-emoji"),
  "the default entry point must not load the complete emoji catalog",
);

const packResult = JSON.parse(
  execFileSync("npm", ["pack", "--dry-run", "--json", "--ignore-scripts"], {
    cwd: projectRoot,
    encoding: "utf8",
  }),
)[0];
const packedPaths = packResult.files.map((file) => file.path);
assert(packedPaths.includes("package.json"));
assert(packedPaths.includes("dist/index.js"));
assert(packedPaths.includes("dist/index.d.ts"));
assert(packedPaths.includes("dist/client.js"));
assert(packedPaths.includes("dist/satteri.js"));
assert(packedPaths.includes("dist/satteri.d.ts"));
assert(packedPaths.includes("dist/styles.css"));
assert(
  packedPaths.every(
    (file) =>
      file === "LICENSE" ||
      file === "README.md" ||
      file === "package.json" ||
      file.startsWith("dist/"),
  ),
  `unexpected published files: ${packedPaths.join(", ")}`,
);

console.log(
  `Package check passed: ${packResult.files.length} files, ${packResult.unpackedSize} unpacked bytes.`,
);
