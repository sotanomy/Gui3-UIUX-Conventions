import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { existsSync } from "node:fs";
import { readFile } from "node:fs/promises";
import { dirname, join, resolve } from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const contractPath = process.env.CONTRACT_PATH
  ? resolve(process.env.CONTRACT_PATH)
  : join(here, "interaction-contract.json");

function sha256Hex(value) {
  return createHash("sha256").update(value).digest("hex");
}

function searchStates(states, rawQuery) {
  const normalized = rawQuery.trim().toLowerCase().replace(/\s+/g, " ");
  if (!normalized) return states;
  const tokens = normalized.split(" ").filter(Boolean);
  const scored = [];
  for (const s of states) {
    const haystack = [
      s.key,
      s.casebookId,
      s.routeHash,
      s.stateTitle,
      s.stateId,
      s.sourcePath,
      s.sourceBasename,
      s.caseTitle,
      s.caseId,
      s.group,
    ]
      .join(" ")
      .toLowerCase();
    if (!tokens.every((t) => haystack.includes(t))) continue;
    let score = 100;
    if (s.key.toLowerCase() === normalized || s.routeHash.toLowerCase() === normalized) score = 1000;
    else if (s.stateTitle.toLowerCase() === normalized) score = 950;
    else if (s.stateId.toLowerCase() === normalized) score = 900;
    else if (s.sourceBasename.toLowerCase() === normalized || s.sourcePath.toLowerCase() === normalized) score = 850;
    else if (s.caseId.toLowerCase() === normalized || s.caseTitle.toLowerCase() === normalized) score = 800;
    scored.push({ state: s, score });
  }
  scored.sort((a, b) => (b.score !== a.score ? b.score - a.score : a.state.registryIndex - b.state.registryIndex));
  return scored.map((x) => x.state);
}

function verifyPreflightBundle({ states, semanticActions, adapterSelectors, validSlugsSet, tsxFilesByCaseId }) {
  const errors = [];
  if (states.length !== 11) {
    errors.push(`EXPECTED_11_STATES: got ${states.length}`);
  }
  for (const [actionId, spec] of Object.entries(semanticActions)) {
    if (!Number.isInteger(spec.iconId) || spec.iconId < 0 || spec.iconId >= 1300) {
      errors.push(`INVALID_ICON_ID:${actionId}:${spec.iconId}`);
    }
    if (!validSlugsSet.has(spec.slug)) {
      errors.push(`UNKNOWN_ICON_SLUG:${actionId}:${spec.slug}`);
    }
  }
  for (const [selector, slug] of Object.entries(adapterSelectors)) {
    if (!validSlugsSet.has(slug)) {
      errors.push(`UNKNOWN_ADAPTER_GLYPH:${selector}:${slug}`);
    }
  }
  const uniqueCaseIds = [...new Set(states.map((s) => s.caseId))];
  for (const caseId of uniqueCaseIds) {
    const entry = tsxFilesByCaseId[caseId];
    if (!entry) {
      errors.push(`MISSING_TSX_SOURCE:${caseId}`);
      continue;
    }
    if (!entry.endsWithLfNewline || entry.containsCrlf) {
      errors.push(`INVALID_TSX_NEWLINE:${caseId}`);
    }
  }
  return { ok: errors.length === 0, errors };
}

