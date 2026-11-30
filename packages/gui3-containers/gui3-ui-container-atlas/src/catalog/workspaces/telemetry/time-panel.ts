import type { ContainerNode } from "../../types";
import { guide, part, state } from "./parts";

export const timePanel: ContainerNode = {
  id:"rerun.time-panel",app:"rerun",title:"Time panel and event streams",group:"Time navigation",pattern:"timeline",evidence:"documented",
  description:"An entity tree and event rows share a horizontal time axis. The current timeline can be a frame sequence or another logged time dimension.",
  purpose:"Investigate which components were actually recorded at a chosen point in time.",
  states:[
    state("streams","Entity streams","Open the Time panel on the example frame timeline.","Two entity rows line up with their event marks.","Each row has its own pattern of logged events."),
    state("expanded","Components expanded","Expand the robot entity.","Component rows appear beneath the parent with their individual event marks.","Tree indentation and timeline rows align."),
    state("scrub","Frame inspected","Drag the vertical cursor to frame 12.","A common cursor crosses the streams and the current frame readout changes.","The frame ruler and readout identify frame 12."),
    state("loop","Loop selection","Shift-drag frames 8–16, then select looping over the selection.","A band spans those frames across all rows.","The range and current frame remain separately readable.")
  ],
  elements:[
    part("dimension","Active timeline","combobox","Time panel toolbar.","Compact timeline name field.","Determine which time dimension the ruler expresses.","Name the active dimension alongside the current value."),
    part("streams","Streams tree","tree","Left of the time ruler.","Labels aligned with event rows.","Expand entities to reveal recorded components and children.","Expose entity hierarchy and expanded state."),
    part("events","Recorded events","group","Time axis beside the streams tree.","Per-stream rows of event marks.","Reveal which frames contain logged events for a particular stream.","Name each row and its time dimension."),
    part("playhead","Current frame","slider","A vertical rule across the streams.","Single position on the active time axis.","Scrub the recording at a chosen frame.","Provide a textual current-frame value."),
    part("loop-range","Selected loop range","region","Between selected endpoints on the time axis.","Shaded span shared by all stream rows.","Constrain loop playback to a selected region.","Give both endpoints in the active time dimension.")
  ],
  sources:[guide("Rerun · Timeline","https://rerun.io/docs/reference/viewer/timeline","Documents stream rows, logged event circles, timeline selection, scrubbing, zoom and looping."),guide("Rerun · Configure the viewer","https://rerun.io/docs/getting-started/configure-the-viewer","Describes Shift-drag range selection and timeline inspection.")],
  contract:{placement:"A bottom time panel shares horizontal coordinates between all visible stream rows.",sizing:"Allocate a stable label column and a flexible time ruler.",overflow:"Pan or zoom the time axis separately from expanding the entity hierarchy.",keyboard:"The Viewer guide describes Shift-drag to select a region. Tab is the atlas inspection gesture.",accessibility:"Expose the selected frame, range endpoints and active time dimension as text.",implementation:"Use one time transform for event positions, cursor and selected range. Preserve per-stream sample density."},
  tokens:["stream.rowHeight","time.cursor","time.loopSelection"],related:["foxglove.playback","rerun.selection-inspector"]
};
