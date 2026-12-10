import type { Gui3PartSpec } from "../types";

export const parts: Gui3PartSpec[] = [
  {
    "id": "module-form-factor",
    "role": "button",
    "icon": "osfp-1600g-module",
    "grid": "16x16 (1200 UPM)",
    "keyboard": "Click to inspect",
    "description": "Transceiver / AEC / CPO form-factor badge.",
    "states": [
      "osfp-1600g-dr8",
      "alaska-aec-1600g",
      "lpo-sipho-1600g",
      "cpo-6400g-engine"
    ]
  },
  {
    "id": "tdecq-monitor",
    "role": "status",
    "icon": "tdecq-eye-mask",
    "grid": "16x16 (1200 UPM)",
    "keyboard": "Focusable",
    "description": "IEEE 802.3dj TDECQ eye compliance mask.",
    "states": [
      "osfp-1600g-dr8",
      "alaska-aec-1600g",
      "lpo-sipho-1600g",
      "cpo-6400g-engine"
    ]
  },
  {
    "id": "fec-bins",
    "role": "button",
    "icon": "fec-syndrome-bin",
    "grid": "16x16 (1200 UPM)",
    "keyboard": "Tab / Enter",
    "description": "FEC codeword error-bin histogram.",
    "states": [
      "osfp-1600g-dr8",
      "alaska-aec-1600g",
      "lpo-sipho-1600g",
      "cpo-6400g-engine"
    ]
  },
  {
    "id": "loopback-popover-btn",
    "role": "button[popovertarget]",
    "icon": "loopback-host-line",
    "grid": "16x16 (1200 UPM)",
    "keyboard": "Enter / Space / Esc",
    "description": "Host/Line loopback popover trigger.",
    "states": [
      "osfp-1600g-dr8",
      "alaska-aec-1600g",
      "lpo-sipho-1600g",
      "cpo-6400g-engine"
    ]
  }
];
