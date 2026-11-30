import type { ContainerNode } from "../../types";
import { guide, part, state } from "./parts";

export const playback: ContainerNode = {
  id:"foxglove.playback",app:"foxglove",title:"Recording playback and range",group:"Time navigation",pattern:"timeline",evidence:"documented",
  description:"A recording-wide transport advances or seeks the log-time cursor. A range editor stages new playback bounds.",
  purpose:"Revisit a moment across panels even when subscribed topics published at different times.",
  states:[
    state("paused","Paused recording","Pause at the example timestamp.","The play action and current time sit beneath both sample topics.","The timeline marker and the current-time readout agree."),
    state("playing","Playing recording","Start playback.","The transport shows pause and a later sample appears in the topic views.","The action indicates that playback can now be paused."),
    state("seek","Seek across topics","Seek forward to the example cursor at 12.0 s.","Each topic shows its latest eligible message. Their sample timestamps differ.","Both topic timestamps are at or before the cursor."),
    state("range","Edit playback bounds","Open Adjust playback range and move its handles.","The draft interval has two endpoints, editable values and an Update action.","The example 4–16 s bounds match the highlighted portion of the 20 s recording.")
  ],
  elements:[
    part("transport","Playback transport","toolbar","Bottom of recording workspace.","Single command row.","Toggle playback and read the current log time.","Name the current action as Play or Pause."),
    part("bar","Recording scrubber","slider","Spans the transport's recording extent.","Track with playhead and buffered section.","Seek all subscribed panels to a common log time.","Expose the current time and recording extent."),
    part("samples","Topic readouts","group","Panels above the transport.","One labeled readout for each topic.","Show the latest sample available for each topic after the seek.","Display per-topic timestamps separately from the global cursor."),
    part("bounds","Range editor","dialog","Above the transport in the fixture.","Bounded surface with start, end and confirmation.","Stage range changes and apply them with Update.","Name both fields, their units and the commit action.")
  ],
  sources:[guide("Foxglove · Playback","https://docs.foxglove.dev/docs/visualization/playback","Log-time ordering, lookback, buffers, playback shortcuts and staged range editing. The time series and timestamps are local examples.")],
  contract:{placement:"One shared playback bar sits beneath the panel layout.",sizing:"Keep room for the transport while letting its track grow with width.",overflow:"Bound the range editor within the available workspace.",keyboard:"Space toggles playback. Left and Right step the cursor by 100 ms in the documented shortcuts.",accessibility:"Expose a readout for both current recording time and each example message.",implementation:"Treat the playhead, playback bounds and per-topic message times as separate values."},
  tokens:["time.playhead","recording.buffer","range.selectedFill"],related:["foxglove.linked-plots","rerun.time-panel"]
};
