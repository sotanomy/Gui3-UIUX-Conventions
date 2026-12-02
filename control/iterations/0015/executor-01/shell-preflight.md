# GUI3 Iteration 0015 — Executor 01 First-Delivery Preflight (`shell-preflight.md`)

- **From**: Executor 01 · Gemini Carbon A (`N07 shell and responsive workspace`)
- **To**: Iteration 0015 Planner & Executor 04 · GPT Sol 6.2 ([Executor 04 Assignment](https://docs.google.com/document/d/1ciQlOx6Q8byArgAhVKERqiboQ_KZyQ2Vs-hKbkozibs/edit), [`04 output` Folder](https://drive.google.com/drive/folders/1EUz8lYiW-r8EQNtEpfjEhiRWscARvwye))
- **Assignment & Governance**: [Executor 01 Assignment](https://docs.google.com/document/d/1LTNKIUTTAym5Jii5GqiuBv9v_n8AO--BzgdhkEqlWBY/edit) · [Iteration 0015 Blueprint](https://docs.google.com/document/d/19jPej14a-Fi-eiM7rHxqrsn5gmlOQmbJsbvxqXKG4Rw/edit) · [GUI3 Development Router v7](https://docs.google.com/document/d/1NVF5VtJ6WIXInSWaYUb7HXedQMyip4MaxQlMG3O0ZPA/edit) · [GUI3 Coverage Standard (`GOV-COV-001`)](https://docs.google.com/document/d/15W0xZJAdKRI3ohNMtbQ9pHqaV8rgDQzNDCRajaBQw18/edit#heading=h.hv5lyv6szre2)
- **Target Candidate**: `@gui3/atlas-framework@0.1.0-alpha.2` (standalone Dev candidate in [`Dev/gui3-atlas-framework`](https://drive.google.com/drive/folders/1Sysi_FOVacRO1Zgw2tesLqZ-PJK9G2mV))
- **Released Source Base**: `release/repo-2026-12-01-r5` (`commit 6db2fa4720dd21761ae8a3631e52c732efa4282a`, `tree a388390d65d9bb4f3720c91554321b701d8497e8`, reassembled from [`r5` transport parts](https://drive.google.com/drive/folders/1zYV05qOSK7X5M8ZAjluDVmWpYITCIcnG))

## 1. Preflight Checksums & Offline Reproducibility

All pinned binary inputs and offline builds were verified prior to authoring shell code:

| Input / Build Artifact | Source Link | Bytes | SHA-256 Digest | Verification Result |
| --- | --- | ---: | --- | --- |
| `GUI3-Iteration-0015-Atlas-Design-Review.zip` | [Start Kit](https://drive.google.com/file/d/1frjewKgwhA3DvSb92BhqGq1cxImqVCp2/view) | `6,697,448` | `8bd64e6225c5850161a7f655399bae2e21b5108792dcb85513d721d34e46c831` | Exact digest match; `node verify-members.mjs` passed (`41/41` package members, exit `0`) |
| Rebuilt `START-HERE.html` | [Standalone Preview Reference](https://drive.google.com/file/d/1ojo4P3XSVr9D_5jGnLEIAEVq81k5lnE7/view) | `1,121,315` | `403eaf77d6944891051d8496adf7e1e0ad3b7e47a3a3b92902eebd5a21f8536d` | Offline `npm ci --offline --ignore-scripts --no-audit --no-fund` + `npm run build` reproduced byte-identical output (exit `0`) |
| `gui3-r5.bundle` | [`r5` Transport Parts](https://drive.google.com/drive/folders/1zYV05qOSK7X5M8ZAjluDVmWpYITCIcnG) | `22,312,256` | `e7461b1b288b17b6f9ca171fa715b7a1de8dade3a0a621f80a0253f165b72d32` | Reassembled 4 parts (`exit 0`); checked out `6db2fa4720dd21761ae8a3631e52c732efa4282a`; `package-workflow.mjs check` passed across all `13` packages |
| `gui3-containers-0.1.0-alpha.5.tgz` | [N07 Package](https://drive.google.com/file/d/1IbQZsjtkGsZ5HDi7Y96u7pXhsIwHcuqX/view) | `24,793` | `634a9cb25eadbf68e1514e3e6b65294551e8448a45bafe28279d4b0b1fc8f926` | Verified standalone N07 `NestedActivityBar` export and CSS variables; shared hosts retain `0.1.0-alpha.3` per [Host Compatibility Guide](https://docs.google.com/document/d/15Y2MdYrcn6K8FDBHLEnp6x3b7TnjsTLpCs86z8kAnjs/edit) |
| `GUI3-N07-Container-Atlas-0.1.0-alpha.5.zip` | [N07 Scenario Atlas](https://drive.google.com/file/d/1gw0AEqlG6mrgJ_8cTwe_S___QmwfjYW0/view) | `316,897` | `cca81e5d9941d3b7bd9d6ff1c572700dcc15a3b2fe23ba456303ca871cdd1601` | Inspected all 7 N07 scenarios (`Nested Activity Bar` + `preview`, `panes`, `tabs`, `commands`, `layers`, `windows`) |
| `ui-container-atlas-v0.8.1.html` | [UI Container Atlas 0.8.1](https://drive.google.com/file/d/1HmmbaVa-dN9b-NfckbrkApLr5VbgpWYk/view) | `2,111,651` | `3924612967574a283333b9fa8f2eb8d80def07be1791741cf8127ab4cfaf5288` | Traced Code-OSS container IDs, geometry, and keyboard behaviors onto Regions A–F |

## 2. Code-OSS `0.8.1` & N07 `0.1.0-alpha.5` Trace to Proposed Regions A–F

Each region from `review/A-F-workspace.svg` in the [Start Kit](https://drive.google.com/file/d/1frjewKgwhA3DvSb92BhqGq1cxImqVCp2/view) is traced to [`ui-container-atlas-v0.8.1.html`](https://drive.google.com/file/d/1HmmbaVa-dN9b-NfckbrkApLr5VbgpWYk/view), `@gui3/standards@0.4.1`, `@gui3/tokens@0.4.0`, and [N07 `@gui3/containers@0.1.0-alpha.5`](https://drive.google.com/file/d/1IbQZsjtkGsZ5HDi7Y96u7pXhsIwHcuqX/view) (codified in `CODE_OSS_REGION_TRACE` inside `packages/gui3-atlas-framework/src/shell/shell-state.ts`):

| Region | Atlas Shell Surface | Code-OSS `0.8.1` Container ID(s) | `@gui3/standards@0.4.1` Geometry & Responsive Contract | `@gui3/tokens@0.4.0` & `--vscode-*` Host Overrides |
| --- | --- | --- | --- | --- |
| **A** | Top Title & Command Bar (`.g3af-titlebar` / `.g3af-shell-titlebar`) | `codeoss.quick-pick` (trigger entry), workbench titlebar chrome | `35px` (`--gui3-title-bar-height`) height; houses workspace title, keyboard-first `Find state` trigger, and `Color theme` selector (`light`, `dark`, `hc-light`, `hc-dark`) | `--gui3-surface-raised`, `--gui3-border-subtle`, `--gui3-focus-ring` (`--vscode-focusBorder`) |
| **B** | Vertical Primary Activity Bar (`NestedActivityBar` `.gui3-nested-primary`) | `codeoss.activity-bar` | Single vertical rail only: `48px` width / `48px` item / `24px` glyph in regular chrome (`--gui3-activity-bar-width`, `--gui3-activity-item-size`, `--gui3-icon-size-activity`), `36px` / `28px` / `16px` under `[data-gui3-chrome="compact"]`; `ArrowUp`/`ArrowDown`/`Home`/`End` roving; omitted (`0` DOM nodes) when `primaryRail="host"`; hidden at `<= 650px` (`40.625em`) until `Find state` opens the narrow explorer | `--gui3-activity-bar-bg` (`--vscode-activityBar-background`), `--gui3-activity-bar-fg` (`--vscode-activityBar-foreground`), `--gui3-activity-bar-active-border` (`--vscode-activityBar-activeBorder`) |
| **C** | Horizontal Child Activity Bar & Explorer Sidebar (`NestedActivityBar` `.gui3-nested-sidebar` + `[data-slot="explorer"]`) | `codeoss.primary-sidebar` | Horizontal child view strip (`35px` regular / `28px` compact via `--gui3-tab-height`) lives strictly **inside** the primary sidebar header — never as a second vertical rail. Retains `activeViewByGroup` and `pinnedViewIdsByGroup` across group switches; overflow button opens `role="dialog"` chooser with `Escape` focus return; `320px` at `> 1000px`, `224px` at `651–1000px` (`62.5em`), full-width overlay drawer at `<= 650px` (`40.625em`) | `--gui3-sidebar-bg` (`--vscode-sideBar-background`), `--gui3-sidebar-fg` (`--vscode-sideBar-foreground`), `--gui3-sidebar-border` (`--vscode-sideBar-border`) |
| **D** | Specimen Live / TSX Source Editor (`[data-slot="editor"]`) | `codeoss.editor-tabs` | Fluid `1fr` primary column preserving mounted React specimen state (`hidden` toggle between `Live specimen` and `TSX source`) and untouched child specimen implementations (`RegisterCase`, `FocusCase`, `TrackSettings`) across parent layout switches | `--gui3-editor-bg` (`--vscode-editor-background`), `--gui3-editor-fg` (`--vscode-editor-foreground`), `--gui3-tab-active-border` (`--vscode-tab-activeBorderTop`) |
| **E** | Pinned / State Inspector (`[data-slot="inspector"]`) | `codeoss.secondary-sidebar` | `280px` right column beside Region D above `1000px` (`62.5em`) in `layout="beside-then-after"`, stacking **after** Region D in DOM and visual reading order at `<= 1000px` (`960px` and `320px`) or when `layout="stacked"`, and cleanly omitted when `layout="inspector-hidden"` | `--gui3-sidebar-bg` (`--vscode-sideBar-background`), `--gui3-sidebar-border` (`--vscode-sideBar-border`) |
| **F** | Status Bar (`.g3af-statusbar` / `.g3af-shell-statusbar`) | Workbench status bar | `22px` (`--gui3-status-bar-height`) bottom bar with case/state count and `aria-live="polite"` pin/copy status feedback (`14px` status icon slot) | `--gui3-surface-raised`, `--gui3-text-muted`, `--gui3-border-subtle` |

## 3. First-Delivery Files in `01 output`

All first-delivery artifacts are filed in [`01 output`](https://drive.google.com/drive/folders/1QIrf28Xp329-4FBYTTsIaBD8aQKt1FG1):

| File | Immutable Drive Link | Drive File ID | Bytes | SHA-256 Digest |
| --- | --- | --- | ---: | --- |
| `atlas-0015-shell-fixture.html` | [atlas-0015-shell-fixture.html](https://drive.google.com/file/d/1tT1wqK68CsUiE7NgdPdGeuf6GnGMiGkp/view) | `1tT1wqK68CsUiE7NgdPdGeuf6GnGMiGkp` | `1,142,517` | `286c0fcef59950d707ca6fd441bb16821ca9190c56c7f97310dd7d3cad0c734b` |
| `shell-1440px.png` | [shell-1440px.png](https://drive.google.com/file/d/1eovSmR-IDifWeoJMJ9PGNw2dTwS3ZkzO/view) | `1eovSmR-IDifWeoJMJ9PGNw2dTwS3ZkzO` | `141,433` | `326274bcf1d6c617eab4f2f6dc4c269c6ced773c0782209b3da4cc31a90ac2d9` |
| `shell-960px.png` | [shell-960px.png](https://drive.google.com/file/d/1waVAOjbQtPglTUbTs8Ddj3rV7LXrktzW/view) | `1waVAOjbQtPglTUbTs8Ddj3rV7LXrktzW` | `152,681` | `636d701211f76617c2590ec853bc68c3d571e928dd0ae8587be2e9561a842d8e` |
| `shell-320px.png` | [shell-320px.png](https://drive.google.com/file/d/1Z_ZS0BRSIDLkMcZxCqGFqGGFTxx_vmPo/view) | `1Z_ZS0BRSIDLkMcZxCqGFqGGFTxx_vmPo` | `71,803` | `ed9f6d471350f42d3662a023e65e8b034fb56f8ef65b31a099c3199bbfc8ba05` |
| `01-shell.patch` | [01-shell.patch](https://drive.google.com/file/d/1znVVB7Y3EEV5Bc4_g2JJ8AofT0-mWBj4/view) | `1znVVB7Y3EEV5Bc4_g2JJ8AofT0-mWBj4` | `50,681` | `7c689bab1bd7e47aba28ebf3e878cdb3ef7cc141d5f2cac16b4dbc71a268d34a` |

## 4. Verified Responsive & Narrow Keyboard Behavior

Verified in headless `Chromium 156.0.8078.73` (`deviceScaleFactor: 1`, offline, zero runtime errors):

- **`1440` CSS px (`1440×900`)**: Single `48px` vertical N07 rail (`Conventions`, `Review`), `320px` sidebar with horizontal child strip (`Find a state`, `Browse cases`, `Source files`, overflow chooser), `792px` specimen editor (`Queue ready` live specimen with visible `:focus-visible` ring), and `280px` `Pinned inspector` beside the editor holding `Preserved draft` (`scrollWidth = 1440`).
- **`960` CSS px (`960×980`)**: Single `48px` vertical N07 rail + `224px` sidebar with horizontal child strip, exact `demo/FocusCase.tsx` in the `TSX source` pane, and `Pinned inspector` stacked vertically below the editor (`scrollWidth = 960`).
- **`320` CSS px (`320×920`)**: Sidebars collapse cleanly (`railHiddenW = 0`, `scrollWidth = 320`); activating `Find state` opens the `48px` rail + horizontal child strip + searchbox (`focusInSearch = true`, `scrollWidthWhenOpen = 320`), pressing `Escape` inside the open N07 child chooser closes only the chooser while keeping the narrow explorer open, and pressing `Escape` in the searchbox dismisses the narrow explorer and restores `:focus-visible` directly to `Find state` (`focusReturnedToFind = true`, `findFocusVisible = true`) while `Queue ready` precedes `Pinned inspector` (`Preserved draft`) in vertical reading order.

## 5. Phase 0 Gate & Handoff Note for Planner and Executor 04

- `AtlasShell` parameterizes the outer arrangement via `layout?: "beside-then-after" | "stacked" | "inspector-hidden"` (default `"beside-then-after"`) and `primaryRail?: "render" | "host"` (default `"render"`), allowing Executor 04 and the owner's Phase 0 layout decision to select or adjust outer arrangement without touching child specimen files or shell internals.
- Full patch integration instructions, named slot contracts (`explorer`, `editor`, `inspector`), proposed entry-file diffs, and `GOV-COV-001` registrations (`A15-SHELL`, `A15-FOCUS`) are filed alongside this preflight in `01-shell-handoff.md` inside [`01 output`](https://drive.google.com/drive/folders/1QIrf28Xp329-4FBYTTsIaBD8aQKt1FG1).
