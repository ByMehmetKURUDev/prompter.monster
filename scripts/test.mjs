// Runs the repo's tests: bundles every tests/*.test.ts with esbuild (TypeScript and the "@/" alias from tsconfig.json)
// and hands the bundles to Node's built-in test runner. CI runs it before the build (.github/workflows/ci.yml).
//
//   npm test                       run everything
//   UPDATE_SNAPSHOTS=1 npm test    rewrite tests/engine.snapshot.json after an intended change to the prompt engine
import { spawnSync } from "node:child_process";
import { mkdirSync, readdirSync, rmSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { build } from "esbuild";

const root = fileURLToPath(new URL("..", import.meta.url));
const testsDir = join(root, "tests");
const outDir = join(root, "node_modules", ".cache", "pm-tests");

const only = process.argv.slice(2);
const entries = readdirSync(testsDir)
  .filter((f) => f.endsWith(".test.ts"))
  .filter((f) => !only.length || only.some((o) => f.includes(o)))
  .map((f) => join(testsDir, f));
if (!entries.length) {
  console.error("No tests matched.");
  process.exit(1);
}

rmSync(outDir, { recursive: true, force: true });
mkdirSync(outDir, { recursive: true });
await build({
  entryPoints: entries,
  outdir: outDir,
  bundle: true,
  platform: "node",
  format: "cjs",
  target: "node22",
  outExtension: { ".js": ".cjs" },
  tsconfig: join(root, "tsconfig.json"),
  logLevel: "warning",
});

const bundles = readdirSync(outDir)
  .filter((f) => f.endsWith(".cjs"))
  .map((f) => join(outDir, f));
const run = spawnSync(process.execPath, ["--test", "--test-reporter=spec", ...bundles], { stdio: "inherit", env: { ...process.env, PM_ROOT: root } });
process.exit(run.status ?? 1);
