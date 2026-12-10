# GUI3 Iteration 0010 — Executor 02 Supplemental F1 Repair Handoff (`0010-02-f1-repair-handoff.md`)

- **Assignment & Authority**: [GUI3 Iteration 0010 — Executor 02 Prompt](https://docs.google.com/document/d/194eJrUQOZoeXH9ltFkelcpvlfV_JlFVUYQHyyXJBN_M/edit), [Planner Phase 0 Blueprint](https://docs.google.com/document/d/1yDNCoA7x-JSY8MxFrWMdIQFipPUSjHd-5Dxu2J-LrVk/edit), [0010-04-to-02-repair-request.md](https://docs.google.com/document/d/1pu160uXssN-wMtp1FpXU--SFQu90OXXu/edit), and [0010-04-frozen-input.md](https://docs.google.com/document/d/1DLSkdnNfbI5heqdAh9dpFef_TZTapb1V/edit).
- **Output Folder**: [GUI3 Iteration 0010 — Executor 02 — Outputs](https://drive.google.com/drive/folders/12xfojBl2s8wNvoFbRfyLbANRXf1kFGhk) (retaining prior seed-based [0010-02-consistency-tooling.patch](https://drive.google.com/file/d/1iepkOzvZs0qkgXgAoksC42hwzpd512oV/view?usp=drivesdk) and [0010-02-tooling-handoff.md](https://drive.google.com/file/d/1gCfv09il0r65eABmhdiQ3RMAKwEmUx0J/view?usp=drivesdk) intact).
- **Release Baseline (`--base`)**: `release/repo-2026-12-01-r5` (`6db2fa4720dd21761ae8a3631e52c732efa4282a`, tree `a388390d65d9bb4f3720c91554321b701d8497e8`) from [Pinned r5 Release Bundle](https://drive.google.com/file/d/1s5FyED4fxDISB662z1lupTVjZjY_buLT/view?usp=drivesdk) / [Pinned r5 Repository ZIP](https://drive.google.com/file/d/1NV3xLhzwAxmqHtVnmqwqviMVpLcRWZFj/view?usp=drivesdk) and `0010-combined.bundle` inside [Combined Review Kit](https://drive.google.com/file/d/1RTDr1N2TqbDIgxqvrzfRQXCkYu_3NwyZ/view?usp=drivesdk) (`2,346,214` bytes, SHA-256 `d4cce58be6b5f40098c71add06509ce92e1c6670e09f42aea3d381a3507569e4`).
- **Reviewed Integration Parent (`HEAD^`)**: `4f47d3a7872230fdb55c1ffc29e5dae421fce48a` (`tree 055674e6df9c4d505fac27b584cdbc6ad3526d5a`).
- **Supplemental F1 Repair Commit (`HEAD`)**: `9211088feec272a5383b0157c2b2ba9f5d6deee8` (`tree a86e0d1e3a6893fb5876123e75b0172c9fbf8757`).
- **Supplemental Deliverable Patch**: [0010-02-f1-package-guide-references.patch](https://drive.google.com/file/d/1rp8gsTGRGcxUAsAPFXFtVzQ-uLhnf8wA/view?usp=drivesdk) (`24,293` bytes, SHA-256 `3833ab3a658733cb69a10cc7f66317912e0fadf6e779db710e22e9b9b4957356`).

### Replay & Compact Kit Packaging Instructions for Executor 04 (`GPT Sol 6.2`)

1. **Deterministic Replay onto Parent `4f47d3a7872230fdb55c1ffc29e5dae421fce48a`**:
   ```sh
   git checkout -B staging-0010-f2 4f47d3a7872230fdb55c1ffc29e5dae421fce48a
   test "$(git rev-parse HEAD^{tree})" = "055674e6df9c4d505fac27b584cdbc6ad3526d5a"
   sha256sum 0010-02-f1-package-guide-references.patch
   # Expected: 3833ab3a658733cb69a10cc7f66317912e0fadf6e779db710e22e9b9b4957356 (24,293 bytes)
   git apply --check --whitespace=error 0010-02-f1-package-guide-references.patch
   GIT_COMMITTER_NAME="Executor 02 (Gemini Carbon B)" \
   GIT_COMMITTER_EMAIL="executor02@gui3.local" \
     git am --committer-date-is-author-date 0010-02-f1-package-guide-references.patch
   test "$(git rev-parse HEAD)" = "9211088feec272a5383b0157c2b2ba9f5d6deee8"
   test "$(git rev-parse HEAD^{tree})" = "a86e0d1e3a6893fb5876123e75b0172c9fbf8757"
   ```
   *(Running plain `git am 0010-02-f1-package-guide-references.patch` without `--committer-date-is-author-date` applies cleanly with zero whitespace warnings and produces the identical tree `a86e0d1e3a6893fb5876123e75b0172c9fbf8757`.)*

2. **Compact Review Kit (`focused-source` / `candidate.json`) Packaging Note**:
   - All 4 modified files in this supplemental patch (`tools/consistency/check-guidelines.mjs`, `tools/consistency/guideline-references.mjs`, `tools/consistency/check-guidelines.test.mjs`, `tools/consistency/consistency-gates.test.mjs`) are already listed in F1's `focusedPaths`.
   - Because `checkGuidelines` now validates references across all 11 discovered `packages/*/AGENTS.md` guides without disabling reference checks in archive mode, add these **10 existing tracked files** referenced by `packages/*/AGENTS.md` (including `packages/gui3-containers/src/NestedActivityBar.tsx` used by Acceptance Case 1) to `candidate.json` `focusedPaths` when assembling `focused-source/`:
     - `packages/gui3-containers/README.md`
     - `packages/gui3-containers/src/NestedActivityBar.tsx`
     - `packages/gui3-containers/src/pane-model.ts`
     - `packages/gui3-containers/src/split-controller.ts`
     - `packages/gui3-forms/scripts/build-styles.mjs`
     - `packages/gui3-forms/src/fields.css`
     - `packages/gui3-forms/src/inspector.css`
     - `packages/gui3-lint/bin/gui3-lint.mjs`
     - `packages/gui3-primitives/docs/control-standard.md`
     - `packages/gui3-qa/tests/qa.test.mjs`

## Layers Touched:

- **Consistency & Reference Validation Tooling (`tools/consistency/`, Executor 02 write scope only)**:
  - `tools/consistency/check-guidelines.mjs`: Extended the per-line `checkReferences` pass from `.agent/*` and root `entrypoints` to cover all discovered in-scope `docs`, including `packages/**/AGENTS.md`, `packages/**/CLAUDE.md`, `packages/**/GEMINI.md`, and `packages/**/.agent/*.md`, while keeping `compatibility/*` and `references/*` historical snapshots excluded.
  - `tools/consistency/guideline-references.mjs`: Preserved strict guide-relative resolution (`resolve(root, dirname(file))`) for Markdown links (`[label](target)` and `[ref]: target`), resolved bare `npm`/`pnpm` script invocations against the nearest enclosing `package.json` manifest walking upward from `dirname(file)` with root `package.json` fallback when a bare script is defined at repository root (or when a guide directory has no local manifest), preserved explicit `--prefix`, `--dir`, and `-C` (plus `cd <dir> &&`) target-manifest checking without root fallback, resolved non-link package-local code/command/prose paths against `[packageDir, guideDir, root]`, and recognized declared repository package `bin` executables (`gui3-lint`, `gui3-qa`).
  - `tools/consistency/check-guidelines.test.mjs` & `tools/consistency/consistency-gates.test.mjs`: Added unit and full-checkout CLI regression tests covering guide-relative Markdown links (including non-fallback to repo-root-only files), missing `[path]` diagnostics, bare package-only scripts, bare root-fallback scripts, missing `[command]` diagnostics, and explicit `--prefix` / `-C` non-fallback behavior across all four F1 acceptance cases on `packages/gui3-containers/AGENTS.md`.
- **Handbook & Product Packages**: None (`0` edits outside `tools/consistency/`).

## Registry Items Reused / Added:

- **Reused Source-Owned Items & Zero-Drift Catalogs**:
  - Reused `packages/gui3-containers/src/NestedActivityBar.tsx` (`@gui3/containers@0.1.0-alpha.5` in `.agent/generated/component-registry.json`, SHA-256 `f16b23024f6ba89c220bbf46c7a17b79fcd7e4a3f55018a49c85125fb6f38a30`) and `packages/gui3-containers/package.json` `test` script as passing package-playbook controls, alongside `.agent/generated/token-manifest.json` (SHA-256 `8436b1b18d44d31f5a1eea20725d59798ae5033d9e5a0273b85ba064f624021e`) and `.agent/generated/command-registry.json` (SHA-256 `791d29621723575471ab2737a9ca705729db6761b66bf03e571848f9e0630c32`).
- **Added Registry Entries**: None.

## Verification Proof:

- **Pre-Fix Defect Reproduction on Clean Disposable Copy of Parent `4f47d3a7872230fdb55c1ffc29e5dae421fce48a`** (`tree 055674e6df9c4d505fac27b584cdbc6ad3526d5a`, appending each line to `packages/gui3-containers/AGENTS.md`, running `node tools/consistency/check-guidelines.mjs`, and restoring `packages/gui3-containers/AGENTS.md` between cases):
  - Appended `[recipe](src/NestedActivityBar.tsx)` -> `node tools/consistency/check-guidelines.mjs` -> `exit 0` (`Guideline structure, rule ownership and routed references passed.`).
  - Appended `[recipe](src/DoesNotExist-0010.tsx)` -> `node tools/consistency/check-guidelines.mjs` -> `exit 0` (**reproduced F1 defect**: missing package-relative path silently accepted).
  - Appended `` `npm run test` `` -> `node tools/consistency/check-guidelines.mjs` -> `exit 0` (`Guideline structure, rule ownership and routed references passed.`).
  - Appended `` `npm run verify:nonexistent-0010` `` -> `node tools/consistency/check-guidelines.mjs` -> `exit 0` (**reproduced F1 defect**: nonexistent package/root script silently accepted).

- **Post-Fix Four Acceptance Controls on Disposable Copy of Repair Commit `9211088feec272a5383b0157c2b2ba9f5d6deee8`** (`tree a86e0d1e3a6893fb5876123e75b0172c9fbf8757`, restoring `packages/gui3-containers/AGENTS.md` to its exact SHA-256 between cases):

| Appended to `packages/gui3-containers/AGENTS.md` | Command | Observed exit | Concrete observation |
|---|---|---:|---|
| `[recipe](src/NestedActivityBar.tsx)` | `node tools/consistency/check-guidelines.mjs` | `0` | `Guideline structure, rule ownership and routed references passed.` |
| `[recipe](src/DoesNotExist-0010.tsx)` | `node tools/consistency/check-guidelines.mjs` | `1` | `packages/gui3-containers/AGENTS.md:9 [path] Missing repository target src/DoesNotExist-0010.tsx. Hint: Fix the path or create the referenced file inside the repository ([OUT-04]).` |
| `` `npm run test` `` | `node tools/consistency/check-guidelines.mjs` | `0` | `Guideline structure, rule ownership and routed references passed.` |
| `` `npm run verify:nonexistent-0010` `` | `node tools/consistency/check-guidelines.mjs` | `1` | `packages/gui3-containers/AGENTS.md:9 [command] Undefined package script verify:nonexistent-0010 in packages/gui3-containers/package.json (or root package.json). Hint: Define "verify:nonexistent-0010" under "scripts" in packages/gui3-containers/package.json or update the documented command.` |

- **Aggregate Gate, Hooks, Double Registry Build, UI Gate & Patch Replay on Commit `9211088feec272a5383b0157c2b2ba9f5d6deee8`** (`Node.js v18.20.4`, `npm 9.2.0`, `git 2.39.5`, `Python 3.11.2`, headless `Chromium 156.0.8078.73`, local offline container):
  - `sh .githooks/pre-commit` (on 4 staged files) -> `exit 0` (`Fast consistency suite (staged (4 file(s))) passed in 188ms.`).
  - `sh .githooks/pre-push` -> `exit 0` (`Registry check passed (3 catalogs, 0 updated)` + `Fast consistency suite (repository) passed in 338ms.`).
  - `npm run registry:build && npm run registry:build && npm run registry:check && git diff --exit-code -- .agent/generated` -> `exit 0` (`3 catalogs, 0 updated` on both passes; `0` changed bytes).
  - `npm run verify:fast` -> `exit 0` (`Fast consistency suite (repository) passed in 359ms.`).
  - `npm run verify:ui` -> `exit 0` (`2,968ms`, `Chrome/156.0.8078.73`: N07 Workspace/Search state preserved + Escape focus returned to `"Choose Workspace view"`, 5 async states passed including retry, stale row retention, and numeric ID `0`, `0` a11y violations across `40` interactive nodes, `0` repeat-render pixel drift).
  - `npm run audit:debt` -> `exit 0` (`constitution=47/149 lines, catalogPackages=13, trackedOverrides=0, unapprovedSuppressions=0`).
  - `git apply --check --whitespace=error 0010-02-f1-package-guide-references.patch && git am --committer-date-is-author-date 0010-02-f1-package-guide-references.patch` (clean detached checkout at `4f47d3a7872230fdb55c1ffc29e5dae421fce48a`) -> `exit 0` (`0` whitespace warnings; reproduced exact commit `9211088feec272a5383b0157c2b2ba9f5d6deee8` and tree `a86e0d1e3a6893fb5876123e75b0172c9fbf8757`).
  - `npm run verify:all -- --base release/repo-2026-12-01-r5` -> `exit 0` (`42/42` consistency and repository regressions passed + `12/12` release-checker regressions passed = `54/54` tests green, `0` failed; `All applicable consistency gates passed.`).
  - `npm run verify:handoff -- --file 0010-02-f1-repair-handoff.md` -> `exit 0` (substantive four-heading `[OUT-02]` validation passed).

## Overrides / Gaps / Follow-ups:

- **Active `@consistency-override` Directives Added**: None (`0` active overrides in repository).
- **Scope or Policy Changes**: None.
- **Open Gaps & Assigned Owners**:
  - `[GAP: Hosted GitHub Actions runner execution for consistency-gate.yml, weekly-ratchet-audit.yml, and check.yml | Executor 04 (GPT Sol 6.2) / repository CI maintainer | Observing live hosted pull_request, merge_group, and schedule runs beyond local offline execution]`
  - `[GAP: Native Code-OSS Electron host verification (ICommandService shortcut registration and AuxiliaryWindow OS focus transfer) | Host workbench integration owner / N13 (@gui3/qa) & N05 (@gui3/ux-core) | Native desktop workbench confirmation beyond headless Chromium DOM/CDP fixtures]`
  - `[GAP: Repository-wide external IPC/wire runtime schema (e.g., Zod contract) | Coordinating Planner (Codex) & wire-boundary package owner | Enforcing [OUT-01] runtime schema derivation if new external IPC boundaries are added]`
- **Follow-ups for Executor 04 & Executor 03**:
  - Executor 04: Replay [0010-02-f1-package-guide-references.patch](https://drive.google.com/file/d/1rp8gsTGRGcxUAsAPFXFtVzQ-uLhnf8wA/view?usp=drivesdk) onto `4f47d3a7872230fdb55c1ffc29e5dae421fce48a`, include the 10 referenced package files listed above in `candidate.json` `focusedPaths`, rerun all four package-playbook controls plus `npm run verify:all -- --base release/repo-2026-12-01-r5`, and freeze the replacement F2 review kit.
  - Executor 03: Verify the replacement F2 review kit SHA-256 and confirm all four package-playbook controls alongside the full consistency and Chromium gates in a temporary copy.
