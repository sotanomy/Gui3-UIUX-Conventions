import { page, part, source, state } from "./contracts";

export const machine = page({
  id: "rive.state-machine-graph", title: "State machine graph", group: "Animate workspace", pattern: "canvas",
  description: "Rive opens the selected machine graph in place of the timeline. The Idle and Engaged dial states are an atlas reconstruction of a data-bound transition.",
  purpose: "Distinguish editing a transition from running the machine against the artboard.",
  placement: "The active graph occupies the animation panel beneath the stage. The selected transition exposes its settings at the right.",
  sizing: "Keep state labels readable as the stage and graph divide the editor.",
  overflow: "Graph navigation and zoom operate on the graph independently of the stage.",
  keyboard: "Atlas Tab and Enter inspect a graph part. The Rive playback header can direct keyboard events to the running machine.",
  states: [
    state("graph","Graph open","Choose a state machine in Animate mode.","Idle and Engaged are connected below the sample dial.","The stage and the directional state path are both visible."),
    state("transition","Transition selected","Select the direction indicator between the two states.","The active arrow is highlighted. The inspector identifies its duration and condition.","The condition belongs to Idle → Engaged."),
    state("playing","Machine playing","Start the machine and change the bound engaged value to true.","The sample stage displays an engaged dial and a playback header. Engaged becomes active in this example.","The preview and its highlighted state agree.")
  ],
  elements: [
    part("layer-graph","State layer graph","group","Below the artboard.","Independent pane with a local node field.","Arrange the states of the selected layer."),
    part("edge","Directional transition","link","Between Idle and Engaged.","An arrow with a selectable direction indicator.","Select the transition to inspect its condition and timing."),
    part("condition","Transition condition","group","In the selection inspector.","A compact source, operator and value row.","Require the bound boolean to be true before taking this edge.", ["transition"]),
    part("stage-preview","Playback stage","region","Above the graph.","A framed artboard with a sample dial.","Observe the artwork driven by the state machine."),
    part("playback","Playback header","toolbar","At the top of the playing stage.","Label and stop affordance along the preview boundary.","Identify and stop the currently previewed machine.", ["playing"])
  ],
  sources: [source("Rive · State Machine Overview","https://rive.app/docs/editor/state-machine/state-machine","Creating a state machine, Graph controls and Layer options. The layer overflow can duplicate the layer together with its states and transitions."),source("Rive · Transitions","https://rive.app/docs/editor/state-machine/transitions","Transition direction, conditions and properties.")], related:["rive.timeline","rive.selection-inspector"]
});
