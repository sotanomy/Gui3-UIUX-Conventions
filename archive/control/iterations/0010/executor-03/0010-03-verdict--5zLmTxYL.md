VERDICT: CHANGES_REQUESTED

**Review label: F1.** Executor 03 (Claude Opus 5.5, Reviewer, read-only) · Iteration 0010 · 1 December 2026 · Status: HOLD for a replacement freeze.

| Frozen identity (F1) | Value |
|---|---|
| Frozen SHA-256 | `d4cce58be6b5f40098c71add06509ce92e1c6670e09f42aea3d381a3507569e4` |
| Frozen commit | `4f47d3a7872230fdb55c1ffc29e5dae421fce48a` |
| Frozen tree | `055674e6df9c4d505fac27b584cdbc6ad3526d5a` |
| Kit | `GUI3-Consistency-0010-Combined-Review-Kit-4f47d3a7.zip`, 2,346,214 bytes, from `0010-04-frozen-input.md` |
| Matrix | `0010-03-matrix.json` (reviewLabel F1, same SHA-256, commit and tree) |
| Evidence | `0010-03-evidence-F1.zip`, 3,422,851 bytes, SHA-256 `09af05f026be285e8b59f0be306950a3a6c924d4ea9739800ffb1540253ebdc0` |

This decision covers F1 only. The seed-preflight verdict and matrix stay as the seed record. A replacement freeze needs a fresh review against its own SHA-256; nothing here carries forward.

## Decision summary

Identity is fully confirmed by an independent Git replay. All supplied gates and the Chromium checks pass on a second runtime. The verdict is still CHANGES_REQUESTED because of two blocking findings:

- **R1 (tooling → 02):** the repair-request negative controls still exit 0.
- **R2 (handbook → 01):** a rule obligation was dropped without a gate or a planner disposition.

## Blocking findings

**R1 · Tooling → 02 · [OUT-04], [OUT-03] · `tools/consistency/check-guidelines.mjs:200`.** Package guides are discovered at line 181. Line 200 then runs `checkReferences` only for `.agent/` files and the root entrypoints, so `packages/*/AGENTS.md` paths and commands are never validated. These are the exact cases from the repair request, each appended to `packages/gui3-containers/AGENTS.md` in a fresh copy:

| Added content | Expected | Observed | Row |
|---|---|---|---|
| ``Inspect [the recipe](src/NestedActivityBar.tsx).`` | exit 0 | exit 0 | REPAIR-valid-link |
| ``Run the script named `npm run test`.`` | exit 0 | exit 0 | REPAIR-valid-command |
| ``Inspect [the missing recipe](src/DoesNotExist-0010.tsx).`` | exit 1 `[path]` | **exit 0** | REPAIR-missing-link |
| ``Run the script named `npm run verify:nonexistent-0010`.`` | exit 1 `[command]` | **exit 0** | REPAIR-missing-command |

- Command: `node tools/consistency/check-guidelines.mjs`. Output: "Guideline structure, rule ownership and routed references passed."
- Five variants also exit 0 where 1 is expected: the unformatted command, a `pnpm` script, a `sh` fence, a missing link in `packages/gui3-qa/AGENTS.md`, and a link escaping the repository from a package guide.
- On F1 the two valid controls pass trivially, because nothing in package guides is checked.
- The same faults in `.agent/` files do exit 1 (rows LINK-rule-file, CMD-undefined-npm-script).
- Retest on the replacement: all ten REPAIR rows (7 faults, 3 controls), all 23 positive controls, and the existing package-guide links and scripts.

**R2 · Handbook → 01, disposition → coordinating planner · [ARCH-03], [OUT-03] · `.agent/rules/ARCHITECTURE.md:7`.**
- Seed ARCH-03 says "Preserve fixture digests and license notices."
- F1 ARCH-03 keeps "pinned versions and digests" but drops license notices.
- `git grep -n -i licen 4f47d3a7 -- .agent AGENTS.md CLAUDE.md GEMINI.md CONTRIBUTING.md 'packages/*/AGENTS.md'` (exit 1, no match) shows the obligation is gone from every active instruction file.
- This is an ID-free weakening that no gate can catch.
- Remediation: restore the clause in ARCH-03, or have the planner record an explicit removal under constitution section 5.

