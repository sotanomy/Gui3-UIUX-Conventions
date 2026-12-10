import type {AtlasCase} from "@gui3/atlas-framework";
import {TrackSettings} from "./TrackSettings";
import {trackStates, type TrackStateId} from "./states";
import source from "case-source:track-settings/TrackSettings.tsx";

export const trackSettingsCase: AtlasCase = {
  id: "track-settings", title: "Track settings", group: "Anchored editors",
  convention: "The track owns its committed scale. Its anchored editor owns a temporary draft and keeps the waveform visible.",
  action: "Open Track settings on Analog A. Apply 0, replace it with 40 and press Enter. Reopen, type 75 and cancel.",
  expected: "An invalid entry keeps 20 mV/div. Applying 40 changes the scale and waveform together. Cancel preserves 40.",
  keyboard: "Enter or Space opens the editor and focuses Vertical scale. Enter applies a valid value. Escape discards the draft and returns to Track settings. Tab can leave the panel.",
  source, render: (stateId?: string) => <TrackSettings initialState={stateId && Object.hasOwn(trackStates, stateId) ? stateId as TrackStateId : "closed"}/>,
  references: [
    {label:"Worked track editor specification",url:"https://docs.google.com/document/d/1B6eXOHFS5xvsvrtl38uuxpQpdv3YROE6P-PfPBQwluI/edit"},
    {label:"UI Container Atlas · Track settings",url:"https://ui-container-atlas.duongtu.chatgpt.site/#container=atlas-templates.track-settings&state=invalid&tab=specification"},
  ],
};
