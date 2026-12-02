# N06 · GUI3 Primitives
Build the small controls shared by the toolbar, inspector and forms. Start with a command that can be invoked, a toggle that reflects application state, and a field that can be edited with the keyboard. Completing the full M3 gate requires all 18 controls and the host evidence specified below.

## Inputs and ownership
| Contract | Use in N06 |
| --- | --- |
| N02 icons | Use the icon adapter in the released N05 package. It carries its own recorded upstream mapping. Record and compare typed names, glyphs and notices when the four N02 distributions are available for the MI-2 check. |
| N03 tokens 0.4.0 | Import the host stylesheet once. Place component styles under `.gui3-root` and bind them to the public tokens. The host owns the theme and density. |
| N05 UX Core 0.1.0 | Reuse `BasePressable` and `Icon`. Use the existing portal, dismiss, focus and roving-focus APIs when adding composite or floating controls. |
| N04 lint 0.1.0 | Run the package checks on the shipped source. Treat the canonical node manifest and `registry/primitives.registry.json` as part of the deliverable. |

## Implementation order
1. **Commands and fields.** Exercise Button, IconButton, CloseButton, ToggleButton, ButtonGroup, Input, Select, Badge and Kbd in one feature toolbar and inspector. A command fires once per activation. A toggle reports its pressed state. Each field retains its accessible label after a density or theme change.
2. **Grouped and asynchronous commands.** Add CopyButton, SegmentedButton, DropdownButton and SplitButton. Check an accepted and a rejected clipboard write. Make the primary and secondary zones of SplitButton reachable and separately named. Each composite owns one documented keyboard model.
3. **Overlays, search and loading.** Complete Combobox, Tooltip, HoverCard, Popover and Skeleton. Exercise an empty search, matching rows, Escape, keyboard-only access to the tooltip subject, and overlapping overlays in a second document.

## Acceptance fixtures
| Action | Expected observation |
| --- | --- |
| Activate by pointer, Enter and Space, then repeat while disabled or pending | Exactly one command per valid activation and zero duplicate commands for the inactive control. A negative TypeScript fixture rejects IconButton or CloseButton without an accessible label. |
| Switch Compact → Comfortable → Touch across four N03 profiles | Control heights are 28, 32 and 44 CSS px. Action targets are at least 24, 32 and 44 CSS px respectively. The icon keeps its intended optical size. A host token override reaches the rendered control. |
| Open a nested popover in a second document, tab through it and press Escape twice | The top layer closes first. Focus returns to the correct trigger in that document. The first document keeps its own overlay state. The header position stays fixed. |
| Move the pointer from trigger to HoverCard, then away; enable reduced motion | Movement through the intended bridge retains the card. Leaving dismisses it. Reduced motion settles without a transition. Inspect focus by keyboard and check text/control contrast in all four profiles. |
| Install the packed tarball in a clean consumer | Root and supported per-component imports resolve, declarations type-check, the registry lists only available exports, and importing one control works without loading the full gallery. |

**Open M3 contrast decision.** For disabled text on the editor background, the released N03 standalone token pairs measure 2.17:1 in light and 3.35:1 in dark. N01 assigns this role to disabled controls, while PRM-REQ-004 specifies 4.5:1 for all states. Keep the published role and document the visible reason where needed. Resolve the token or requirement upstream and retest the rendered surfaces before M3 sign-off.

Review the actual exports and test evidence in the [Dev package](https://drive.google.com/drive/folders/1qrqDQmOlGBqaaLyg_wTLc0PgDmS7WWu-). Browser evidence and native Code-OSS evidence are recorded separately. Remaining controls and host verification count toward M3 even when a development candidate is available.

[Wave specification](https://docs.google.com/document/d/1VsO-Qi_RcsTjOqT8jtGMdYWPI3yXtrTf2CAI3Tm26cI/edit?usp=drivesdk) · [Released UX Core](https://drive.google.com/file/d/1ScKcdfqAwNw7o3ixVykwdgzl1pvuV4kZ/view?usp=drivesdk) · [Workbench geometry](https://drive.google.com/file/d/1KCUxokMjh1IIjHo2IMh0T6tcq5jnP1gc/view?usp=drivesdk) · [Token stylesheet](https://drive.google.com/file/d/18M5OEM2feYjb0q6vYFs1rwJ7tyaJI1Hg/view?usp=drivesdk)
