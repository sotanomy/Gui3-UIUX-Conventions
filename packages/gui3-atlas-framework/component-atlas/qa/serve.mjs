// Offline static server for the atlas QA run. It serves `component-atlas/` and `/tokens.css`,
// listens on 127.0.0.1 only and builds @gui3/tokens first when its generated CSS is missing.
import { createServer } from "node:http";
import { existsSync } from "node:fs";
import { readFile } from "node:fs/promises";
import { execFileSync } from "node:child_process";
import { extname, join, normalize, sep } from "node:path";
import { fileURLToPath } from "node:url";

const atlas = fileURLToPath(new URL("../", import.meta.url));
const repository = fileURLToPath(new URL("../../../../", import.meta.url));
const tokensPackage = join(repository, "packages/gui3-tokens");
const tokensCss = join(tokensPackage, "dist/tokens.css");
const port = Number(process.env.GUI3_ATLAS_PORT ?? 4329);
const types = { ".html": "text/html", ".mjs": "text/javascript", ".js": "text/javascript", ".css": "text/css", ".json": "application/json" };

if (!existsSync(tokensCss)) execFileSync(process.execPath, ["scripts/build.mjs"], { cwd: tokensPackage, stdio: "inherit" });

createServer(async (request, response) => {
  const path = decodeURIComponent(new URL(request.url, "http://127.0.0.1").pathname);
  const file = path === "/tokens.css" ? tokensCss : normalize(join(atlas, path));
  if (file !== tokensCss && !file.startsWith(atlas.endsWith(sep) ? atlas : atlas + sep)) {
    response.writeHead(403).end();
    return;
  }
  try {
    const body = await readFile(file);
    response.writeHead(200, { "content-type": types[extname(file)] ?? "application/octet-stream", "cache-control": "no-store" }).end(body);
  } catch {
    response.writeHead(404).end();
  }
}).listen(port, "127.0.0.1", () => console.log(`atlas QA server on http://127.0.0.1:${port}/shell/index.html`));
