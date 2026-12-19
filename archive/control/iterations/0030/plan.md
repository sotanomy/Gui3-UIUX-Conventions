# Iteration 0030 · Native React navigation from GUI3

[Proposal 263](https://github.com/sotanomy/Gui3-UIUX-Conventions/issues/263) · [Product board](https://github.com/users/sotanomy/projects/23)

## Outcome

An Atlas author can use a host-provided API to reveal a page, view or reviewed contribution. The application owns its native editor and sidebar. A standalone Atlas remains usable when the capability is absent. The checked-in lock distinguishes the product release from its underlying Code-OSS version and supports a reproducible offline check.

## Inputs and coordination

Start from GUI3 `07630e55897ac37038a4a1d3fa13ae71fd40b6b4` and the existing [synchronizer](../../../../tools/repository/sync-vscode-rich.mjs). The target is the VSCode Rich 0.3.3 candidate on Code-OSS 1.152.0. The product team supplies the exact version, tested source and release evidence before final verification. Keep release archives and unrelated component work unchanged. Existing assignments through 0029 have separate scopes.

One integration engineer plans and implements slot 01. The planner owns this plan and the directory index. Commit the plan separately on `plan/0030-rich-native-navigation`, then file the prompt and pending output. Merge the planning PR before executing on `feat/gui3-native-navigation` from that merge revision. The integration engineer is the sole Git writer for both steps.

| Slot | Owned scope | Delivery | Records |
| --- | --- | --- | --- |
| 01 · Integration engineer | Synchronizer, generated lock, changed package digests and seam files, Atlas bridge and export, focused regression tests, developer guide and slot output | Typed capability, pinned source and executable checks for GUI3 consumers | [Prompt](prompts/01.md) · [Output](outputs/01.md) |

## Verification and return

The [original assignment](https://github.com/sotanomy/Gui3-UIUX-Conventions/pull/264) now includes the two Atlas patch assertions identified by the first root test run. Slot 01 keeps the same owner and outcome. Use the amended prompt on main for final verification.

Run the slot checks A1–A4, record the tested revision and any outstanding scope in the output and link the planning and work PRs. A failed check remains visible until the engineer resolves it or records the blocker. Confirm the exact work head before merging and record the result on the proposal.
