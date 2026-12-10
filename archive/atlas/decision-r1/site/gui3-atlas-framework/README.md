# GUI3 Atlas Framework

Build a compact, self-contained React workbench for reviewing a UI convention in a working case. The reusable package provides a case catalog and an independently composable six-region frame. The UI Container Atlas supplies interaction examples. GUI3 Latest Standard controls implementation.

## Install

Use the versioned Dev tarball together with the private @gui3/tokens 0.4.0 and @gui3/ux-core 0.1.0 tarballs and React 19. The host provides React DOM.

```sh
npm install ./gui3-atlas-framework-0.1.0-alpha.1.tgz ./gui3-ux-core-0.1.0.tgz ./gui3-tokens-0.4.0.tgz react@19 react-dom@19
```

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
