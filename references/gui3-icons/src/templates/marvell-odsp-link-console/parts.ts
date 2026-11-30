import type { Gui3PartSpec } from "../types";

export const parts: Gui3PartSpec[] = [
  {
    "id": "eye-scope",
    "role": "button",
    "icon": "eye-pam6",
    "grid": "16x16 (1200 UPM)",
    "keyboard": "Click to inspect",
    "description": "Modulation eye & constellation scope.",
    "states": [
      "pam6-448g-170gbd",
      "pam4-ara-212g",
      "nrz-alaska-56g",
      "coherent-aquila-16qam"
    ]
  },
  {
    "id": "host-xbar",
    "role": "button",
    "icon": "xbar-8x8",
    "grid": "16x16 (1200 UPM)",
    "keyboard": "Tab / Enter",
    "description": "Any-to-any 8x8 SerDes crossbar.",
    "states": [
      "pam6-448g-170gbd",
      "pam4-ara-212g",
      "nrz-alaska-56g",
      "coherent-aquila-16qam"
    ]
  },
  {
    "id": "rx-dsp-mlsd",
    "role": "button",
    "icon": "dsp-mlsd-trellis",
    "grid": "16x16 (1200 UPM)",
    "keyboard": "Tab / Enter",
    "description": "FFE + RC + DFE + a*MLSD detector.",
    "states": [
      "pam6-448g-170gbd",
      "pam4-ara-212g",
      "nrz-alaska-56g",
      "coherent-aquila-16qam"
    ]
  },
  {
    "id": "concatenated-fec",
    "role": "button",
    "icon": "fec-concatenated",
    "grid": "16x16 (1200 UPM)",
    "keyboard": "Tab / Enter",
    "description": "Outer KP4 FECo + inner soft FECi.",
    "states": [
      "pam6-448g-170gbd",
      "pam4-ara-212g",
      "nrz-alaska-56g",
      "coherent-aquila-16qam"
    ]
  }
];
