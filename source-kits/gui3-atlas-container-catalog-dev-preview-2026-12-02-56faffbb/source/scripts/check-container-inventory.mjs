import { build } from "esbuild";
import { resolve } from "node:path";
import { tmpdir } from "node:os";
import { mkdtempSync, rmSync } from "node:fs";
import { spawnSync } from "node:child_process";
const temp = mkdtempSync(resolve(tmpdir(), "gui3-atlas-inventory-"));
try {
  const outfile = resolve(temp, "audit.cjs");
  await build({
    entryPoints: ["qa/container-catalog-inventory.tsx"],
    outfile,
    jsx: "automatic",
    bundle: true,
    platform: "node",
    format: "cjs",
    loader: { ".css": "empty" },
    define: { "process.env.NODE_ENV": '"production"' },
  });
  const result = spawnSync(process.execPath, [outfile], { stdio: "inherit" });
  if (result.status !== 0) process.exitCode = result.status ?? 1;
} finally {
  rmSync(temp, { recursive: true, force: true });
}