## Non-blocking observations

- **O1 · Packaging → 04.**
  - `node verify-candidate.mjs` is not re-runnable on the same extraction. The release-checker suite writes three `tools/repository/**/__pycache__/*.pyc` files into `focused-source`, so a second launcher run exits 1 with "Undeclared file: tools/repository/__pycache__/export-release.cpython-313.pyc".
  - The delivered bytes are unchanged: `sha256sum -c` still exits 0.
  - Fix: set `PYTHONDONTWRITEBYTECODE=1` for the spawned suite, or exclude `__pycache__`. With that variable set, a re-run exits 0.
- **O2 · Tooling → 02 · [SAFE-02].**
  - `source-suppressions.mjs:2` accepts a `#123` ticket; `audit-debt.mjs:13` does not.
  - `@consistency-override(UI-01, #123): …` passes `check-affected` (exit 0), yet `audit-debt` reports trackedOverrides=0. With `GUI3-123` it reports 1.
  - The Phase 5 override count would therefore undercount. Align the two patterns.
- **O3 · Tooling → 02 · [OUT-03].**
  - `baselineRoleFiles` (`check-guidelines.mjs:16`) still lists only builder and reviewer.
  - Deleting `.agent/roles/auditor.md` together with its INDEX rows exits 0.
  - Removing the route alone fails correctly for all four roles.
- **O4 · Tooling → 02, report → 04 · [OUT-02].** `verify:handoff` rejects 04's substantive `0010-04-to-02-repair-request.md` (exit 1). That report gives exits only in "Expected exit | Actual exit" table columns, and `EXIT_PATTERN` needs literal "exit N" text. The direction is fail-safe, but the gate and the report convention should agree.
- **O5 · Handbook → 01, disposition → planner.** Confirm or restore these rewordings:
  - OUT-01 drops "compatible" from wire-format migration.
  - OUT-02 drops "environment actually exercised".
  - MECH-03 narrows "keyboard listeners" to roving-tabindex listeners and "dismissal" to Escape dismissal.
  - ARCH-02 narrows private internals to `src/`, `dist/` and `vendor/`.
  - COMP-03 adds "(without an arbitrary variation-count threshold)", which can be read against constitution §2's "after three real uses".
- **O6 · Fixture → 02 · [MECH-01], [MECH-03], [UI-02].** In the async fixture:
  - After keyboard Retry, the retry control unmounts and `document.activeElement` is `BODY`.
  - Stale entered from Empty announces "3 captures preserved", using `SAMPLE_CAPTURES` (`states.ts:70`) although no usable data existed.
  - Retry goes straight to Populated without passing through Loading.
  - At rest, the pressed mode toggle is about 1.1:1 against unpressed in light and dark.
- **O7 · Reviewer-only (manual on every freeze) · [SAFE-02], [MECH-02].**
  - By design, the gates accept a valid marker naming an unapproved ticket (`NOTREAL-999999`, rows OVR-unapproved-ticket and AUDIT-unapproved-ticket-in-tools) and an ID-free weakening sentence (ADD-implicit-weakening).
  - My diff audit found 0 active override markers and 0 suppressions added seed→F1. The ID-free text review produced R2 and O5.

## Seed findings on F1

| Seed finding | Status on F1 |
|---|---|
| F1 | Open, now R1. |
| F2 | Closed: the handoff gate exists. |
| F3 | Closed: the async fixture exists and passes 8/8 in Chromium. |
| F4 | Closed: the freeze receipt is complete and verified. |
| F5 | Closed for routes: removing a route fails for each of the four roles. The role-file floor is open as O3. |

## Layers Touched:

- Reviewer evidence only. No delivered source, generated catalog, hook or CI file was changed.
  - The kit was extracted twice. Extraction #1 was made read-only; running as root, the release-checker still wrote three `__pycache__` files into it (O1). Extraction #2 was kept clean with `PYTHONDONTWRITEBYTECODE=1`.
  - Every mutation ran in its own disposable copy, Git checkout or clone outside the kit.
