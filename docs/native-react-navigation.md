# Open a workbench surface from a GUI3 Atlas

[VSCode Rich v0.3.5](https://github.com/sotanomy/vscode-rich/releases/tag/v0.3.5) hosts reviewed React modules inside Code-OSS 1.152.0. The workbench owns the editor group, sidebar and keyboard focus. Supply the React body of your page or view and let the host switch surfaces. Keep one workbench window and use a stable ID for each destination.

## Wire one action

Use the [development package](../packages/gui3-atlas-framework/package.json) with a TypeScript-aware bundler. Its navigation subpath has no React, shell or DOM dependency at runtime. Pass the bridge supplied by the host. Call the action on a user gesture.

```ts
import {
  revealNativeSurface,
  type IHostBridge,
} from '@gui3/atlas-framework/core/navigation';

export async function showTasks(bridge: IHostBridge): Promise<boolean> {
  return revealNativeSurface(bridge, 'view', 'vscodeRich.quickTasks');
}
```

For an existing React surface, you can also call the bridge directly. The [generated contract](../packages/gui3-atlas-framework/core/richCoreContract.ts) exposes the same IDs to command dispatchers.

| Destination | Helper kind | Native API when `bridge.navigation` is present | Command ID |
| --- | --- | --- | --- |
| Workbench editor | `page` | `bridge.navigation.openPage('workbench')` | `vscodeRich.openPage` |
| Quick Tasks sidebar | `view` | `bridge.navigation.openView('vscodeRich.quickTasks')` | `vscodeRich.openView` |
| Suite Directory | `contribution` | `bridge.navigation.openContribution('gui3.atlas-00')` | `vscodeRich.openContribution` |
| Layer Studio on desktop | `page` | `bridge.navigation.openPage('studio.layers')` | `vscodeRich.openPage` |
| Signal Desk with a desktop window grant | `trustedPackage` | `bridge.navigation.openTrustedPackage?.('example.signal-desk', reviewedSha256)` | `vscodeRich.openTrustedPackage` |
| Layer Studio on the web | `contribution` | `bridge.navigation.openContribution('studio.layers')` | `vscodeRich.openContribution` |

The methods return `Promise<boolean>`. A true result means the host accepted the request. Wait for the target's visible state before measuring interactivity. On false, retain the current content and focus. A missing target, loss of workspace trust or a disposed bridge can all return false. Report rejected promises through your normal error UI.

Use `bridge.runCommand` for host commands exposed to the surface. For example, a native command dispatcher can call `bridge.runCommand<boolean>('vscodeRich.openView', 'vscodeRich.quickTasks')`. Never retry a denied navigation request by issuing a command. For VSIX code, check `vscode.commands.getCommands()` before using these IDs with `vscode.commands.executeCommand`.

## Reuse the same component

- Keep UI, state and actions together in a React module. Use a thin entry point for either a portable `.vsrix` or the reviewed product contribution under `contribs/`. Share the component and pass the bridge as a dependency. Dispose subscriptions and unmount the React root when the owning surface closes.
- In a trusted workspace, the product can load a bundled contribution after matching its reviewed ID and SHA-256. A page uses a native editor pane and a view uses a real sidebar `ViewPane`. The user can return to the same editor in the active group without creating a webview per page.
- Personal `.vsrix` installs start in isolation. A trusted workbench window can open a reviewed snapshot natively after the user approves it. Stock VS Code can use the compatible VSIX loader with its webview. An installed archive cannot grant itself native privileges. Keep standalone Atlas routes available when `bridge.targetTier !== 'core-dom'` or `bridge.navigation` is absent. The helper returns false without issuing any command in either case.

## Build and open Signal Desk

Signal Desk uses React 19, TypeScript and Vite 6 to inspect a local sample trace. Open the example from the v0.1.3 source release. Download the v0.3.5 React UI and Vite plugin tarballs to one directory and compare them with the host release checksums. [Example source](https://github.com/sotanomy/vscode-rich-extension-examples/tree/v0.1.3/vite-signal-desk) · [VSCode Rich assets and SHA256SUMS](https://github.com/sotanomy/vscode-rich/releases/tag/v0.3.5)

From `vite-signal-desk/` with Node 24 and npm 11, run the following commands. The setup helper checks both tarballs against the example's dependency lock.

```sh
node setup.mjs "/path/to/release-assets"
npm ci --ignore-scripts
npm run build
```

The Vite config registers `vsrix({ id, title, version, entry })` from `@vscode-rich/vite-vsrix`. The entry is a default-exported React component and can import local CSS and use `useHostBridge()`. The plugin bundles the module and stylesheet, mounts them in a private shadow root, and returns a handle that unmounts React and removes the root. The release archive is `dist/example.signal-desk.vsrix`. Its full SHA-256 is `bff309e98bbc9f564690bbd21df576d7148da6869b265dd97265a8f74125843c`. Source changes produce a new build for review. [Plugin API](https://github.com/sotanomy/vscode-rich/tree/v0.3.5/packages/vite-vsrix)

1. Choose **VSRIX: Install Package** and select the archive. **VSRIX: Open Package** opens a new installation in an isolated webview.
2. For native execution, review the code, dependencies and archive first. In a trusted VSCode Rich desktop workspace choose **VSRIX: Trust and Open Native Package...**, select Signal Desk and compare the full digest before approving. The native renderer runs the approved module with workbench privileges. The grant covers that ID and digest in the current window.
3. In Signal Desk, choose **Jump to peak** and inspect sample 46. Open **Quick Tasks** and return. From an Atlas action, use the reviewed archive digest when the action requires that exact build.

```ts
const opened = await revealNativeSurface(bridge, 'trustedPackage', 'example.signal-desk', reviewedSha256);
```

This calls the optional `bridge.navigation.openTrustedPackage(id, sha256?)`. With the digest omitted, the host looks for the active grant for the ID. The helper returns false when trusted navigation is unavailable, the digest is invalid or the host declines the route. Approval requires the workbench's user command. Choose **VSRIX: Revoke Native Trust...** to close the approved native instance. Reloading the window ends its grants. Reinstalling, replacing or removing the package revokes the matching grant. [Desktop loader and trust lifecycle](https://github.com/sotanomy/vscode-rich/tree/v0.3.5/examples/vsrix-host)

## Check 0.3.6 RC 1 with the stable GUI3 lock

Keep [the development lock](../config/vscode-rich-source-of-truth.json) on VSCode Rich v0.3.5. The [candidate release](https://github.com/sotanomy/vscode-rich/releases/tag/v0.3.6-rc.1) is tagged `v0.3.6-rc.1`. Its product metadata reports `v0.3.6`. The changed host contract belongs to a separate evaluation. Run `npm run verify:vscode-rich` on the current GUI3 checkout. Use `python3 tools/subrepo_bridge.py --workspace .. --candidate` from InS to check the candidate checkout. Running the GUI3 synchronizer against the candidate would change the active development source.

1. Follow the [Signal Desk candidate walkthrough](https://github.com/sotanomy/vscode-rich-extension-examples/tree/fc00273c134237d234f3b2303a38bb18f4bd22b7#try-the-v036-rc1-sdk-in-a-separate-folder). The helper creates a fresh project with the verified React UI and Vite plugin tarballs. Use `npm run compare` after a successful build. The script compares the archive with the published sample and its sidecar. For an edited package, retain both digests and review the changes before approval.
2. Use an empty profile in the portable candidate. Install the sample, cancel its first native prompt and confirm isolation. After review, approve the exact archive and call `revealNativeSurface` with its digest. Retain a keyboard edit, open Quick Tasks, return and verify focus, the same control and the edited value. Revoke and check that a new trusted request fails. Reinstalling the same bytes must invalidate a pending prompt.
3. Compare [the candidate catalog](https://github.com/sotanomy/vscode-rich/releases/download/v0.3.6-rc.1/catalog.json) with the current lock. All 21 Atlas archives match the original [examples v0.1.3 downloads](https://github.com/sotanomy/vscode-rich-extension-examples/releases/tag/v0.1.3) in both the Windows portable ZIP and the catalog VSIX. The three Studio packages and Signal Desk are also byte-identical across these two releases. The Studio lock describes the three creative applications separately.

The [seven-perspective scorecard](https://github.com/sotanomy/vscode-rich/releases/download/v0.3.6-rc.1/scorecard-0.3.6.json) has 28.5% weighted coverage. Native Windows performance and graphics remain unmeasured. The Linux and Wine compatibility results do not qualify the hardware. Use [the pinned test and audit join](https://github.com/sotanomy/vscode-rich-InS/blob/569442c36d65293aef2604acfad6348e0234edea/docs/windows-pair-runner.md) for three matched pairs on an interactive Windows x64 console. Keep results separate from any proposal to change GUI3 release pins.

## Promote a Studio example

The [Studio sources](https://github.com/sotanomy/vscode-rich-extension-examples/tree/v0.1.2/studio) share a [React mount and disposal adapter](https://github.com/sotanomy/vscode-rich-extension-examples/blob/v0.1.2/studio/mount.tsx). Use `studio.layers`, `studio.motion` or `studio.color` with the route your build supplies. On desktop, try **Open Layer Studio** (`vsrix.core.studio.layers.open`). On the web, open **Contributions** and select **Layer Studio**. From GUI3, call `revealNativeSurface(bridge, 'page', 'studio.layers')` for the desktop build or use kind `'contribution'` for the web build.

To edit the example, use Node 24.23.0 and the [examples v0.1.2 checkout](https://github.com/sotanomy/vscode-rich-extension-examples/tree/v0.1.2). Run `pnpm setup:starter`, `pnpm build:studio` and `pnpm test:studio`. Review the TSX, dependencies, generated module, commands and cleanup. For an unchanged example, compare the archive against the reviewed [Studio lock](https://github.com/sotanomy/vscode-rich/blob/v0.3.5/studio.lock.json). For a changed build, obtain a new independent review and digest. A local digest alone cannot establish trust.

In a private VSCode Rich v0.3.5 checkout, set `PACKAGE` to the absolute path of `artifacts/studio/studio.layers.vsrix` and `REVIEWED_SHA256` to the approved archive digest. Inspect the [promotion plan](https://github.com/sotanomy/vscode-rich/tree/v0.3.5/packages/vsrix-studio), then run the command for your chosen target.

```sh
studio=packages/vsrix-studio/cli.mjs
node "$studio" plan "$PACKAGE"

# Web. Start with the 21 reviewed Atlas pairs in a private staging directory.
node "$studio" promote "$PACKAGE" "${VSRIX_CONTRIBS:?Set the review directory}" --as contrib --sha256 "$REVIEWED_SHA256"

# Desktop. APP_EXTENSIONS points to resources/app/extensions in a staging build.
node "$studio" promote "$PACKAGE" "${APP_EXTENSIONS:?Set the staging directory}/vr-studio-layers" --as core --sha256 "$REVIEWED_SHA256"

# Library. Import mount from @vsrix/studio.layers and dispose its handle on close.
node "$studio" promote "$PACKAGE" ./packages/studio-layers --as library --sha256 "$REVIEWED_SHA256"
```

For web assembly, repeat promotion for each approved Studio package with its own digest. Run `VSRIX_CONTRIBS="${VSRIX_CONTRIBS:?}" node scripts/assemble-contribs.mjs "${SURFACES:?}"` with `SURFACES` set to the clean staging build's `out/vs/workbench/contrib/vscodeRich/browser/surfaces`. The [assembler](https://github.com/sotanomy/vscode-rich/blob/v0.3.5/scripts/assemble-contribs.mjs) replaces the registry from that complete input. Expect 24 entries after adding all three. Keep the original [21-package Atlas catalog](https://github.com/sotanomy/vscode-rich-extension-examples/blob/v0.1.2/contributions.lock.json) unchanged.

Check the result by selecting the sailboat, pressing Right Arrow and switching to Suite Directory and back. Confirm that X moved from 245 to 246, focus returns and the editor reuses its tab. Check that an incorrect hash fails before loading the module. Compare with the [host verification archive](https://github.com/sotanomy/vscode-rich/releases/download/v0.3.5/verification-0.3.5.zip) and record the OS, host revision and route you actually exercised.

## Verify a change

Start with the [lock](../config/vscode-rich-source-of-truth.json), [synchronizer](../tools/repository/sync-vscode-rich.mjs) and [focused tests](../tests/functional/vscode-rich-source-of-truth.test.mjs). Run these at the GUI3 root on Node 22.18+ or 24 for the TypeScript runtime tests.

```sh
npm run verify:vscode-rich
node --test tests/functional/vscode-rich-source-of-truth.test.mjs
```

Both commands work offline. If you have the pinned product checkout, compare it without writing files.

```sh
npm run verify:vscode-rich -- --from ../vscode-rich
```

The comparison verifies the product release, patch and token fingerprints, VSRIX contract, both bridge source files, Atlas catalog pin, Studio lock, personal trust contract and Vite release asset identities. To adopt a reviewed host revision, run `npm run sync:vscode-rich -- --from ../vscode-rich` twice and check that the second run leaves the generated files unchanged. Refresh the affected package digests before submitting.

For desktop acceptance, open a trusted workspace. Set a filter on the workbench page, open Quick Tasks, type an unsaved draft, then return to the page and sidebar. Check both values, keyboard focus and the editor tab count. Open Suite Directory twice and confirm that the host reuses the active group's tab. Check a missing package and a restricted workspace for safe failure. Record cold and warm switch timings separately, together with the host build and evidence of the visible destination. The contract tests only exercise dispatch and source alignment.
