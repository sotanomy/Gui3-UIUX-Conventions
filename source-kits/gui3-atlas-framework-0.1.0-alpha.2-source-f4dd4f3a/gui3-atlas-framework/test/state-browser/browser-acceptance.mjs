import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import { mkdir, mkdtemp, readFile, rm, writeFile } from "node:fs/promises";
import { createRequire } from "node:module";
import { tmpdir } from "node:os";
import { dirname, extname, join, resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const pkgRoot = resolve(here, "../..");

function resolveModule(moduleNames, searchRoots) {
  for (const root of searchRoots) {
    if (!root || !existsSync(root)) continue;
    const req = createRequire(join(root, "package.json"));
    for (const modName of moduleNames) {
      try {
        return { mod: req(modName), root, modName, resolvePath: (sub) => req.resolve(sub) };
      } catch {
        // continue
      }
    }
  }
  return null;
}

const nodeSearchRoots = [
  pkgRoot,
  resolve(pkgRoot, "../qa"),
  resolve(pkgRoot, "../../../start-kit"),
  resolve(pkgRoot, "../../../r5-ref-tests/browser"),
];

const esbuildResolved = resolveModule(
  [process.env.ESBUILD_MODULE, "esbuild", "esbuild-wasm"].filter(Boolean),
  nodeSearchRoots,
);
if (!esbuildResolved) {
  throw new Error("Missing esbuild / esbuild-wasm for browser host compilation.");
}

const playwrightResolved = resolveModule(
  [process.env.PLAYWRIGHT_MODULE, "playwright", "playwright-core"].filter(Boolean),
  nodeSearchRoots,
);
if (!playwrightResolved) {
  throw new Error("Missing playwright / playwright-core. Set PLAYWRIGHT_MODULE.");
}

const axeResolved = resolveModule(["axe-core"], nodeSearchRoots);

const hostNodeModules = [
  process.env.HOST_NODE_MODULES,
  resolve(pkgRoot, "../../../start-kit/node_modules"),
  join(pkgRoot, "node_modules"),
].filter((p) => typeof p === "string" && p.length > 0 && existsSync(p));

const workbenchCssFallback = `
html,body,#root{height:100%;margin:0}
.study .g3af-titlebar,.study .g3af-statusbar,.study .top-actions{display:flex;align-items:center;gap:var(--gui3-space-4)}
.study .g3af-titlebar,.study .g3af-statusbar{padding:0 var(--gui3-space-5);border-block-end:var(--gui3-border-width) solid var(--gui3-border);white-space:nowrap}
.study .top-actions{margin-inline-start:auto}
.study .top-actions select,.study .close-explorer{min-height:var(--gui3-action-target-size);border:var(--gui3-border-width) solid var(--gui3-border);border-radius:var(--gui3-radius-control);background:var(--gui3-editor-bg);color:var(--gui3-editor-fg);padding:var(--gui3-space-1) var(--gui3-space-4)}
.study .g3af-body.study-layout{display:block}
.study .study-layout>.g3af-editor,.study .gui3-nested-activity{height:100%;width:100%}
.study .gui3-nested-activity[data-with-editor="true"]{--g3-side:clamp(var(--gui3-sidebar-min-width),20vw,260px)}
.study .workspace-content{display:grid;grid-template-columns:minmax(0,1fr) clamp(205px,22vw,300px);height:100%;min-width:0}
.study .specimen-editor,.study .inspection{min-width:0;overflow:auto}
.study .inspection{border-inline-start:var(--gui3-border-width) solid var(--gui3-border);background:var(--gui3-sidebar-bg);padding:0 var(--gui3-space-5) var(--gui3-space-6);overflow-wrap:anywhere}
.study .workarea{padding:var(--gui3-space-5);max-width:60rem;margin-inline:auto}
.study .g3af-statusbar{justify-content:space-between;border-block-start:var(--gui3-border-width) solid var(--gui3-border);font-size:var(--gui3-font-size-status);overflow:hidden}
.study .close-explorer{display:none}
@media (max-width: 62.5em){.study .workspace-content{display:block;height:auto;min-height:100%}.study .inspection{border:0;border-block-start:var(--gui3-border-width) solid var(--gui3-border)}.study .gui3-nested-editor{overflow:auto}.study .specimen-editor{overflow:visible}}
@media (max-width: 40.625em){.study .workspace-name,.study .title-divider{display:none}.study .g3af-titlebar{padding:0 var(--gui3-space-2);gap:var(--gui3-space-2)}.study .top-actions{gap:var(--gui3-space-2)}.study .top-actions select{max-width:6rem}
.study .gui3-nested-activity[data-with-editor="true"]{display:block}.study .gui3-nested-editor{height:100%}.study .gui3-nested-primary,.study .gui3-nested-sidebar{display:none}
.study.drawer-open .gui3-nested-activity{display:grid;grid-template-columns:var(--gui3-activity-bar-width) minmax(0,1fr);height:calc(100% - var(--gui3-table-row-height))}
.study.drawer-open .gui3-nested-primary,.study.drawer-open .gui3-nested-sidebar{display:flex}.study.drawer-open .gui3-nested-editor{display:none}
.study.drawer-open .close-explorer{display:inline-flex;margin:var(--gui3-space-1) var(--gui3-space-4)}}
`;

async function buildIndependentHostHtml(workDir) {
  const hostEntry = join(workDir, "HostApp.tsx");
  const startKitWorkbenchCss = resolve(pkgRoot, "../../../start-kit/workbench.css");
  const hostCssPath = join(workDir, "host-layout.css");
  await writeFile(
    hostCssPath,
    existsSync(startKitWorkbenchCss) ? await readFile(startKitWorkbenchCss, "utf8") : workbenchCssFallback,
    "utf8",
  );

  const pkgSrcBrowser = join(pkgRoot, "src/state-browser/index.ts").replaceAll("\\", "/");
  const pkgSrcIcons = join(pkgRoot, "src/atlas-icons/index.ts").replaceAll("\\", "/");
  const pkgSrcFrame = join(pkgRoot, "src/AtlasFrame.tsx").replaceAll("\\", "/");
  const pkgSrcStyles = join(pkgRoot, "src/styles.css").replaceAll("\\", "/");
  const pkgIconCss = join(pkgRoot, "src/atlas-icons/icon.css").replaceAll("\\", "/");
  const pkgBridgeCss = join(pkgRoot, "src/atlas-icons/n07-icon-bridge.css").replaceAll("\\", "/");
  const pkgBrowserCss = join(pkgRoot, "src/state-browser/state-browser.css").replaceAll("\\", "/");
  const demoDir = join(pkgRoot, "demo").replaceAll("\\", "/");
  const registryPath = join(pkgRoot, "casebook/registry.json").replaceAll("\\", "/");

  const hostSource = `
import { useRef, useState } from "react";
import { createRoot } from "react-dom/client";
import { NestedActivityBar, type ActivityGroup, type ActivityView, type NestedActivityState } from "@gui3/containers";
import { AtlasFrame } from "${pkgSrcFrame}";
import { Gui3Icon } from "${pkgSrcIcons}";
import {
  createStateBrowserActivityGroups,
  FindStateActionButton,
  StateBrowserStatus,
  StateExplorerPanel,
  StateInspectorPanel,
  StateSpecimenEditor,
  useAtlasStateBrowser,
  type StateBrowserEntry,
} from "${pkgSrcBrowser}";
import { RegisterCase } from "${demoDir}/RegisterCase";
import { FocusCase } from "${demoDir}/FocusCase";
import { TrackSettings } from "${demoDir}/track-settings/TrackSettings";
import registry from "${registryPath}";
import registerSource from "${demoDir}/RegisterCase.tsx?source";
import focusSource from "${demoDir}/FocusCase.tsx?source";
import trackSource from "${demoDir}/track-settings/TrackSettings.tsx?source";
import "@gui3/tokens/tokens.css";
import "@gui3/primitives/styles.css";
import "@gui3/containers/styles.css";
import "${pkgSrcStyles}";
import "${pkgIconCss}";
import "${pkgBridgeCss}";
import "${pkgBrowserCss}";
import "${demoDir}/cases.css";
import "./host-layout.css";

const sources = {
  "register-draft": registerSource,
  "dialog-return": focusSource,
  "track-settings": trackSource,
};

const groups = createStateBrowserActivityGroups() as unknown as readonly ActivityGroup[];

function renderSpecimen(entry: StateBrowserEntry) {
  const id = entry.state.id;
  if (entry.caseRecord.id === "register-draft") {
    return <RegisterCase fixtureState={id === "pending" || id === "applied" ? id : "stored"} />;
  }
  if (entry.caseRecord.id === "dialog-return") {
    return <FocusCase fixtureState={id === "confirm" || id === "cleared" ? id : "ready"} />;
  }
  return (
    <TrackSettings
      initialState={id === "open" || id === "invalid" || id === "committed" || id === "cancelled" ? id : "closed"}
    />
  );
}

function HostApp() {
  const [theme, setTheme] = useState("light");
  const [drawer, setDrawer] = useState(false);
  const findTriggerRef = useRef<HTMLButtonElement>(null);
  const [activities, setActivities] = useState<NestedActivityState>({
    activeGroupId: "conventions",
    activeViewByGroup: { conventions: "all", review: "pinned" },
    pinnedViewIdsByGroup: { conventions: ["all", "cases"], review: ["pinned", "recent"] },
  });

  const binding = useAtlasStateBrowser({
    registry,
    sources,
    onAfterSelectEntry: () => setDrawer(false),
  });

  function openFind() {
    setDrawer(true);
    setActivities((prev) => ({
      ...prev,
      activeGroupId: "conventions",
      activeViewByGroup: { ...prev.activeViewByGroup, conventions: "all" },
    }));
    binding.focusSearchInput();
  }

  function closeDrawer() {
    setDrawer(false);
    findTriggerRef.current?.focus();
  }

  function renderPanel(_group: ActivityGroup, view: ActivityView | undefined) {
    return <StateExplorerPanel viewId={view?.id ?? "all"} binding={binding} />;
  }

  return (
    <AtlasFrame
      className={"study" + (drawer ? " drawer-open" : "")}
      bodyClassName="study-layout"
      theme={theme}
      titlebar={
        <header>
          <strong>Atlas Framework</strong>
          <span className="title-divider">/</span>
          <span className="workspace-name">Convention workbench</span>
          <span hidden data-testid="fallback-glyph-probe">
            <Gui3Icon iconId={99999 as never} slot="compact" />
          </span>
          <button type="button" hidden data-atlas-overflow="true" aria-label="More views" />
          <div className="top-actions">
            <FindStateActionButton buttonRef={findTriggerRef} onActivate={openFind} />
            <select aria-label="Color theme" value={theme} onChange={(e) => setTheme(e.target.value)}>
              <option value="light">GitHub Light</option>
              <option value="dark">One Dark Pro</option>
            </select>
          </div>
        </header>
      }
      activitybar={null}
      editor={
        <div
          onKeyDown={(e) => {
            if (
              e.key === "Escape" &&
              drawer &&
              e.currentTarget.querySelector(".gui3-nested-sidebar")?.contains(e.target as Node) &&
              !(e.target as HTMLElement).closest("[role=dialog]")
            ) {
              closeDrawer();
            }
          }}
        >
          <button type="button" className="close-explorer" hidden={!drawer} onClick={closeDrawer}>
            Close explorer
          </button>
          <NestedActivityBar
            groups={groups}
            state={activities}
            onStateChange={setActivities}
            renderPanel={renderPanel}
            editor={
              <div className="workspace-content">
                <StateSpecimenEditor binding={binding} renderSpecimen={renderSpecimen} />
                <StateInspectorPanel binding={binding} />
              </div>
            }
          />
        </div>
      }
      statusbar={<StateBrowserStatus binding={binding} defaultStatusText="Catalog v1 · Executor 02 host" />}
    />
  );
}

createRoot(document.getElementById("root")!).render(<HostApp />);
`;

  await writeFile(hostEntry, hostSource, "utf8");

  const rawPlugin = {
    name: "raw-tsx-source",
    setup(api) {
      api.onResolve({ filter: /\?source$/ }, (args) => ({
        path: resolve(args.resolveDir, args.path.slice(0, -7)),
        namespace: "raw-tsx",
      }));
      api.onLoad({ filter: /.*/, namespace: "raw-tsx" }, async (args) => ({
        contents: await readFile(args.path, "utf8"),
        loader: "text",
      }));
    },
  };

  const bundleResult = await esbuildResolved.mod.build({
    entryPoints: [hostEntry],
    bundle: true,
    format: "iife",
    target: "es2022",
    jsx: "automatic",
    outfile: join(workDir, "bundle.js"),
    write: false,
    nodePaths: hostNodeModules,
    plugins: [rawPlugin],
    define: { "process.env.NODE_ENV": '"production"' },
  });

  const woff2Base64 = (await readFile(join(pkgRoot, "src/atlas-icons/custom-icons.woff2"))).toString("base64");
  let iconCss = await readFile(join(pkgRoot, "src/atlas-icons/custom-icons.css"), "utf8");
  iconCss = iconCss.replace(
    /url\("\.\/custom-icons\.woff2"\)\s*format\("woff2"\),\s*url\("\.\/custom-icons\.ttf"\)\s*format\("truetype"\)/g,
    `url("data:font/woff2;base64,${woff2Base64}") format("woff2")`,
  );
  if (iconCss.includes("./custom-icons.")) {
    throw new Error("Unresolved relative font URL in host HTML.");
  }

  const cssOut = bundleResult.outputFiles.find((f) => f.path.endsWith(".css")).text;
  const jsOut = bundleResult.outputFiles.find((f) => f.path.endsWith(".js")).text.replace(/<\/script/gi, "<\\/script");
  const htmlPath = join(workDir, "executor02-host.html");
  const html =
    '<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>Atlas Framework · Executor 02 Host</title><style>' +
    iconCss +
    cssOut +
    '</style></head><body><div id="root"></div><script>' +
    jsOut +
    "</script></body></html>\n";
  await writeFile(htmlPath, html, "utf8");
  return htmlPath;
}

const workDir = await mkdtemp(join(tmpdir(), "gui3-02-browser-host-"));
const outputEvidenceDir = process.env.QA_OUTPUT ? resolve(process.env.QA_OUTPUT) : null;
if (outputEvidenceDir) {
  await mkdir(outputEvidenceDir, { recursive: true });
}

try {
  const htmlPath = await buildIndependentHostHtml(workDir);
  const registry = JSON.parse(await readFile(join(pkgRoot, "casebook/registry.json"), "utf8"));
  const exactRegisterTsx = await readFile(join(pkgRoot, "demo/RegisterCase.tsx"), "utf8");
  const exactFocusTsx = await readFile(join(pkgRoot, "demo/FocusCase.tsx"), "utf8");
  const exactTrackTsx = await readFile(join(pkgRoot, "demo/track-settings/TrackSettings.tsx"), "utf8");

  const { chromium } = playwrightResolved.mod;
  const executablePath = process.env.CHROMIUM_BIN || (existsSync("/usr/bin/chromium") ? "/usr/bin/chromium" : undefined);
  const browser = await chromium.launch({
    headless: true,
    ...(executablePath ? { executablePath } : {}),
    args: ["--no-sandbox", "--disable-gpu", "--disable-dev-shm-usage"],
  });

  try {
    const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
    const remoteRequests = [];
    const pageErrors = [];

    const mimeByExt = {
      ".html": "text/html; charset=utf-8",
      ".js": "text/javascript; charset=utf-8",
      ".css": "text/css; charset=utf-8",
      ".woff2": "font/woff2",
      ".json": "application/json; charset=utf-8",
    };

    await ctx.route("**/*", async (route) => {
      const reqUrl = route.request().url();
      const parsed = new URL(reqUrl);
      if (parsed.origin === "http://atlas.local") {
        const rel = parsed.pathname === "/" ? "executor02-host.html" : parsed.pathname.slice(1);
        const fileTarget = resolve(workDir, rel);
        const body = await readFile(fileTarget);
        await route.fulfill({
          status: 200,
          contentType: mimeByExt[extname(fileTarget)] || "application/octet-stream",
          body,
        });
        return;
      }
      if (parsed.protocol === "file:" || parsed.protocol === "data:" || parsed.protocol === "blob:") {
        await route.continue();
        return;
      }
      remoteRequests.push(reqUrl);
      await route.abort();
    });

    const probePage = await ctx.newPage();
    let baseUrl = pathToFileURL(htmlPath).href;
    try {
      await probePage.goto(baseUrl);
    } catch {
      baseUrl = "http://atlas.local/executor02-host.html";
    } finally {
      await probePage.close();
    }

    const page = await ctx.newPage();
    page.on("pageerror", (err) => pageErrors.push(err.message));
    page.setDefaultTimeout(5000);
    await page.goto(baseUrl);

    await page.locator(".result").first().waitFor();
    assert.equal(await page.locator(".result").count(), 11);

    // 1. Verify 6.5.2 font load, slot px (24/16/12/14), N07 chooser & overflow CSS glyph bindings, and fallback probe
    const iconAudit = await page.evaluate(async () => {
      await document.fonts.ready;
      const activityEl = document.querySelector('.gui3-nested-primary .gui3-icon[data-gui3-icon-slot="activity"]');
      const standardEl = document.querySelector('.top-actions .gui3-icon[data-gui3-icon-slot="standard"]');
      const statusEl = document.querySelector('.g3af-statusbar .gui3-icon[data-gui3-icon-slot="status"]');
      const fallbackEl = document.querySelector('[data-testid="fallback-glyph-probe"] .gui3-icon');
      const moreEl = document.querySelector(".gui3-nested-more");
      const overflowEl = document.querySelector('[data-atlas-overflow="true"]');
      return {
        fontLoaded: document.fonts.check("16px AtlasCustomIcons"),
        activityPx: activityEl ? getComputedStyle(activityEl).fontSize : null,
        standardPx: standardEl ? getComputedStyle(standardEl).fontSize : null,
        compactPx: fallbackEl ? getComputedStyle(fallbackEl).fontSize : null,
        statusPx: statusEl ? getComputedStyle(statusEl).fontSize : null,
        fallbackFlag: fallbackEl?.getAttribute("data-gui3-icon-fallback"),
        moreBeforeContent: moreEl ? getComputedStyle(moreEl, "::before").content : null,
        overflowBeforeContent: overflowEl ? getComputedStyle(overflowEl, "::before").content : null,
      };
    });

    assert.equal(iconAudit.fontLoaded, true);
    assert.equal(iconAudit.activityPx, "24px");
    assert.equal(iconAudit.standardPx, "16px");
    assert.equal(iconAudit.compactPx, "12px");
    assert.equal(iconAudit.statusPx, "14px");
    assert.equal(iconAudit.fallbackFlag, "true");
    assert.ok(iconAudit.moreBeforeContent && iconAudit.moreBeforeContent !== "none");
    assert.ok(iconAudit.overflowBeforeContent && iconAudit.overflowBeforeContent !== "none");

    // 2. N07 chooser open, pin/pinned glyph, and Escape focus return
    const chooserTrigger = page.getByRole("button", { name: "Choose Conventions view", exact: true });
    await chooserTrigger.click();
    const chooserDialog = page.getByRole("dialog", { name: "Conventions view chooser", exact: true });
    await chooserDialog.waitFor();
    const chooserPinContent = await chooserDialog.locator(".gui3-nested-pin").first().evaluate((el) => ({
      pressed: el.getAttribute("aria-pressed"),
      content: getComputedStyle(el, "::before").content,
    }));
    assert.equal(chooserPinContent.pressed, "true");
    assert.ok(chooserPinContent.content && chooserPinContent.content !== "none");
    await page.keyboard.press("Escape");
    await page.waitForFunction(() => document.activeElement?.classList.contains("gui3-nested-more"));

    // 3. Search queries: filename, case, no-match + clear, IME-safe Enter, and "Preserved draft"
    await page.getByRole("button", { name: "Find state", exact: true }).click();
    const queryBox = page.getByRole("searchbox", { name: "Filter cases and states" });

    await queryBox.fill("FocusCase.tsx");
    assert.equal(await page.locator(".result").count(), 3);

    await queryBox.fill("no-such-convention-state");
    assert.equal(await page.locator(".result").count(), 0);
    await page.getByRole("button", { name: "Clear filter", exact: true }).click();
    assert.equal(await page.locator(".result").count(), 11);

    await queryBox.fill("Preserved draft");
    assert.equal(await page.locator(".result").count(), 1);
    const clearCompactPx = await page
      .getByRole("button", { name: "Clear filter query", exact: true })
      .locator(".gui3-icon")
      .evaluate((el) => getComputedStyle(el).fontSize);
    assert.equal(clearCompactPx, "12px");

    // IME composition Enter must NOT navigate away from current route (#case=register-draft&state=stored)
    await queryBox.evaluate((input) => {
      const evt = new KeyboardEvent("keydown", { key: "Enter", bubbles: true, cancelable: true, isComposing: true });
      input.dispatchEvent(evt);
    });
    assert.notEqual(await page.locator("h1").textContent(), "Preserved draft");

    // Non-composing Enter opens "Preserved draft" (#case=register-draft&state=pending) with register ID 0 & draft A5
    await queryBox.press("Enter");
    await page.waitForFunction(() => location.hash === "#case=register-draft&state=pending");
    await page.getByRole("heading", { name: "Preserved draft", level: 1 }).waitFor();
    assert.equal(await page.locator('[data-part="draft-byte"]').inputValue(), "A5");
    assert.equal(await page.locator('[data-fixture-key="registerId"]').textContent(), "0");

    // 4. Dirty draft C4 survives Live <-> TSX round-trip + exact TSX copy & denied fallback
    await page.locator('[data-part="draft-byte"]').fill("C4");
    await page.getByRole("button", { name: "TSX source", exact: true }).click();
    const sourceTextbox = page.getByRole("textbox", { name: "Specimen TSX source" });
    assert.equal(await sourceTextbox.inputValue(), exactRegisterTsx);
    assert.equal((await sourceTextbox.inputValue()).endsWith("\n"), true);

    await page.evaluate(() => {
      Object.defineProperty(navigator, "clipboard", {
        configurable: true,
        value: {
          writeText: async (val) => {
            window.__copiedTsx = val;
          },
        },
      });
    });
    await page.getByRole("button", { name: "Copy TSX", exact: true }).click();
    await page.getByText("TSX copied").waitFor();
    assert.equal(await page.evaluate(() => window.__copiedTsx), exactRegisterTsx);

    await page.evaluate(() => {
      Object.defineProperty(navigator, "clipboard", {
        configurable: true,
        value: {
          writeText: () => Promise.reject(new Error("Clipboard denied")),
        },
      });
    });
    await page.getByRole("button", { name: "Copy TSX", exact: true }).click();
    await page.getByText("TSX selected. Use your system copy command.").waitFor();
    assert.equal(
      await sourceTextbox.evaluate((el) => el.value.slice(el.selectionStart, el.selectionEnd)),
      exactRegisterTsx,
    );

    await page.getByRole("button", { name: "Live specimen", exact: true }).click();
    assert.equal(await page.locator('[data-part="draft-byte"]').inputValue(), "C4");
    assert.equal(await page.locator('[data-fixture-key="draft"]').textContent(), "A5");

    // 5. Pin "Preserved draft", open "Queue ready", verify pinned inspector stays intact, then unpin
    await page.getByRole("button", { name: "Pin state", exact: true }).click();
    assert.equal(await page.getByRole("button", { name: "Unpin state", exact: true }).getAttribute("aria-pressed"), "true");

    await queryBox.fill("Queue ready");
    assert.equal(await page.locator(".result").count(), 1);
    await queryBox.press("Enter");
    await page.waitForFunction(() => location.hash === "#case=dialog-return&state=ready");
    await page.getByRole("heading", { name: "Queue ready", level: 1 }).waitFor();

    await page.getByRole("button", { name: "TSX source", exact: true }).click();
    assert.equal(await sourceTextbox.inputValue(), exactFocusTsx);
    await page.getByRole("button", { name: "Live specimen", exact: true }).click();

    assert.equal(await page.getByTestId("inspected").textContent(), "Preserved draft");
    assert.equal(
      await page.getByTestId("inspected-expected").textContent(),
      "CTRL retains draft A5 and the bit display still shows 09. Apply byte is available.",
    );
    assert.equal(await page.locator('[data-fixture-key="registerId"]').textContent(), "0");
    assert.equal(await page.getByTestId("inspected-source").textContent(), "demo/RegisterCase.tsx");

    if (outputEvidenceDir) {
      await page.screenshot({ path: join(outputEvidenceDir, "02-chromium-pinned-while-queue-ready.png") });
    }

    // Browser history back -> returns to "Preserved draft" while keeping pin
    await page.goBack();
    await page.waitForFunction(() => location.hash === "#case=register-draft&state=pending");
    await page.getByRole("heading", { name: "Preserved draft", level: 1 }).waitFor();
    await page.goForward();
    await page.waitForFunction(() => location.hash === "#case=dialog-return&state=ready");
    await page.getByRole("heading", { name: "Queue ready", level: 1 }).waitFor();
    assert.equal(await page.getByTestId("inspected").textContent(), "Preserved draft");

    // Release pin -> inspector immediately resumes following "Queue ready"
    await page.getByRole("button", { name: "Release pin", exact: true }).click();
    assert.equal(await page.getByTestId("inspected").textContent(), "Queue ready");

    // 6. Stale route fallback & all 11 deep links + TrackSettings TSX check
    await page.goto(`${baseUrl}#case=track-settings&state=nonexistent-stale`);
    await page.getByRole("heading", { name: "Initial scale", level: 1 }).waitFor();
    await page.getByRole("button", { name: "TSX source", exact: true }).click();
    assert.equal(await sourceTextbox.inputValue(), exactTrackTsx);
    await page.getByRole("button", { name: "Live specimen", exact: true }).click();

    await page.goto(`${baseUrl}#case=stale-missing-case&state=stale`);
    await page.getByRole("heading", { name: "Stored byte", level: 1 }).waitFor();

    const verifiedRoutes = [];
    for (const c of registry.cases) {
      for (const s of c.states) {
        await page.goto(`${baseUrl}#case=${c.id}&state=${s.id}`);
        await page.getByRole("heading", { name: s.title, level: 1 }).waitFor({ state: "attached" });
        assert.equal(await page.locator("h1").textContent(), s.title);
        verifiedRoutes.push(`${c.id}/${s.id}`);
        if (s.id === "confirm") {
          await page.keyboard.press("Escape");
        }
      }
    }
    assert.equal(verifiedRoutes.length, 11);

    // 7. Themes (GitHub Light & One Dark Pro), responsive widths (1440, 960, 320), narrow Escape focus return, and axe-core
    await page.goto(`${baseUrl}#case=register-draft&state=pending`);
    await page.getByRole("heading", { name: "Preserved draft", level: 1 }).waitFor();

    for (const theme of ["light", "dark"]) {
      await page.getByRole("combobox", { name: "Color theme" }).selectOption(theme);
      assert.equal(await page.locator(".gui3-root").getAttribute("data-gui3-theme"), theme);
      if (axeResolved) {
        await page.addScriptTag({ path: axeResolved.resolvePath("axe-core/axe.min.js") });
        const axeResults = await page.evaluate(async () => {
          // @ts-ignore
          const r = await window.axe.run(document.querySelector(".gui3-root"));
          return r.violations.map((v) => ({ id: v.id, impact: v.impact, nodes: v.nodes.length }));
        });
        assert.deepEqual(axeResults, [], `Expected 0 axe violations in ${theme} theme`);
      }
    }
    await page.getByRole("combobox", { name: "Color theme" }).selectOption("light");

    const widthChecks = [];
    for (const width of [1440, 960, 320]) {
      await page.setViewportSize({ width, height: 800 });
      const metrics = await page.evaluate(() => ({
        viewport: window.innerWidth,
        scrollWidth: document.documentElement.scrollWidth,
      }));
      assert.ok(metrics.scrollWidth <= width, `Overflow at ${width}px: ${metrics.scrollWidth}`);
      widthChecks.push(metrics);

      if (width === 320) {
        const findBtn = page.getByRole("button", { name: "Find state", exact: true });
        await findBtn.click();
        await queryBox.fill("Preserved draft");
        await queryBox.press("Escape");
        assert.equal(await findBtn.evaluate((el) => el === document.activeElement), true);
      }
    }

    assert.deepEqual(remoteRequests, []);
    assert.deepEqual(pageErrors, []);

    const summary = {
      browser: "chromium",
      version: browser.version(),
      routesVerified: verifiedRoutes.length,
      widths: widthChecks,
      iconAudit,
      axeScanned: Boolean(axeResolved),
      remoteRequests: remoteRequests.length,
      pageErrors: pageErrors.length,
    };

    if (outputEvidenceDir) {
      await writeFile(join(outputEvidenceDir, "02-browser-acceptance.json"), JSON.stringify(summary, null, 2) + "\n");
    }
    console.log("PASS Executor 02 Chromium acceptance:", JSON.stringify(summary));
  } finally {
    await browser.close();
  }
} finally {
  await rm(workDir, { recursive: true, force: true });
}
