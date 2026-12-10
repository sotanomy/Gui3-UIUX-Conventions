import type { Gui3PartSpec } from "../types";

export const parts: readonly Gui3PartSpec[] = [
  { id: "reg-db-selector", role: "button", icon: "register-database", grid: "16x16 MIT (0xF6D0)", keyboard: "Enter / Space", description: "Opens SystemRDL 2.0 / IP-XACT CSR Register Database & [31:0] bitfields.", states: ["csr-rdl-spec", "uvm-ral-verify", "openroad-pnr-sta", "postsilicon-shmoo"] },
  { id: "ral-mirror-btn", role: "button", icon: "uvm-ral-mirror", grid: "16x16 MIT (0xF6E9)", keyboard: "Enter / Space", description: "Syncs IEEE 1800.2 UVM RAL shadow registers & SVA assertions.", states: ["csr-rdl-spec", "uvm-ral-verify", "openroad-pnr-sta", "postsilicon-shmoo"] },
  { id: "pnr-sta-btn", role: "button", icon: "cts-htree-skew", grid: "16x16 MIT (0xF703)", keyboard: "Enter / Space", description: "Inspects balanced H-tree CTS, scan chains, and STA setup/hold slack.", states: ["csr-rdl-spec", "uvm-ral-verify", "openroad-pnr-sta", "postsilicon-shmoo"] },
  { id: "shmoo-lab-btn", role: "button", icon: "shmoo-plot-vdd-freq", grid: "16x16 MIT (0xF70E)", keyboard: "Enter / Space", description: "Switches to post-silicon VDD vs Frequency Shmoo characterization.", states: ["csr-rdl-spec", "uvm-ral-verify", "openroad-pnr-sta", "postsilicon-shmoo"] },
];
