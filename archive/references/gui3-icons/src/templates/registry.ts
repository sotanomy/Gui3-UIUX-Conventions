import type { Gui3Template } from "./types";
import { template as chipRegisterDbInspector } from "./chip-register-db-inspector";
import { template as gui3KnowledgeVault } from "./gui3-knowledge-vault";
import { template as codeossCompact40pxToolbar } from "./codeoss-compact-40px-toolbar";
import { template as marvellOdspLinkConsole } from "./marvell-odsp-link-console";
import { template as marvellOsfpLaneDiag } from "./marvell-osfp-lane-diag";
import { template as codiconActionToolbar } from "./codicon-action-toolbar";
import { template as imeQuickpickPalette } from "./ime-quickpick-palette";
import { template as treeDisclosureRow } from "./tree-disclosure-row";
import { template as slotDensityInspector } from "./slot-density-inspector";
import { template as lineFillDockTabs } from "./line-fill-dock-tabs";

export const gui3Templates: readonly Gui3Template[] = [
  chipRegisterDbInspector,
  gui3KnowledgeVault,
  codeossCompact40pxToolbar,
  marvellOdspLinkConsole,
  marvellOsfpLaneDiag,
  codiconActionToolbar,
  imeQuickpickPalette,
  treeDisclosureRow,
  slotDensityInspector,
  lineFillDockTabs,
];
