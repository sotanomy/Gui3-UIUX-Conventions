// Offline static server for the atlas QA runs. It serves `component-atlas/`, the package `src/` under
// `/pkg-src/` and `/tokens.css`, listens on 127.0.0.1 only and builds @gui3/tokens first when its
// generated CSS is missing. `startAtlasServer({ port: 0 })` picks a free port.
import { createServer } from "node:http";
import { existsSync } from "node:fs";
import { readFile } from "node:fs/promises";
import { execFileSync } from "node:child_process";
import { extname, join, normalize, sep } from "node:path";
import { fileURLToPath } from "node:url";
import { ensureAtlasWorkbench } from "../react/build.mjs";

const atlas = fileURLToPath(new URL("../", import.meta.url));
const pkgSrc = fileURLToPath(new URL("../../src/", import.meta.url));
const repository = fileURLToPath(new URL("../../../../", import.meta.url));
const tokensPackage = join(repository, "packages/gui3-tokens");
const tokensCss = join(tokensPackage, "dist/tokens.css");
const types = { ".html": "text/html", ".mjs": "text/javascript", ".js": "text/javascript", ".css": "text/css", ".json": "application/json", ".png": "image/png" };

export function ensureTokens() {
  if (!existsSync(tokensCss)) execFileSync(process.execPath, ["scripts/build.mjs"], { cwd: tokensPackage, stdio: "ignore" });
}

export function resolveRequest(pathname) {
  if (pathname === "/tokens.css") return tokensCss;
  const root = pathname.startsWith("/pkg-src/") ? pkgSrc : atlas;
  const file = normalize(join(root, root === pkgSrc ? pathname.slice("/pkg-src/".length) : pathname));
  return file.startsWith(root.endsWith(sep) ? root : root + sep) ? file : null;
}

// Builds shell/dist/ (React workbench) when it is missing or older than its sources.
export async function startAtlasServer({ port = 0, host = "127.0.0.1" } = {}) {
  ensureTokens();
  await ensureAtlasWorkbench();
  const server = createServer(async (request, response) => {
    const file = resolveRequest(decodeURIComponent(new URL(request.url, "http://127.0.0.1").pathname));
    if (!file) { response.writeHead(403).end(); return; }
    try {
      const body = await readFile(file);
      response.writeHead(200, { "content-type": types[extname(file)] ?? "application/octet-stream", "cache-control": "no-store" }).end(body);
    } catch {
      response.writeHead(404).end();
    }
  });
  return new Promise((resolve, reject) => {
    server.once("error", reject);
    server.listen(port, host, () => {
      const { port: bound } = server.address();
      resolve({ origin: `http://${host}:${bound}`, url: `http://${host}:${bound}/shell/index.html`, close: () => new Promise(done => server.close(done)) });
    });
  });
}
