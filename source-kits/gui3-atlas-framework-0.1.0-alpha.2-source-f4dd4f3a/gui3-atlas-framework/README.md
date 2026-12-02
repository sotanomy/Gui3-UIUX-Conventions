# GUI3 Atlas Framework

Build a compact, self-contained React workbench for reviewing a UI convention in a working case. The reusable package provides a case catalog and an independently composable six-region frame. The UI Container Atlas supplies interaction examples. GUI3 Latest Standard controls implementation.

## Install

This standalone Dev candidate requires `@gui3/containers@0.1.0-alpha.5`, `@gui3/primitives@0.1.0-alpha.2`, `@gui3/tokens@0.4.0`, `@gui3/ux-core@0.1.0` and React 19 with React DOM in the same consumer. Do not replace the N07 alpha.3 resolution in the shared Charts, Tree, Table or Forms workbenches. The released r5 catalog and shared Atlas are unchanged.

For an offline install, extract the source kit's runtime archives beside the candidate tarball.

```sh
npm install --offline --ignore-scripts --no-audit --no-fund --strict-peer-deps --save-exact \
  ./gui3-atlas-framework-0.1.0-alpha.2.tgz ./vendor/gui3-containers-0.1.0-alpha.5.tgz \
  ./vendor/gui3-primitives-0.1.0-alpha.2.tgz ./vendor/gui3-tokens-0.4.0.tgz \
  ./vendor/gui3-ux-core-0.1.0.tgz ./vendor/react-19.2.0.tgz \
  ./vendor/react-dom-19.2.0.tgz ./vendor/scheduler-0.27.0.tgz
```

For the installed Atlas, open `node_modules/@gui3/atlas-framework/gui3-atlas-framework.html` on disk. Its 11 script-free casebook pages and the font are local. Alternatively open `gui3-atlas-framework.html` in the full standalone offline ZIP. Keep the HTML and casebook folder together.

## Build the editable source

Extract the source ZIP and the separate toolchain ZIP into the same destination. The package folder and `vendor/` must be siblings. Use Node 24 LTS.

```sh
cd gui3-atlas-framework
npm ci --offline --ignore-scripts --no-audit --no-fund --strict-peer-deps
npm run build
npm run casebook
npm test
npm pack --offline
npm run demo -- --tarball ./gui3-atlas-framework-0.1.0-alpha.2.tgz
```

Open `demo/gui3-atlas-framework.html` next to the generated `demo/atlas-casebook/`. Set `PLAYWRIGHT_MODULE` and `CHROMIUM_EXECUTABLE` as needed, then run `npm run test:browser` to replay a local Chromium test with external networking disabled. Set `AXE_MODULE` to a local axe-core script for the additional accessibility matrix. The source kit records the exact tested release inputs.

## Browse and pin a state

In the standalone Atlas, use Find state and enter a title, state ID or source filename. Press Enter for the best match. TSX source shows the executing specimen source, and Copy TSX falls back to selecting the full source if clipboard access is denied. Pin a state to hold its registered expected result while another specimen runs. Pinning does not store edits. The inspector sits beside the editor on wide screens and below it on narrow screens.

## Register a case

```tsx
import { useState } from "react";
import { ConventionAtlas, type AtlasCase } from "@gui3/atlas-framework";
import "@gui3/tokens/tokens.css";
import "@gui3/atlas-framework/styles.css";

function Pin() {
  const [pinned, setPinned] = useState(false);
  return <button aria-pressed={pinned} onClick={() => setPinned(!pinned)}>Pin</button>;
}

const pin: AtlasCase = {
  id: "pin", group: "Selection", title: "Pin the selection",
  convention: "A toggle announces its current pressed state.",
  action: "Focus Pin and press Space twice.",
  expected: "The pressed state cycles on and off. Focus stays on Pin.",
  keyboard: "Tab reaches Pin. Space or Enter toggles it.",
  source: Pin.toString(), render: () => <Pin/>
};

export function Review() {
  return <ConventionAtlas title="Selection Atlas" cases={[pin]}/>;
}
```

Use a unique, stable case ID. Link directly with `#case=pin`. Supply human-readable source text from the authored file for a distributed build. A case’s React component owns its interactions. Theme, density and switching to the source tab preserve the mounted live example. Selecting a different case starts that case fresh. Use the `references` field for case-specific links. The inspector always links to the [binding standard](https://drive.google.com/drive/folders/1s97RD0pDoPURMr7JSxC_NrBhMBsBHNbK) and the [design reference](https://ui-container-atlas.duongtu.chatgpt.site).

## Compose a custom Atlas

Pass `titlebar`, `activitybar`, `explorer`, `editor`, `inspector` and `statusbar` React nodes to `AtlasFrame`. Native DOM elements retain their semantics and receive the region class. Other node types render within a region wrapper. Omit either side panel to reclaim its track, or use `explorerOpen` and `inspectorOpen` to hide regions while preserving their component state. The slot consumer controls navigation, narrow-screen policy and overlay behavior. Supply a standard theme and density through the frame props.

## Author reviewable states

Pass a case’s ordered `states: AtlasState[]` to enable the **States** editor tab. Each record supplies its stable ID, title, transition action, observable result, initial and ending focus, and `staticUrl` for the script-free specimen. The live view stays mounted while the reviewer inspects states or source. A URL such as `#case=register-draft&state=pending` supplies the selected stable state ID to `render(stateId)`. Seed your real specimen from this ID. Reset specimen remounts the current state. Preserve the same stable case and state IDs in static-page links.

Use the [case authoring guide](casebook/AUTHORING.md) and [static state catalog](casebook/index.html) to connect stable state IDs, carrier, placement, input, visible outcome and focus return. The `casebook` export provides the authored state registry.

The `registry` export identifies both components and their source of authority. Dev evidence covers the tested standalone browser workflows. Native Code-OSS verification is a separate host check.
