# GUI3 Iteration 0015 — Executor 01 Handoff Receipt (`01-shell-handoff.md`)

- **From**: Executor 01 · Gemini Carbon A (`N07 shell and responsive workspace`)
- **To**: Executor 04 · GPT Sol 6.2 (`Offline packaging, compatibility and integration`, [Executor 04 Assignment](https://docs.google.com/document/d/1ciQlOx6Q8byArgAhVKERqiboQ_KZyQ2Vs-hKbkozibs/edit), [`04 output` Folder](https://drive.google.com/drive/folders/1EUz8lYiW-r8EQNtEpfjEhiRWscARvwye)) and Iteration 0015 Planner
- **Assignment & Governance**: [Executor 01 Assignment](https://docs.google.com/document/d/1LTNKIUTTAym5Jii5GqiuBv9v_n8AO--BzgdhkEqlWBY/edit) · [Iteration 0015 Blueprint](https://docs.google.com/document/d/19jPej14a-Fi-eiM7rHxqrsn5gmlOQmbJsbvxqXKG4Rw/edit) · [GUI3 Development Router v7](https://docs.google.com/document/d/1NVF5VtJ6WIXInSWaYUb7HXedQMyip4MaxQlMG3O0ZPA/edit) · [GUI3 Coverage Standard (`GOV-COV-001`)](https://docs.google.com/document/d/15W0xZJAdKRI3ohNMtbQ9pHqaV8rgDQzNDCRajaBQw18/edit#heading=h.hv5lyv6szre2)
- **Target Standalone Dev Package**: `@gui3/atlas-framework@0.1.0-alpha.2` ([`Dev/gui3-atlas-framework`](https://drive.google.com/drive/folders/1Sysi_FOVacRO1Zgw2tesLqZ-PJK9G2mV))
- **Output Folder**: [`01 output`](https://drive.google.com/drive/folders/1QIrf28Xp329-4FBYTTsIaBD8aQKt1FG1) (`1QIrf28Xp329-4FBYTTsIaBD8aQKt1FG1`)

---

## 1. input revisions

| Artifact / Pin | Source Link | Identifier / Version | Bytes | SHA-256 / Git Revision |
| --- | --- | --- | ---: | --- |
| Released source base (`r5`) | [`r5` Transport Parts](https://drive.google.com/drive/folders/1zYV05qOSK7X5M8ZAjluDVmWpYITCIcnG) | `release/repo-2026-12-01-r5` | `22,312,256` (`gui3-r5.bundle`) | Bundle SHA-256 `e7461b1b288b17b6f9ca171fa715b7a1de8dade3a0a621f80a0253f165b72d32`; commit `6db2fa4720dd21761ae8a3631e52c732efa4282a`; tree `a388390d65d9bb4f3720c91554321b701d8497e8` |
| Iteration 0015 Start kit | [GUI3-Iteration-0015-Atlas-Design-Review.zip](https://drive.google.com/file/d/1frjewKgwhA3DvSb92BhqGq1cxImqVCp2/view) | `1frjewKgwhA3DvSb92BhqGq1cxImqVCp2` | `6,697,448` | `8bd64e6225c5850161a7f655399bae2e21b5108792dcb85513d721d34e46c831` (`41/41` members verified) |
| Start kit offline preview | [Atlas-0015-Offline-Preview.html](https://drive.google.com/file/d/1ojo4P3XSVr9D_5jGnLEIAEVq81k5lnE7/view) | `START-HERE.html` | `1,121,315` | `403eaf77d6944891051d8496adf7e1e0ad3b7e47a3a3b92902eebd5a21f8536d` |
| Packed `@gui3/atlas-framework` base | [Atlas `0.1.0-alpha.1` Installer](https://drive.google.com/file/d/1xTAKqctanHyoJ7ZM1Di1NH7ezofDxF8J/view) · [Atlas Dev Kit](https://drive.google.com/file/d/1xqbS0mVBGP9XjSviCNWNEQN1afRnEWxU/view) | `@gui3/atlas-framework@0.1.0-alpha.1` | `128,165` / `979,445` | `586562476e5bc697260705d6d72266336146de9b8f0f2bba7ca4419ea925950c` / `49fbc71a16e6ec5a9bf679b43600e8d4f3dc13270d98ea8ea427b260d8775431` |
| Atlas implementation plan | [gui3-atlas-framework-implementation-plan.md](https://drive.google.com/file/d/1ox3QVi5HCEgje2gcuyU32CPhlO80lgnj/view) | `1ox3QVi5HCEgje2gcuyU32CPhlO80lgnj` | `3,179` | `e43ba93fc19539ec5a81da07334892045e782f1510e8be33c17616cccaf73dad` |
| N07 standalone container package | [gui3-containers-0.1.0-alpha.5.tgz](https://drive.google.com/file/d/1IbQZsjtkGsZ5HDi7Y96u7pXhsIwHcuqX/view) | `@gui3/containers@0.1.0-alpha.5` | `24,793` | `634a9cb25eadbf68e1514e3e6b65294551e8448a45bafe28279d4b0b1fc8f926` |
| N07 scenario Atlas | [GUI3-N07-Container-Atlas-0.1.0-alpha.5.zip](https://drive.google.com/file/d/1gw0AEqlG6mrgJ_8cTwe_S___QmwfjYW0/view) | `1gw0AEqlG6mrgJ_8cTwe_S___QmwfjYW0` | `316,897` | `cca81e5d9941d3b7bd9d6ff1c572700dcc15a3b2fe23ba456303ca871cdd1601` |
| Shared-workbench compatibility record | [Host Compatibility Guide (`0.1.0-alpha.3`)](https://docs.google.com/document/d/15Y2MdYrcn6K8FDBHLEnp6x3b7TnjsTLpCs86z8kAnjs/edit) | `@gui3/containers@0.1.0-alpha.3` (shared hosts) | `17,997` (tarball in `r5`) | `fe1a778ce27bfb9671024c8198c234ab943d6e3fd535aed3ca961522826d148e` |
| Code-OSS container reference | [ui-container-atlas-v0.8.1.html](https://drive.google.com/file/d/1HmmbaVa-dN9b-NfckbrkApLr5VbgpWYk/view) | `0.8.1` (`1HmmbaVa-dN9b-NfckbrkApLr5VbgpWYk`) | `2,111,651` | `3924612967574a283333b9fa8f2eb8d80def07be1791741cf8127ab4cfaf5288` |
| GUI3 Icon Atlas `6.5.2` | [Icon Source ZIP](https://drive.google.com/file/d/11h-pIQIbJJVbdiSzL6-D4XBZj3A5ENzs/view) · [Icon Font ZIP](https://drive.google.com/file/d/1681goTfVfPbeIB-0RGF_6uuCmYMHBGyP/view) | `6.5.2` | `1,779,844` / `1,058,689` | `ab82c6d293929e6c7fb98e09da33ed60c6c24c0d71b7993b62f4b05a1a4b8b63` / `841f83194c7e7db17c3b7955488a2161dd763babe4756763d5ac7bca65f61cc2` |
| Maturity & governance pins | [`r5` Packages](https://drive.google.com/drive/folders/1zYV05qOSK7X5M8ZAjluDVmWpYITCIcnG) · [Iteration 0014 Replay](https://drive.google.com/file/d/161EdTnL7zfKZbzWfM7M0HKCLfszugJ99/view) | `@gui3/standards@0.4.1`, `@gui3/tokens@0.4.0`, `@gui3/ux-core@0.1.0`, `@gui3/primitives@0.1.0-alpha.2`, `@gui3/lint@0.1.0`; frozen `v1.1.0` coverage catalog | — | Catalog commit `a39a7a6561cba074f4f510c468a856d6ecd0b3e0` |

---

## 2. observed results

### 2.1 Filed Deliverables in `01 output`

All Executor 01 deliverables are filed in [`01 output`](https://drive.google.com/drive/folders/1QIrf28Xp329-4FBYTTsIaBD8aQKt1FG1) (`1QIrf28Xp329-4FBYTTsIaBD8aQKt1FG1`):

| Deliverable | Immutable Drive URL | Drive File ID | Bytes | SHA-256 Digest |
| --- | --- | --- | ---: | --- |
| `shell-preflight.md` | [shell-preflight.md](https://drive.google.com/file/d/1r4aXo-hM0_0M1bAi2o02wYfJaGJrDOy_/view) | `1r4aXo-hM0_0M1bAi2o02wYfJaGJrDOy_` | `11,489` | `5398a77e8092a36476ba3c7c2607e164c2018ad346f1f6196131b89b49194f0d` |
| `atlas-0015-shell-fixture.html` | [atlas-0015-shell-fixture.html](https://drive.google.com/file/d/1tT1wqK68CsUiE7NgdPdGeuf6GnGMiGkp/view) | `1tT1wqK68CsUiE7NgdPdGeuf6GnGMiGkp` | `1,142,517` | `286c0fcef59950d707ca6fd441bb16821ca9190c56c7f97310dd7d3cad0c734b` |
| `shell-1440px.png` | [shell-1440px.png](https://drive.google.com/file/d/1eovSmR-IDifWeoJMJ9PGNw2dTwS3ZkzO/view) | `1eovSmR-IDifWeoJMJ9PGNw2dTwS3ZkzO` | `141,433` | `326274bcf1d6c617eab4f2f6dc4c269c6ced773c0782209b3da4cc31a90ac2d9` |
| `shell-960px.png` | [shell-960px.png](https://drive.google.com/file/d/1waVAOjbQtPglTUbTs8Ddj3rV7LXrktzW/view) | `1waVAOjbQtPglTUbTs8Ddj3rV7LXrktzW` | `152,681` | `636d701211f76617c2590ec853bc68c3d571e928dd0ae8587be2e9561a842d8e` |
| `shell-320px.png` | [shell-320px.png](https://drive.google.com/file/d/1Z_ZS0BRSIDLkMcZxCqGFqGGFTxx_vmPo/view) | `1Z_ZS0BRSIDLkMcZxCqGFqGGFTxx_vmPo` | `71,803` | `ed9f6d471350f42d3662a023e65e8b034fb56f8ef65b31a099c3199bbfc8ba05` |
| `01-shell.patch` | [01-shell.patch](https://drive.google.com/file/d/1znVVB7Y3EEV5Bc4_g2JJ8AofT0-mWBj4/view) | `1znVVB7Y3EEV5Bc4_g2JJ8AofT0-mWBj4` | `50,681` | `7c689bab1bd7e47aba28ebf3e878cdb3ef7cc141d5f2cac16b4dbc71a268d34a` |
| `01-shell-handoff.md` | Filed in [`01 output`](https://drive.google.com/drive/folders/1QIrf28Xp329-4FBYTTsIaBD8aQKt1FG1) | Self-receipt (`01-shell-handoff.md`) | See Drive metadata | UTF-8 raw Markdown receipt |

### 2.2 Owned Changed Paths in `[01-shell.patch](https://drive.google.com/file/d/1znVVB7Y3EEV5Bc4_g2JJ8AofT0-mWBj4/view)`

`01-shell.patch` is generated strictly against `r5` commit `6db2fa4720dd21761ae8a3631e52c732efa4282a` and adds **only** new files inside Executor 01's owned directories (`packages/gui3-atlas-framework/src/shell/` and `packages/gui3-atlas-framework/test/shell/`), maintaining 100% disjointness from Executor 02 (`src/state-browser/`, `src/atlas-icons/`, `test/state-browser/`) and Executor 04 (existing package entry files):

| Repository Path | Change | Bytes | SHA-256 Digest |
| --- | --- | ---: | --- |
| `packages/gui3-atlas-framework/src/shell/AtlasShell.tsx` | Added | `10,103` | `b5e7b068b137fd185d33b3370349f993b8d0234196c84a0726b04bcac4e70199` |
| `packages/gui3-atlas-framework/src/shell/shell-state.ts` | Added | `8,927` | `db90dcacdf4f3b43cb3cd32db061b38161133ab06ccca26a905ae2d5f30813c8` |
| `packages/gui3-atlas-framework/src/shell/shell.css` | Added | `7,926` | `af638c36b1ab28160c3b7fd4b523a3b457f514a0b70861ed5dff0093d1b98498` |
| `packages/gui3-atlas-framework/src/shell/types.ts` | Added | `4,056` | `349893ec71c16dee0652fb0b46e673dfc84d245e6a04cfc1cac425805eac5c4f` |
| `packages/gui3-atlas-framework/src/shell/index.ts` | Added | `605` | `4413587fcb82e0889ac165e79c146810bdae8e350e699b2edfd5a0a3d989f31a` |
| `packages/gui3-atlas-framework/test/shell/shell-state.test.mjs` | Added | `10,975` | `0e6e1001535f03f97f7c79eb12fcfe4045f407fb32e115e6618f3a1c577b8100` |
| `packages/gui3-atlas-framework/test/shell/shell-browser-check.mjs` | Added | `4,844` | `3e751895c4b4642b083ae01845286f5181196111fc58ba102e4a7be2a0f4c433` |

### 2.3 Exact Commands Executed & Exit Codes

| Step | Exact Command | Exit Code | Key Observed Output |
| --- | --- | ---: | --- |
| Start kit SHA-256 | `sha256sum GUI3-Iteration-0015-Atlas-Design-Review.zip` | `0` | `8bd64e6225c5850161a7f655399bae2e21b5108792dcb85513d721d34e46c831` (`6,697,448` B) |
| Start kit member check | `node verify-members.mjs` | `0` | `41 package members matched bytes and SHA-256.` |
| Offline install | `npm ci --offline --cache ./empty-npm-cache --ignore-scripts --no-audit --no-fund` | `0` | Offline install from cached tarballs succeeded with zero network access |
| Start kit offline rebuild | `npm run build` | `0` | Reproduced `START-HERE.html` (`1,121,315` B, SHA-256 `403eaf77d6944891051d8496adf7e1e0ad3b7e47a3a3b92902eebd5a21f8536d`) |
| `r5` bundle reassembly | `node reassemble-r5.mjs` | `0` | `gui3-r5.bundle` (`22,312,256` B, SHA-256 `e7461b1b288b17b6f9ca171fa715b7a1de8dade3a0a621f80a0253f165b72d32`) |
| Clean `r5` patch check & apply | `git checkout 6db2fa4720dd21761ae8a3631e52c732efa4282a && git apply --check 01-shell.patch && git apply 01-shell.patch` | `0` | Clean apply onto exact `r5` commit `6db2fa4720dd21761ae8a3631e52c732efa4282a` (`tree a388390d65d9bb4f3720c91554321b701d8497e8`) |
| Repository workflow check | `node tools/repository/package-workflow.mjs check` | `0` | `Checked 13 package identities, release pins, GUI3 peer ranges, public exports and source producers.` |
| Unit, SSR, fault & token/CSS lint tests | `GUI3_SHELL_RESOLVER_DIR=<start-kit> node --test packages/gui3-atlas-framework/test/shell/shell-state.test.mjs` | `0` | `5/5` tests passed (`A15-SHELL`, `A15-FOCUS`, positive pass + deliberate fault controls, `LNT-REQ-001/003` token registry & zero-`px`/hex validation) |
| Deterministic shell fixture double-build | `node build-shell-fixture.mjs && sha256sum ../output/atlas-0015-shell-fixture.html` (×2) | `0` | Both builds produced `1,142,517` B, SHA-256 `286c0fcef59950d707ca6fd441bb16821ca9190c56c7f97310dd7d3cad0c734b` |
| Headless Chromium `156` verification & screenshots | `python3 verify-and-capture-shell.py` | `0` | `ALL CHROMIUM 156 A15-SHELL & A15-FOCUS CHECKS PASSED!` across `light`/`dark`/`hc-light`/`hc-dark`, regular (`48/48/24`) & compact (`36/28/16`) & `host` (`0`) rails, `--vscode-*` overrides, N07 roving/pin/chooser `Escape`, all `11` routes, live/TSX draft survival (`C4`/`A5`) across parent layout switches, and `1440`/`960`/`320` CSS-px captures |

### 2.4 Runtime Environment & Telemetry

- **Execution environment**: `Linux x86_64`, `Node.js v18.20.4`, `npm 9.2.0`, `Python 3.11`, headless `Chromium 156.0.8078.73` (`deviceScaleFactor: 1`), outbound network disabled.
- **Provider & cache telemetry**: `unmeasured` (token/provider cache hit counters are not exposed inside the execution environment).

### 2.5 `GOV-COV-001` Case Registrations (`A15-SHELL`, `A15-FOCUS`)

Per [GUI3 Coverage Standard (`GOV-COV-001`)](https://docs.google.com/document/d/15W0xZJAdKRI3ohNMtbQ9pHqaV8rgDQzNDCRajaBQw18/edit#heading=h.hv5lyv6szre2) against frozen `v1.1.0` coverage catalog (`a39a7a6561cba074f4f510c468a856d6ecd0b3e0`):

| Case ID | Action | Owner | Consumer | Reviewer / Integrator | Mapped `v1.1.0` Rules | Positive Pass & Deliberate Fault Controls | Expected Result | Tested Revision |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| `A15-SHELL` | `added` | Executor 01 · Gemini Carbon A | `@gui3/atlas-framework@0.1.0-alpha.2` | Reviewer: Executor 03 · Integrator: Executor 04 | `LAY-REQ-001`, `LAY-REQ-002`, `TOK-REQ-001`, `TOK-REQ-002`, `LNT-REQ-001`, `LNT-REQ-003` | **Positive**: Composes `AtlasFrame` + N07 `NestedActivityBar` with 1 vertical rail (`48/48/24` regular, `36/28/16` compact, `0` nodes in `primaryRail="host"`), horizontal child bar inside sidebar retaining `activeViewByGroup` & `pinnedViewIdsByGroup` across group switches, `--vscode-*` overrides, zero horizontal overflow at `1440`/`960`/`320` CSS px, and mounted child draft (`C4`) preserved across `layout` changes (`beside-then-after` ↔ `stacked` ↔ `inspector-hidden`) without editing child source. **Deliberate faults**: Bogus `groupId`/`viewId` in `findTarget` or `activityState` recovers cleanly without dropping valid group views/pins (`shell-state.test.mjs` test 2); CSS token/unit fault detector catches injected raw `px` and unregistered `--gui3-*` tokens (`shell-state.test.mjs` test 5). | All `A15-SHELL` unit, SSR, CSS/token, and `1440`/`960`/`320` browser layout assertions pass with `0` page overflow and preserved specimen state. | `6db2fa4720dd21761ae8a3631e52c732efa4282a` + `01-shell.patch` (`7c689bab1bd7e47aba28ebf3e878cdb3ef7cc141d5f2cac16b4dbc71a268d34a`) |
| `A15-FOCUS` | `added` | Executor 01 · Gemini Carbon A | `@gui3/atlas-framework@0.1.0-alpha.2` | Reviewer: Executor 03 · Integrator: Executor 04 | `KBD-REQ-001`, `KBD-REQ-002`, `OVR-REQ-001`, `VIS-REQ-002` | **Positive**: `ArrowUp`/`ArrowDown` roves vertical primary rail; `ArrowLeft`/`ArrowRight` roves horizontal child strip; overflow button opens `role="dialog"` chooser and `Escape` returns focus to overflow button; at `320px`, `Find state` opens narrow explorer + focuses searchbox, `Escape` dismisses narrow explorer and restores `:focus-visible` to `Find state`, and DOM/visual reading order keeps `editor` before `inspector`. **Deliberate faults**: `Escape` pressed inside an open child chooser `role="dialog"` (`targetInsideDialogOrPopover: true`), outside the sidebar (`targetInsideSidebar: false`, e.g. `FocusCase` confirmation modal), or with `defaultPrevented: true` is rejected from prematurely closing the narrow explorer (`shell-state.test.mjs` test 3 & Chromium narrow chooser test). | Layered `Escape` closes only the innermost active surface and restores visible `:focus-visible` outline to the exact invoking trigger (`overflow` button, `Clear completed runs`, or `Find state`). | `6db2fa4720dd21761ae8a3631e52c732efa4282a` + `01-shell.patch` (`7c689bab1bd7e47aba28ebf3e878cdb3ef7cc141d5f2cac16b4dbc71a268d34a`) |

### 2.6 Named Slot Contract & Proposed Entry-File Changes for Executor 04

#### Named Slots Provided by `AtlasShell` (`packages/gui3-atlas-framework/src/shell/AtlasShell.tsx`)

1. **`explorer`** (`ReactNode | ((ctx: AtlasShellExplorerContext) => ReactNode)` — rendered inside `[data-slot="explorer"]` below the N07 horizontal child strip):
   - Receives `{ group, view, narrowExplorerOpen, closeNarrowExplorer }` so Executor 02's `StateBrowser` can render the active group/view (`all`, `cases`, `sources`, `pinned`, `recent`) and call `closeNarrowExplorer()` when a state/file is chosen on narrow viewports.
   - Pair `findTarget={{ groupId: "conventions", viewId: "all" }}` and `onFindOpen={() => searchInputRef.current?.focus()}` so `Find state` routes to the search view and focuses Executor 02's search input after DOM commit.
2. **`editor`** (`ReactNode` — rendered inside `[data-slot="editor"]` as the primary `1fr` workspace column):
   - Hosts the live specimen / `TSX source` switch, untouched child specimen (`RegisterCase`, `FocusCase`, `TrackSettings`), and state review instructions. Always precedes `inspector` in DOM and narrow reading order.
3. **`inspector`** (`ReactNode` — rendered inside `[data-slot="inspector"]` when `inspector != null` and `layout !== "inspector-hidden"`):
   - Renders beside `editor` (`280px`) above `62.5em` (`1000px`) in `layout="beside-then-after"`, and stacks after `editor` at `<= 1000px` (`960px`, `320px`) or when `layout="stacked"`.
4. **Icon & Host Hooks**:
   - `findIcon`, `closeExplorerIcon`, `statusIcon`, and `groups[*].icon` / `views[*].icon` accept Executor 02's GUI3 Icon Atlas `6.5.2` React nodes directly (falling back to `@gui3/ux-core/icons` `<Icon>` when omitted).
   - `primaryRail="host"` suppresses the shell's primary rail when embedded inside a host workbench that already renders the rail.

#### Proposed Changes to Executor 04's Owned Entry Files

`packages/gui3-atlas-framework/src/AtlasFrame.tsx` already supports `bodyClassName` in `r5` and needs **no changes**. Proposed diffs for the remaining entry files:

1. **`packages/gui3-atlas-framework/src/index.ts`**:
   ```diff
   --- a/packages/gui3-atlas-framework/src/index.ts
   +++ b/packages/gui3-atlas-framework/src/index.ts
   @@ -5,3 +5,19 @@ export {
      type AtlasState,
      type ConventionAtlasProps,
    } from "./ConventionAtlas.js";
   +export {
   +  AtlasShell,
   +  CODE_OSS_REGION_TRACE,
   +  DEFAULT_ATLAS_THEME_OPTIONS,
   +  applyFindTargetToActivities,
   +  normalizeShellActivities,
   +  resolveInitialShellActivities,
   +  shouldDismissNarrowExplorerOnKey,
   +  type AtlasChromeSize,
   +  type AtlasPrimaryRailMode,
   +  type AtlasShellCommand,
   +  type AtlasShellExplorerContext,
   +  type AtlasShellFindTarget,
   +  type AtlasShellLayout,
   +  type AtlasShellProps,
   +  type AtlasThemeOption,
   +  type CodeOssRegionTraceEntry,
   +} from "./shell/index.js";
   ```
2. **`packages/gui3-atlas-framework/src/styles.css`**:
   ```diff
   --- a/packages/gui3-atlas-framework/src/styles.css
   +++ b/packages/gui3-atlas-framework/src/styles.css
   @@ -1,3 +1,5 @@
   +@import "./shell/shell.css";
   +
    .gui3-root.g3af-frame {
   ```
   *(Consumer bundles or offline fixtures must also load `@gui3/tokens/tokens.css`, `@gui3/primitives/styles.css`, and `@gui3/containers/styles.css` before `@gui3/atlas-framework/styles.css`.)*
3. **`packages/gui3-atlas-framework/package.json`**:
   - Bump `"version"` to `"0.1.0-alpha.2"`.
   - Add `"./shell": { "types": "./dist/shell/index.d.ts", "import": "./dist/shell/index.js" }` and `"./shell/styles.css": "./src/shell/shell.css"` to `"exports"`.
   - Add `"@gui3/containers": "0.1.0-alpha.5"` and `"@gui3/primitives": "0.1.0-alpha.2"` to `"peerDependencies"` (and matching local vendor tarballs to `"devDependencies"`).
   - Append `node --test test/shell/shell-state.test.mjs` to `"scripts.test"`.
4. **`packages/gui3-atlas-framework/registry/atlas-framework.registry.json`**:
   - Bump `"version"` to `"0.1.0-alpha.2"`, add `"containers": "0.1.0-alpha.5"` and `"primitives": "0.1.0-alpha.2"` under `"pinSource"`, and register `{ "name": "AtlasShell", "entry": ".", "kind": "component", "slots": ["explorer", "editor", "inspector", "titlebar", "statusbar", "titleActions"] }` under `"entries"`.

---

## 3. open gates

1. **Owner Phase 0 Outer-Layout Confirmation**: Per [Iteration 0015 Blueprint](https://docs.google.com/document/d/19jPej14a-Fi-eiM7rHxqrsn5gmlOQmbJsbvxqXKG4Rw/edit), owner confirmation of the Phase 0 `A–F` outer arrangement unlocks final production layout detail in Executor 04's join step (`AtlasShell` defaults to `layout="beside-then-after"` and already supports `"stacked"` and `"inspector-hidden"` via prop without source edits).
2. **Executor 02 Patch & Executor 03 Review**: Executor 04's join step awaits Executor 02's disjoint patch (`src/state-browser/`, `src/atlas-icons/`, `test/state-browser/`) and Executor 03's independent review findings.
3. **Second Browser Engine (`Firefox`) & `Node 24 LTS` Gate (`QA-REQ-004`)**: This sandbox VM provides `Node.js v18.20.4` and headless `Chromium 156.0.8078.73` (no `Firefox` binary installed). `packages/gui3-atlas-framework/test/shell/shell-browser-check.mjs` is authored for both `chromium` and `firefox` (`FIREFOX_BIN`) so Executor 04 can execute the second-engine and `Node 24 LTS` pass during final candidate verification.
4. **Standalone vs Shared-Workbench Container Pin**: `@gui3/atlas-framework@0.1.0-alpha.2` remains a standalone Dev candidate in [`Dev/gui3-atlas-framework`](https://drive.google.com/drive/folders/1Sysi_FOVacRO1Zgw2tesLqZ-PJK9G2mV) pinned to `@gui3/containers@0.1.0-alpha.5`; shared workbench hosts (`Charts`, `Tree`, `Table`, `Forms`) continue on `@gui3/containers@0.1.0-alpha.3` per the [Host Compatibility Guide](https://docs.google.com/document/d/15Y2MdYrcn6K8FDBHLEnp6x3b7TnjsTLpCs86z8kAnjs/edit) until coordinated host migration.

---

## 4. next action

1. **Planner / Owner**: Review [`shell-preflight.md`](https://drive.google.com/file/d/1r4aXo-hM0_0M1bAi2o02wYfJaGJrDOy_/view), [`atlas-0015-shell-fixture.html`](https://drive.google.com/file/d/1tT1wqK68CsUiE7NgdPdGeuf6GnGMiGkp/view), and the `1440`/`960`/`320` CSS-px captures ([`shell-1440px.png`](https://drive.google.com/file/d/1eovSmR-IDifWeoJMJ9PGNw2dTwS3ZkzO/view), [`shell-960px.png`](https://drive.google.com/file/d/1waVAOjbQtPglTUbTs8Ddj3rV7LXrktzW/view), [`shell-320px.png`](https://drive.google.com/file/d/1Z_ZS0BRSIDLkMcZxCqGFqGGFTxx_vmPo/view)) and confirm whether `layout="beside-then-after"` remains the Phase 0 production default for Executor 04.
2. **Executor 04 (`GPT Sol 6.2`)**:
   - Download [`01-shell.patch`](https://drive.google.com/file/d/1znVVB7Y3EEV5Bc4_g2JJ8AofT0-mWBj4/view) (`50,681` B, SHA-256 `7c689bab1bd7e47aba28ebf3e878cdb3ef7cc141d5f2cac16b4dbc71a268d34a`), verify its SHA-256 digest, and `git apply` onto `r5` commit `6db2fa4720dd21761ae8a3631e52c732efa4282a` alongside Executor 02's patch.
   - Apply the entry-file exports/styles/dependency updates in Section 2.6, mount Executor 02's `StateBrowser` and `6.5.2` icons into `AtlasShell`'s `explorer`, `editor`, and `inspector` slots, run `node --test`, `gui3-lint`, and `test/shell/shell-browser-check.mjs` across `Chromium` + `Firefox` on `Node 24 LTS`, and package `@gui3/atlas-framework@0.1.0-alpha.2` for [`Dev/gui3-atlas-framework`](https://drive.google.com/drive/folders/1Sysi_FOVacRO1Zgw2tesLqZ-PJK9G2mV).
