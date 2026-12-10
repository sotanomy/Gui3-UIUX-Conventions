---
name: gui3-apply-workbench-development-conventions
description: Use when implementing or reviewing a GUI3 workbench feature, applying folder and npm naming conventions, or checking compact desktop geometry, tokens, icon roles and keyboard behavior.
---

# Apply GUI3 workbench development conventions

For changes in the GitHub repository, open your iteration and slot prompt on `main` and confirm your assigned paths before editing. [Plan and dispatch](../gui3-plan-and-dispatch/SKILL.md)

## Identify the contract

Start with the requested user action and the surface that owns it. For a register inspector, the tree owns navigation, the inspector owns the draft and the container owns pane layout. Carry the register ID across views, including ID 0. Open the node specification and read its declared dependencies, acceptance gate and current release pins before choosing controls. Use the decision Atlas to find an existing scenario. [Release index](https://docs.google.com/document/d/1xKIX2t1yx3wgr34WbGnBsCcKK0NG9AHIbiagnwojRg4/edit) · [Node specifications](https://drive.google.com/drive/folders/1MBuoJuhYVL7c-zF_8RDiF15J5jlFuBpi) · [Decision Atlas](https://gui3-ux-core-atlas.duongtu.chatgpt.site/package-decision-atlas.html#decisions)

## Keep each identity explicit

| Context | Table example | Use |
|---|---|---|
| Planning node | N10 | Dependencies, engine specification and M6-Table |
| Package folder | `gui3-table` | Lowercase `gui3-` prefix and hyphenated package name |
| npm identity | `@gui3/table` | Manifest, imports, packed-consumer tests |
| Dev version folder | `gui3-table/0.1.0-alpha.2` | Exact archive, offline demo and evidence |
| Latest design reference | `gui3-table/gui3-table-atlas/` | Explore table design and recipe options |

File a package’s design-reference Atlas folder inside the owning package. Keep the versioned offline demo beside the build it demonstrates. The shared Decision Atlas and reconciliation register link to the package-owned entries.

Resolve the npm identity from the manifest and the distribution version from the archive. For a Drive rename, use the existing folder ID and check the index links afterward. Preserve existing archive filenames, import paths and node IDs when changing a display name.

## Write interactive UI in React and TypeScript

Implement GUI3 feature views, reusable components, interactive Atlas specimens and copyable UI recipes as React components in `.tsx` files. Put data adapters, state logic and calculations that contain no JSX in `.ts` files. A React chart wrapper may delegate drawing to its engine's canvas or SVG renderer.

Ship editable TSX in the developer kit. Build the offline HTML demo from a React entry point that imports the package's public exports. Type-check the TSX recipes against the packed package in a clean consumer, then run the built demo from disk with networking disabled and exercise its keyboard interaction.

## Implement and exercise one interaction

1. Start with the native Code-OSS contribution point or the existing GUI3 primitive/container. Inspect the package's public exports and registry. Make the smallest change that completes the interaction through its normal entry point.
2. Use N01 for geometry, N03 semantic tokens for color and density, and the N02 icon catalog for glyphs. Scope styles to `.gui3-root`. Standalone light and dark use GitHub Light Default and One Dark Pro. Exercise both high-contrast profiles. In Code-OSS resolve the host's mapped `--vscode-*` values. Preserve the selected entity and draft when changing theme or density. [Workbench specification](https://docs.google.com/document/d/1UEafUTq-jz0zLRmpVitMIPSH-Gcc5GqQMvdEgwY_JeM/edit) · [Token specification](https://docs.google.com/document/d/1dpFdbsIZ-p-CmT51RNIjpWRs88HqjvKamzUwU4oojks/edit)
3. Measure the allocated pane at 100% zoom. The 0.4.1 geometry contract sets compact tree rows to 22 CSS px, interactive table rows to 32, toolbar fields to 28 and toolbars to 40. Shorten the identity at 735 px, collapse command labels at 530 px and exercise a single compact toolbar row at 320 px. Read the current contract for other modes. Set Activity Bar and editor-tab sizes independently of content density. [Geometry contract](https://drive.google.com/file/d/14oxtaP9GeAmGQ46I54uAhoBhUbtu6W98/view)
4. Test with a keyboard. From the invoking control, open the overlay, reach its content, act or cancel, press Escape and check the active element. Keep the overlay in the trigger's owner document. If the tree collapses over a selected leaf, verify visible focus and retained selection separately. For a short viewport, verify the focused item can scroll into view.
5. Report the input package versions, user action, expected and observed outcome, environment and open checks. Hand a changed implementation to the Dev candidate workflow. For a conflict between the published rule and packed behavior, link both sources and record the discrepancy for that gate.
