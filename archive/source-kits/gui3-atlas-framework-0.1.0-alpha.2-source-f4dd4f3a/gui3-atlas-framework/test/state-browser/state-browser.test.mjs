import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { existsSync } from "node:fs";
import { mkdtemp, readFile, rm } from "node:fs/promises";
import { createRequire } from "node:module";
import { tmpdir } from "node:os";
import { dirname, join, resolve } from "node:path";
import test from "node:test";
import { fileURLToPath, pathToFileURL } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const pkgRoot = resolve(here, "../..");

function sha256Hex(input) {
  return createHash("sha256").update(input).digest("hex");
}

function loadEsbuild() {
  const candidates = [
    process.env.ESBUILD_MODULE,
    join(pkgRoot, "node_modules/esbuild"),
    join(pkgRoot, "node_modules/esbuild-wasm"),
    resolve(pkgRoot, "../../../start-kit/node_modules/esbuild-wasm"),
  ].filter(Boolean);

  for (const candidate of candidates) {
    try {
      const req = createRequire(import.meta.url);
      return req(candidate);
    } catch {
      // try next candidate
    }
  }
  throw new Error("Unable to locate esbuild or esbuild-wasm. Set ESBUILD_MODULE or install package devDependencies.");
}

function resolveNodeModulesPaths() {
  return [
    process.env.NODE_PATH,
    join(pkgRoot, "node_modules"),
    resolve(pkgRoot, "../../../start-kit/node_modules"),
  ].filter((dir) => typeof dir === "string" && dir.length > 0 && existsSync(dir));
}

async function loadOwnedModules() {
  const distIcons = join(pkgRoot, "dist/atlas-icons/index.js");
  const distBrowser = join(pkgRoot, "dist/state-browser/index.js");
  if (existsSync(distIcons) && existsSync(distBrowser) && existsSync(join(pkgRoot, "node_modules/react"))) {
    const [iconsMod, browserMod] = await Promise.all([
      import(pathToFileURL(distIcons).href),
      import(pathToFileURL(distBrowser).href),
    ]);
    return { iconsMod, browserMod, cleanup: async () => {} };
  }

  const esbuild = loadEsbuild();
  const tempDir = await mkdtemp(join(tmpdir(), "gui3-02-state-browser-test-"));
  const nodePaths = resolveNodeModulesPaths();

  const iconsOut = join(tempDir, "atlas-icons.mjs");
  const browserOut = join(tempDir, "state-browser.mjs");

  await esbuild.build({
    entryPoints: [join(pkgRoot, "src/atlas-icons/index.ts")],
    outfile: iconsOut,
    bundle: true,
    format: "esm",
    platform: "node",
    target: "es2022",
    jsx: "automatic",
    nodePaths,
  });

  await esbuild.build({
    entryPoints: [join(pkgRoot, "src/state-browser/index.ts")],
    outfile: browserOut,
    bundle: true,
    format: "esm",
    platform: "node",
    target: "es2022",
    jsx: "automatic",
    nodePaths,
  });

  const [iconsMod, browserMod] = await Promise.all([
    import(pathToFileURL(iconsOut).href),
    import(pathToFileURL(browserOut).href),
  ]);

  return {
    iconsMod,
    browserMod,
    cleanup: async () => {
      await rm(tempDir, { recursive: true, force: true });
    },
  };
}

const EXPECTED_KEYS = [
  "register-draft/stored",
  "register-draft/pending",
  "register-draft/applied",
  "dialog-return/ready",
  "dialog-return/confirm",
  "dialog-return/cleared",
  "track-settings/closed",
  "track-settings/open",
  "track-settings/invalid",
  "track-settings/committed",
  "track-settings/cancelled",
];

const EXPECTED_SOURCES = {
  "demo/RegisterCase.tsx": {
    bytes: 3104,
    sha256: "e7a5e53f302d3a8a2bd4e666353b22ce0c95e9bfe2eed676ba8d94ea5a9c650e",
  },
  "demo/FocusCase.tsx": {
    bytes: 2434,
    sha256: "2dede11b91e4fa4b0ca10844974b004897745a16576fe07ddc4aafa10eae5db5",
  },
  "demo/track-settings/TrackSettings.tsx": {
    bytes: 4781,
    sha256: "1a26aef22cfbc2f90c7d521bb75bddf284013889cf2fc5139c0fce0bafebd2c0",
  },
};

