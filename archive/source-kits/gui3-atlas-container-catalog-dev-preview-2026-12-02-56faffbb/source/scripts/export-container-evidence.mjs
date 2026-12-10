import { mkdirSync, writeFileSync } from "node:fs";
import { spawnSync } from "node:child_process";
const dir = "assets/container-catalog-qa";
mkdirSync(dir, { recursive: true });
const result = spawnSync(
  process.execPath,
  ["scripts/check-container-inventory.mjs"],
  {
    encoding: "utf8",
    env: { ...process.env, ATLAS_CATALOG_JSON: dir + "/catalog.json" },
  },
);
if (result.status !== 0)
  throw new Error(result.stderr || "Container inventory failed");
writeFileSync(dir + "/inventory.json", result.stdout);
await import("./render-container-evidence.mjs");
