VERDICT: CHANGES_REQUESTED

**Status: HOLD. The final decision stays open.** Executor 03 (Claude Opus 5.5, Reviewer, read-only) · Iteration 0010 · 1 December 2026

- **Tested SHA-256:** `628277aa5591b6f4291b82a19215b5e87f880bcdd380449c9ac60e422871a0cf`. This is the seed Review Kit (1,339,155 bytes), run as the seed preflight for `023b086b73915784f7160205d923cc9ef05447c9`, tree `3cd935547569b4db6481e92ef547ae9d613b7c38`.
- **Combined freeze SHA-256:** not issued. At 06:50 UTC on 2026-12-01 the Executor 04 output folder held only its prompt, so `0010-04-frozen-input.md` and the combined kit were missing. The Executor 01 and 02 output folders also held only their prompts.
- **Scope:** this verdict neither approves nor rejects a combined revision. It records the seed preflight, the inputs still missing, and the findings the combined freeze must close. I will test the replacement freeze before issuing any APPROVED verdict.
- **Matrix:** `0010-03-matrix.json` · **Evidence:** `0010-03-evidence-seed.zip` (677,994 bytes, SHA-256 `fbd7b111d0ee2e65bc43ae22278e39f17e6bc9b29e5ed2025f0be23bb57a3443`). The evidence bundle holds the harness scripts, fixtures, logs, result JSON and screenshots.

## Findings

Each finding lists its authority, rule, location, expected versus observed result, reproduction, remediation and repair owner.

**F1 · Tooling → 02 · [OUT-04], [OUT-03] · `tools/consistency/check-guidelines.mjs:182`.** Package playbooks are not checked for paths or commands. Line 165 discovers `packages/*/AGENTS.md`, but line 182 limits `checkReferences` to `.agent/` files and the three root entrypoints. Package playbooks therefore get ownership, duplicate and waiver checks only.
- Expected: exit 1 with `[path]` or `[command]`.
- Observed: exit 0, "Guideline structure, rule ownership and routed references passed."
- Repro (on a copy): append ``Start from [the missing recipe](src/DoesNotExist.tsx).`` to `packages/gui3-containers/AGENTS.md`, then run `node tools/consistency/check-guidelines.mjs`. Exit is 0 (matrix row `LINK-package-playbook`). Appending ``Run `npm run verify:nonexistent-0010` before packing.`` also exits 0 (`CMD-package-playbook`).
- Remediation: run reference checks on nested package playbooks. Resolve links against the playbook's directory, and resolve `npm`/`pnpm` scripts against that package's `package.json`, falling back to the root. Add a regression and a positive control for each.
- Impact: blueprint acceptance case 2 ("missing paths/commands failing") does not hold for the playbooks Executor 01 is assigned to edit. The full-seed audit found no broken package-playbook links or scripts today, so the gap is latent.

**F2 · Tooling → 02 · [OUT-02] · root `package.json` scripts / `tools/consistency/`.** The seed has no handoff-report gate. No script matches `handoff`, and there is no checker, so Phase 3 step 3.3 is not executable.
- Expected on the combined freeze: a four-heading report with empty fields fails; a substantive report that uses `None` passes; the result is the same under LF and CRLF.
- Fixtures H1–H6 and their expected outcomes are in the evidence bundle.

**F3 · Packaging → 04 (gate wiring → 02) · [MECH-01].** No separate async fixture exists in the seed. I searched all 2,139 files. `[MECH-01]` appears only at `.agent/rules/MECHANISMS.md:5` and in a test. The Table `LoadSurface` covers loading and error only.
- Required in the combined kit: a fixture with an exact command covering loading, empty, recoverable error with retry, stale (last data preserved) and populated.

**F4 · Packaging → 04.** These frozen-input items are missing: `0010-04-frozen-input.md`; a direct kit download with byte size and SHA-256; the combined commit and tree with base; both patch digests and their parent revisions; fixture revisions; and the replay commands for the static, registry, handoff and browser checks.

**F5 · Handbook → 01, enforcement → 02 · [OUT-03] · `.agent/INDEX.md:12-13`, `tools/consistency/check-guidelines.mjs:16`.** The seed routes only Builder and Reviewer. Planner and Auditor role files and routes are absent, which is expected because Executor 01 adds them. `roleFiles` is hard-coded to `builder` and `reviewer`, so new routes go unenforced until 02 extends that list.

**Non-blocking reviewer-only observations** (these pass the gate by design, and I recheck them manually on every freeze):
- **[MECH-02], [OUT-03]:** an ID-free weakening in `packages/gui3-table/AGENTS.md` passes with exit 0 (row `ADD-implicit-weakening`). The example text is "Raw fetch calls and window keydown listeners are acceptable in table views." This matches the seed's pending "natural-language contradiction review".
- **[SAFE-02]:** a syntactically valid marker naming an unapproved ticket (`@consistency-override(UI-01, NOTREAL-999999)`) passes with exit 0 (row `OVR-unapproved-ticket`). Constitution §4 assigns ticket approval to the reviewer. I will audit every marker in the combined diff.

