import { build } from "esbuild";
import {
  readFileSync,
  writeFileSync,
  copyFileSync,
  cpSync,
  existsSync,
  mkdirSync,
} from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

export async function buildContainerWorkbench(root) {
  const dest = join(root, "dist");
  mkdirSync(dest, { recursive: true });
  const old = readFileSync(
    join(root, "gui3-atlas-framework/demo/gui3-atlas-framework.html"),
    "utf8",
  );
  const script = old.match(/<script>([\s\S]*?)<\/script>/);
  if (!script) throw new Error("Released Convention Atlas runtime is missing.");
  writeFileSync(join(dest, "gui3-atlas-framework.js"), script[1]);
  const casebook = join(root, "gui3-atlas-framework/casebook");
  const publishedCasebook = join(dest, "atlas-casebook");
  mkdirSync(publishedCasebook, { recursive: true });
  for (const name of ["index.html", "registry.json", "AUTHORING.md"])
    copyFileSync(join(casebook, name), join(publishedCasebook, name));
  cpSync(join(casebook, "pages"), join(publishedCasebook, "pages"), {
    recursive: true,
  });
  copyFileSync(
    join(root, "vendor/gui3-atlas-framework-0.1.0-alpha.1.tgz"),
    join(dest, "gui3-atlas-framework-0.1.0-alpha.1.tgz"),
  );
  const style = old.match(/<style>([\s\S]*?)<\/style>/);
  const notices = old.match(
    /<script type="text\/plain" id="notices">[\s\S]*?<\/script>/,
  );
  if (!style || !notices)
    throw new Error("Released Convention Atlas layout or notices missing.");
  writeFileSync(
    join(dest, "gui3-convention-case.css"),
    style[1] +
      "\n#case-catalog-link{display:inline-flex;align-items:center;height:24px;padding:0 10px;color:LinkText;font:12px system-ui}#case-catalog-link[hidden]{display:none}.g3af-frame{height:calc(100vh - 24px);height:calc(100dvh - 24px)}",
  );
  await build({
    absWorkingDir: root,
    entryPoints: { "container-workbench": "src/container-workbench/App.tsx" },
    outdir: dest,
    format: "iife",
    bundle: true,
    minify: true,
    jsx: "automatic",
    target: "es2022",
    charset: "utf8",
    loader: { ".ttf": "dataurl" },
    legalComments: "inline",
    define: { "process.env.NODE_ENV": '"production"' },
  });
  copyFileSync(
    join(root, "src/container-workbench/framework-router.js"),
    join(dest, "framework-router.js"),
  );
  const catalogNotices = readFileSync(
    join(
      root,
      "node_modules/@gui3/container-reference-source/THIRD-PARTY-NOTICES.md",
    ),
    "utf8",
  );
  writeFileSync(
    join(dest, "container-workbench-notices.txt"),
    catalogNotices +
      "\n\n" +
      readFileSync(
        join(
          root,
          "node_modules/@gui3/container-reference-source/public/licenses/codicons-LICENSE.txt",
        ),
        "utf8",
      ),
  );
  writeFileSync(
    join(dest, "gui3-atlas-framework.html"),
    '<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="description" content="Explore GUI3 workbench containers, inspect authored states, and try Code-OSS, engineering and ArtCraft workflows."><title>Container catalog · GUI3 Atlas Framework</title></head><body><a href="#view=directory" id="case-catalog-link" hidden>← Container catalog</a><div id="atlas"></div><div id="cw-root"></div><noscript>Enable JavaScript for the interactive catalog or open the <a href="./atlas-casebook/index.html">HTML casebook</a>.</noscript><script src="./framework-router.js"></script>' +
      notices[0] +
      "</body></html>",
  );
  const evidence = join(root, "assets/container-catalog-qa");
  if (existsSync(evidence))
    cpSync(evidence, join(dest, "container-catalog-qa"), { recursive: true });
}

if (process.argv.includes("--standalone"))
  await buildContainerWorkbench(fileURLToPath(new URL("../", import.meta.url)));