test("GUI3 Iteration 0015 · Executor 02 owned state-browser and 6.5.2 atlas-icons suite", async (t) => {
  const { iconsMod, browserMod, cleanup } = await loadOwnedModules();
  t.after(cleanup);

  const registryRaw = await readFile(join(pkgRoot, "casebook/registry.json"), "utf8");
  assert.equal(Buffer.byteLength(registryRaw, "utf8"), 12638);
  assert.equal(sha256Hex(registryRaw), "f9ac029269483b710657c19237b92b9a7c0641b95294fd706d6b2bf15b23ac41");
  const registryDoc = JSON.parse(registryRaw);

  const [registerTsx, focusTsx, trackTsx, woff2Buf, customIconsCss, iconCss, noticesMd] = await Promise.all([
    readFile(join(pkgRoot, "demo/RegisterCase.tsx"), "utf8"),
    readFile(join(pkgRoot, "demo/FocusCase.tsx"), "utf8"),
    readFile(join(pkgRoot, "demo/track-settings/TrackSettings.tsx"), "utf8"),
    readFile(join(pkgRoot, "src/atlas-icons/custom-icons.woff2")),
    readFile(join(pkgRoot, "src/atlas-icons/custom-icons.css"), "utf8"),
    readFile(join(pkgRoot, "src/atlas-icons/icon.css"), "utf8"),
    readFile(join(pkgRoot, "src/atlas-icons/THIRD-PARTY-NOTICES.md"), "utf8"),
  ]);

  const sources = {
    "register-draft": registerTsx,
    "dialog-return": focusTsx,
    "track-settings": trackTsx,
  };

  await t.test("A15-ICONS · verifies local 6.5.2 WOFF2, CSS, notices, slots (24/16/12/14 px), and semantic IDs", () => {
    assert.equal(woff2Buf.byteLength, 107884);
    assert.equal(sha256Hex(woff2Buf), iconsMod.ATLAS_FONT_PROVENANCE.woff2Sha256);
    assert.equal(Buffer.byteLength(customIconsCss, "utf8"), 481793);
    assert.equal(sha256Hex(customIconsCss), iconsMod.ATLAS_FONT_PROVENANCE.customIconsCssSha256);
    assert.equal(Buffer.byteLength(iconCss, "utf8"), 2129);
    assert.equal(sha256Hex(iconCss), iconsMod.ATLAS_FONT_PROVENANCE.iconCssSha256);
    assert.equal(Buffer.byteLength(noticesMd, "utf8"), 1358);
    assert.equal(sha256Hex(noticesMd), iconsMod.ATLAS_FONT_PROVENANCE.noticesSha256);
    assert.equal(iconsMod.ICON_COUNT, 1300);
    assert.equal(iconsMod.ICON_SLUGS.length, 1300);

    assert.deepEqual(iconsMod.ATLAS_ICON_SLOT_PX, {
      activity: 24,
      standard: 16,
      compact: 12,
      status: 14,
    });

    const requiredSlugs = ["files", "search", "pin", "pinned", "inspect", "eye", "code", "copy", "chevron-down", "ellipsis"];
    const mappedSlugs = new Set(Object.values(iconsMod.ATLAS_ACTION_ICONS).map((item) => item.slug));
    for (const slug of requiredSlugs) {
      assert.equal(mappedSlugs.has(slug), true, `Expected semantic mapping for "${slug}"`);
    }

    const check = iconsMod.verifyAtlasIcons({
      customIconsCss,
      observedWoff2Sha256: sha256Hex(woff2Buf),
    });
    assert.equal(check.ok, true);
    assert.deepEqual(check.issues, []);

    const portableCss = iconsMod.buildPortableAtlasIconCss(customIconsCss, woff2Buf.toString("base64"));
    assert.equal(portableCss.includes("./custom-icons."), false);
    const portableCheck = iconsMod.verifyAtlasIcons({
      customIconsCss: portableCss,
      requireInlinedFontUrl: true,
      observedWoff2Sha256: sha256Hex(woff2Buf),
    });
    assert.equal(portableCheck.ok, true);
  });

  await t.test("A15-ICONS · validates runtime glyph fallback and deliberate bad-glyph failure", () => {
    const validMeta = iconsMod.resolveIconMetadata(iconsMod.ICON_ID.SEARCH);
    assert.equal(validMeta.slug, "search");
    assert.equal(validMeta.isFallback, false);

    const fallbackNegative = iconsMod.resolveIconMetadata(-1);
    assert.equal(fallbackNegative.resolvedId, 0);
    assert.equal(fallbackNegative.slug, "add");
    assert.equal(fallbackNegative.isFallback, true);

    const fallbackOverflow = iconsMod.resolveIconMetadata(99999);
    assert.equal(fallbackOverflow.resolvedId, 0);
    assert.equal(fallbackOverflow.isFallback, true);

    const renderedFallback = iconsMod.Gui3Icon({ iconId: 99999, slot: "compact" });
    assert.equal(renderedFallback.props["aria-hidden"], "true");
    assert.equal(renderedFallback.props["data-gui3-icon-slot"], "compact");
    assert.equal(renderedFallback.props["data-gui3-icon-fallback"], "true");

    // Deliberate bad glyph slug must fail verification and portable CSS compilation
    const badAdapterCheck = iconsMod.verifyAtlasIcons({
      customIconsCss,
      adapterSelectors: { ".gui3-nested-more": "deliberately-missing-glyph-slug" },
    });
    assert.equal(badAdapterCheck.ok, false);
    assert.equal(badAdapterCheck.issues[0].code, "UNKNOWN_ICON_SLUG");

    const badIdCheck = iconsMod.verifyAtlasIcons({
      customIconsCss,
      actionIcons: {
        brokenAction: { iconId: 50000, slug: "search", slot: "standard", slotPx: 16 },
      },
    });
    assert.equal(badIdCheck.ok, false);
    assert.equal(badIdCheck.issues[0].code, "INVALID_ICON_ID");

    assert.throws(
      () =>
        iconsMod.buildPortableAtlasIconCss(customIconsCss, woff2Buf.toString("base64"), {
          ".gui3-nested-more": "deliberately-missing-glyph-slug",
        }),
      /Unknown GUI3 6\.5\.2 icon slug/,
    );
  });

  const index = browserMod.createStateRegistryIndex(registryDoc);

  await t.test("A15-FIND · indexes all 11 case/state keys, freezes fixtures, and preserves numeric register ID 0", () => {
    assert.equal(index.cases.length, 3);
    assert.equal(index.entries.length, 11);
    assert.deepEqual(index.keys, EXPECTED_KEYS);

    const preserved = index.byKey.get("register-draft/pending");
    assert.ok(preserved);
    assert.equal(preserved.state.title, "Preserved draft");
    assert.equal(Object.is(preserved.state.data.registerId, 0), true);
    assert.equal(browserMod.formatFixtureDatum(preserved.state.data.registerId), "0");
    assert.equal(preserved.state.data.stored, "09");
    assert.equal(preserved.state.data.draft, "A5");
    assert.equal(preserved.state.data.dirty, true);
    assert.equal(Object.isFrozen(preserved.state.data), true);
    assert.throws(() => {
      preserved.state.data.draft = "FF";
    }, TypeError);
  });

  await t.test("A15-FIND · matches case, state, ID and source filename queries with specificity ranking, IME-safe Enter, no-match and clear", () => {
    const preservedHits = browserMod.searchStateEntries(index, "Preserved draft");
    assert.equal(preservedHits.length, 1);
    assert.equal(preservedHits[0].entry.key, "register-draft/pending");
    assert.equal(preservedHits[0].entry.routeHash, "#case=register-draft&state=pending");

    const queueHits = browserMod.searchStateEntries(index, "Queue ready");
    assert.equal(queueHits.length, 1);
    assert.equal(queueHits[0].entry.key, "dialog-return/ready");

    // Case title & ID queries
    assert.equal(browserMod.filterStateEntries(index, "Dialog focus return").length, 3);
    assert.equal(browserMod.filterStateEntries(index, "track-settings").length, 5);

    // State ID specificity: "open" appears in "Confirmation open" and exact state ID "open" ("Open editor")
    const openHits = browserMod.filterStateEntries(index, "open");
    assert.equal(openHits[0].key, "track-settings/open");

    // Source filename queries (both basename and relative path)
    const registerFileHits = browserMod.filterStateEntries(index, "RegisterCase.tsx");
    assert.deepEqual(
      registerFileHits.map((e) => e.key),
      ["register-draft/stored", "register-draft/pending", "register-draft/applied"],
    );
    const focusFileHits = browserMod.filterStateEntries(index, "demo/FocusCase.tsx");
    assert.deepEqual(
      focusFileHits.map((e) => e.key),
      ["dialog-return/ready", "dialog-return/confirm", "dialog-return/cleared"],
    );
    const trackFileHits = browserMod.filterStateEntries(index, "TrackSettings.tsx");
    assert.equal(trackFileHits.length, 5);
    assert.equal(trackFileHits[0].key, "track-settings/closed");

    // IME-safe Enter commit
    const entries = preservedHits.map((m) => m.entry);
    assert.equal(
      browserMod.resolveSearchEnterCommit(entries, { key: "Enter", nativeEvent: { isComposing: true } }),
      null,
    );
    assert.equal(
      browserMod.resolveSearchEnterCommit(entries, { key: "Enter", keyCode: 229 }),
      null,
    );
    const committed = browserMod.resolveSearchEnterCommit(entries, {
      key: "Enter",
      nativeEvent: { isComposing: false },
    });
    assert.equal(committed?.key, "register-draft/pending");

    // No-match and clear
    let machine = browserMod.createStateBrowserMachine(index);
    machine = browserMod.setSearchQuery(machine, "nonexistent-state-query");
    assert.equal(browserMod.filterStateEntries(index, machine.query).length, 0);
    machine = browserMod.clearSearchQuery(machine);
    assert.equal(machine.query, "");
    assert.equal(browserMod.filterStateEntries(index, machine.query).length, 11);
  });

  await t.test("A15-FIND · resolves all 11 deep links, stale route fallbacks, and browser history transitions", () => {
    for (const expectedKey of EXPECTED_KEYS) {
      const [caseId, stateId] = expectedKey.split("/");
      const hash = `#case=${caseId}&state=${stateId}`;
      const res = browserMod.resolveStateRoute(index, hash);
      assert.equal(res.entry.key, expectedKey);
      assert.equal(res.fallbackUsed, false);
      assert.equal(res.fallbackReason, "none");
    }

    // Stale state within known case -> falls back to case's initial state
    const staleState = browserMod.resolveStateRoute(index, "#case=dialog-return&state=obsolete-state");
    assert.equal(staleState.entry.key, "dialog-return/ready");
    assert.equal(staleState.fallbackUsed, true);
    assert.equal(staleState.fallbackReason, "unknown-state");

    // Stale case -> falls back to default first entry
    const staleCase = browserMod.resolveStateRoute(index, "#case=obsolete-case&state=obsolete-state");
    assert.equal(staleCase.entry.key, "register-draft/stored");
    assert.equal(staleCase.fallbackUsed, true);
    assert.equal(staleCase.fallbackReason, "unknown-case");

    // Empty hash -> default first entry without error
    const emptyRoute = browserMod.resolveStateRoute(index, "");
    assert.equal(emptyRoute.entry.key, "register-draft/stored");
    assert.equal(emptyRoute.fallbackReason, "empty-hash");
  });

  await t.test("A15-PIN · preserves pinned 'Preserved draft' expected result while 'Queue ready' is live, then unpins", () => {
    let machine = browserMod.createStateBrowserMachine(index, "#case=register-draft&state=pending");
    assert.equal(machine.activeKey, "register-draft/pending");

    // Pin A ("Preserved draft")
    machine = browserMod.togglePinActiveState(index, machine);
    let snap = browserMod.getPinSnapshot(index, machine);
    assert.equal(snap.isPinned, true);
    assert.equal(snap.isActivePinned, true);
    assert.equal(snap.pinnedKey, "register-draft/pending");
    assert.equal(snap.inspectedEntry.state.title, "Preserved draft");
    assert.equal(snap.inspectedEntry.state.data.registerId, 0);
    assert.equal(snap.inspectedEntry.state.data.draft, "A5");
    assert.equal(
      snap.inspectedEntry.state.expected,
      "CTRL retains draft A5 and the bit display still shows 09. Apply byte is available.",
    );

    // Select B ("Queue ready") while A remains pinned
    machine = browserMod.selectStateByKey(index, machine, "dialog-return/ready");
    assert.equal(machine.activeKey, "dialog-return/ready");
    assert.equal(browserMod.getActiveEntry(index, machine).state.title, "Queue ready");

    snap = browserMod.getPinSnapshot(index, machine);
    assert.equal(snap.isPinned, true);
    assert.equal(snap.isActivePinned, false);
    assert.equal(snap.inspectedEntry.key, "register-draft/pending");
    assert.equal(snap.inspectedEntry.state.title, "Preserved draft");
    assert.equal(
      snap.inspectedEntry.state.expected,
      "CTRL retains draft A5 and the bit display still shows 09. Apply byte is available.",
    );
    assert.equal(snap.inspectedEntry.state.focus.before, "Draft byte");
    assert.equal(snap.inspectedEntry.state.focus.after, "CTRL register button");
    assert.equal(snap.inspectedEntry.state.data.registerId, 0);
    assert.equal(snap.inspectedEntry.caseRecord.source, "demo/RegisterCase.tsx");

    // Browser history back/forward also keeps pin intact
    machine = browserMod.applyHashChange(index, machine, "#case=track-settings&state=invalid");
    assert.equal(machine.activeKey, "track-settings/invalid");
    assert.equal(browserMod.getPinSnapshot(index, machine).inspectedEntry.key, "register-draft/pending");

    machine = browserMod.applyHashChange(index, machine, "#case=dialog-return&state=ready");
    assert.equal(machine.activeKey, "dialog-return/ready");

    // Unpin resumes following active live state ("Queue ready")
    machine = browserMod.unpinState(machine);
    snap = browserMod.getPinSnapshot(index, machine);
    assert.equal(snap.isPinned, false);
    assert.equal(snap.pinnedKey, null);
    assert.equal(snap.inspectedEntry.key, "dialog-return/ready");
    assert.equal(snap.inspectedEntry.state.title, "Queue ready");
  });

  await t.test("A15-SOURCE · verifies exact TSX digests & trailing newline, clipboard copy, denied fallback, and missing-TSX failure", async () => {
    const validSources = browserMod.verifySourceRegistry({
      index,
      sources,
      expectedDigests: EXPECTED_SOURCES,
      computeSha256Hex: sha256Hex,
    });
    assert.equal(validSources.ok, true);
    assert.equal(validSources.checkedCases, 3);
    assert.deepEqual(validSources.issues, []);

    for (const [caseId, content] of Object.entries(sources)) {
      assert.equal(content.endsWith("\n"), true, `${caseId} must end with LF`);
      assert.equal(content.endsWith("\r\n"), false, `${caseId} must not use CRLF`);

      // Clipboard success
      let written = "";
      const copied = await browserMod.copyExactTsxSource({
        source: content,
        clipboard: {
          async writeText(val) {
            written = val;
          },
        },
      });
      assert.equal(copied.status, "copied");
      assert.equal(copied.message, "TSX copied");
      assert.equal(copied.endsWithNewline, true);
      assert.equal(written, content);

      // Clipboard denied fallback
      let focused = false;
      let selectedStart = -1;
      let selectedEnd = -1;
      const fallback = await browserMod.copyExactTsxSource({
        source: content,
        clipboard: {
          async writeText() {
            throw new Error("NotAllowedError: Clipboard write denied");
          },
        },
        fallbackTarget: {
          value: content,
          focus() {
            focused = true;
          },
          select() {
            selectedStart = 0;
            selectedEnd = content.length;
          },
          setSelectionRange(start, end) {
            selectedStart = start;
            selectedEnd = end;
          },
        },
      });
      assert.equal(fallback.status, "selected-fallback");
      assert.equal(fallback.message, "TSX selected. Use your system copy command.");
      assert.equal(focused, true);
      assert.equal(content.slice(selectedStart, selectedEnd), content);
      assert.equal(content.slice(selectedStart, selectedEnd).endsWith("\n"), true);
    }

    // Deliberate missing TSX source MUST fail verification
    const missingTsxCheck = browserMod.verifySourceRegistry({
      index,
      sources: {
        "register-draft": registerTsx,
        "track-settings": trackTsx,
      },
    });
    assert.equal(missingTsxCheck.ok, false);
    assert.equal(missingTsxCheck.issues.length, 1);
    assert.equal(missingTsxCheck.issues[0].code, "MISSING_TSX_SOURCE");
    assert.equal(missingTsxCheck.issues[0].caseId, "dialog-return");

    // Deliberate stripped trailing newline MUST fail verification and copy guard
    const strippedNewlineCheck = browserMod.verifySourceRegistry({
      index,
      sources: {
        ...sources,
        "register-draft": registerTsx.trimEnd(),
      },
    });
    assert.equal(strippedNewlineCheck.ok, false);
    assert.equal(strippedNewlineCheck.issues[0].code, "MISSING_TRAILING_NEWLINE");
    await assert.rejects(
      () => browserMod.copyExactTsxSource({ source: registerTsx.trimEnd() }),
      /trailing-newline integrity check/,
    );
  });
});
