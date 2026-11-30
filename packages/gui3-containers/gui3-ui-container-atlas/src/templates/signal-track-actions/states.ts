import type { UIState } from "../../catalog/types";

export const states: UIState[] = [
  {
    "id": "idle",
    "label": "At rest",
    "trigger": "Move focus and the pointer outside the clock track.",
    "description": "The track name and waveform are visible.",
    "acceptance": "The two trailing controls are absent and the track keeps its width."
  },
  {
    "id": "hover",
    "label": "Actions revealed",
    "trigger": "Hover the clock track, or tap its name in Try controls.",
    "description": "The row gains a thin accent and two named controls.",
    "acceptance": "Move between controls without collapsing the action strip."
  },
  {
    "id": "focused",
    "label": "Keyboard focus",
    "trigger": "Use Tab to focus the clock track and then its controls.",
    "description": "A focus ring identifies the active track or control.",
    "acceptance": "Space or Enter toggles the focused action; the pressed state matches the visible result."
  }
];
