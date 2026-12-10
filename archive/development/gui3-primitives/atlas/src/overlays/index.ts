import type {Scenario} from "../scenario-types.js";
import {AliasScene, AvailabilityScene, EmptyScene, FormScene, ImeScene, SearchScene} from "./combobox-scenes.js";
import {DelayedHint, FocusHint, LiveHint} from "./tooltip-scenes.js";
import {BridgeScene, InspectScene, PreserveFocus} from "./hovercard-scenes.js";
import {DraftScene, NestedScene, ReflowScene} from "./popover-scenes.js";
import {DocumentsScene} from "./document-isolation.js";
import "./overlay-scenes.css";

export const overlayScenarios: Scenario[] = [
  {id:"combo-search", title:"Find a signal by name", group:"Selection", controls:["Combobox"],
    tags:["query","keyboard","commit"], task:"Type “receive”, move down to Receive ready, then press Enter.",
    expected:"The identifier stays clk.capture while browsing, then changes to rx.ready.", Demo:SearchScene},
  {id:"combo-empty", title:"Recover from an empty search", group:"Fields", controls:["Combobox"],
    tags:["empty","cancel","escape"], task:"Type “missing”, press Enter on the empty result, then press Escape.",
    expected:"The empty message cannot be selected. Escape restores Capture clock and the last query stays visible.", Demo:EmptyScene},
  {id:"combo-availability", title:"Skip a reserved capture source", group:"Selection", controls:["Combobox"],
    tags:["disabled","keyboard","availability"], task:"Type “scope”, then press Down and Enter.",
    expected:"Navigation skips reserved Scope B. Scope C becomes the committed capture source.", Demo:AvailabilityScene},
  {id:"combo-ime", title:"Commit after text composition", group:"Fields", controls:["Combobox"],
    tags:["IME","composition","international"], task:"With a Japanese IME, compose 受信 and confirm the composition. Press Enter again to choose Receive.",
    expected:"The composing Enter keeps the list open. Enter after composition emits one selection for rx.", Demo:ImeScene},
  {id:"combo-form", title:"Submit a stable form value", group:"Fields", controls:["Combobox","Button"],
    tags:["form","native","identifier"], task:"Choose Receive valid and submit the export form.",
    expected:"FormData serializes source=rx.valid. The picker continues to display Receive valid.", Demo:FormScene},
  {id:"combo-aliases", title:"Search signals by register address", group:"Selection", controls:["Combobox"],
    tags:["custom filter","lookup","address"], task:"Type the alias 0x44 and press Enter.",
    expected:"The result shows Receive ready. Its address is 0x44 and its stable identifier is rx.ready.", Demo:AliasScene},
  {id:"tooltip-focus", title:"Read a command hint from the keyboard", group:"Overlays", controls:["Tooltip"],
    tags:["focus","escape","keyboard"], task:"Focus Fit markers, read its description, dismiss with Escape, then activate it with Enter.",
    expected:"Focus remains on Fit markers. Dismissal leaves the count unchanged and activation increments it once.", Demo:FocusHint},
  {id:"tooltip-live-label", title:"Describe the current export scope", group:"Overlays", controls:["Select","Tooltip"],
    tags:["context","description","binding"], task:"Choose Visible lanes, then focus and activate Export range.",
    expected:"The hint names all visible lanes. The completed export shows the same scope.", Demo:LiveHint},
  {id:"tooltip-delay", title:"Tune a pointer dwell hint", group:"Overlays", controls:["Select","Tooltip"],
    tags:["delay","pointer","focus"], task:"Select 800 ms. Pass briefly over Insert timestamp, hover again and pause, then activate it.",
    expected:"A brief pass shows no hint. A sustained hover shows the description, and activation inserts sample.time.", Demo:DelayedHint},
  {id:"hovercard-bridge", title:"Move from a marker to its preview", group:"Overlays", controls:["HoverCard","Button"],
    tags:["pointer","safe travel","preview"], task:"Hover Marker M3. Move directly into the card, pause over Pin marker, then click it.",
    expected:"The card stays open during the crossing and pause. Pinned marker becomes M3.", Demo:BridgeScene},
  {id:"hovercard-inspect", title:"Inspect a preview with the keyboard", group:"Overlays", controls:["HoverCard","Button"],
    tags:["keyboard","focus return","preview"], task:"Focus Review endpoints, press Enter, Tab to RX sink, activate it, then press Escape.",
    expected:"The inspected endpoint becomes RX sink. Escape returns focus to Review endpoints.", Demo:InspectScene},
  {id:"hovercard-focus", title:"Consult a reference while typing", group:"Overlays", controls:["Input","HoverCard","Button"],
    tags:["passive preview","focus","editing"], task:"Focus Marker note. Hover Format reference, move away and continue typing without clicking the field.",
    expected:"The preview leaves keyboard focus in Marker note. Typed characters appear in the draft.", Demo:PreserveFocus},
  {id:"popover-draft", title:"Edit a draft and apply it explicitly", group:"Overlays", controls:["Popover","Input","Button"],
    tags:["draft","apply","dismiss"], task:"Edit the alias and press Escape. Reopen, edit again and choose Apply alias.",
    expected:"Escape discards the draft. Apply changes the readout and returns focus to Edit channel alias.", Demo:DraftScene},
  {id:"popover-nested", title:"Restore a range through nested confirmation", group:"Overlays", controls:["Popover","Button"],
    tags:["nested","confirmation","focus return"], task:"Open Display settings and Restore range. Use Escape to step back, reopen the confirmation, then restore the full range.",
    expected:"Escape closes the confirmation first. Restoring closes both layers, sets the range to 0–256 and focuses Display settings.", Demo:NestedScene},
  {id:"popover-reflow", title:"Keep a popup attached during layout changes", group:"Overlays", controls:["Popover","Button"],
    tags:["reflow","resize","collision"], task:"Open Channel display. Show metadata, then narrow and widen the column with the popup still open.",
    expected:"The same popup follows the moving trigger vertically and horizontally. It stays inside the viewport.", Demo:ReflowScene},
  {id:"popover-documents", title:"Keep two document overlay stacks independent", group:"Workflows", controls:["Popover","Button"],
    tags:["iframe","ownerDocument","escape"], task:"Open Primary options, then Auxiliary options inside the embedded inspector. Pin the auxiliary view and press Escape there.",
    expected:"Only Auxiliary options closes. Its pin persists, its trigger regains focus, and Primary options remains open.", Demo:DocumentsScene}
];