- Inspected layers:
  - root entrypoints, constitution and `.agent/INDEX.md`;
  - `.agent/rules`, `.agent/roles` and `.agent/generated`;
  - the 11 changed `packages/*/AGENTS.md` files;
  - `tools/consistency` (guidelines, references, registries, handoff, suppressions, debt audit, UI gate);
  - the N07 `@gui3/containers` and async UI fixtures.
- Writes go only to the Executor 03 output folder.

## Registry Items Reused / Added:

- Reused, with lookups verified on F1:
  - `NestedActivityBar` from `@gui3/containers`, registry source `packages/gui3-containers/registry/containers.registry.json`; `src/NestedActivityBar.tsx` and `src/nested-activity-state.ts` are present.
  - Token `focus-ring` → `--gui3-focus-ring`, observed as `solid 2px rgb(9, 105, 218)` (`#0969da`, light theme) on the chooser opener.
  - Commands `engine.execute` (`EXECUTE_COMMAND_ID`) and `ui.inspect` (`INSPECT_COMMAND_ID`) from `packages/gui3-qa/src/host.ts`.
- Added: None.

## Verification Proof:

All entries use revision F1: commit `4f47d3a7872230fdb55c1ffc29e5dae421fce48a`, kit SHA-256 `d4cce58b…69e4`. The runtime is Linux 6.18.44, Node v22.23.5, npm 10.9.9, Git 2.43.0 and Python 3.13.18. Chromium is Chrome for Testing 158.0.8127.36 via `CHROMIUM_BIN=/opt/pw-browsers/chromium-1243/chrome-linux64/chrome`, driven by Playwright 1.63.0 with axe-core 4.10.3. This is independent of 04's runtime (Node 24.22.3, Git 2.56.1, HeadlessChrome 158.0.8127.0).

1. **Kit digest.**
   - `sha256sum` and `stat` on the downloaded ZIP: exit 0. Observed 2,346,214 bytes and `d4cce58be6b5f40098c71add06509ce92e1c6670e09f42aea3d381a3507569e4`, matching the freeze receipt.
   - `sha256sum -c SHA256SUMS.txt`: exit 0, 348/348 OK.
   - `node verify-candidate.mjs --identity-only`: exit 0, 301 files, tree 055674e6.
2. **Independent identity chain** (`logs/03`, `logs/04`):
   - The seed source ZIP (`211911eb…a8d2`, 7,990,030 bytes) passed through `git write-tree` gives `3cd935547569b4db6481e92ef547ae9d613b7c38`.
   - `git hash-object -t commit` on the five proofs gives 6db2fa47, 023b086b, 4b32bfed, f550584a and 4f47d3a7; the merge parents are 4b32bfed and f550584a.
   - Patch 01 is 48,257 bytes, `34246a70…9e68`. Patch 02 is 740,392 bytes, `949d93c5…ffa7`.
   - `git apply --cached` on the seed: patch 01 gives `7790d0e2…bd12`, patch 02 gives `732a9f6f…1fbf`, both together give `055674e6…6a5d`. `git merge-tree --write-tree` gives `055674e6…6a5d`. The path sets (13 and 31) are disjoint.
   - `git archive 4f47d3a7` yields 2,163 files. All 301 kit files are byte-identical to it.
   - All four fixtures match bytes, SHA-256 and blob, with the same blob in f550584a and 4f47d3a7.
   - Fixture provenance: the published N07 Atlas is 319,677 bytes (`ad22a2ba…`, 394 CRLF sequences). After LF normalization it is 319,283 bytes, `942bda52abd9565557c1008ebd2b1c6b83ef20582ea119cf173ad1ff393070db`, equal to the committed fixture. The async fixture is 234,215 bytes, `5087caf2d55467b324a258e23f6a9c619970d49f6617e99f48542f59458a083a`.
   - `git bundle list-heads`: exit 0, head `4f47d3a7… HEAD`. `git index-pack --fix-thin` against the seed objects: exit 128, 26 deltas need r5-only objects. This check stays open.
