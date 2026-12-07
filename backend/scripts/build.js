// "Build" step for the backend. The code is plain JavaScript that Node runs
// directly, so nothing is compiled: this checks every source file for syntax
// errors so problems are caught before deploying.
import { readdirSync } from "node:fs";
import { join, relative } from "node:path";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";

const root = fileURLToPath(new URL("..", import.meta.url));
const skip = new Set(["node_modules", ".git"]);

function collect(dir) {
  return readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    if (skip.has(entry.name)) return [];
    const full = join(dir, entry.name);
    if (entry.isDirectory()) return collect(full);
    return entry.name.endsWith(".js") ? [full] : [];
  });
}

const files = collect(root);
let failed = 0;

for (const file of files) {
  const result = spawnSync(process.execPath, ["--check", file], { encoding: "utf8" });
  if (result.status !== 0) {
    failed++;
    console.error(`✖ ${relative(root, file)}\n${result.stderr}`);
  }
}

if (failed) {
  console.error(`Build failed: ${failed} of ${files.length} files have errors.`);
  process.exit(1);
}

console.log(`Build OK: ${files.length} files checked, no syntax errors.`);
