# Open a workbench surface from a GUI3 Atlas

VSCode Rich v0.3.3 hosts reviewed React modules inside Code-OSS 1.152.0. The workbench owns the editor group, sidebar and keyboard focus. Supply the React body of your page or view and let the host switch surfaces. Keep one workbench window and use a stable ID for each destination.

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

The methods return `Promise<boolean>`. A true result means the host accepted the request. Wait for the target's visible state before measuring interactivity. On false, retain the current content and focus. A missing target, loss of workspace trust or a disposed bridge can all return false. Report rejected promises through your normal error UI.

Use `bridge.runCommand` for host commands exposed to the surface. For example, a native command dispatcher can call `bridge.runCommand<boolean>('vscodeRich.openView', 'vscodeRich.quickTasks')`. Never retry a denied navigation request by issuing a command. For VSIX code, check `vscode.commands.getCommands()` before using these IDs with `vscode.commands.executeCommand`.

## Reuse the same component

- Keep UI, state and actions together in a React module. Use a thin entry point for either a portable `.vsrix` or the reviewed product contribution under `contribs/`. Share the component and pass the bridge as a dependency. Dispose subscriptions and unmount the React root when the owning surface closes.
- In a trusted workspace, the product can load a bundled contribution after matching its reviewed ID and SHA-256. A page uses a native editor pane and a view uses a real sidebar `ViewPane`. The user can return to the same editor in the active group without creating a webview per page.
- Personal `.vsrix` installs stay in the isolated loader. Stock VS Code can use the compatible VSIX loader with its webview. An installed archive cannot grant itself native privileges. Keep standalone Atlas routes available when `bridge.targetTier !== 'core-dom'` or `bridge.navigation` is absent. The helper returns false without issuing any command in either case.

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

The comparison verifies the product release, patch and token fingerprints, VSRIX contract and both bridge source files. To adopt a reviewed host revision, run `npm run sync:vscode-rich -- --from ../vscode-rich` twice and check that the second run leaves the generated files unchanged. Refresh the affected package digests before submitting.

For desktop acceptance, open a trusted workspace. Set a filter on the workbench page, open Quick Tasks, type an unsaved draft, then return to the page and sidebar. Check both values, keyboard focus and the editor tab count. Open Suite Directory twice and confirm that the host reuses the active group's tab. Check a missing package and a restricted workspace for safe failure. Record cold and warm switch timings separately, together with the host build and evidence of the visible destination. The contract tests only exercise dispatch and source alignment.
