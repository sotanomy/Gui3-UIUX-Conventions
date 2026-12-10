import type { Gui3PartSpec } from "../types";

export const parts: Gui3PartSpec[] = [
  {
    "id": "dock-tab-active",
    "role": "tab[aria-selected=true]",
    "icon": "tab-compass-fill",
    "grid": "16x16 paired fill",
    "keyboard": "Click / ArrowRight",
    "description": "Solid fill icon state for active Dockview pane.",
    "states": [
      "explorer-active",
      "terminal-active",
      "beaker-active",
      "power-standby"
    ]
  },
  {
    "id": "dock-tab-inactive",
    "role": "tab[aria-selected=false]",
    "icon": "tab-terminal-line",
    "grid": "16x16 1px line",
    "keyboard": "Click / Tab",
    "description": "1px (75 UPM) wireframe icon for inactive pane.",
    "states": [
      "explorer-active",
      "terminal-active",
      "beaker-active",
      "power-standby"
    ]
  },
  {
    "id": "iec-power-pill",
    "role": "switch",
    "icon": "iec-power",
    "grid": "16x16 Nerd Font nf-*",
    "keyboard": "Enter / Space",
    "description": "IEC 60417 power/standby toggle.",
    "states": [
      "explorer-active",
      "terminal-active",
      "beaker-active",
      "power-standby"
    ]
  },
  {
    "id": "figma-drag-chip",
    "role": "button[draggable=true]",
    "icon": "svg-library-pack",
    "grid": "16x16 DataTransfer SVG",
    "keyboard": "Drag to Figma / IDE",
    "description": "HTML5 SVG drag-and-drop chip for Figma, Nucleo, and Pichon.",
    "states": [
      "explorer-active",
      "terminal-active",
      "beaker-active",
      "power-standby"
    ]
  }
];
