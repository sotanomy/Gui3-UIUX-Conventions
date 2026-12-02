import { createHash } from "node:crypto";
import { execFileSync } from "node:child_process";
import { existsSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const repoRoot = resolve(here, "../../../../..");
const vendorDir = join(repoRoot, "development/gui3-containers/vendor");
const outputHtml = resolve(here, "../async-five-states-fixture.html");

async function resolveBuildDependencies() {
  const candidates = [
    process.env.GUI3_UI_BUILD_NODE_MODULES,
    join(here, "node_modules"),
    join(repoRoot, "development/gui3-containers/nested-activity-atlas/node_modules"),
    "/working_dir/c_192f5216deb1214c/scratch/n07-pkg-test/node_modules",
  ].filter(Boolean);

  for (const dir of candidates) {
    if (existsSync(join(dir, "esbuild")) && existsSync(join(dir, "@gui3/primitives"))) {
      return { nodeModulesDir: dir, cleanup: () => {} };
    }
  }

  // Offline clean-checkout fallback: unpack vendor tarballs from development/gui3-containers/vendor/
  if (!existsSync(vendorDir)) {
    throw new Error(
      "[GAP: Offline UI vendor tarballs | development/gui3-containers/vendor | async-states/build.mjs] " +
      "Hint: Use the prebuilt tools/consistency/fixtures/ui/async-five-states-fixture.html or restore vendor tarballs."
    );
  }
  const scratch = mkdtempSync(join(tmpdir(), "gui3-async-ui-build-"));
  const nm = join(scratch, "node_modules");
  const unpack = (tgz, dest) => {
    execFileSync("mkdir", ["-p", dest]);
    execFileSync("tar", ["-xzf", join(vendorDir, tgz), "-C", dest, "--strip-components=1"]);
  };
  unpack("react-19.2.0.tgz", join(nm, "react"));
  unpack("react-dom-19.2.0.tgz", join(nm, "react-dom"));
  unpack("scheduler-0.27.0.tgz", join(nm, "scheduler"));
  unpack("gui3-tokens-0.4.0.tgz", join(nm, "@gui3/tokens"));
  unpack("gui3-ux-core-0.1.0.tgz", join(nm, "@gui3/ux-core"));
  unpack("gui3-primitives-0.1.0-alpha.2.tgz", join(nm, "@gui3/primitives"));
  unpack("esbuild-wasm-0.28.2.tgz", join(nm, "esbuild"));
  return {
    nodeModulesDir: nm,
    cleanup: () => rmSync(scratch, { recursive: true, force: true }),
  };
}

const { nodeModulesDir, cleanup } = await resolveBuildDependencies();
try {
  const esbuildEntry = join(nodeModulesDir, "esbuild/lib/main.js");
  const { build } = await import(pathToFileURL(esbuildEntry).href);
  const result = await build({
    absWorkingDir: here,
    entryPoints: ["main.tsx"],
    bundle: true,
    write: false,
    format: "iife",
    target: ["es2022"],
    jsx: "automatic",
    outdir: "dist",
    minify: true,
    legalComments: "inline",
    nodePaths: [nodeModulesDir],
    define: { "process.env.NODE_ENV": '"production"' },
  });
  const style = result.outputFiles.find((f) => f.path.endsWith(".css")).text;
  const script = result.outputFiles
    .find((f) => f.path.endsWith(".js"))
    .text.replace(/<\/script/gi, "<\\/script");

  const notices = [];
  for (const rel of [
    "@gui3/tokens/licenses/GitHub-Light-Default-LICENSE.txt",
    "@gui3/tokens/licenses/One-Dark-Pro-LICENSE.txt",
    "@gui3/ux-core/THIRD-PARTY-NOTICES.md",
    "@gui3/primitives/notices/close-icon.txt",
    "react/LICENSE",
    "react-dom/LICENSE",
    "scheduler/LICENSE",
  ]) {
    const full = join(nodeModulesDir, rel);
    if (existsSync(full)) notices.push(`${rel}\n${readFileSync(full, "utf8")}`);
  }

  const html =
    "<!DOCTYPE html>\n" +
    '<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">' +
    "<title>Five-state async capture view · GUI3 Consistency Fixture</title>" +
    "<style>" + style + "</style></head>" +
    '<body><div id="root"></div><script>' + script + "</script>" +
    '<script type="text/plain" id="third-party-notices">' +
    notices.join("\n\n").replace(/<\/script/gi, "<\\/script") +
    "</script></body></html>\n";

  writeFileSync(outputHtml, html, "utf8");
  const sha = createHash("sha256").update(html).digest("hex");
  console.log(`Built async-five-states-fixture.html (${Buffer.byteLength(html)} bytes, sha256=${sha}).`);
} finally {
  cleanup();
}
