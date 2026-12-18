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
import { resolveWorkspace } from "../../packages/gui3-gallery/workbench/resolve-workspace.mjs";

const root = fileURLToPath(new URL("../../", import.meta.url));
const localReq = createRequire(join(root, "package.json"));
const fallbackReq = createRequire("/opt/react-compiler/package.json");
const require = Object.assign((id) => { try { return localReq(id); } catch { return fallbackReq(id); } }, { cache: localReq.cache });
const catalog = JSON.parse(readFileSync(join(root, "atlases/catalog.json"), "utf8"));
const SHELL_ONLY = new Set(["atlas-00-shell"]);
const only = (process.env.GUI3_ATLAS_ONLY ?? "").split(",").filter(Boolean);
const picked = () => catalog.atlases.filter((a) => !only.length || only.includes(a.id) || only.includes(a.dir));

// `@gui3/*` imports bundle from package source, as the atlas build resolves them.
const workspaceSource = { name: "gui3-workspace-source", setup(b) { b.onResolve({ filter: /^@gui3\// }, (args) => ({ path: resolveWorkspace(args.path) ?? args.path })); } };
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
  let atlas02Html = "";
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
        loader: { ".css": "empty" }, nodePaths: [join(root, "node_modules"), "/opt/react-compiler/node_modules"], logLevel: "silent", plugins: [swapShell, workspaceSource],
        define: { "process.env.NODE_ENV": '"production"' },
      });
      const html = require(out).html();
      if (a.id === "atlas-02") atlas02Html = html;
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

  if (atlas02Html) {
    const tabs = Object.fromEntries(
      atlas02Html.split("<section data-tab=").slice(1).map((t) => [t.slice(1, t.indexOf('"', 1)), t]),
    );
    const grid = tabs.grid ?? "";
    const bitfields = tabs.bitfields ?? "";
    assert.match(grid, /class="ip-bitdock"/, "Atlas 03 grid page mounts inline collapsible bit manipulation dock");
    assert.match(grid, /aria-label="Toggle bit manipulation panel \(B\)"/, "Atlas 03 grid toolbar renders Bits toggle");
    assert.match(grid, /aria-label="Toggle bit manipulation for LINK_CTRL_L0"/, "Atlas 03 grid rows render inline bit toggle triggers");

    for (const [surfaceName, surfaceHtml] of [["grid dock", grid], ["bitfields tab", bitfields]]) {
      assert.equal((surfaceHtml.match(/class="ip-bithalf"/g) || []).length, 2, `${surfaceName} groups 32 bits into 2 16-bit half-words`);
      assert.equal((surfaceHtml.match(/class="ip-bitbyte"/g) || []).length, 4, `${surfaceName} groups 32 bits into 4 named 8-bit slices`);
      assert.equal((surfaceHtml.match(/class="ip-bitnibble"/g) || []).length, 8, `${surfaceName} groups 32 bits into 8 4-bit nibbles`);
      const bits = [...surfaceHtml.matchAll(/class="ip-bitbtn" data-bit="(\d+)"[^>]*aria-pressed="(true|false)"/g)];
      assert.equal(bits.length, 32, `${surfaceName} renders all 32 fixed-cell bit toggle buttons`);
      for (const [, bitStr, pressedStr] of bits) {
        const bit = Number(bitStr);
        const expected = ((0x061801ff >>> bit) & 1) === 1;
        assert.equal(pressedStr === "true", expected, `${surfaceName} bit ${bit} matches 0x061801FF`);
      }
    }
  }
});

