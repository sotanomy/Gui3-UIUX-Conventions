# GUI3 UX Core Reviewer

Open `index.html` in a desktop browser. The source, GUI3 tokens, licensed icon vectors and React runtime are embedded in the page. The four capture objects are local fixtures. Applying a selection changes this session's state after a simulated acknowledgement.

## Try the workflow

1. Focus Input channel and press ↓. Focus moves to Trigger filter. Press Enter to select it. Input channel keeps its Current marker until you choose Apply selection.
2. Choose Follow output to navigate to the adjacent object. Session history records the origin and destination. The final object's action follows its input.
3. Hover over Quick inspect and move diagonally into the preview. Keyboard and touch users can activate the same control. Pin this preview to inspect that specific object.
4. Open Mark reviewed, then press Escape twice. The first Escape returns focus to Mark reviewed. The second returns focus to the workbench trigger.
5. Open window and pin the inspector there. Select a new object in the original workspace. The auxiliary workspace follows the selection and its pinned dialog retains the original object. The two windows maintain separate dismissal stacks.

Use Theme and Density to compare the published N03 profiles. The standalone defaults are GitHub Light Default and One Dark Pro. The two high-contrast profiles come from GUI3. Compact, Comfortable and Touch change the actual control targets. A selected object, the currently applied object and keyboard focus each have a separate cue.

## Rebuild and test

Use Node 22.13+ or Node 24 with the sibling `gui3-ux-core` source directory. From this reviewer directory, run:

```sh
npm ci
npm run build
npx playwright install chromium
npm test
```

Set `GUI3_CORE_DIR` to an unpacked `@gui3/ux-core` tarball directory to build from the installed public entries instead. `GUI3_BROWSER` accepts `chromium`, `firefox` or `webkit`. Install the selected engine with Playwright. `GUI3_BROWSER_PATH` overrides the selected browser executable. On Linux, Playwright's `install --with-deps` installs missing system dependencies when needed.

Each test opens the generated `index.html` from disk. Chromium and Firefox run with network emulation offline. In WebKit the suite blocks HTTP(S) because its offline emulation also rejects file navigation. All three suites reject any attempted HTTP(S) request or uncaught page error. Seven tests cover keyboard, pointer, touch emulation, concurrent windows, nested dialogs, linked objects, selected/current state, themes and reflow. See [QA.md](QA.md) for recorded runs.

## Implementation

`src/Workbench.jsx` owns the fixture and shared selection. `src/Inspector.jsx` composes the package's hover, portal and dismissal APIs into an inspect-and-pin workflow. The preview measures its anchor when opened and after scroll or resize. Pointer trajectory decisions are owned by the core. All visible workbench styling remains in this reviewer.

`vendor/tokens.css` is the unmodified generated stylesheet from `@gui3/tokens@0.4.0`. The included theme licenses and the embedded notices cover styles, artwork and React. The UI uses the default command icon adapter and excludes the optional full commercial artwork bundle.
