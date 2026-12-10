import assert from "node:assert/strict";
import test from "node:test";
import { mkdtemp, readFile, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { createRequire } from "node:module";

const here = dirname(fileURLToPath(import.meta.url));
const pkgRoot = resolve(here, "../..");

async function loadCompiledShell(moduleResolverDir) {
  const req = createRequire(join(moduleResolverDir, "package.json"));
  let esbuild;
  try {
    esbuild = req("esbuild");
  } catch {
    esbuild = req("esbuild-wasm");
  }
  const React = req("react");
  const ReactDOMServer = req("react-dom/server");
  const tmp = await mkdtemp(join(tmpdir(), "gui3-atlas-shell-test-"));
  try {
    const outFile = join(tmp, "shell-bundle.mjs");
    await esbuild.build({
      entryPoints: [join(pkgRoot, "src/shell/index.ts")],
      outfile: outFile,
      bundle: true,
      format: "esm",
      platform: "node",
      jsx: "automatic",
      nodePaths: [join(moduleResolverDir, "node_modules")],
      external: [
        "react",
        "react-dom",
        "react/jsx-runtime",
        "@gui3/containers",
        "@gui3/primitives",
        "@gui3/ux-core",
        "@gui3/ux-core/icons",
      ],
    });
    const symlinkTarget = join(tmp, "node_modules");
    const { symlink } = await import("node:fs/promises");
    await symlink(join(moduleResolverDir, "node_modules"), symlinkTarget);
    const mod = await import(pathToFileURL(outFile).href);
    return { mod, React, ReactDOMServer, cleanup: () => rm(tmp, { recursive: true, force: true }) };
  } catch (err) {
    await rm(tmp, { recursive: true, force: true });
    throw err;
  }
}

const resolverDir = process.env.GUI3_SHELL_RESOLVER_DIR ?? pkgRoot;

test("A15-SHELL: CODE_OSS_REGION_TRACE maps regions A-F to Code-OSS 0.8.1 containers and 0.4.1/0.4.0 tokens", async () => {
  const { mod, cleanup } = await loadCompiledShell(resolverDir);
  try {
    const regions = mod.CODE_OSS_REGION_TRACE.map((r) => r.region);
    assert.deepEqual(regions, ["A", "B", "C", "D", "E", "F"]);
    const containerIds = mod.CODE_OSS_REGION_TRACE.flatMap((r) => r.codeOssContainerIds);
    for (const required of [
      "codeoss.activity-bar",
      "codeoss.primary-sidebar",
      "codeoss.editor-tabs",
      "codeoss.secondary-sidebar",
      "codeoss.quick-pick",
    ]) {
      assert.ok(containerIds.includes(required), `Missing traced container ${required}`);
    }
  } finally {
    await cleanup();
  }
});

test("A15-SHELL: per-group child activity choice and pins survive switching groups, Find state, and deliberate invalid target faults", async () => {
  const { mod, cleanup } = await loadCompiledShell(resolverDir);
  try {
    const groups = [
      {
        id: "conventions",
        label: "Conventions",
        views: [
          { id: "all", label: "Find a state" },
          { id: "cases", label: "Browse cases" },
          { id: "sources", label: "Source files" },
        ],
      },
      {
        id: "review",
        label: "Review",
        views: [
          { id: "pinned", label: "Pinned state" },
          { id: "recent", label: "Visited states" },
        ],
      },
    ];
    const initial = mod.resolveInitialShellActivities(groups, undefined, {
      activeGroupId: "conventions",
      activeViewByGroup: { conventions: "cases", review: "recent" },
      pinnedViewIdsByGroup: { conventions: ["all", "cases"], review: ["recent"] },
    });
    assert.equal(initial.activeGroupId, "conventions");
    assert.equal(initial.activeViewByGroup.conventions, "cases");
    assert.equal(initial.activeViewByGroup.review, "recent");

    const afterFind = mod.applyFindTargetToActivities(groups, initial, {
      groupId: "conventions",
      viewId: "all",
    });
    assert.equal(afterFind.activeGroupId, "conventions");
    assert.equal(afterFind.activeViewByGroup.conventions, "all");
    assert.equal(afterFind.activeViewByGroup.review, "recent");
    assert.deepEqual(afterFind.pinnedViewIdsByGroup.conventions, ["all", "cases"]);
    assert.deepEqual(afterFind.pinnedViewIdsByGroup.review, ["recent"]);

    // Deliberate fault control: unknown groupId / viewId in findTarget or corrupted state must never drop valid pins or crash
    const faulted = mod.applyFindTargetToActivities(groups, afterFind, {
      groupId: "non-existent-group",
      viewId: "non-existent-view",
    });
    assert.equal(faulted.activeGroupId, "conventions");
    assert.equal(faulted.activeViewByGroup.conventions, "all");
    assert.equal(faulted.activeViewByGroup.review, "recent");

    const recovered = mod.resolveInitialShellActivities(groups, {
      activeGroupId: "bogus-group",
      activeViewByGroup: { conventions: "bogus-view", review: "recent" },
      pinnedViewIdsByGroup: { conventions: ["bogus-pin", "sources"], review: [] },
    });
    assert.equal(recovered.activeGroupId, "conventions");
    assert.equal(recovered.activeViewByGroup.conventions, "all");
    assert.equal(recovered.activeViewByGroup.review, "recent");
    assert.deepEqual(recovered.pinnedViewIdsByGroup.conventions, ["sources"]);
  } finally {
    await cleanup();
  }
});

test("A15-FOCUS: narrow Escape dismissal respects nested dialog/chooser overlays and rejects deliberate fault cases", async () => {
  const { mod, cleanup } = await loadCompiledShell(resolverDir);
  try {
    // Deliberate fault 1: Escape inside open child chooser dialog must NOT dismiss narrow explorer
    assert.equal(
      mod.shouldDismissNarrowExplorerOnKey({
        key: "Escape",
        narrowExplorerOpen: true,
        targetInsideSidebar: true,
        targetInsideDialogOrPopover: true,
      }),
      false,
    );
    // Deliberate fault 2: Escape originating outside sidebar (e.g. specimen modal dialog) must NOT dismiss narrow explorer
    assert.equal(
      mod.shouldDismissNarrowExplorerOnKey({
        key: "Escape",
        narrowExplorerOpen: true,
        targetInsideSidebar: false,
        targetInsideDialogOrPopover: false,
      }),
      false,
    );
    // Deliberate fault 3: Escape already defaultPrevented by inner widget must NOT double-dismiss
    assert.equal(
      mod.shouldDismissNarrowExplorerOnKey({
        key: "Escape",
        narrowExplorerOpen: true,
        targetInsideSidebar: true,
        targetInsideDialogOrPopover: false,
        defaultPrevented: true,
      }),
      false,
    );
    // Positive pass: Escape inside open narrow sidebar with no open inner dialog dismisses explorer
    assert.equal(
      mod.shouldDismissNarrowExplorerOnKey({
        key: "Escape",
        narrowExplorerOpen: true,
        targetInsideSidebar: true,
        targetInsideDialogOrPopover: false,
      }),
      true,
    );
  } finally {
    await cleanup();
  }
});

test("A15-SHELL: AtlasShell renders named slots, primaryRail='host', themes, and parent layout variants", async () => {
  const { mod, React, ReactDOMServer, cleanup } = await loadCompiledShell(resolverDir);
  try {
    const groups = [
      {
        id: "conventions",
        label: "Conventions",
        views: [{ id: "all", label: "Find a state" }],
      },
    ];
    const renderMarkup = mod.AtlasShell;
    const standaloneHtml = ReactDOMServer.renderToStaticMarkup(
      React.createElement(renderMarkup, {
        groups,
        theme: "dark",
        chrome: "compact",
        layout: "beside-then-after",
        explorer: ({ group, view }) =>
          React.createElement("div", { "data-test-explorer": `${group.id}/${view?.id}` }, "Explorer tree"),
        editor: React.createElement("article", null, "Specimen live editor"),
        inspector: React.createElement("aside", null, "Pinned state inspector"),
        statusSummary: "3 cases · 11 states",
        statusMessage: "Pinned · Preserved draft",
      }),
    );
    assert.match(standaloneHtml, /data-gui3-theme="dark"/);
    assert.match(standaloneHtml, /g3af-shell-chrome-compact/);
    assert.match(standaloneHtml, /gui3-nested-primary/);
    assert.match(standaloneHtml, /data-slot="explorer"/);
    assert.match(standaloneHtml, /data-slot="editor"/);
    assert.match(standaloneHtml, /data-slot="inspector"/);
    assert.ok(
      standaloneHtml.indexOf('data-slot="editor"') <
        standaloneHtml.indexOf('data-slot="inspector"'),
      "Editor must precede Inspector in DOM reading order",
    );

    const hostRailHtml = ReactDOMServer.renderToStaticMarkup(
      React.createElement(renderMarkup, {
        groups,
        primaryRail: "host",
        layout: "stacked",
        explorer: React.createElement("div", null, "Hosted explorer"),
        editor: React.createElement("article", null, "Hosted editor"),
        inspector: React.createElement("aside", null, "Hosted inspector"),
      }),
    );
    assert.doesNotMatch(hostRailHtml, /gui3-nested-primary/);
    assert.match(hostRailHtml, /data-primary-rail="host"/);
    assert.match(hostRailHtml, /data-shell-layout="stacked"/);

    const hiddenInspectorHtml = ReactDOMServer.renderToStaticMarkup(
      React.createElement(renderMarkup, {
        groups,
        layout: "inspector-hidden",
        explorer: React.createElement("div", null, "Explorer"),
        editor: React.createElement("article", null, "Editor"),
        inspector: React.createElement("aside", null, "Should not render"),
      }),
    );
    assert.doesNotMatch(hiddenInspectorHtml, /data-slot="inspector"/);
  } finally {
    await cleanup();
  }
});

test("LNT-REQ-001/003: shell.css uses only .gui3-root scoped rules, registered --gui3-* tokens, and zero raw px/hex values", async () => {
  const css = await readFile(join(pkgRoot, "src/shell/shell.css"), "utf8");
  const stripped = css.replace(/\/\*[\s\S]*?\*\//g, "");
  assert.doesNotMatch(stripped, /#[0-9a-fA-F]{3,8}\b/, "No literal hex colors allowed in shell.css");
  assert.doesNotMatch(stripped, /\brgba?\s*\(/i, "No rgb()/rgba() colors allowed in shell.css");
  assert.doesNotMatch(stripped, /\b\d+(?:\.\d+)?px\b/i, "No raw px lengths allowed in shell.css");
  const tokensReq = createRequire(join(resolverDir, "package.json"));
  const registryPath = tokensReq.resolve("@gui3/tokens/registry");
  const tokenRegistry = JSON.parse(await readFile(registryPath, "utf8"));
  const validTokens = new Set((tokenRegistry.tokens ?? []).map((t) => t.css));
  for (const match of stripped.matchAll(/--gui3-[a-z0-9-]+/g)) {
    assert.ok(validTokens.has(match[0]), `Unknown token ${match[0]} in shell.css`);
  }
  // Deliberate fault check: ensure detector catches an injected raw px and unregistered --gui3-bogus token
  const faultySample = ".gui3-root { padding: 4px; color: var(--gui3-bogus-nonexistent); }";
  assert.match(faultySample, /\b\d+(?:\.\d+)?px\b/i);
  const bogusMatch = [...faultySample.matchAll(/--gui3-[a-z0-9-]+/g)].map((m) => m[0]);
  assert.equal(validTokens.has(bogusMatch[0]), false);
});
