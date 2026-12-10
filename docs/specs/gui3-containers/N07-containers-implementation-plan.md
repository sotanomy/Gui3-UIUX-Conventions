# N07 · GUI3 Containers
Build the frame around a feature editor. Let the user resize a pane, keep working in the same selection, and reach the same commands when space narrows. N07 allocates the slots. The feature passed into a slot owns its content and selection.

## Dependencies
N03 supplies the appearance tokens. N05 supplies focus, overlay and keyboard mechanics. N06 supplies visible command controls. Use N04 during development. Check `node.graph.json` and `registry/containers.registry.json` alongside the packed package. Use the [UI Container Atlas](https://ui-container-atlas.duongtu.chatgpt.site) as the design reference for container anatomy, states and interactions. Compare the relevant specimen with the [GUI3 Latest Standard](https://drive.google.com/drive/folders/1s97RD0pDoPURMr7JSxC_NrBhMBsBHNbK) and use the versions pinned in its [release index](https://docs.google.com/document/d/1xKIX2t1yx3wgr34WbGnBsCcKK0NG9AHIbiagnwojRg4/edit). If a specimen differs from a published GUI3 requirement, implement the Latest Standard requirement. The installable package has its own version and evidence.

## Implementation order
1. **Frame, sash and actions.** Compose SidebarViewFrame, SplitPane/Sash and Toolbar/ActionBar around a small inspector. Drag and keyboard resizing share one clamping rule. Preview movement through a CSS variable and commit the chosen size at the end of the gesture. Let the feature own its saved preference.
2. **Structural components.** Add CollapsibleSection, Tabs, Card and ScrollArea. Closing a section or switching tabs preserves the stable subject ID. Verify keyboard navigation independently of which row or tab the feature has selected.
3. **Overlays.** Add Modal, Drawer, PreviewModal and CommandPalette on N05. Preserve the inspected subject and scroll position as a hover preview becomes pinned or expands. Route a palette action through the same command callback as its toolbar equivalent.

## Acceptance fixtures
| Action | Expected observation |
| --- | --- |
| Drag the sash, cancel a drag, then resize using the keyboard | Sizes clamp to the available pane bounds. The focused separator exposes its orientation and current value. Escape or pointer cancellation follows the documented cancellation behavior. A resize does not remount the feature or change selection. |
| Save a width; reopen at a smaller width, then widen the parent | Apply the saved width within the available bounds. Both panes stay usable. When the two minimum widths cannot fit, the parent uses the documented narrow layout. |
| Test the toolbar at 736/735 and 531/530 CSS px of available pane width | The identity shortens at 735 px and labels collapse to icons at 530 px. Accessible names, badge values and activation persist. Compact fits a single 40 px row at 320 px. Touch uses the 52 px toolbar. |
| Pin a preview of A, select B in the editor, expand the preview, then close it | The preview continues showing A. Scroll and focus survive promotion. Closing returns focus to the live trigger or documented fallback and preserves the editor selection B. |
| Open a palette over a drawer in a secondary window | Escape closes one layer at a time. Keyboard focus, theme, density and dismissal belong to that window. The main workbench stays usable. |
| Fold the explorer results and the inspector metadata, then let the parent close one while its body holds focus | Each section keeps its own open state. Filter, selection and draft survive. Focus moves to that section's trigger only when the body held it. A declined controlled request changes nothing. |

A section embedded in a sidebar or inspector follows the [expandable sections convention](expandable-sections.md). It assigns each value an owner, gives the state table and lists the checks for the capture workbench and the UI Container Atlas.

N08 Tree and N09 Forms can develop against this contract together. For their integrated M5 evidence, test the actual packed N05–N07 versions in the N13 harness. Record frame timings and React commit counts for a representative resize trace alongside the viewport, dataset and runtime.

## Current developer candidate
`@gui3/containers@0.1.0-alpha.3` runs with N06 alpha.2. The package includes SidebarViewFrame, SplitPane, Toolbar (ActionBar), CollapsibleSection, Tabs, Card, ScrollArea, Modal, Drawer, PreviewModal and CommandPalette. Ten packed-consumer checks and six Atlas scenarios passed in each of Chromium and Firefox.

Open the [N07 Atlas](https://gui3-ux-core-atlas.duongtu.chatgpt.site/n07-container-atlas.html) to pin preview A, select B in the editor, expand A and dismiss it. The pinned subject, scroll position, editor selection and return focus each have a separate observation. The [developer kit](https://drive.google.com/file/d/1MkFxdw6-jLi8aBkDBB8vpHDi5Jy1qpy8/view?usp=drivesdk) includes the package and source. The [offline Atlas](https://drive.google.com/file/d/1fChCgZCCHy9zWxO7VfvCcpnQv5Jgkann/view?usp=drivesdk) runs locally.

M5 remains open for native Code-OSS primary and auxiliary windows and the integrated N08 Tree and N09 Forms fixtures through N13. Assistive-technology review, approved visual baselines and named-device performance checks also remain open. The [previous alpha.2 kit](https://drive.google.com/file/d/1i_4iu5JO0VovtSIU83Ltwlzx0cA0Kbk7/view?usp=drivesdk) contains the original three-component shell. The [original package folder](https://drive.google.com/drive/folders/1J8Kk-BLEO8fCxeivqEWq4nsnhr0loqgj) holds the alpha.1 artifacts.

[Wave specification](https://docs.google.com/document/d/1VsO-Qi_RcsTjOqT8jtGMdYWPI3yXtrTf2CAI3Tm26cI/edit?usp=drivesdk) · [Workbench geometry](https://drive.google.com/file/d/1KCUxokMjh1IIjHo2IMh0T6tcq5jnP1gc/view?usp=drivesdk) · [Latest Standard](https://docs.google.com/document/d/1xKIX2t1yx3wgr34WbGnBsCcKK0NG9AHIbiagnwojRg4/edit?usp=drivesdk)