3. **Supplied gates**, from the clean extraction at the kit root:
   - `node verify-candidate.mjs`: exit 0 in 16.4 s. 64 changed paths against 6db2fa47; registries 3 catalogs, 0 updated; 13 manifests; regressions 40/40; release-checker 12/12; "All applicable consistency gates passed."
   - `npm --prefix focused-source run verify:fast`: exit 0.
   - `npm --prefix focused-source run registry:check`: exit 0, 0 updated.
   - `verify:handoff` on `passing-handoff.md`: exit 0.
   - `verify:handoff` on `empty-four-headings.md`: exit 1 as expected, with four "[OUT-02] Section … is empty" diagnostics.
   - `npm --prefix focused-source run verify:ui -- --json-out <outside> --screenshot-dir <outside>`: exit 0 in 1,484 ms.
   - `node verify-candidate.mjs <git archive of 4f47d3a7>`: exit 0, 2,163 files.
4. **Registry determinism**, in a disposable Git checkout at 4f47d3a7:
   - `npm run registry:build` twice: exit 0 and 0, "0 updated" both times.
   - `npm run registry:check`: exit 0. `git diff --exit-code -- .agent/generated`: exit 0.
   - The three catalogs were unchanged throughout: command `791d2962…0c32`, component `f16b2302…8a30`, token `8436b1b1…021e`.
   - `npm run verify:all -- --base 023b086b…`: exit 0, 40/40 and 12/12. The r5 ref was unavailable, so the seed was used as base.
5. **Static fault injection.**
   - Command: `node harness/static-matrix-f1.mjs --root <clean extraction>/focused-source …` (`results/F1-static-matrix.json`). Exit 0.
   - 92 cases: 65 faults, 23 positive controls, 3 manual-review cases and 1 probe. 83 match. The 9 mismatches are R1 (7 rows), O3 (1) and O4 (1).
   - **Line limit:** 149 physical lines pass and 150 fail with LF and CRLF, each with and without a final newline (8/8). 149 lines plus a trailing blank line fails.
   - **Ownership and duplicates:** a duplicate definition fails in the owner file, in a package guide, and in the builder, reviewer, planner and auditor role files. Repeated references pass. Copied wording, an unknown ID and a non-canonical bullet all fail.
   - **Registry drift:** a hand edit, source drift, an unmanaged file, a deleted catalog, re-indented JSON and token-source drift all fail. Writing twice and then checking passes.
   - **Suppressions:** a bare disable, unknown rule, missing reason, missing ticket, non-adjacent marker, `@ts-expect-error` and `stylelint-disable` all fail. Valid JS, same-line and CSS markers pass. A bare disable in `tools/consistency` fails `audit-debt`.
   - **Handoffs:** H1, H1c (CRLF), H2, H4, H5, H7 (all None), H8 (gap without owner) and H9 (comment-only) all fail. H3, H3n (no final newline), H6 (CRLF) and 04's integration receipt pass.
   - **Precedence ranks:** swapping, removing or adding a rank fails.
   - **Additive guides:** "ignore", "does not apply" and "may override" fail; additive narrowing passes.
   - **Entrypoints, routes and boundaries:** entrypoint, route and boundary faults fail.
6. **Ownership audit.** `node harness/ownership-audit.mjs --root <git archive>`: exit 0.
   - 18 Rule IDs, the same set as the seed, each defined exactly once by its owner: SAFE in `CONSTITUTION.md`; UI, COMP, MECH, ARCH and OUT in their rule files.
   - 0 dangling references; six ranks in order; constitution 47 physical lines; Planner, Builder, Reviewer and Auditor are all filed and routed.
   - The N07 lookup resolves AGENTS.md → CONSTITUTION → INDEX → the three playbooks → the three catalogs.
