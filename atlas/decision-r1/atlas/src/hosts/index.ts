import type {Scenario} from "../scenario-types.js";
import {ResponsiveToolbar, ResizableInspector} from "./ContainerWorkflows.js";
import {ScopedPortal, Targets} from "./HostCapabilities.js";

export const hostScenarios: Scenario[] = [
  {id:"host-responsive-toolbar",title:"Keep command identity in a narrow toolbar",group:"Host surfaces",controls:["Button","ToggleButton"],
    tags:["N07","toolbar","responsive","keyboard"],task:"Invoke Inspect current capture, constrain the toolbar to 280 px, then invoke its inspection glyph. Arrow to the next toolbar command.",
    expected:"The constrained toolbar uses glyphs. Both presentations inspect capture 0, and the reachable Clear command retains its full accessible name.",Demo:ResponsiveToolbar},
  {id:"host-split-inspector",title:"Resize a split without losing a lane draft",group:"Host surfaces",controls:["Button","Input","ToggleButton"],
    tags:["N07","split pane","pointer","keyboard","draft"],task:"Name lane 0, then focus the divider and press Right or drag it. Visit lane 1 and return to lane 0.",
    expected:"The divider moves, the draft remains attached to lane 0, and lane 1 can keep a different alias.",Demo:ResizableInspector},
  {id:"host-touch-target",title:"Compare a glyph’s size with its touch target",group:"Host surfaces",controls:["IconButton","Select"],
    tags:["touch","density","geometry","pointer"],task:"Compare compact, comfortable and touch density. Tap or click just inside the button border, outside the glyph.",
    expected:"The hit area measures at least 24, 32 and 44 CSS pixels respectively. The icon keeps its optical size and each activation increments the counter once.",Demo:Targets},
  {id:"host-token-portal",title:"Carry a local host token into a popup",group:"Host surfaces",controls:["Popover","ToggleButton"],
    tags:["Code-OSS","tokens","portal","scoped theme"],task:"Override the left focus color and open Inspect left role. Compare its resolved token with the left and right surfaces. Close with Escape and restore inheritance.",
    expected:"The left surface and its popup use the override. The sibling keeps its own color. Restoring inheritance makes the two surface values agree.",Demo:ScopedPortal}
];
