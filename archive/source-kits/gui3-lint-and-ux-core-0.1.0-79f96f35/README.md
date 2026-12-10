# GUI3 lint and UX Core · 0.1.0

Open `reviewer/index.html` in a desktop browser. The reviewer runs offline when opened directly from the extracted folder. Select **Trigger filter**, follow its output, and compare the selected object with the applied object. Use **Quick inspect** to cross the gap into its preview. Pin the inspector, open **Mark reviewed**, and press Escape twice. Each dismissal should return focus to the control that opened that layer. **Open window** repeats the workflow in a separate document.

| Package | Where to start | Integration point |
| --- | --- | --- |
| N04 · `@gui3/lint` | `gui3-lint/README.md` | Run the `gui3-lint` CLI on CSS and TypeScript/JSX, or load its ESLint and Stylelint configurations in an existing pipeline. JSON diagnostics include the rule, file, line and column. |
| N05 · `@gui3/ux-core` | `gui3-ux-core/README.md` | Use `Icon`, `BasePressable` and `Portal` in a React view. Import pointer, focus and overlay mechanics independently from `@gui3/ux-core/dom`. |
| Offline reviewer | `reviewer/index.html` | Compare 4 standalone token themes and 3 densities. The controls exercise the same public package exports used by an application. |
| Verification | `evidence/RESULTS.md` | Package tests, a clean tarball installation, complete graph parity, browser interaction checks, accessibility scans and a two-window host fixture. |

## Install in an application

Use Node 22.13+ or Node 24 and npm. Copy the four tarballs from `artifacts/` to an `artifacts/` directory in your React application. Run these commands alongside the application's package.json. The supported React peer versions are 18.2+ in the React 18 line and React 19.

```sh
npm install ./artifacts/gui3-tokens-0.4.0.tgz ./artifacts/gui3-ux-core-0.1.0.tgz
npm install --save-dev ./artifacts/gui3-standards-0.4.1.tgz ./artifacts/gui3-lint-0.1.0.tgz
npx --no-install gui3-lint --max-warnings 0 src
```

Load `@gui3/tokens/tokens.css` once in each document and mount the application in a `.gui3-root` element. A portal can install the stylesheet in another document when given the resolved local CSS URL. Consumers supply the surrounding controls, layout and selected-object state. The lint CLI uses registries installed by the consuming project and ships a baseline for initial adoption.

## Design decisions

| Source | How GUI3 applies it | Where to see it |
| --- | --- | --- |
| [Adobe Photoshop contextual task bar](https://helpx.adobe.com/photoshop/desktop/get-started/learn-the-basics/boost-workflows-with-the-contextual-task-bar.html) | The selected object determines the next input or output action. A follow operation records its origin and destination. | Select an object and use the **Connected object** action. |
| [Adobe React Aria Toolbar](https://react-aria.adobe.com/Toolbar) | One tab stop enters a group. Arrows move focus independently of workbench selection. | Move through capture objects with the arrow keys. Enter or Space selects the focused row. |
| [ArtCraft shortcut dispatcher](https://github.com/storytold/artcraft/blob/1e8b5b66a0ed6b01773c7509b1afd2709f4dfa97/frontend/libs/components/keybinds/src/lib/global-actions.ts#L48-L62) | The handler that owns an interaction consumes its keys. Editable controls retain native cursor behavior, and unhandled keys pass through. | `attachRovingFocus` and the keyboard tests. |
| [Ponytail](https://github.com/DietrichGebert/ponytail) | Native buttons supply press behavior. Native modal dialogs supply containment. Pointer movement performs a small geometry calculation using a cached panel rectangle. The extended icon catalog is an explicit import. | `BasePressable`, `registerOverlay`, `attachHoverIntent`, and `docs/icons.md` in the N05 source. |

## Release baseline

| Input | Version or source |
| --- | --- |
| N04 rule catalog | [Foundation delivery spec, §5](https://docs.google.com/document/d/1VWcmmd-CEQRXLwbeWdtt2qLfy_UHgTQbOfjpDrWNN0w/edit) |
| N05 mechanics and gates | [UX delivery spec, §1](https://docs.google.com/document/d/1VsO-Qi_RcsTjOqT8jtGMdYWPI3yXtrTf2CAI3Tm26cI/edit) |
| N01 and N03 | [Standards 0.4.1 and tokens 0.4.0](https://drive.google.com/file/d/1dbOZ_ise5kYDs_vUptlHE6E5kkkELNCv/view) |
| N02 data | [GUI3 Icon Atlas 6.5.1](https://drive.google.com/file/d/1iE3YtXU5QgBHhM8FcItc82hc_ks8vnqh/view) |
| N00 | Original `gui3-graph-starter.zip` validator and graph, cross-checked with all 17 manifests in [Plans-Specs](https://drive.google.com/drive/folders/1MBuoJuhYVL7c-zF_8RDiF15J5jlFuBpi). The source URL for each manifest is in `integration/reference/plan-manifests.json`. |

The N04 and N05 tarballs are initial development releases. The combined M1/M2/M3 program gates include upstream icon packages and downstream host or primitive acceptance. M1's published `@gui3/icons-*@1.x` pin still needs the upstream npm artifacts. The current release uses verified atlas data and records the distinction in the package documentation. Qualification in the team's Windows Code-OSS fork is a separate host run.
