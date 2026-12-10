import type { Gui3StateSpec } from "../types";

export const states: Gui3StateSpec[] = [
  {
    "id": "pam6-448g-170gbd",
    "trigger": "Select 448G PAM6 Scale-Up mode",
    "acceptance": "Renders 6-level / 5-eye PAM6 diagram (.codicon-eye-pam6) with FFE + RC + DFE + a*MLSD pipeline."
  },
  {
    "id": "pam4-ara-212g",
    "trigger": "Select Marvell Ara 3nm 1.6T PAM4 mode",
    "acceptance": "Renders 4-level / 3-eye PAM4 diagram (.codicon-eye-pam4) with concatenated KP4 FECo + FECi."
  },
  {
    "id": "nrz-alaska-56g",
    "trigger": "Select Alaska C NRZ host mode",
    "acceptance": "Renders 2-level / 1-eye NRZ diagram (.codicon-eye-nrz) with gearbox."
  },
  {
    "id": "coherent-aquila-16qam",
    "trigger": "Select Aquila O-band coherent-lite mode",
    "acceptance": "Renders 16-QAM IQ constellation (.codicon-constellation-16qam)."
  }
];
