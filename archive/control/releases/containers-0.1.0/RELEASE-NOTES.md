# GUI3 Containers 0.1.0 with UI Container Atlas 0.9.0

Component release `release/containers-v0.1.0` delivers `@gui3/containers@0.1.0` (`gui3-uiux-containers`) together with `ui-container-atlas@0.9.0` for standalone React workbenches, offline interactive evaluation, static four-theme design inspection, and reproducible offline rebuilds.

[Scoped Control decision](https://github.com/duongtu-codex/Gui3-UIUX-Conventions/blob/release/containers-v0.1.0/control/releases/containers-0.1.0/README.md) · [Independent browser qualification](https://github.com/duongtu-codex/Gui3-UIUX-Conventions/blob/release/containers-v0.1.0/dev/gui3-containers/0.1.0/README.md) · [Containers downloads](https://github.com/duongtu-codex/Gui3-UIUX-Conventions/blob/release/containers-v0.1.0/latest-standard/gui3-containers/DOWNLOADS.md) · [Atlas downloads](https://github.com/duongtu-codex/Gui3-UIUX-Conventions/blob/release/containers-v0.1.0/latest-standard/gui3-containers/gui3-ui-container-atlas/DOWNLOADS.md)

## Choose the right download

| Attachment | When to use it |
| --- | --- |
| [`gui3-containers-0.1.0.tgz`](https://github.com/duongtu-codex/Gui3-UIUX-Conventions/releases/download/release/containers-v0.1.0/gui3-containers-0.1.0.tgz) | Install `@gui3/containers@0.1.0` (`24,913` bytes, SHA-256 `f74750e32e20fdf72ff412fd1aeec472379694e0b51be5b9ea859b24a3e53243`) in a standalone React 18/19 workbench alongside `@gui3/tokens@^0.4.0`, `@gui3/ux-core@^0.1.0` and `@gui3/primitives@0.1.0-alpha.2`. |
| [`GUI3-Containers-0.1.0-runtime.zip`](https://github.com/duongtu-codex/Gui3-UIUX-Conventions/releases/download/release/containers-v0.1.0/GUI3-Containers-0.1.0-runtime.zip) | Extract and open `START-HERE.html` directly from disk (`file://`) to evaluate the capture explorer/inspector workbench, the two-level Nested Activity Bar workbench, and the single-file UI Container Atlas offline with zero setup. |
| [`GUI3-Containers-0.1.0-source.zip`](https://github.com/duongtu-codex/Gui3-UIUX-Conventions/releases/download/release/containers-v0.1.0/GUI3-Containers-0.1.0-source.zip) | Build, lint, test and pack `@gui3/containers@0.1.0` and its locked consumers completely offline using the bundled peer and lint `.tgz` tarballs (`vendor/` and `lint-toolchain/vendor/`). |
| [`GUI3-Containers-0.1.0.bundle`](https://github.com/duongtu-codex/Gui3-UIUX-Conventions/releases/download/release/containers-v0.1.0/GUI3-Containers-0.1.0.bundle) | Clone the complete repository history offline (`git clone GUI3-Containers-0.1.0.bundle gui3-uiux-conventions`) at the exact commit tagged by `release/containers-v0.1.0`. |
| [`ui-container-atlas-v0.9.0.html`](https://github.com/duongtu-codex/Gui3-UIUX-Conventions/releases/download/release/containers-v0.1.0/ui-container-atlas-v0.9.0.html) | Open the standalone single-file UI Container Atlas (`2,127,214` bytes, SHA-256 `32da22e441e96a347ccf5b44495be2015bdecea070e8514df0e08b69fb570541`) in any browser to inspect `204` containers, `918` states and the interactive `Capture Properties` template. |
| [`ui-container-atlas-v0.9.0-html.zip`](https://github.com/duongtu-codex/Gui3-UIUX-Conventions/releases/download/release/containers-v0.1.0/ui-container-atlas-v0.9.0-html.zip) | Extract the script-free static HTML collection (`26,039,709` bytes, `4,507` files, SHA-256 `9dba959f3fe507b8c6c7e9fa33e1c1ba8c0149a1335b9d4b929a14e9beed2338`) and open `html/index.html` to browse all four GUI3 themes (`light`, `dark`, `hc-light`, `hc-dark`) via local links. |
| [`ui-container-atlas-v0.9.0-source.zip`](https://github.com/duongtu-codex/Gui3-UIUX-Conventions/releases/download/release/containers-v0.1.0/ui-container-atlas-v0.9.0-source.zip) | Extract the editable Atlas React source, catalog validators and `npm run template:new` starter (`1,006,943` bytes, `607` files, SHA-256 `4ba4fc68f8d03d7c544cbd2f0be12184f76f88f5265dd02b0447ebc11e9822e7`). |
| [`GUI3-Containers-0.1.0.sha256`](https://github.com/duongtu-codex/Gui3-UIUX-Conventions/releases/download/release/containers-v0.1.0/GUI3-Containers-0.1.0.sha256) | Verify all seven payload attachments from a download folder with `sha256sum -c GUI3-Containers-0.1.0.sha256`. |

## Highlights in `0.1.0` and Atlas `0.9.0`

- **Expandable sections and retained feature state (`@gui3/containers@0.1.0`):** `CollapsibleSection` implements the [expandable sections contract](https://github.com/duongtu-codex/Gui3-UIUX-Conventions/blob/release/containers-v0.1.0/plans-specs/gui3-containers/expandable-sections.md) with pointer, `Space` and `Enter` parity, isolated header actions, unique `useId` wiring across repeated instances, preserved filter/selection/draft state when folded, `320 CSS px` long-heading wrapping, `:dir(rtl)` logical chevron mirroring, and conditional focus return when a parent closes an active section.
- **Standalone workbench shell and two-level Activity Bar:** Ships `SidebarViewFrame`, `SplitPane`, `Toolbar` (`ActionBar`), `CollapsibleSection`, `Tabs`, `Card`, `ScrollArea`, `Modal`, `Drawer`, `PreviewModal`, `CommandPalette` and `NestedActivityBar` (`./styles.css` and `./registry` included), verified offline in Chromium and Firefox across `light`, `dark`, `hc-light` and `hc-dark`.
- **UI Container Atlas `0.9.0`:** Adds the `Capture Properties` authoring specimen (`collapsed`, `notes-open`, `expanded` states with **Inspect parts** and live **Try controls**), static four-theme exports, and the `npm run template:new -- <slug>` scaffolding workflow.

## Quick start and verification

```sh
# 1. Verify downloaded attachments
sha256sum -c GUI3-Containers-0.1.0.sha256

# 2. Install @gui3/containers@0.1.0 offline using the peer tarballs in GUI3-Containers-0.1.0-source.zip
python3 -m zipfile -e GUI3-Containers-0.1.0-source.zip containers-kit
npm install --offline --strict-peer-deps --ignore-scripts \
  ./containers-kit/vendor/gui3-containers-0.1.0.tgz \
  ./containers-kit/vendor/gui3-tokens-0.4.0.tgz \
  ./containers-kit/vendor/gui3-ux-core-0.1.0.tgz \
  ./containers-kit/vendor/gui3-primitives-0.1.0-alpha.2.tgz \
  ./containers-kit/vendor/react-19.2.0.tgz \
  ./containers-kit/vendor/react-dom-19.2.0.tgz \
  ./containers-kit/vendor/scheduler-0.27.0.tgz

# 3. Clone the full repository offline at release/containers-v0.1.0
git clone GUI3-Containers-0.1.0.bundle gui3-uiux-conventions
```

## Host scope and edition notes

- **Standalone vs. shared hosts:** Use `@gui3/containers@0.1.0` for standalone React workbenches. Shared hosts combining `@gui3/charts`, `@gui3/tree`, `@gui3/table` or `@gui3/forms` continue to use `@gui3/containers@0.1.0-alpha.3` (`compatibility/gui3-containers-0.1.0-alpha.3/`).
- **Repository edition `r5`:** The 13-package repository edition [`release/repo-2026-12-01-r5`](https://github.com/duongtu-codex/Gui3-UIUX-Conventions/releases/tag/release/repo-2026-12-01-r5) remains unchanged with its frozen `0.1.0-alpha.5` selection. Formal M5 mature-pin qualification for native Code-OSS windows and integrated N08/N09 fixtures remains tracked separately.
