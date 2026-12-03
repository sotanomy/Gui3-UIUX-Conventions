# UI container index

Use this index to find how applications group content into regions such as sidebars, docks and editor groups. A research card covers one named container in one application. Extra screenshots, states and versions belong to the same card. The curator connects accepted observations that share a behavior across applications.

## Wave 1

| Source | Research scope | Card Issues |
| --- | --- | --- |
| Code-OSS | Four workbench regions in one application | [Primary sidebar](https://github.com/duongtu-codex/Gui3-UIUX-Conventions/issues/36), [panel](https://github.com/duongtu-codex/Gui3-UIUX-Conventions/issues/37), [editor groups](https://github.com/duongtu-codex/Gui3-UIUX-Conventions/issues/38), [secondary sidebar](https://github.com/duongtu-codex/Gui3-UIUX-Conventions/issues/39) |
| Storytold | Four containers across four creative applications | [ArtCraft Studio drawing layer](https://github.com/duongtu-codex/Gui3-UIUX-Conventions/issues/40), [PhotoCraft Layers and History dock](https://github.com/duongtu-codex/Gui3-UIUX-Conventions/issues/41), [FilmCraft timeline](https://github.com/duongtu-codex/Gui3-UIUX-Conventions/issues/42), [WordCraft page canvas](https://github.com/duongtu-codex/Gui3-UIUX-Conventions/issues/43) |
| Master catalog | Four containers across four reference applications | [Zed workspace docks](https://github.com/duongtu-codex/Gui3-UIUX-Conventions/issues/44), [Eclipse Theia application shell dock](https://github.com/duongtu-codex/Gui3-UIUX-Conventions/issues/45), [Perfetto selection drawer](https://github.com/duongtu-codex/Gui3-UIUX-Conventions/issues/46), [Bitwig Device Panel](https://github.com/duongtu-codex/Gui3-UIUX-Conventions/issues/47) |

The wave covers 12 observations across nine applications. The board shows the current owner, state and work PR for each card. Its Accepted rows link to the evidence at the revision reviewed by the curator. The research milestone counts the same twelve Issues. [Live board](https://github.com/duongtu-codex/Gui3-UIUX-Conventions/blob/queue/0023-containers/control/iterations/0023/board.md) · [Wave 1 milestone](https://github.com/duongtu-codex/Gui3-UIUX-Conventions/milestone/4)

## Worked description · Code-OSS primary and secondary sidebars

*Curator source reading at Code-OSS commit `07f806f`. No runtime check yet.*

The pinned workbench `Parts` enum lists ten IDs. Two of them are side hosts: `SIDEBAR_PART` (`workbench.parts.sidebar`) and `AUXILIARYBAR_PART` (`workbench.parts.auxiliarybar`). Both are implemented by subclasses of `AbstractPaneCompositePart`. Each constructor passes its own Part ID, view-container location (`ViewContainerLocation.Sidebar` or `ViewContainerLocation.AuxiliaryBar`), stored active-container key, active-container context and focus context. Each host shows one active view container at a time and takes its preferred width from that container. When the container reports a number, the request is raised to at least 300; with no number, the host has no preferred width. The secondary sidebar copies the primary sidebar's 170-pixel minimum width and declares the reason in a comment: [Parts enum](https://github.com/microsoft/vscode/blob/07f806f999227108933c2e30515b26eecc1fda74/src/vs/workbench/services/layout/browser/layoutService.ts#L21-L32) · [`SidebarPart` constructor](https://github.com/microsoft/vscode/blob/07f806f999227108933c2e30515b26eecc1fda74/src/vs/workbench/browser/parts/sidebar/sidebarPart.ts#L92-L103) · [`AuxiliaryBarPart` constructor](https://github.com/microsoft/vscode/blob/07f806f999227108933c2e30515b26eecc1fda74/src/vs/workbench/browser/parts/auxiliarybar/auxiliaryBarPart.ts#L101-L116) · [`AuxiliaryBarPart.preferredWidth`](https://github.com/microsoft/vscode/blob/07f806f999227108933c2e30515b26eecc1fda74/src/vs/workbench/browser/parts/auxiliarybar/auxiliaryBarPart.ts#L65-L78)

```ts
// Use the side bar dimensions
override readonly minimumWidth: number = 170;
```

Excerpt from `AuxiliaryBarPart` in `src/vs/workbench/browser/parts/auxiliarybar/auxiliaryBarPart.ts`, lines 53–54. Copyright Microsoft Corporation, MIT license. [Excerpt](https://github.com/microsoft/vscode/blob/07f806f999227108933c2e30515b26eecc1fda74/src/vs/workbench/browser/parts/auxiliarybar/auxiliaryBarPart.ts#L53-L54) · [License](https://github.com/microsoft/vscode/blob/07f806f999227108933c2e30515b26eecc1fda74/LICENSE.txt)

**Classification.** The secondary sidebar is a second host location built from the same pane-composite class family. It is not an alias for the primary sidebar, because it keeps a separate Part ID, location, stored active container and focus context. That justifies two cards: `code-oss/primary-sidebar` and `code-oss/secondary-sidebar`. The Activity Bar, which switches containers, and the views inside each container fall outside both cards. Not yet observed: hiding and reopening behavior, focus after a toggle, and rendered widths after a sash drag.

## Cross-app families

A family moves from *Proposed* to *Supported* once the curator has accepted both observation cards it cites.

| Family | Observation keys | Shared behavior | Distinguishing behavior | Status |
| --- | --- | --- | --- | --- |
| Edge-docked switchable panel host | `code-oss/primary-sidebar` · `zed/docks` | A region attached to one window edge hosts several registered child containers, keeps one active child and can be hidden along with all of its contents. | Code-OSS assigns each edge its own Part class, and the active view container supplies the preferred width. Zed uses one `Dock` type for left, bottom and right. Opening or closing a dock activates or deactivates its active panel, and a resize stores the size against that panel. | Proposed. Based on the curator's source reading. Awaiting accepted cards [#36](https://github.com/duongtu-codex/Gui3-UIUX-Conventions/issues/36) and [#44](https://github.com/duongtu-codex/Gui3-UIUX-Conventions/issues/44). |

Zed at commit `2664a0a` documents the same host contract on the `Dock` type. [`Dock` and `DockPosition`](https://github.com/zed-industries/zed/blob/2664a0aa1eae5dabf8f8273c03f88d53061ca7dc/crates/workspace/src/dock.rs#L273-L319) · [`Dock::set_open`](https://github.com/zed-industries/zed/blob/2664a0aa1eae5dabf8f8273c03f88d53061ca7dc/crates/workspace/src/dock.rs#L568-L584) · [`Dock::activate_panel`](https://github.com/zed-industries/zed/blob/2664a0aa1eae5dabf8f8273c03f88d53061ca7dc/crates/workspace/src/dock.rs#L922-L947) · [`Dock::resize_active_panel`](https://github.com/zed-industries/zed/blob/2664a0aa1eae5dabf8f8273c03f88d53061ca7dc/crates/workspace/src/dock.rs#L1086-L1108)

```rust
/// A container with a fixed [`DockPosition`] adjacent to a certain widown edge.
/// Can contain multiple panels and show/hide itself with all contents.
```

Verbatim excerpt (including the upstream spelling) from `crates/workspace/src/dock.rs`, lines 273–274. Copyright Zed Industries, Inc., GPL-3.0-or-later. [Excerpt](https://github.com/zed-industries/zed/blob/2664a0aa1eae5dabf8f8273c03f88d53061ca7dc/crates/workspace/src/dock.rs#L273-L274) · [Crate license](https://github.com/zed-industries/zed/blob/2664a0aa1eae5dabf8f8273c03f88d53061ca7dc/crates/workspace/LICENSE-GPL) · [Crate manifest](https://github.com/zed-industries/zed/blob/2664a0aa1eae5dabf8f8273c03f88d53061ca7dc/crates/workspace/Cargo.toml#L6)

## Aliases and prior observations

Earlier GUI3 atlas records already name some Wave 1 hosts. Each one maps to a single card here, so it adds no new count. Atlas pattern names are unreliable as family names: the same edge-host behavior is filed as `sidebar` for Code-OSS and as `panel` for Zed.

| Wave 1 key | Upstream name | Prior atlas record |
| --- | --- | --- |
| `code-oss/primary-sidebar` | `Parts.SIDEBAR_PART`, `SidebarPart`, “viewlet” | [`codeoss.primary-sidebar`](../../packages/gui3-containers/gui3-ui-container-atlas/src/catalog/apps/codeoss/primary-sidebar.ts) (pattern `sidebar`) |
| `code-oss/secondary-sidebar` | `Parts.AUXILIARYBAR_PART`, `AuxiliaryBarPart`, “auxiliary bar” | [`codeoss.secondary-sidebar`](../../packages/gui3-containers/gui3-ui-container-atlas/src/catalog/apps/codeoss/secondary-sidebar.ts) (pattern `sidebar`) |
| `code-oss/panel` | `Parts.PANEL_PART` | [`codeoss.panel`](../../packages/gui3-containers/gui3-ui-container-atlas/src/catalog/apps/codeoss/panel.ts) (pattern `panel`) |
| `zed/docks` | `Dock`, `DockPosition::{Left, Bottom, Right}` | [`zed.panel-dock`](../../packages/gui3-containers/gui3-ui-container-atlas/src/catalog/workspaces/zed-open/zed-panel-dock.ts) (documented, pattern `panel`) |
| `photocraft/layers-history-dock` | End dock in `panels/registry.rs` | [`photocraft.dock`](../../packages/gui3-containers/gui3-ui-container-atlas/src/catalog/apps/photocraft/dock.ts), with child panels [`photocraft.layers`](../../packages/gui3-containers/gui3-ui-container-atlas/src/catalog/apps/photocraft/layers.ts) and [`photocraft.history`](../../packages/gui3-containers/gui3-ui-container-atlas/src/catalog/apps/photocraft/history.ts) |

## Accepted observations

Open the closed card Issues to find accepted observations. Each record describes the host and its children, the trigger and state change, and provides either a short attributed excerpt or a captioned screenshot. [Accepted card Issues](https://github.com/duongtu-codex/Gui3-UIUX-Conventions/issues?q=is%3Aissue%20is%3Aclosed%20label%3Acontainer-card) · [Card guide and worked Code-OSS example](../../control/iterations/0023/brief.md#worked-example-from-code-oss)

The reference catalog establishes the app folders and screenshot conventions. The wave manifest records the upstream source and exact destination of every card. [Master catalog](https://docs.google.com/document/d/18sCXFEhfdviPyPFlL_eRiiIkV3xZF9f1dOPz_JKSV8E/edit?usp=drivesdk) · [Wave manifest](../../control/iterations/0023/pool.json) · [Curator assignment](https://github.com/duongtu-codex/Gui3-UIUX-Conventions/issues/32)
