import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";

const root = new URL("../", import.meta.url);
const manifest = JSON.parse(readFileSync(new URL("UPSTREAM.json", root), "utf8"));
let count = 0;
for (const [path, source] of Object.entries(manifest.files)) {
  const bytes = readFileSync(new URL(path, root));
  const digest = createHash("sha256").update(bytes).digest("hex");
  if (digest !== source.sha256) throw new Error("Restore the r5 input " + path);
  count += 1;
}
console.log(count + " input files match the SHA-256 values recorded for " + manifest.release + ".");
