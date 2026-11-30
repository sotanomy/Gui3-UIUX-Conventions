import type { ContainerNode } from "../../types";
import { guide, part, state } from "./parts";

export const linkedPlots: ContainerNode = {
  id:"foxglove.linked-plots",app:"foxglove",title:"Synchronized plot windows",group:"Time navigation",pattern:"timeline",evidence:"documented",
  description:"Timestamp-based plot panels can share an x-axis zoom window while each series retains its own y scale.",
  purpose:"Compare the same interval across differently scaled quantities without moving the recording cursor.",
  states:[
    state("full","Full range","Open two timestamp plots on the example recording.","Both plots show the full 0–20 s interval with the same time cursor.","The two x axes use identical endpoints."),
    state("synced","Linked zoom","Enable Sync with other plots and zoom a timestamp plot.","Both x axes show 6–14 s while their vertical scales retain their units.","The cursor at 8 s is one quarter of the way across each plot."),
    state("local","Independent zoom","Disable synchronization on one plot and zoom that plot.","Only one plot shows 6–14 s. The other retains 0–20 s.","The same cursor appears at different relative positions."),
    state("hover","Hover readout","Hover a trace with Show values enabled.","A local sample readout follows the pointer at 12 s while playback stays at 8 s.","The hover rule and recording cursor are identifiable separately.")
  ],
  elements:[
    part("setting","Sync with other plots","checkbox","In plot settings in the example.","Compact toggle row.","Include eligible timestamp plots in synchronized zooming.","Provide checked state in text or a check mark."),
    part("first","Velocity plot","region","Upper plot.","A bordered plot with its own y axis.","Display one quantity against the selected x window.","Name the quantity and units."),
    part("second","Steering plot","region","Lower plot.","Independent plot sharing the same stacked width.","Keep its scale and legend local while following a linked time window.","Display the exact x interval on this plot."),
    part("value","Legend value","status","Alongside the velocity trace's legend.","Compact timestamp and numeric value.","Read the quantity at the cursor or hovered location when enabled.","Differentiate hover time from playback time.")
  ],
  sources:[guide("Foxglove · Plot panel","https://docs.foxglove.dev/docs/visualization/panels/plot","Timestamp synchronization, current playback indicator, time-window options and current or hover legend values. Sample traces are illustrative.")],
  contract:{placement:"Each plot owns a legend and axes. Synchronization connects compatible x windows.",sizing:"Allocate independent y scales and the same horizontal plot extent in the comparison.",overflow:"Keep series drawings clipped to the plotting region and axis labels visible.",keyboard:"Atlas keyboard review exposes the settings and both plot surfaces.",accessibility:"Pair scale and unit labels with each trace. Use distinct rules for hover and playback.",implementation:"Represent shared zoom bounds, local y ranges, pointer time and recording time separately."},
  tokens:["axis.time","plot.playhead","plot.hoverRule"],related:["foxglove.playback","rerun.time-panel"]
};
