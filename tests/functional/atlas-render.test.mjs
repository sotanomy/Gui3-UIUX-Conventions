// Renders every separated atlas in Node: each editor tab, the inspector and the bottom panels, with a
// stand-in shell that draws them all at once. A page that throws, a tab that is not an inside page,
// or a page with more than one primary button fails here without a browser. Needs npm ci (esbuild, react).
//   npm run verify:atlas-render            GUI3_ATLAS_ONLY=atlas-07 npm run verify:atlas-render
import assert from "node:assert/strict";
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { after, test } from "node:test";
import { fileURLToPath } from "node:url";

const root = fileURLToPath(new URL("../../", import.meta.url));
const require = createRequire(join(root, "package.json"));
const catalog = JSON.parse(readFileSync(join(root, "atlases/catalog.json"), "utf8"));
const SHELL_ONLY = new Set(["atlas-00-shell"]);
const only = (process.env.GUI3_ATLAS_ONLY ?? "").split(",").filter(Boolean);
const picked = () => catalog.atlases.filter((a) => !only.length || only.includes(a.id) || only.includes(a.dir));

const work = mkdtempSync(join(tmpdir(), "gui3-atlas-render-"));
after(() => rmSync(work, { recursive: true, force: true }));
const SHELL_STUB = `import React from 'react';
export function AtlasWorkbenchShell(props: any) {
  const seen = new Set<string>();
  const tabs = [...(props.editorTabs ?? []), ...(props.openableTabs ?? [])].filter((t: any) => !seen.has(t.id) && seen.add(t.id));
  return (
    <div>
      {tabs.map((t: any) => <section key={t.id} data-tab={t.id}>{props.renderTabContent(t.id)}</section>)}
      <aside>{props.renderInspector?.(() => {})}</aside>
      {(props.bottomTabs ?? []).map((b: any) => <footer key={b.id}>{b.content ?? b.render?.()}</footer>)}
    </div>
  );
}
export default AtlasWorkbenchShell;
`;

test("every atlas tab renders as an inside page with at most one primary button", async () => {
  const esbuild = require("esbuild");
  const stub = join(work, "shell-stub.tsx");
  writeFileSync(stub, SHELL_STUB);
  const swapShell = {
    name: "swap-shell",
    setup(b) {
      b.onResolve({ filter: /AtlasWorkbenchShell$/ }, (args) => (/[\\/]atlases[\\/]apps[\\/]/.test(args.importer) ? { path: stub } : undefined));
    },
  };
  const failures = [];
  for (const a of picked().filter((x) => !SHELL_ONLY.has(x.id))) {
    const entry = join(work, `${a.dir}.entry.tsx`);
    const out = join(work, `${a.dir}.cjs`);
    writeFileSync(
      entry,
      `import React from 'react';\nimport { renderToString } from 'react-dom/server';\nimport App from ${JSON.stringify(join(root, "atlases/apps", a.dir, "src/App.tsx"))};\nexport const html = () => renderToString(<App />);\n`,
    );
    try {
      await esbuild.build({
        entryPoints: [entry], bundle: true, platform: "node", format: "cjs", outfile: out, jsx: "automatic",
        loader: { ".css": "empty" }, nodePaths: [join(root, "node_modules")], logLevel: "silent", plugins: [swapShell],
        define: { "process.env.NODE_ENV": '"production"' },
      });
      const html = require(out).html();
      const tabs = html.split("<section data-tab=").slice(1);
      if (!tabs.length) failures.push(`${a.id}: no editor tabs rendered`);
      for (const t of tabs) {
        const id = t.slice(1, t.indexOf('"', 1));
        if (!/class="ip-page"/.test(t)) failures.push(`${a.id} / ${id}: not an inside page`);
        const primaries = (t.match(/class="ip-btn ip-primary/g) || []).length;
        if (primaries > 1) failures.push(`${a.id} / ${id}: ${primaries} primary buttons on one page`);
      }
    } catch (e) {
      failures.push(`${a.id}: ${String(e?.message ?? e).split("\n")[0]}`);
    }
  }
  assert.deepEqual(failures, []);
});

test("the workbench shell atlas renders", async () => {
  const esbuild = require("esbuild");
  for (const a of picked().filter((x) => SHELL_ONLY.has(x.id))) {
    const entry = join(work, `${a.dir}.entry.tsx`);
    const out = join(work, `${a.dir}.cjs`);
    writeFileSync(entry, `import React from 'react';\nimport { renderToString } from 'react-dom/server';\nimport App from ${JSON.stringify(join(root, "atlases/apps", a.dir, "src/App.tsx"))};\nexport const html = () => renderToString(<App />);\n`);
    await esbuild.build({ entryPoints: [entry], bundle: true, platform: "node", format: "cjs", outfile: out, jsx: "automatic", loader: { ".css": "empty" }, nodePaths: [join(root, "node_modules")], logLevel: "silent", define: { "process.env.NODE_ENV": '"production"' } });
    assert.ok(require(out).html().length > 0);
  }
});
