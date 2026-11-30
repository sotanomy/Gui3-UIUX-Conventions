# GUI3 icon workbench 6.5.2

N01 workbench conventions and the N03 semantic role set govern the Atlas shell. The icon artwork and identifiers are the 6.5.0 release. Selection, explicit pinning and saved design-brief entries have independent lifetimes.

| Task | Behavior |
| --- | --- |
| Inspect an icon | Activate a catalog glyph. The current glyph drives the placement tools. |
| Hold an icon while browsing | Choose Pin in the inspector. The inspector and its copy and export commands keep that subject as you select another glyph. Choose Unpin to follow the current selection. |
| Change density | In the inspector, expand Layout and select Compact, Comfortable or Touch. Workbench chrome and glyph slots use their own N03 roles. |
| Resize a pane | Drag its divider or focus it and use Left or Right. Shift moves 16 pixels. Home and End reach its allowed bounds, and 0 restores the default. Numeric settings and a reset are available in Layout on desktop. |
| Return later | Preferred desktop widths, density and theme persist in browser storage where available. |

[GUI3 standards](https://drive.google.com/drive/folders/1s97RD0pDoPURMr7JSxC_NrBhMBsBHNbK) · [UX Core Atlas](https://gui3-ux-core-atlas.duongtu.chatgpt.site/)

# Baseline GUI3 App Icon Atlas 6.5.1 · integration findings

The atlas application now consumes GUI3 workbench standards N01 0.4.1 and N03 tokens 0.4.0. N02 artwork remains 6.5.0. The complete standalone atlas includes saved items, subset selection, a brief, standards and downloads. Its companion is a compiled React workbench with a fixture gallery. Both run offline.

## Installed placement

| Role | Glyph and container | Scoped token |
| --- | --- | --- |
| Activity Bar | Center 24 px in a 48 × 48 item. Compact chrome centers 16 px in 36 × 28. | `--gui3-activity-icon-size` |
| Commands, tree entries, editor tabs | 16 px. A compact toolbar uses a 28 px control inside its 40 px row. | `--gui3-icon-size` |
| Compact close and split chevron | 12 px optical glyph. Give its owning action an accessible name and hit target. | `--gui3-icon-compact-size` |
| Status Bar | 14 px drawing in the 22 px bar. Give status information a text equivalent. | `--gui3-icon-status-size` |

Touch density expands the standard action target to 44 px and the toolbar to 52 px. Product artwork inherits its surface’s foreground with `currentColor`. The 20, 28, 36 px and enlarged gallery samples support artwork inspection. Consumers may still pass an explicit numeric size.

## Consumer changes

- `Icon`, typed numeric `Gui3Icon` and the Rust RSX source share standard, compact, status and activity slot names. The React name component covers all 1,300 canonical slugs, including the 88 vault and chip entries missing from its previous autocomplete list.
- The reusable font ZIP contains the atlas font, selectors, N03 stylesheet, icon placement bridge and ownership metadata. The workbench inspector lists each slot with its real N03 property. Full CSS, TSX, ID and metadata downloads use the packaged assets. Existing subset commands retain the selected scope.
- Each interactive React icon renders a native button. Enter and Space activate it, native disabled prevents commands, and the owning control supplies the accessible name. Spin honors reduced motion. The standalone GitHub Light Default, One Dark Pro and high-contrast profiles use the same scoped N03 layer.
- The original 1,300 numeric IDs, 1,299 drawn paths, blank sentinel, 64 chip engineering entries, font binaries, DTCG icon data and SPDX classification stay at the 6.5.0 baseline. The catalog contains 1,228 commercial-tier records and 72 internal Marvell records. The shipped full font includes the internal artwork.

The extension manifest exposes the full product icon theme and a separate commercial contribution manifest. Native Code-OSS installation and Dioxus compilation remain consumer checks. [N02 artwork source](https://drive.google.com/file/d/1pUss4WigBN1ZmEEG8g2r_OPljdsKVLKi/view) · [N01 desktop checklist](https://gui3-workbench-reviewer.duongtu.chatgpt.site/guides.html?doc=desktop-checklist) · [N03 token plan](https://docs.google.com/document/d/1dpFdbsIZ-p-CmT51RNIjpWRs88HqjvKamzUwU4oojks/edit)