test("the workbench shell atlas renders", async () => {
  const esbuild = require("esbuild");
  for (const a of picked().filter((x) => SHELL_ONLY.has(x.id))) {
    const entry = join(work, `${a.dir}.entry.tsx`);
    const out = join(work, `${a.dir}.cjs`);
    writeFileSync(entry, `import React from 'react';\nimport { renderToString } from 'react-dom/server';\nimport App from ${JSON.stringify(join(root, "atlases/apps", a.dir, "src/App.tsx"))};\nexport const html = () => renderToString(<App />);\n`);
    await esbuild.build({ entryPoints: [entry], bundle: true, platform: "node", format: "cjs", outfile: out, jsx: "automatic", loader: { ".css": "empty" }, nodePaths: [join(root, "node_modules"), "/opt/react-compiler/node_modules"], logLevel: "silent", plugins: [workspaceSource], define: { "process.env.NODE_ENV": '"production"' } });
    assert.ok(require(out).html().length > 0);
  }
});

// The real shell, not the stand-in: each atlas's Activity Bar shows its own items, and the label
// option (workbench-standard.md, Label the Activity Bar) gives every item one short word with
// ?labels=1, none with ?labels=0, and words by default only where the atlas sets activityLabels.
test("every atlas rail shows its own items, labeled with ?labels=1 and plain with ?labels=0", async () => {
  const esbuild = require("esbuild");
  const failures = [];
  const railOf = (html) => {
    const items = [...html.matchAll(/data-activity-id="([^"]+)"/g)].map((m) => m[1]);
    const labels = [...html.matchAll(/class="activity-label"[^>]*>([^<]*)</g)].map((m) => m[1]);
    return { items, labels };
  };
  const render = (out, search) => {
    if (search === null) delete globalThis.window;
    else globalThis.window = { __GUI3_BOOT_SEARCH: search, location: { search: "", hash: "", pathname: "/", href: "http://localhost/" } };
    try {
      delete require.cache[out];
      return railOf(require(out).html());
    } finally {
      delete globalThis.window;
    }
  };
  for (const a of picked()) {
    const app = readFileSync(join(root, "atlases/apps", a.dir, "src/App.tsx"), "utf8");
    const entry = join(work, `${a.dir}.real.tsx`);
    const out = join(work, `${a.dir}.real.cjs`);
    writeFileSync(entry, `import React from 'react';\nimport { renderToString } from 'react-dom/server';\nimport App from ${JSON.stringify(join(root, "atlases/apps", a.dir, "src/App.tsx"))};\nexport const html = () => renderToString(<App />);\n`);
    try {
      await esbuild.build({
        entryPoints: [entry], bundle: true, platform: "node", format: "cjs", outfile: out, jsx: "automatic",
        loader: { ".css": "empty" }, nodePaths: [join(root, "node_modules"), "/opt/react-compiler/node_modules"], logLevel: "silent", plugins: [workspaceSource],
        define: { "process.env.NODE_ENV": '"production"' },
      });
      const plain = render(out, "?labels=0");
      const labeled = render(out, "?labels=1");
      const byDefault = render(out, null);
      if (!plain.items.length) failures.push(`${a.id}: empty Activity Bar`);
      if (!SHELL_ONLY.has(a.id) && plain.items.some((id) => /^vc-/.test(id))) failures.push(`${a.id}: rail shows stock containers, not its own items`);
      if (plain.labels.length) failures.push(`${a.id}: labels shown with ?labels=0`);
      if (labeled.labels.length !== labeled.items.length) failures.push(`${a.id}: ${labeled.labels.length} labels for ${labeled.items.length} items with ?labels=1`);
      for (const l of labeled.labels) if (!l || l.length > 10 || /\s/.test(l)) failures.push(`${a.id}: label "${l}" is not one word of 1-10 characters`);
      const wantDefault = /(?<![.\w])activityLabels(?=[\s=/>])/.test(app);
      if (wantDefault !== byDefault.labels.length > 0) failures.push(`${a.id}: labels by default ${!wantDefault}, expected ${wantDefault}`);
    } catch (e) {
      failures.push(`${a.id}: ${String(e?.message ?? e).split("\n")[0]}`);
    }
  }
  assert.deepEqual(failures, []);
});
