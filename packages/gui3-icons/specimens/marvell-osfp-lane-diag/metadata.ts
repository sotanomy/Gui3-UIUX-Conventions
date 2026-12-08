import type { Gui3TemplateMetadata } from "../types";

export const metadata: Gui3TemplateMetadata = {
  "slug": "marvell-osfp-lane-diag",
  "title": "Marvell 1.6T OSFP / Alaska AEC 8-Lane CMIS & Loopback Strip",
  "icon": "osfp-1600g-module",
  "summary": "8x200G lane health, TDECQ mask, FEC error-bin monitor, PRBS31Q/58 generator, and declarative popover='auto' Host/Line loopback selector.",
  "mwgGuide": "declarative-dialog-popover-control + html (<details>)",
  "mwgUrl": "https://www.marvell.com/content/dam/marvell/en/public-collateral/dsp/marvell-ara-pam4-dsp-product-brief.pdf",
  "ponytailRung": "Rung 3 (Declarative popovertarget controls Host/Line loopback without custom dropdown JS)",
  "id": "atlas-templates.marvell-osfp-lane-diag"
};