Layers Touched:
- Reviewer evidence only. No source file, generated catalog, hook or CI file was changed.
- Read-only inputs: the seed Review Kit `focused-source` (272 files), the full seed source (2,139 files) and the offline N07 Atlas 0.1.0-alpha.5.
- Inspected layers: root constitution and entrypoints; `.agent/rules`, `.agent/roles` and `.agent/generated`; `tools/consistency`; the package playbooks `packages/*/AGENTS.md`; and shared-ui N07 `@gui3/containers` through its offline Atlas.
- Every mutation ran in a fresh scratch copy. Writes are limited to the Executor 03 output folder.

Registry Items Reused / Added:
- Reused (lookups verified):
  - `NestedActivityBar`: imported from `@gui3/containers`, registry source `packages/gui3-containers/registry/containers.registry.json`. `src/NestedActivityBar.tsx` and `src/nested-activity-state.ts` are present.
  - Token `focus-ring` → `--gui3-focus-ring`: observed as a 2px solid `rgb(9, 105, 218)` outline (`#0969da`, light theme) on the chooser opener.
  - Commands `engine.execute` (`EXECUTE_COMMAND_ID`) and `ui.inspect` (`INSPECT_COMMAND_ID`) from `packages/gui3-qa/src/host.ts`.
- Added: None.

Verification Proof:
- **Runtime:** Linux 6.18.44 container · Node v22.23.5 · npm 10.9.9 · Git 2.43.0 · Python 3.13.18. This is an independent second runtime; the coordinator used Node 24.22.3.
1. **Input digest.** Revision: seed Review Kit. Commands: `sha256sum GUI3-Consistency-0010-Review-Kit.zip`, then `sha256sum -c` over the 11 kit entries in `SHA256SUMS.txt`. Exit 0. Observed: 1,339,155 bytes; `628277aa…0cf` matches the plan; 11/11 entries OK.
2. **Seed preflight.** Revision: `023b086b` (kit `628277aa`, read-only extraction). Command: `node verify-candidate.mjs` (from the kit root). Exit 0. Observed: 272 source files verified; 40 changed paths tested against `6db2fa47`; canonical instructions passed; registries 3 catalogs, 0 updated; 13 manifests boundary-checked; regressions 34/34; release-checker 12/12; final line "All applicable consistency gates passed."; 13.5 s.
3. **Full source.** Revision: `023b086b` (source ZIP `211911eb…a8d2`, 7,990,030 bytes, matches the plan). Command: `node verify-candidate.mjs ./source`. Exit 0. Observed: 2,139 files verified; 34/34; 12/12.
4. **Identity.**
   - Command: `git init && git add -A -f . && git write-tree` over the full source. Exit 0. Observed: `3cd935547569b4db6481e92ef547ae9d613b7c38`, an exact match.
   - The patch is a single commit `From 023b086b…` with 40 file entries.
   - Command: `git bundle list-heads`. Exit 0. Observed: `023b086b… HEAD`.
   - Command: `git bundle verify`. Exit 128: it needs an r5 clone. This check is open.
5. **Static fault injection.** Revision: `023b086b` (kit `628277aa`). Command: `node harness/static-matrix.mjs --root <kit>/focused-source …`. Exit 0. Observed: 60 cases (14 positive controls, 44 faults, 2 manual-review); 58 match; 2 mismatch (F1). Every case records rule ID, path, command and expected versus observed exit. Highlights:
   - **Line limit:** 149 lines pass and 150 fail in all four combinations of LF/CRLF and with/without final newline (8/8). 149 content lines plus a trailing blank line counts as 150 and fails.
   - **Rule definitions:** a duplicate definition fails in the owner file, a package playbook and a role file. Repeated references pass. Copied wording, an unknown ID and a non-canonical bullet all fail.
   - **Links and commands:** a broken rule, index or out-of-repo link fails. Undefined `npm`/`pnpm` scripts, a missing script in a shell fence and `npm` without `run` all fail. A valid command or link passes.
   - **[SAFE-02]:** these fail: a bare disable, an unknown rule, a missing reason, a missing ticket, a non-adjacent marker, `@ts-expect-error`, and a CSS `stylelint-disable`. Valid JS, same-line and CSS markers pass.
   - **[OUT-04]:** these fail: a hand edit, source drift on `NestedActivityBar`, an unmanaged catalog, a deleted manifest, re-indented JSON, and token source drift. Running `--write` twice reports "1 updated" then "0 updated", and the follow-up `--check` passes, so output is deterministic.
   - **Ranks:** swapping ranks 1 and 2, removing rank 6, or adding a 7th all fail.
   - **Additive playbooks:** "ignore", "does not apply" and "may override" all fail. Additive narrowing passes.
   - **Entrypoints and boundaries:** entrypoint and route faults fail. A shared-ui → feature edge fails with [ARCH-01].