test("Executor 02 preflight · 11-state registry, 'Preserved draft' search & ID 0, pin A -> select B -> unpin, TSX digests & 6.5.2 icons", async (t) => {
  const raw = await readFile(contractPath, "utf8");
  const contract = JSON.parse(raw);

  await t.test("records all 11 canonical case/state keys and preserves numeric register ID 0", () => {
    const expectedKeys = [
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
    assert.equal(contract.registrySummary.caseCount, 3);
    assert.equal(contract.registrySummary.stateCount, 11);
    assert.deepEqual(contract.registrySummary.keys, expectedKeys);

    const registerStates = contract.registrySummary.states.filter((s) => s.caseId === "register-draft");
    assert.equal(registerStates.length, 3);
    for (const s of registerStates) {
      assert.equal(Object.is(s.data.registerId, 0), true, `registerId must remain numeric 0 on ${s.key}`);
    }
  });

  await t.test("matches 'Preserved draft' uniquely to register-draft/pending (#case=register-draft&state=pending)", () => {
    const hits = searchStates(contract.registrySummary.states, "Preserved draft");
    assert.equal(hits.length, 1);
    assert.equal(hits[0].key, "register-draft/pending");
    assert.equal(hits[0].routeHash, "#case=register-draft&state=pending");
    assert.equal(hits[0].data.registerId, 0);
    assert.equal(hits[0].data.stored, "09");
    assert.equal(hits[0].data.draft, "A5");
    assert.equal(hits[0].data.dirty, true);

    assert.equal(searchStates(contract.registrySummary.states, "RegisterCase.tsx").length, 3);
    assert.equal(searchStates(contract.registrySummary.states, "FocusCase.tsx").length, 3);
    assert.equal(searchStates(contract.registrySummary.states, "TrackSettings.tsx").length, 5);
    assert.equal(searchStates(contract.registrySummary.states, "open")[0].key, "track-settings/open");
  });

  await t.test("verifies pin A ('Preserved draft') -> select B ('Queue ready') -> unpin transition", () => {
    const byKey = new Map(contract.registrySummary.states.map((s) => [s.key, s]));
    let activeKey = "register-draft/pending";
    let pinnedKey = "register-draft/pending";

    const getInspected = () => byKey.get(pinnedKey ?? activeKey);

    assert.equal(getInspected().stateTitle, "Preserved draft");
    assert.equal(getInspected().data.registerId, 0);

    // Select B ("Queue ready") while A remains pinned
    activeKey = "dialog-return/ready";
    assert.equal(byKey.get(activeKey).stateTitle, "Queue ready");
    assert.equal(getInspected().key, "register-draft/pending");
    assert.equal(getInspected().stateTitle, "Preserved draft");
    assert.equal(
      getInspected().expected,
      "CTRL retains draft A5 and the bit display still shows 09. Apply byte is available.",
    );
    assert.equal(getInspected().sourcePath, "demo/RegisterCase.tsx");

    // Unpin resumes following B ("Queue ready")
    pinnedKey = null;
    assert.equal(getInspected().key, "dialog-return/ready");
    assert.equal(getInspected().stateTitle, "Queue ready");

    // Cross-check recorded trace in interaction-contract.json
    assert.equal(contract.pinTransitionTrace.step1PinA.inspectedKey, "register-draft/pending");
    assert.equal(contract.pinTransitionTrace.step2SelectBWhileAPinned.activeKey, "dialog-return/ready");
    assert.equal(contract.pinTransitionTrace.step2SelectBWhileAPinned.inspectedKey, "register-draft/pending");
    assert.equal(contract.pinTransitionTrace.step3Unpin.inspectedKey, "dialog-return/ready");
  });

  await t.test("verifies source filenames, SHA-256 digests, trailing LF newline, and optional live disk readback", async () => {
    const expectedDigests = {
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

    assert.equal(contract.tsxSourceContract.files.length, 3);
    for (const fileRec of contract.tsxSourceContract.files) {
      const exp = expectedDigests[fileRec.sourcePath];
      assert.ok(exp, `Unexpected source path ${fileRec.sourcePath}`);
      assert.equal(fileRec.bytes, exp.bytes);
      assert.equal(fileRec.sha256, exp.sha256);
      assert.equal(fileRec.endsWithLfNewline, true);
      assert.equal(fileRec.containsCrlf, false);
      assert.equal(fileRec.finalCharCode, 10);

      if (process.env.START_KIT_DIR && existsSync(join(process.env.START_KIT_DIR, fileRec.sourcePath))) {
        const diskText = await readFile(join(process.env.START_KIT_DIR, fileRec.sourcePath), "utf8");
        assert.equal(Buffer.byteLength(diskText, "utf8"), exp.bytes);
        assert.equal(sha256Hex(diskText), exp.sha256);
        assert.equal(diskText.endsWith("\n"), true);
      }
    }
  });

  await t.test("verifies GUI3 Icon Atlas 6.5.2 WOFF2 provenance, 24/16/12/14 px slots, and semantic icon IDs", () => {
    const prov = contract.iconAtlasContract.provenance;
    assert.equal(prov.atlasVersion, "6.5.2");
    assert.equal(prov.woff2Bytes, 107884);
    assert.equal(prov.woff2Sha256, "11afe0918fdfbebcb41df13f8101963e670d6dbef14e54106ecc50bf3e1b7895");
    assert.equal(prov.woff2MatchesAcrossFontAndSourceZips, true);

    assert.deepEqual(contract.iconAtlasContract.slotSizesPx, {
      activity: 24,
      standard: 16,
      compact: 12,
      status: 14,
    });

    const actions = contract.iconAtlasContract.semanticActions;
    assert.equal(actions.conventionsGroup.slug, "files");
    assert.equal(actions.conventionsGroup.iconId, 137);
    assert.equal(actions.conventionsGroup.slotPx, 24);
    assert.equal(actions.findStateCommand.slug, "search");
    assert.equal(actions.findStateCommand.iconId, 13);
    assert.equal(actions.findStateCommand.slotPx, 16);
    assert.equal(actions.clearFilterCompact.slug, "close");
    assert.equal(actions.clearFilterCompact.iconId, 22);
    assert.equal(actions.clearFilterCompact.slotPx, 12);
    assert.equal(actions.pinStateAction.slug, "pin");
    assert.equal(actions.pinStateAction.iconId, 192);
    assert.equal(actions.unpinStateAction.slug, "pinned");
    assert.equal(actions.unpinStateAction.iconId, 306);
    assert.equal(actions.reviewGroup.slug, "inspect");
    assert.equal(actions.reviewGroup.iconId, 354);
    assert.equal(actions.tsxSourceTab.slug, "code");
    assert.equal(actions.tsxSourceTab.iconId, 96);
    assert.equal(actions.copyTsxAction.slug, "copy");
    assert.equal(actions.copyTsxAction.iconId, 349);
    assert.equal(actions.n07ViewChooser.slug, "chevron-down");
    assert.equal(actions.n07ViewChooser.iconId, 80);
    assert.equal(actions.n07OverflowControl.slug, "ellipsis");
    assert.equal(actions.n07OverflowControl.iconId, 28);
    assert.equal(actions.statusRegistrySummary.slotPx, 14);
  });

  await t.test("proves a deliberate bad glyph or missing TSX fails verification", () => {
    const validSlugsSet = new Set([
      ...Object.values(contract.iconAtlasContract.semanticActions).map((a) => a.slug),
      ...Object.values(contract.iconAtlasContract.n07AdapterSelectors),
    ]);
    const tsxByCaseId = Object.fromEntries(contract.tsxSourceContract.files.map((f) => [f.caseId, f]));

    // Optional external fault injection flags for standalone CLI exit-1 demonstration
    const injectedAdapters = process.env.FORCE_BAD_GLYPH
      ? { ...contract.iconAtlasContract.n07AdapterSelectors, ".gui3-nested-more": "bad-nonexistent-glyph" }
      : contract.iconAtlasContract.n07AdapterSelectors;
    const injectedTsx = process.env.FORCE_MISSING_TSX
      ? { "register-draft": tsxByCaseId["register-draft"], "track-settings": tsxByCaseId["track-settings"] }
      : tsxByCaseId;

    const baselineCheck = verifyPreflightBundle({
      states: contract.registrySummary.states,
      semanticActions: contract.iconAtlasContract.semanticActions,
      adapterSelectors: injectedAdapters,
      validSlugsSet,
      tsxFilesByCaseId: injectedTsx,
    });
    assert.equal(baselineCheck.ok, true, `Preflight verification failed: ${baselineCheck.errors.join(", ")}`);

    // Deliberate bad glyph control -> MUST fail verification
    const badGlyphResult = verifyPreflightBundle({
      states: contract.registrySummary.states,
      semanticActions: {
        ...contract.iconAtlasContract.semanticActions,
        findStateCommand: {
          ...contract.iconAtlasContract.semanticActions.findStateCommand,
          slug: "deliberately-bad-glyph-slug",
        },
      },
      adapterSelectors: contract.iconAtlasContract.n07AdapterSelectors,
      validSlugsSet,
      tsxFilesByCaseId: tsxByCaseId,
    });
    assert.equal(badGlyphResult.ok, false);
    assert.match(badGlyphResult.errors[0], /^UNKNOWN_ICON_SLUG:findStateCommand:/);

    // Deliberate missing TSX control -> MUST fail verification
    const missingTsxResult = verifyPreflightBundle({
      states: contract.registrySummary.states,
      semanticActions: contract.iconAtlasContract.semanticActions,
      adapterSelectors: contract.iconAtlasContract.n07AdapterSelectors,
      validSlugsSet,
      tsxFilesByCaseId: {
        "register-draft": tsxByCaseId["register-draft"],
        "track-settings": tsxByCaseId["track-settings"],
      },
    });
    assert.equal(missingTsxResult.ok, false);
    assert.deepEqual(missingTsxResult.errors, ["MISSING_TSX_SOURCE:dialog-return"]);

    // Deliberate stripped trailing newline control -> MUST fail verification
    const strippedNewlineResult = verifyPreflightBundle({
      states: contract.registrySummary.states,
      semanticActions: contract.iconAtlasContract.semanticActions,
      adapterSelectors: contract.iconAtlasContract.n07AdapterSelectors,
      validSlugsSet,
      tsxFilesByCaseId: {
        ...tsxByCaseId,
        "register-draft": { ...tsxByCaseId["register-draft"], endsWithLfNewline: false },
      },
    });
    assert.equal(strippedNewlineResult.ok, false);
    assert.deepEqual(strippedNewlineResult.errors, ["INVALID_TSX_NEWLINE:register-draft"]);
  });
});