7. **Chromium N07.**
   - Command: `node harness/n07-browser.cjs <committed fixture 942bda52> <atlas/activity-bar-preview.png> …`. Exit 0, 10/10 steps.
   - Workspace → Search, then Analysis → Events, then back to Workspace: Search shows `aria-pressed="true"`, Explorer `false`, region "Search" is visible and the status bar reads "Workspace / Search". Analysis restores Events.
   - Keyboard: the Tab trail ends at Search, three ArrowRight presses reach the chooser, and Enter (and separately Space, and Enter again at 120 px width) opens the dialog with focus inside.
   - After Escape, `document.activeElement` is `BUTTON[aria-label="Choose Workspace view"][aria-expanded="false"][aria-haspopup="dialog"].gui3-button.gui3-nested-action.gui3-nested-more`, the opener node itself. Search stays selected.
   - axe reports 0 violations in 6 states.
   - Two axe "incomplete" items:
     - `aria-valid-attr-value`: manually resolved; `aria-controls="_r_2_"` points to the role=dialog "Workspace view chooser" while it is open.
     - `aria-prohibited-attr`: on the Atlas `.atlas-breadcrumbs` chrome, outside N07.
   - 0 external requests and 0 console errors.
   - Visual: light, dark and hc-dark captures repeat with 0 px difference. The reference composition differs from `activity-bar-preview.png` by 1.78% of pixels (font rasterization). The published Atlas control yields byte-identical screenshots.
8. **Chromium async five-state.**
   - Command: `node harness/async-browser.cjs <fixture 5087caf2> …`. Exit 0, 8/8 required checks.
   - Loading: role=status, `aria-busy=true`, 3 skeletons, no rows.
   - Empty: role=status with the recovery action "Load sample captures".
   - Recoverable error: role=alert containing ERR_CAPTURE_TIMEOUT. Retry by keyboard (Enter) returns to Populated with 3 rows.
   - Stale: "Revalidating" status, `aria-busy=true`, the same 3 rows preserved.
   - Populated: 3 rows, no banners.
   - Entity ID 0: selecting capture 1 then capture 0 shows readouts "1" then "0".
   - axe reports 0 violations across 10 states, plus 0 across all 20 state × theme combinations (light, dark, hc-dark, hc-light at 240 px).
   - 20 captures repeat with 0 px difference.
   - Against 04's kit evidence images, my captures differ by 0.83–2.46% of pixels. The side-by-side image shows the same state and layout; only glyph rasterization differs between Chrome builds .0 and .36.

## Overrides / Gaps / Follow-ups:

- Overrides introduced or approved: None. Diff audit: 0 active `@consistency-override` markers and 0 suppressions added seed→F1; `audit-debt` reports trackedOverrides=0 and unapprovedSuppressions=0.
- **R1.** Owner 02. Retest on the replacement freeze: all ten REPAIR rows, with the 7 fault rows (including the two repair-request cases) exiting 1 with `[path]` or `[command]`, and the 3 controls exiting 0.
- **R2.** Owner 01, with disposition by the coordinating planner. Retest: the license-notice obligation is present in ARCH-03, or a recorded planner disposition removes it.
- **O1** owner 04. **O2, O3 and O6** owner 02. **O4** owner 02 for the gate and 04 for the report. **O5** owner 01 with planner disposition. **O7** owner 03, checked manually on every freeze.
- [GAP: Replacement freeze F2 | Executor 04 output folder, new frozen-input receipt and kit | final Executor 03 verdict] Owner: 04, after 02 and 01 deliver. 03 then recomputes the new SHA-256 and reruns the identity chain, supplied gates, the static matrix and both Chromium suites.
- [GAP: r5 history for independent bundle replay | 04 or the planner to supply an r5 clone or a bundle under 10 MB | git bundle verify, git fetch and verify:all --base release/repo-2026-12-01-r5 by 03] Owner: 04.
- **Native host checks still open** (not exercised in headless Chromium):
  - Code-OSS Electron `ICommandService` registration of the Ctrl+Shift+E/F/G/X/D shortcuts. Owner: coordinating planner (GAP).
  - `AuxiliaryWindow` chooser focus return across windows. Owner: 04 to record host evidence.
  - Screen-reader announcement of the chooser and of the async status/alert regions (NVDA, VoiceOver). Owner: 04 to schedule.
  - OS forced-colors, and Windows/macOS Chromium including the PowerShell `CHROMIUM_BIN` path. Owner: 04.
  - Hosted GitHub Actions run for `pull_request` and `merge_group` on the exact stack. Owner: 04 and the repository CI maintainer.
  - Repository-wide wire schema [OUT-01]. Owner: coordinating planner (GAP).
- **Delivery:** this session has no direct channel to Executor 04 or the coordinating planner. Both direct links are filed in the Executor 03 output folder, where 04's prompt reads them, and are returned to the user for relay.