6. **Ownership audit.** Revision: `023b086b` (source `211911eb`). Command: `node harness/ownership-audit.mjs --root <source>`. Exit 0. Observed:
   - 18 Rule IDs, each defined exactly once in its owner: SAFE → `CONSTITUTION.md`, UI → `UI_TOKENS.md`, COMP → `COMPONENTS.md`, MECH → `MECHANISMS.md`, ARCH → `ARCHITECTURE.md`, OUT → `OUTPUT.md`.
   - 0 dangling references; six ranks in order; constitution is 45 physical lines; no broken links or undefined scripts in package playbooks.
   - The N07 lookup resolves AGENTS.md → CONSTITUTION → INDEX → COMPONENTS/UI_TOKENS/MECHANISMS → the three registries.
7. **Chromium N07.** Revision: seed browser reference, the offline Atlas page `ad22a2ba…`. This is **not** the frozen combined build. Command: `node harness/n07-browser.cjs <atlas.html> <preview.png> <out>`. Exit 0. Observed in Chromium 158.0.8127.36 (Playwright 1.63.0, headless, Linux), 10/10 steps:
   - **Per-group selection:** Workspace → Search, then Analysis → Events, then back to Workspace. Search shows `aria-pressed="true"`, Explorer `false`, region "Search" is visible and the status bar reads "Workspace / Search". Returning to Analysis restores Events.
   - **Keyboard focus:** Tab reaches the "Workspace views" toolbar and ArrowRight reaches "Choose Workspace view". Enter opens the dialog with focus inside; Space and the 120 px sidebar width behave the same. After Escape the dialog is closed and `document.activeElement` is `BUTTON[aria-label="Choose Workspace view"][aria-expanded="false"][aria-haspopup="dialog"].gui3-button.gui3-nested-action.gui3-nested-more`, the same node as the opener. Search stays selected.
   - **Accessibility:** axe-core 4.10.3 (WCAG 2.0/2.1/2.2 A and AA tags) reports 0 violations across 6 states.
   - **Isolation:** 0 external requests and 0 console errors.
   - **Visual:** light, dark and high-contrast-dark captures repeat with 0 px difference. Against the shipped `activity-bar-preview.png` in the same composition, 1.78% of pixels differ; this is proportional-font rasterization, while layout, icons and pin states align.
8. **Async five-state.** Not run: no fixture exists in the seed (F3).
9. **Handoff gate.** Not run: no checker exists in the seed (F2). Fixtures are prepared.

Overrides / Gaps / Follow-ups:
- **Overrides:** None introduced. None audited, because there is no combined diff yet.
- **[GAP: Combined freeze | Executor 04 output folder, 0010-04-frozen-input.md | final 03 verdict].** Owner: 04 (F4).
  - Retest: `sha256sum <kit>`; compare the recorded commit, tree and both patch digests; `node verify-candidate.mjs` on a clean extraction; then the static harness, handoff fixtures, ownership audit and Chromium suite on that exact SHA-256.
- **F1.** Owner: 02. Retest: rows `LINK-package-playbook` and `CMD-package-playbook` must exit 1, and the existing package-playbook links must still pass.
- **F2.** Owner: 02. Retest: H1, H2, H4 and H5 fail; H3 and H6 pass.
- **F3.** Owner: 04 to package, 02 if the gate is new. Retest: exercise all five states in Chromium with axe and paired light/dark captures.
- **F5.** Owner: 01 for the routes, 02 for `roleFiles` enforcement. Retest: the ownership audit shows Planner, Builder, Reviewer and Auditor as file and routed, and a route-removal fault fails for each.
- **Native host checks still open (not exercised here):**
  - Code-OSS Electron primary and auxiliary windows (`ICommandService` / `AuxiliaryWindow`) for chooser focus return. Owner: 04 to record host evidence.
  - Native shortcut registration for the displayed Ctrl+Shift+E/F/G/X/D bindings. GAP owner: coordinating planner.
  - Repository-wide wire schema [OUT-01]. GAP owner: coordinating planner.
  - Screen-reader announcement of the chooser. Owner: 04 to schedule a manual check.
  - Hosted Ubuntu and Windows run of `.github/workflows/check.yml`; only a local run happened here. Owner: 04.
  - `git bundle verify` on an r5 clone. Owner: 04.
- **Follow-ups for 03:** on each replacement freeze, rerun the full matrix against its exact SHA-256 before any APPROVED verdict. Manually review changed playbook text for ID-free contradictions, and audit every `@consistency-override` ticket in the diff.
- **Delivery:** this session has no direct channel to Executor 04 or the coordinating planner. The direct links are filed in the Executor 03 output folder, where the 04 prompt reads them, and are returned to the user for relay.
