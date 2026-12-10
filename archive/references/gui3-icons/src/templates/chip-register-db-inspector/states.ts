import type { Gui3StateSpec } from "../types";

export const states: readonly Gui3StateSpec[] = [
  { id: "csr-rdl-spec", trigger: "Default HSI & SystemRDL 2.0 Register DB view", acceptance: "Renders .codicon-register-database (0xF6D0), .codicon-register-bitfield, and .codicon-systemrdl-spec." },
  { id: "uvm-ral-verify", trigger: "Select UVM RAL & Formal DV mode", acceptance: "Highlights .codicon-uvm-ral-mirror and .codicon-sva-assertion-prop." },
  { id: "openroad-pnr-sta", trigger: "Select DFT, PnR & STA mode", acceptance: "Displays .codicon-cts-htree-skew, .codicon-dft-scan-chain, and .codicon-sta-setup-hold." },
  { id: "postsilicon-shmoo", trigger: "Select Post-Silicon Lab Bring-Up mode", acceptance: "Displays .codicon-shmoo-plot-vdd-freq and .codicon-wafer-map-bin." },
];
