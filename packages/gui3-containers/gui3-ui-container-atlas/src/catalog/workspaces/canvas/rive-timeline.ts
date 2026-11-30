import { page, part, source, state } from "./contracts";
export const timeline = page({
  id:"rive.timeline",title:"Animation timeline and work area",group:"Animate workspace",pattern:"timeline",description:"The selected artboard owns its timelines. The atlas reconstructs one timeline with two keyed properties and a movable playback work area.",purpose:"Review a section of an animation while retaining its full duration and authored keys.",
  placement:"Under the preview stage in Animate mode.",sizing:"Align property names with track rows and give the time ruler the remaining width.",overflow:"Pan or zoom the time view to reveal keys outside its current range.",keyboard:"Rive documents Space for play/pause and comma or period for single-frame stepping.",
  states:[
    state("keys","Keyed timeline","Select the Sweep timeline.","Rotation and opacity are keyed on two tracks at the beginning of the example.","The left track names align with their key rows."),
    state("scrubbed","Scrubbed frame","Drag the playhead along the ruler.","The sample dial rotates, the playhead advances and the current frame changes.","The displayed frame and stage pose correspond."),
    state("work-area","Work area","Enable Work Area and drag its bounds, or right-click selected keys and choose Set work area.","A bounded playback interval appears above the unchanged key tracks.","Both interval ends remain distinguishable from the current-time marker."),
    state("settings","Time display settings","Click the time display above the timeline.","Timeline settings show current time, duration, playback speed and snap interval.","The settings panel leaves the keys visible behind it.")
  ],elements:[
    part("tracks","Keyed property tracks","group","Left side of the timeline.","Named rows aligned to the key field.","Identify which property owns each set of keys."),
    part("ruler","Time ruler and playhead","slider","Across the top of the key field.","Ruler labels plus a vertical current-time line.","Scrub the animation to inspect another pose."),
    part("keys","Animation keys","group","Across the keyed tracks.","Discrete diamond marks aligned by time.","Read the timing of the Rotation and Opacity changes."),
    part("work-area","Work area range","group","On the time ruler.","A colored interval with two end handles.","Constrain preview playback to a subsection of the timeline.", ["work-area"]),
    part("settings","Timeline settings","group","Opened from the current-time display.","Compact form with time and speed rows.","Inspect timing settings for the selected timeline.", ["settings"])
  ],sources:[source("Rive · Timeline","https://rive.app/docs/editor/animate-mode/timeline","Creating a timeline, Playing a timeline, Work area and Timeline settings. A time-display click opens settings; initial focus and dismissal are unverified."),source("Rive · Design and Animate Modes","https://rive.app/docs/editor/fundamentals/design-vs-animate-mode","The timeline belongs to the Animate workspace.")],related:["rive.state-machine-graph"]
});
