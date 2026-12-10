import type { Gui3StateSpec } from "../types";

export const states: Gui3StateSpec[] = [
  {
    "id": "osfp-1600g-dr8",
    "trigger": "Mount 1.6T OSFP DR8 module",
    "acceptance": "Displays finned OSFP transceiver, 1.4 dB TDECQ, and 0 uncorrectable FEC frames."
  },
  {
    "id": "alaska-aec-1600g",
    "trigger": "Switch to Alaska A 1.6T AEC",
    "acceptance": "Displays retimed active copper twinax assembly."
  },
  {
    "id": "lpo-sipho-1600g",
    "trigger": "Switch to 1.6T LPO Light Engine",
    "acceptance": "Displays DSP-less TIA + linear driver + SiPho engine."
  },
  {
    "id": "cpo-6400g-engine",
    "trigger": "Switch to 6.4T 3D SiPho CPO",
    "acceptance": "Displays 32x200G co-packaged optical engine."
  }
];
