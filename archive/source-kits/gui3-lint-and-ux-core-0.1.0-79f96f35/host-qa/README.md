# Auxiliary-window conformance fixture

A controller in the opener imports `@gui3/ux-core/dom` and receives a trigger from a second, same-origin `Window`. The test opens a native modal there through its public API, then opens a nested inspector inside the top layer. The opener keeps its own inspector open throughout.

| Interaction | Assertion |
| --- | --- |
| Open a detached inspector | Its owner document contains the portal, native modal and one N03 token sheet. The opener has its own overlay. |
| Change the detached workbench | Theme, density, and the scoped `--vscode-editor-background` update inside the open portal. The opener retains its initial density. |
| Move focus and open a child | The native modal blocks focus on background controls. Enter opens the child inside the modal. The first Escape restores the nested trigger before the dismiss callback. |
| Scroll the trigger off-screen, press Escape, close the window | The second Escape restores its launcher without moving the viewport. Portal roots are removed and the opener’s own Escape handler still works. |

## Reproduce

Use Node 22.12 or newer for Electron's package installer. Run from `host-qa` in the extracted release.

```sh
npm ci
npm test
npx playwright-core install firefox webkit
npm run test:firefox
npm run test:webkit
```

On a Linux CI host with no display, run `GUI3_ELECTRON_HEADLESS=1 npm test`. Playwright may require its documented system dependencies for the browser you select. Each test serves its own fixture and CSS on an ephemeral loopback port. Dependencies and browser binaries are needed at installation time.

`GUI3_UX_CORE` can point to an extracted N05 npm package or source directory. The default is `../gui3-ux-core`. `GUI3_TOKENS_CSS` selects a different N03 stylesheet. The default is `../reviewer/vendor/tokens.css`.

## Verification record for 0.1.0

All four scenarios passed in Linux x64 headless Electron 45.5.0 (Chromium 156.0.8078.109), Firefox 144.0.2 and WebKit 26.0. Electron used real `BrowserWindow` instances. Firefox and WebKit used Playwright’s Linux builds. The log in `results.txt` records the independent processes. Windows, macOS, the Code-OSS workbench host and assistive-technology sessions remain host-level verification targets.
