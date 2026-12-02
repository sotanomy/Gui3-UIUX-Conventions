# GUI3 Iteration 0010 — Executor 02 Tooling & CI Handoff (`0010-02-tooling-handoff.md`)

- **Assignment**: [Executor 02 · Gemini Carbon B · Consistency tooling and CI](https://docs.google.com/document/d/194eJrUQOZoeXH9ltFkelcpvlfV_JlFVUYQHyyXJBN_M/edit) under the [Planner Phase 0 Blueprint](https://docs.google.com/document/d/1yDNCoA7x-JSY8MxFrWMdIQFipPUSjHd-5Dxu2J-LrVk/edit), [Builder Contract](https://docs.google.com/document/d/1n3izbDHelYjv6Fou19uyMzOa95PVybaVnxiyAbSavAo/edit), and Phases 1–2 of the [Six-Phase Delivery Playbook](https://docs.google.com/document/d/1aEsfCouKDkaHEaaXWAYncI-CZZ-pc_S16BaSQ8Mti80/edit) in the [React Consistency Guideline](https://drive.google.com/drive/folders/1zW6VrCoqtl6IlP9MZIIHjgwge-uXkN-A).
- **Seed Revision (`HEAD^`)**: `023b086b73915784f7160205d923cc9ef05447c9` (`tree 3cd935547569b4db6481e92ef547ae9d613b7c38`) from [Complete Seed Source ZIP](https://drive.google.com/file/d/1IPQOXO9aAfmT6XFgYtlF44PFcxlQDVmO/view) (`7,990,030` bytes, SHA-256 `211911eb4d5691983412896f820de32f3d7a58401bb2ce270daefc921a51a8d2`) and [Seed Review Kit ZIP](https://drive.google.com/file/d/1nvEFgKYYdGImG8DiWvJ9OLGZZc2sH39i/view) (`1,339,155` bytes, SHA-256 `628277aa5591b6f4291b82a19215b5e87f880bcdd380449c9ac60e422871a0cf`).
- **Parent Release Baseline**: `release/repo-2026-12-01-r5` (`6db2fa4720dd21761ae8a3631e52c732efa4282a`, `tree a388390d65d9bb4f3720c91554321b701d8497e8`).
- **Executor 02 Candidate Commit**: `f550584a4c861eef12ed40b6bc4eac68ee247bf0` (`tree 732a9f6f1c06ba2f98fc0b36dd46a52aae151fbf`).
- **Deliverable Patch**: [0010-02-consistency-tooling.patch](https://drive.google.com/file/d/1iepkOzvZs0qkgXgAoksC42hwzpd512oV/view?usp=drivesdk) in [Executor 02 Output Folder](https://drive.google.com/drive/folders/12xfojBl2s8wNvoFbRfyLbANRXf1kFGhk) (`740,392` bytes, SHA-256 `949d93c59340caecab7dbbba2e74189c4c981f64ea6216b89fec2ae97609ffa7`).

### Replay & Integration Instructions for Executor 04 (`GPT Sol 6.2`) and Executor 03 (`Claude Opus 5.5`)

1. **Clean Replay onto Seed `023b086b73915784f7160205d923cc9ef05447c9`**:
   ```sh
   git checkout -B staging-0010 023b086b73915784f7160205d923cc9ef05447c9
   test "$(git rev-parse HEAD^{tree})" = "3cd935547569b4db6481e92ef547ae9d613b7c38"
   sha256sum 0010-02-consistency-tooling.patch
   # Expected: 949d93c59340caecab7dbbba2e74189c4c981f64ea6216b89fec2ae97609ffa7
   git am --whitespace=nowarn 0010-02-consistency-tooling.patch
   # Standalone Executor 02 tree before applying Executor 01: 732a9f6f1c06ba2f98fc0b36dd46a52aae151fbf
   ```
   *(Note: `--whitespace=nowarn` avoids a benign Git whitespace warning caused by a trailing space inside the verbatim embedded Apache/MIT third-party license notice of `tools/consistency/fixtures/ui/n07-nested-activity-atlas.html`, preserved byte-for-byte at SHA-256 `ad22a2ba79b65aa88da6bbc614df719029a8fafdac7111ac31f24505d6f72037` from the [Offline N07 Container Atlas ZIP](https://drive.google.com/file/d/1ffl4xGcirfHiM_VT92jx1BW-hu0cKErB/view).)*

2. **Prerequisites & Runtime Compatibility**:
   - **Zero root npm install required**: Root consistency, registry, handoff, debt, and Chromium UI scripts run with Node.js built-ins only (`package-lock.json` remains unchanged at root).
   - **Node.js**: Primary target `>=22.13.0` (`process.features.typescript` and native `fs.globSync`), with offline pure-Node fallbacks (`tools/consistency/ts-strip.mjs` and `fallbackGlobSync` in `tools/consistency/guideline-references.mjs`) verified on `Node.js v18.20.4`.
   - **Browser (`verify:ui`)**: Headless Chromium binary auto-discovered (`CHROMIUM_BIN`, `/usr/bin/chromium`, `/usr/bin/chromium-browser`, `/usr/bin/google-chrome`, or Playwright Chromium). Driven directly over CDP `--remote-debugging-pipe` (`Page.setDocumentContent`) so offline sandboxes with `URLBlocklist` policies on `file://` or `127.0.0.1` still render and test deterministically.
   - **Python 3**: Used only by `npm run verify:release` / `npm run verify:release:test` (`Python 3.11.2`).

3. **Compact Review Kit Packaging Instructions for Executor 04 (`focused-source` & `candidate.json`)**:
   - Executor 02's write scope (`31` files) is strictly disjoint from Executor 01's handbook paths (`AGENTS.md`, `CLAUDE.md`, `GEMINI.md`, `.agent/CONSTITUTION.md`, `.agent/INDEX.md`, `.agent/roles/*`, `.agent/rules/*`, `packages/*/AGENTS.md`) and touches zero `packages/**` product sources.
   - When building the combined compact review kit (`focused-source/` + `candidate.json` + `verify-candidate.mjs`), retain the seed kit's `272` `focusedPaths` (which already include `packages/gui3-qa/src/*.ts` for `@gui3/qa` a11y and PNG visual diffing), apply Executor 01's handbook paths, and add Executor 02's `22` new paths (`9` modified paths are already in `focusedPaths`):
     - `.githooks/pre-commit`, `.githooks/pre-push`, `lefthook.yml`
     - `.github/workflows/consistency-gate.yml`, `.github/workflows/weekly-ratchet-audit.yml`
     - `tools/consistency/{audit-debt.mjs,check-handoff.mjs,consistency-gates.test.mjs,install-hooks.mjs,ts-strip.mjs,verify-ci.mjs,verify-fast.mjs,verify-ui.mjs}`
     - `tools/consistency/fixtures/handoff/{empty-four-headings.md,passing-handoff.md}`
     - `tools/consistency/fixtures/ui/{n07-nested-activity-atlas.html,async-five-states-fixture.html}` (`319,677` B + `234,215` B self-contained single-file HTML bundles; no `node_modules` needed by Executor 03)
     - `tools/consistency/fixtures/ui/async-states/{AsyncCaptureView.tsx,async-states.css,build.mjs,main.tsx,states.ts}`
   - Executor 03 can then run both `node verify-candidate.mjs` and `npm --prefix focused-source run verify:ui` (or `--n07-fixture` / `--async-fixture` / `--json-out` / `--screenshot-dir`) directly against the compact extraction without `.git` or network access.

## Layers Touched:

- **Consistency & Verification Tooling (`tools/consistency/`)**:
  - Updated `guideline-references.mjs`, `check-guidelines.mjs`, `source-suppressions.mjs`, `check-boundaries.mjs`, `generate-registries.mjs`, `generate-registries.test.mjs`, and `check-affected.mjs` so every failure emits a bracketed rule or check ID (`[OUT-03]`, `[OUT-04]`, `[SAFE-02]`, `[ARCH-01]`, `[constitution-lines]`, `[duplicate-rule]`, `[rule-owner]`, `[required-rule]`, `[unknown-rule]`, `[path]`, `[command]`), affected repository path, and actionable `Hint:`, while automatically discovering new role contracts (`.agent/roles/*.md`) added by Executor 01.
  - Added `ts-strip.mjs` (type-stripping graph loader for `@gui3/qa` TypeScript modules when Node `< 22.13` lacks native strip-types), `verify-fast.mjs` (`--staged`, `--base`, `--files`, `--root`), `check-handoff.mjs` (`[OUT-02]` four-heading substantive report gate), `verify-ui.mjs` (headless Chromium CDP gate for N07 + five-state async view + `@gui3/qa` a11y & visual parity), `audit-debt.mjs` (Phase 5 constitution line budget, override ledger, and suppression drift audit), `verify-ci.mjs` (`pull_request`, `merge_group`, `schedule`, `workflow_dispatch`, and `local` gate runner), `install-hooks.mjs`, and `consistency-gates.test.mjs`.
- **Browser & Handoff Regression Fixtures (`tools/consistency/fixtures/`)**:
  - Added `fixtures/ui/n07-nested-activity-atlas.html` (`319,677` B, SHA-256 `ad22a2ba79b65aa88da6bbc614df719029a8fafdac7111ac31f24505d6f72037`) and `fixtures/ui/async-five-states-fixture.html` (`234,215` B, SHA-256 `5087caf2d55467b324a258e23f6a9c619970d49f6617e99f48542f59458a083a`, compiled via `fixtures/ui/async-states/build.mjs` from `AsyncCaptureView.tsx`, `states.ts`, `async-states.css`, and `main.tsx`), plus `fixtures/handoff/{passing-handoff.md,empty-four-headings.md}`.
- **Root Scripts, Git Hooks & CI Workflows (`package.json`, `.githooks/`, `lefthook.yml`, `.github/workflows/`)**:
  - Bound `verify:guidelines`, `verify:fast`, `registry:build`, `registry:check`, `verify:handoff`, `verify:ui`, `verify:ci`, `audit:debt`, and `hooks:install` in root `package.json` while retaining all existing scripts (`packages`, `check`, `test`, `verify:release`, `verify:release:test`, `package`, `consistency:check`, `consistency:generate`, `consistency:affected`, `consistency:test`, `verify:all`).
  - Added `.githooks/pre-commit` (scoped strictly to staged `git diff --cached` via `verify-fast.mjs --staged`), `.githooks/pre-push` (`registry:check` + `verify:fast`), `lefthook.yml`, `.github/workflows/consistency-gate.yml` (`pull_request` + `merge_group`), `.github/workflows/weekly-ratchet-audit.yml` (`schedule` + `workflow_dispatch`), and updated `.github/workflows/check.yml` (`merge_group` + fast/registry pre-checks).
- **Handbook & Product Packages**: Untouched (`0` edits to `AGENTS.md`, `CLAUDE.md`, `GEMINI.md`, `.agent/CONSTITUTION.md`, `.agent/INDEX.md`, `.agent/roles/*`, `.agent/rules/*`, or `packages/**`).

## Registry Items Reused / Added:

- **Generated Catalogs Verified Zero-Drift (`0` added, `3` regenerated twice from authoritative package owners)**:
  - `.agent/generated/component-registry.json` (SHA-256 `f16b23024f6ba89c220bbf46c7a17b79fcd7e4a3f55018a49c85125fb6f38a30`): Reused `@gui3/containers@0.1.0-alpha.5` `NestedActivityBar` in the N07 browser gate and `@gui3/primitives@0.1.0-alpha.2` `Button`, `Badge`, and `Skeleton` (backed by `@gui3/ux-core@0.1.0` `BasePressable`) in `AsyncCaptureView.tsx`.
  - `.agent/generated/token-manifest.json` (SHA-256 `8436b1b18d44d31f5a1eea20725d59798ae5033d9e5a0273b85ba064f624021e`): Reused `@gui3/tokens@0.4.0` semantic CSS variables (`--gui3-focus-ring`, `--gui3-editor-bg`, `--gui3-editor-fg`, `--gui3-sidebar-bg`, `--gui3-sidebar-fg`, `--gui3-selection-bg`, `--gui3-selection-fg`, `--gui3-border`, `--gui3-status-bg`, `--gui3-status-fg`) across `light` (`#0969da` focus ring) and `dark` (`#61afef` focus ring) profiles.
  - `.agent/generated/command-registry.json` (SHA-256 `791d29621723575471ab2737a9ca705729db6761b66bf03e571848f9e0630c32`): Exercised `@gui3/qa@0.1.0` `ui.inspect` (`INSPECT_COMMAND_ID`) and `engine.execute` (`EXECUTE_COMMAND_ID`) through `createQaCommandBridge`, plus `BROWSER_A11Y_COLLECTOR_SOURCE`, `auditAccessibilitySnapshot`, and `diffPngBuffers` from `packages/gui3-qa/src/index.ts`.
- **New Public Package Exports Added**: None.

## Verification Proof:

- **Environment & Prerequisites**: Linux container (`Node.js v18.20.4` executing pure-Node fallbacks alongside `>=22.13.0` primary codepaths, `npm 9.2.0`, `git 2.39.5`, `Python 3.11.2`, headless `Chromium 156.0.8078.73` at `/usr/bin/chromium`). All CI workflow runs below were **executed locally via `verify-ci.mjs` event simulation** (`hosted=false`; no live GitHub-hosted runner attached to this offline sandbox).
- **Double Registry Regeneration & Zero-Drift Check** (Revision `f550584a4c861eef12ed40b6bc4eac68ee247bf0`):
  - Command: `npm run registry:build && npm run registry:build && npm run registry:check && git diff --exit-code .agent/generated` -> `exit 0` (`~850ms` total; `3 catalogs, 0 updated` on both passes, `0` byte drift).
  - Failing fixture (temp copy mutating `.agent/generated/token-manifest.json` version to `0.3.9-stale`): `node tools/consistency/verify-fast.mjs --root <tmp>` -> `exit 1`; observation: `[OUT-04] Missing or stale: .agent/generated/token-manifest.json` with `Hint: Run npm run registry:build (node tools/consistency/generate-registries.mjs --write) and commit the regenerated catalogs.`
- **Constitution 149 vs 150 Physical Lines (`\n` & `\r\n`, with & without final newline)** (Revision `f550584a4c861eef12ed40b6bc4eac68ee247bf0`, temporary copies in `consistency-gates.test.mjs`):
  - Passing controls (`149` physical lines: LF+newline, LF+no-newline, CRLF+newline, CRLF+no-newline): `node tools/consistency/check-guidelines.mjs --root <tmp>` -> `exit 0` (`~316ms` across all 8 matrix cases).
  - Failing fixtures (`150` physical lines: LF+newline, LF+no-newline, CRLF+newline, CRLF+no-newline): `node tools/consistency/check-guidelines.mjs --root <tmp>` -> `exit 1`; observation: `.agent/CONSTITUTION.md:150 [constitution-lines] The constitution must have fewer than 150 physical lines; observed 150. Hint: Move domain-specific guidance to .agent/rules/*.md so .agent/CONSTITUTION.md stays strictly below 150 lines.`
- **Duplicate Rule Definitions, Rule Ownership, Broken Paths & Unknown Scripts** (Revision `f550584a4c861eef12ed40b6bc4eac68ee247bf0`, temporary copies):
  - Same-file duplicate `- [COMP-01]` in `.agent/rules/COMPONENTS.md` -> `exit 1` (`.agent/rules/COMPONENTS.md:12 [duplicate-rule] COMP-01 also defined at .agent/rules/COMPONENTS.md:5. Hint: ... ([OUT-03]).`).
  - Cross-file duplicate `- [COMP-01]` in `packages/gui3-containers/AGENTS.md` -> `exit 1` (`packages/gui3-containers/AGENTS.md:11 [rule-owner]` + `[duplicate-rule]` + `Hint:`).
  - Repeated inline references (`[COMP-03]`, `[UI-01]`, `[MECH-03]`) in `packages/gui3-containers/AGENTS.md` -> `exit 0`.
  - Missing required definition (deleting `- [COMP-01]` from `.agent/rules/COMPONENTS.md`) -> `exit 1` (`.agent/rules/COMPONENTS.md:1 [required-rule]` + downstream `[unknown-rule]` + `Hint:`).
  - Broken path `[Missing playbook](rules/DOES_NOT_EXIST.md)` in `.agent/INDEX.md` -> `exit 1` (`.agent/INDEX.md:15 [path] Missing target .agent/rules/DOES_NOT_EXIST.md. Hint: ...`).
  - Unknown script `` `npm run verify:ghost-command` `` in `.agent/CONSTITUTION.md` -> `exit 1` (`.agent/CONSTITUTION.md:46 [command] Unknown script verify:ghost-command in package.json. Hint: ...`).
- **Untracked Source Suppression vs Tracked Override & Git Hooks (`.githooks/pre-commit`, `.githooks/pre-push`)** (Revision `f550584a4c861eef12ed40b6bc4eac68ee247bf0`):
  - Hook installation: `npm run hooks:install` -> `exit 0` (`git config core.hooksPath .githooks`).
  - Staged commit check on real 31-file Executor 02 index: `sh .githooks/pre-commit` -> `exit 0` (`110ms`, `Fast consistency suite (staged (31 file(s))) passed`).
  - Unstaged worktree `// @ts-ignore` while clean file staged in temp Git repo: `sh .githooks/pre-commit` -> `exit 0` (confirms `pre-commit` inspects staged index `git diff --cached` only).
  - Staged untracked `// @ts-ignore` in `tools/consistency/probe-staged.mjs`: `sh .githooks/pre-commit` -> `exit 1`; observation: `tools/consistency/probe-staged.mjs:1 [SAFE-02] Source suppression requires a matching @consistency-override(RULE-ID, TICKET-ID): reason comment... Hint: ...`
  - Staged tracked `// @consistency-override(SAFE-02, GUI3-1010): verified temporary fixture probe` above `// @ts-ignore`: `sh .githooks/pre-commit` -> `exit 0`.
  - Stale registry on `pre-push`: `sh .githooks/pre-push` -> `exit 1` (`[OUT-04] Missing or stale: .agent/generated/token-manifest.json` + `Hint:`); restored catalog control: `sh .githooks/pre-push` -> `exit 0` (`222ms` fast gate).
- **Four-Heading Handoff Gate (`verify:handoff`)** (Revision `f550584a4c861eef12ed40b6bc4eac68ee247bf0`):
  - Failing fixture: `npm run verify:handoff -- --file tools/consistency/fixtures/handoff/empty-four-headings.md` -> `exit 1` (`~112ms`); observation: 4 `[OUT-02]` diagnostics on `tools/consistency/fixtures/handoff/empty-four-headings.md` lines `3, 5, 7, 9` (`Section "..." is empty. Hint: ...`).
  - Passing controls: `npm run verify:handoff -- --file tools/consistency/fixtures/handoff/passing-handoff.md` -> `exit 0` (`~115ms`), and self-validation on `0010-02-tooling-handoff.md` -> `exit 0`.
- **Real Headless Chromium UI Gate (`verify:ui`)** (Revision `f550584a4c861eef12ed40b6bc4eac68ee247bf0`, `Chrome/156.0.8078.73`):
  - Passing control: `npm run verify:ui` -> `exit 0` (`2,209ms` full checkout; `2,134ms` inside compact `focused-source` without `.git`). Verified:
    1. **N07 Nested Activity Bar Atlas**: `--gui3-focus-ring` resolved (`#0969da` light, `#61afef` dark); selecting `Search` in `Workspace views`, switching to `Analysis` (`Signals content` visible), and returning to `Workspace` preserved `Search` `aria-selected="true"` with `Search content` visible; keyboard-opening `"Choose Workspace view"` (`Enter` -> dialog open, focus inside dialog) and pressing `Escape` dismissed dialog and returned `document.activeElement` to `<button aria-label="Choose Workspace view" class="gui3-button gui3-nested-action gui3-nested-more">`; `@gui3/qa` `auditAccessibilitySnapshot` = `0` violations (`28` interactive nodes in `light` `320px` and `dark` `240px`); PNG repeat `diffPngBuffers` mismatch = `0` (light SHA-256 `bae2d436a0beaac7c930a6257b17e6142518a9613fc77202706fb0d990fee934`, dark SHA-256 `4e81c7520eafa8ad94f23f10759122404213141f5447cb30aa6db4f28c8e244c`, light-vs-dark changed ratio `1.0`).
    2. **Five-State Async View Fixture**: Verified `loading` (`aria-busy="true"`, skeletons), `empty`, `error` (`role="alert"`) -> `Retry capture load` recovery to `populated`, numeric entity ID `0` (`#0 · rx_clock_lock`) selection & command target stability (`data-selected-entity-id="0"`, `data-command-target-id="0"`), and `stale` (`aria-busy="true"` while preserving all `3` populated rows and entity ID `0`); `@gui3/qa` `auditAccessibilitySnapshot` = `0` violations (`12` interactive nodes in `light` and `dark` `240px`); PNG repeat `diffPngBuffers` mismatch = `0` (light SHA-256 `9cf866405da06594efc865da173c2797c892e51c0265c539986e6a768cab8dda`, dark SHA-256 `8fc683834684b055e5228645f2a4b09b861fb64836010a86d9541b55af1c82c0`).
  - Failing UI fixtures (temporary copies): Sabotaged Escape focus-return (`broken-n07.html`) -> `exit 1` (`broken-n07.html:1 [MECH-03] Keyboard chooser Escape focus-return failed ... Hint: ...`); sabotaged stale row preservation (`broken-async.html`) -> `exit 1` (`broken-async.html:1 [MECH-01] Five-state async fixture check failed ... Hint: ...`).
- **Aggregate Baseline & Local CI Event Simulations** (Revision `f550584a4c861eef12ed40b6bc4eac68ee247bf0` against `release/repo-2026-12-01-r5`):
  - `npm run verify:fast` -> `exit 0` (`222ms`).
  - `npm run audit:debt` -> `exit 0` (`constitution=45/149 lines, catalogPackages=13, trackedOverrides=0, unapprovedSuppressions=0, scannedSourceFiles=934`).
  - `npm run verify:all -- --base release/repo-2026-12-01-r5` -> `exit 0` (`~43.6s`; `40/40` consistency & repository tests + `12/12` release-checker tests = `52/52` passed, `0` failed; also verified inside compact `focused-source` via `node tools/consistency/verify-all.mjs --files ...` -> `exit 0`).
  - `PR_BODY="$(cat tools/consistency/fixtures/handoff/empty-four-headings.md)" node tools/consistency/verify-ci.mjs --event pull_request` (failing CI control) -> `exit 1` (`773ms`, failed at `[CI:verify:handoff]` with `[OUT-02]`).
  - `PR_BODY="$(cat tools/consistency/fixtures/handoff/passing-handoff.md)" node tools/consistency/verify-ci.mjs --event pull_request --base release/repo-2026-12-01-r5` (local simulation, `hosted=false`) -> `exit 0` (`46,754ms`).
  - `node tools/consistency/verify-ci.mjs --event merge_group --base release/repo-2026-12-01-r5` (local simulation, `hosted=false`) -> `exit 0` (`47,910ms`).
  - `node tools/consistency/verify-ci.mjs --event schedule` (local simulation, `hosted=false`) -> `exit 0` (`47,728ms`).

## Overrides / Gaps / Follow-ups:

- **Active `@consistency-override` Directives Added**: None (`0` overrides in repository).
- **Open Gaps & Assigned Owners**:
  - `[GAP: Hosted GitHub Actions runner execution for consistency-gate.yml, weekly-ratchet-audit.yml, and check.yml | Executor 04 (GPT Sol 6.2) / repository CI maintainer | Observing live hosted pull_request, merge_group, and schedule runs outside offline sandbox simulation]`
  - `[GAP: Native Code-OSS Electron host verification (ICommandService shortcut registration and AuxiliaryWindow OS focus transfer) | Host workbench integration owner / N13 (@gui3/qa) & N05 (@gui3/ux-core) | Native desktop workbench confirmation beyond headless Chromium DOM/CDP fixtures]`
  - `[GAP: Repository-wide external IPC/wire runtime schema (e.g., Zod contract) | Coordinating Planner (Codex) & wire-boundary package owner | Enforcing [OUT-01] runtime schema derivation if new external IPC boundaries are added]`
- **Follow-ups for Executor 04 & Executor 03**:
  - Executor 04: Apply Executor 01's handbook patch and [0010-02-consistency-tooling.patch](https://drive.google.com/file/d/1iepkOzvZs0qkgXgAoksC42hwzpd512oV/view?usp=drivesdk) onto seed `023b086b73915784f7160205d923cc9ef05447c9`, run `npm run registry:build` twice + `npm run registry:check`, execute `npm run verify:all -- --base release/repo-2026-12-01-r5` and `npm run verify:ui`, and package the 22 new Executor 02 paths alongside Executor 01's paths in `0010-04-frozen-input.md`.
  - Executor 03: Run `node verify-candidate.mjs` and `npm run verify:ui` (with optional `--json-out` / `--screenshot-dir`) on Executor 04's frozen kit in a read-only checkout, keeping destructive negative mutations in temporary directories.
