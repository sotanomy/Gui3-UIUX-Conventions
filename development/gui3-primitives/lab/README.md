# Signal inspector

Open `demo.html` in a browser. It includes the React consumer, styles, fixture data, icons and notices. It works from a local file without a server.

1. Select **Stream ready** in Signal catalog. The inspector follows the selection.
2. Turn on **Pin inspector**, then choose **Capture clock** in the catalog. The inspector keeps Stream ready. Unpin to follow the catalog again.
3. Type a signal name in **Inspect signal**. Arrow keys move through matches. Enter applies the active match. Escape cancels the search.
4. Change **Preview width** to **320 px**, then try the touch density and a high-contrast theme. Keep an inspector open to check its anchored controls within the narrower surface.
5. Use **Inspector options** to hide the role, or open its nested **Restore defaults** confirmation. **Activity** records recent session commands.
6. Set **Data state** to **Pending** to hold metadata loading and see which commands remain available. **Read only** locks the local alias. These are controlled fixture states.

Copy identifier uses the browser’s clipboard permission. The result appears in the status line. No network or device connection is required.

## Build and verify

Use Node 20.19+ with npm. From this folder, install using `npm ci`, run `npm run typecheck`, then `npm run build`. The consumer resolves GUI3 through the packed libraries in `vendor/`. Run `npx playwright install chromium firefox` to install test browsers, then `npm test`. See the release verification report for the actual engines and checks run.
