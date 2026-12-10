import type { Gui3StateSpec } from "../types";

export const states: Gui3StateSpec[] = [
  {
    "id": "explorer-active",
    "trigger": "Activate Compass Dockview tab",
    "acceptance": "Switches active tab from .codicon-tab-compass-line to .codicon-tab-compass-fill while siblings remain 1px line."
  },
  {
    "id": "terminal-active",
    "trigger": "Activate Terminal Dockview tab",
    "acceptance": "Switches active tab to .codicon-tab-terminal-fill."
  },
  {
    "id": "beaker-active",
    "trigger": "Activate BioLab Dockview tab",
    "acceptance": "Switches active tab to .codicon-tab-beaker-fill."
  },
  {
    "id": "power-standby",
    "trigger": "Toggle IEC 60417 hardware switch",
    "acceptance": "Toggles .nf-iec-power to .nf-iec-sleep-mode."
  }
];
