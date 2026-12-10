// Auto-generated lossless 10 GUI3 & Silicon Fixtures (40 States, 39 Parts) + @gui3/product-icons 1.150.0 Chrome Slots
export interface Gui3TemplateMetadata {
  readonly id?: string;
  readonly slug: string;
  readonly title: string;
  readonly icon: string;
  readonly summary: string;
  readonly mwgGuide?: string;
  readonly mwgUrl?: string;
  readonly ponytailRung?: string;
}

export interface Gui3StateSpec {
  readonly id: string;
  readonly trigger: string;
  readonly acceptance: string;
}

export interface Gui3PartSpec {
  readonly id: string;
  readonly role: string;
  readonly icon: string;
  readonly grid: string;
  readonly keyboard: string;
  readonly description: string;
  readonly states: readonly string[];
}

export interface Gui3FixtureDefinition {
  readonly metadata: Gui3TemplateMetadata;
  readonly states: readonly Gui3StateSpec[];
  readonly parts: readonly Gui3PartSpec[];
}

export const GUI3_ICON_FIXTURES_10: readonly Gui3FixtureDefinition[] = [
  {
    metadata: {
  id: "atlas-templates.chip-register-db-inspector",
  slug: "chip-register-db-inspector",
  title: "Silicon Chip-Development Workbench — CSR Register DB, UVM RAL, OpenROAD PnR & Shmoo Lab",
  icon: "register-database",
  summary: "Unifies all 8 chip-development engineering teams on the 16x16 vscode-codicons wireframe grid (0xF6D0-0xF70F, MIT).",
  mwgGuide: "html (<details> + <search>) + 40px single-row toolbar",
  mwgUrl: "https://www.accellera.org/downloads/standards/systemrdl",
  ponytailRung: "Rung 1 & 3 (64 Clean-room MIT 16x16 silicon engineering icons across all 8 chip teams)",
},
    states: [
  { id: "csr-rdl-spec", trigger: "Default HSI & SystemRDL 2.0 Register DB view", acceptance: "Renders .codicon-register-database (0xF6D0), .codicon-register-bitfield, and .codicon-systemrdl-spec." },
  { id: "uvm-ral-verify", trigger: "Select UVM RAL & Formal DV mode", acceptance: "Highlights .codicon-uvm-ral-mirror and .codicon-sva-assertion-prop." },
  { id: "openroad-pnr-sta", trigger: "Select DFT, PnR & STA mode", acceptance: "Displays .codicon-cts-htree-skew, .codicon-dft-scan-chain, and .codicon-sta-setup-hold." },
  { id: "postsilicon-shmoo", trigger: "Select Post-Silicon Lab Bring-Up mode", acceptance: "Displays .codicon-shmoo-plot-vdd-freq and .codicon-wafer-map-bin." },
],
    parts: [
  { id: "reg-db-selector", role: "button", icon: "register-database", grid: "16x16 MIT (0xF6D0)", keyboard: "Enter / Space", description: "Opens SystemRDL 2.0 / IP-XACT CSR Register Database & [31:0] bitfields.", states: ["csr-rdl-spec", "uvm-ral-verify", "openroad-pnr-sta", "postsilicon-shmoo"] },
  { id: "ral-mirror-btn", role: "button", icon: "uvm-ral-mirror", grid: "16x16 MIT (0xF6E9)", keyboard: "Enter / Space", description: "Syncs IEEE 1800.2 UVM RAL shadow registers & SVA assertions.", states: ["csr-rdl-spec", "uvm-ral-verify", "openroad-pnr-sta", "postsilicon-shmoo"] },
  { id: "pnr-sta-btn", role: "button", icon: "cts-htree-skew", grid: "16x16 MIT (0xF703)", keyboard: "Enter / Space", description: "Inspects balanced H-tree CTS, scan chains, and STA setup/hold slack.", states: ["csr-rdl-spec", "uvm-ral-verify", "openroad-pnr-sta", "postsilicon-shmoo"] },
  { id: "shmoo-lab-btn", role: "button", icon: "shmoo-plot-vdd-freq", grid: "16x16 MIT (0xF70E)", keyboard: "Enter / Space", description: "Switches to post-silicon VDD vs Frequency Shmoo characterization.", states: ["csr-rdl-spec", "uvm-ral-verify", "openroad-pnr-sta", "postsilicon-shmoo"] },
],
  },
  {
    metadata: {
  id: "atlas-templates.gui3-knowledge-vault",
  slug: "gui3-knowledge-vault",
  title: "Clean-Room MIT Knowledge Vault, Sliding Spines & Spatial Canvas",
  icon: "vault-facet",
  summary: "100% commercial-safe MIT replacement for restricted Obsidian brand/custom icons using 16x16 vscode-codicons wireframe geometry.",
  mwgGuide: "html (<details> + <search>) + commercial-oss tier gate",
  mwgUrl: "https://obsidian.md/brand",
  ponytailRung: "Rung 1 & 3 (Clean-room MIT 16x16 Codicon icons eliminate commercial trademark risk)",
},
    states: [
  { id: "commercial-mit", trigger: "Default commercial GUI3 build", acceptance: "Renders .codicon-vault-facet, .codicon-stacked-spine-tabs, .codicon-wikilink-brackets, and .codicon-canvas-edge-label with zero restricted vendor trademarks." },
  { id: "sliding-spines", trigger: "Select Spines mode", acceptance: "Displays multi-hop vertical spine tab indicator on 16x16 pixel grid." },
  { id: "spatial-canvas", trigger: "Select JSON Canvas 1.0 mode", acceptance: "Renders .codicon-canvas-edge-label and .codicon-canvas-card-node." },
  { id: "local-graph", trigger: "Select 1-Hop Local Graph mode", acceptance: "Switches toggle icon to .codicon-graph-local." },
],
    parts: [
  { id: "vault-switcher-btn", role: "button", icon: "vault-facet", grid: "16x16 MIT (0xF6B0)", keyboard: "Enter / Space", description: "Clean-room hexagonal vault polyhedron replacing restricted Obsidian crystal logo.", states: ["commercial-mit", "sliding-spines", "spatial-canvas", "local-graph"] },
  { id: "spine-tabs-strip", role: "tablist", icon: "stacked-spine-tabs", grid: "16x16 MIT (0xF6BB)", keyboard: "ArrowLeft / Right", description: "Sliding vertical spine tabs for multi-note chains.", states: ["commercial-mit", "sliding-spines", "spatial-canvas", "local-graph"] },
  { id: "wikilink-pill", role: "button", icon: "wikilink-brackets", grid: "16x16 MIT (0xF6B2)", keyboard: "Ctrl+Click", description: "Bidirectional [[wikilink]] and incoming backlink badge.", states: ["commercial-mit", "sliding-spines", "spatial-canvas", "local-graph"] },
  { id: "canvas-graph-toggle", role: "button", icon: "canvas-edge-label", grid: "16x16 MIT (0xF6B9)", keyboard: "Enter / Space", description: "Toggles JSON Canvas labeled edges vs 1-hop local ego-graph.", states: ["commercial-mit", "sliding-spines", "spatial-canvas", "local-graph"] },
],
  },
  {
    metadata: {
  id: "atlas-templates.codeoss-compact-40px-toolbar",
  slug: "codeoss-compact-40px-toolbar",
  title: "Code-OSS Compact 40px Single-Row Control Bar & 0px-Reflow Popover",
  icon: "filter",
  summary: "Implements Compact React Table v2.6.0: one 40px resting row (28px controls, 16px canonical search/filter/sort-precedence/settings/ellipsis glyphs), 0px header shift on Filter open, and single-line fit at 320px.",
  mwgGuide: "declarative-dialog-popover-control + html (<search>)",
  mwgUrl: "https://github.com/GoogleChrome/modern-web-guidance-src/blob/main/guides/ui-behaviors/declarative-dialog-popover-control/guide.md",
  ponytailRung: "Rung 3 (Single 40px CSS flex row + popover='auto' eliminates separate filter-strip layout shift)"
},
    states: [
  { id: "1020px-full", trigger: "Desktop >= 736px viewport", acceptance: "Shows collection identity, search, and labeled 28px Filter/Sort/Display/More controls on one 40px row." },
  { id: "530px-glyph-counts", trigger: "Narrow split pane <= 530px", acceptance: "Collapses command labels to 16px Code-OSS glyphs + numeric rule count badges with accessible names." },
  { id: "320px-single-line", trigger: "Minimum 320px side-panel allocation", acceptance: "Retains search and all enabled commands on one 40px line with 0px horizontal overflow." },
  { id: "filter-popover-open", trigger: "Activate Filter button", acceptance: "Opens top-layer popover='auto' rule editor while preserving exact 40px offset to grid header (0px shift)." }
],
    parts: [
  { id: "compact-search", role: "search", icon: "search", grid: "16x16 in 28px input", keyboard: "Tab / type", description: "Paired with Filter trigger inside one 40px row.", states: ["1020px-full", "530px-glyph-counts", "320px-single-line", "filter-popover-open"] },
  { id: "filter-trigger", role: "button[popovertarget]", icon: "filter", grid: "16x16 + count pill", keyboard: "Enter / Esc", description: "Displays active rule count; opening popover shifts grid header top by 0px.", states: ["1020px-full", "530px-glyph-counts", "320px-single-line", "filter-popover-open"] },
  { id: "sort-trigger", role: "button[popovertarget]", icon: "sort-precedence", grid: "16x16 in 28px btn", keyboard: "Enter / Esc", description: "Canonical sort-precedence glyph per Compact Table v2.6.0.", states: ["1020px-full", "530px-glyph-counts", "320px-single-line", "filter-popover-open"] },
  { id: "display-more", role: "button[popovertarget]", icon: "settings", grid: "16x16 in 28px btn", keyboard: "Enter / Esc", description: "Density, 16x16 grid, and More (ellipsis) exports.", states: ["1020px-full", "530px-glyph-counts", "320px-single-line", "filter-popover-open"] }
],
  },
  {
    metadata: {
  "slug": "marvell-odsp-link-console",
  "title": "Marvell Ara 1.6T & OIF 448G (NRZ / PAM4 / PAM6 / 16-QAM) Link Studio",
  "icon": "marvell-odsp",
  "summary": "Interactive Marvell oDSP modulation & equalization fixture comparing 56G NRZ, 212.5G Ara PAM4, 170 GBd 448G PAM6, and Aquila O-band 16-QAM.",
  "mwgGuide": "natural-interactions + component-specific-light-dark-theme",
  "mwgUrl": "https://www.oiforum.com/wp-content/uploads/OIF-Presentation-Lenin-V3.pdf",
  "ponytailRung": "Rung 2 (Single 1200 UPM Codicon font renders eye diagrams, DSP blocks & telemetry)",
  "id": "atlas-templates.marvell-odsp-link-console"
},
    states: [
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
],
    parts: [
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
],
  },
  {
    metadata: {
  "slug": "marvell-osfp-lane-diag",
  "title": "Marvell 1.6T OSFP / Alaska AEC 8-Lane CMIS & Loopback Strip",
  "icon": "osfp-1600g-module",
  "summary": "8x200G lane health, TDECQ mask, FEC error-bin monitor, PRBS31Q/58 generator, and declarative popover='auto' Host/Line loopback selector.",
  "mwgGuide": "declarative-dialog-popover-control + html (<details>)",
  "mwgUrl": "https://www.marvell.com/content/dam/marvell/en/public-collateral/dsp/marvell-ara-pam4-dsp-product-brief.pdf",
  "ponytailRung": "Rung 3 (Declarative popovertarget controls Host/Line loopback without custom dropdown JS)",
  "id": "atlas-templates.marvell-osfp-lane-diag"
},
    states: [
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
],
    parts: [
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
],
  },
  {
    metadata: {
  "slug": "codicon-action-toolbar",
  "title": "Code-OSS Action Bar & Split-Menu Strip",
  "icon": "play",
  "summary": "Pairs 16px primary action icons with 12px *-compact split chevrons and a declarative popover='auto' overflow menu.",
  "mwgGuide": "declarative-dialog-popover-control + natural-interactions",
  "mwgUrl": "https://github.com/GoogleChrome/modern-web-guidance-src/blob/main/guides/ui-behaviors/declarative-dialog-popover-control/guide.md",
  "ponytailRung": "Rung 3 (Native popovertarget replaces custom dropdown positioning JS)",
  "id": "atlas-templates.codicon-action-toolbar"
},
    states: [
  {
    "id": "default",
    "trigger": "Initial workbench toolbar mount",
    "acceptance": "16px primary Run icon, 12px chevron-down-compact split trigger, and 0-alert bell-dot render with crisp 1px wireframe alignment."
  },
  {
    "id": "menu-open",
    "trigger": "Activate split-chevron or overflow-trigger via click, Enter, or Space",
    "acceptance": "Top-layer popover='auto' menu opens anchored to trigger and light-dismisses on Esc or outside click."
  },
  {
    "id": "compact-12px",
    "trigger": "Switch toolbar density to compact",
    "acceptance": "Uses 12x12 *-compact Codicon variants without subpixel stroke blur."
  },
  {
    "id": "hc-contrast",
    "trigger": "Enable High Contrast Dark",
    "acceptance": "Applies solid #6fc3df borders and #f38518 focus rings."
  }
],
    parts: [
  {
    "id": "primary-run",
    "role": "button",
    "icon": "play",
    "grid": "16x16 (1200 UPM)",
    "keyboard": "Enter / Space",
    "description": "Executes primary workbench command with distinct hover, :active scale, and :focus-visible ring.",
    "states": [
      "default",
      "menu-open",
      "compact-12px",
      "hc-contrast"
    ]
  },
  {
    "id": "split-chevron",
    "role": "button[popovertarget]",
    "icon": "chevron-down-compact",
    "grid": "12x12 compact",
    "keyboard": "Enter / Space / Esc",
    "description": "Declarative popover trigger using 12x12 compact Codicon.",
    "states": [
      "default",
      "menu-open",
      "compact-12px",
      "hc-contrast"
    ]
  },
  {
    "id": "overflow-trigger",
    "role": "button[popovertarget]",
    "icon": "ellipsis",
    "grid": "16x16 (1200 UPM)",
    "keyboard": "Enter / Space",
    "description": "Opens secondary actions via CSS Anchor Positioning.",
    "states": [
      "default",
      "menu-open",
      "compact-12px",
      "hc-contrast"
    ]
  },
  {
    "id": "badge-counter",
    "role": "status",
    "icon": "bell-dot",
    "grid": "16x16 (1200 UPM)",
    "keyboard": "Tab / Enter",
    "description": "Displays active notification status.",
    "states": [
      "default",
      "menu-open",
      "compact-12px",
      "hc-contrast"
    ]
  }
],
  },
  {
    metadata: {
  "slug": "ime-quickpick-palette",
  "title": "IME-Safe Top-Layer <dialog> QuickPick",
  "icon": "search",
  "summary": "Modal <dialog closedby='any'> QuickPick enclosed in <search> with isComposing || keyCode === 229 guard.",
  "mwgGuide": "ime-safe-enter-submit + animate-to-from-top-layer",
  "mwgUrl": "https://github.com/GoogleChrome/modern-web-guidance-src/blob/main/guides/forms/ime-safe-enter-submit/guide.md",
  "ponytailRung": "Rung 3 (<dialog closedby='any'> deletes custom focus-trap & backdrop JS)",
  "id": "atlas-templates.ime-quickpick-palette"
},
    states: [
  {
    "id": "default",
    "trigger": "Press Ctrl+K or /",
    "acceptance": "Top-layer modal <dialog> opens with focus inside <search> input and ::backdrop transition."
  },
  {
    "id": "ime-composing",
    "trigger": "Type Vietnamese/CJK candidate and press Enter to confirm",
    "acceptance": "isImeComposing() blocks premature QuickPick submission on keyCode 229."
  },
  {
    "id": "filtered",
    "trigger": "Type 'chevron' after composition completes",
    "acceptance": "Ranks exact kebab-case prefix matches first."
  },
  {
    "id": "empty-match",
    "trigger": "Enter unmatched query",
    "acceptance": "Shows accessible empty-state guidance without closing dialog."
  }
],
    parts: [
  {
    "id": "dialog-frame",
    "role": "dialog[closedby=any]",
    "icon": "window",
    "grid": "Top-layer ::backdrop",
    "keyboard": "Ctrl+K / Esc",
    "description": "Native modal dialog with light-dismiss and focus trap.",
    "states": [
      "default",
      "ime-composing",
      "filtered",
      "empty-match"
    ]
  },
  {
    "id": "search-landmark",
    "role": "search",
    "icon": "search",
    "grid": "16x16 (1200 UPM)",
    "keyboard": "/",
    "description": "Semantic HTML <search> landmark.",
    "states": [
      "default",
      "ime-composing",
      "filtered",
      "empty-match"
    ]
  },
  {
    "id": "ime-input",
    "role": "searchbox",
    "icon": "keyboard-shortcut",
    "grid": "16x16 (1200 UPM)",
    "keyboard": "IME-safe Enter",
    "description": "Input guarded by isComposing || keyCode === 229.",
    "states": [
      "default",
      "ime-composing",
      "filtered",
      "empty-match"
    ]
  },
  {
    "id": "scope-pills",
    "role": "tablist",
    "icon": "filter",
    "grid": "16x16 (1200 UPM)",
    "keyboard": "Tab / Enter",
    "description": "Filters across 659 Codicons, 7 GUI3 fixtures, and 25 ecosystems.",
    "states": [
      "default",
      "ime-composing",
      "filtered",
      "empty-match"
    ]
  }
],
  },
  {
    metadata: {
  "slug": "tree-disclosure-row",
  "title": "Native <details> Explorer Tree & Seti Icons",
  "icon": "list-tree",
  "summary": "Native <details open>/<summary> directory disclosure with Seti-UI wireframe badges and :focus-within/@media(hover:none) inline actions.",
  "mwgGuide": "html (Disclosures) + natural-interactions (WCAG 1.4.13)",
  "mwgUrl": "https://github.com/GoogleChrome/modern-web-guidance-src/blob/main/guides/html/html/guide.md",
  "ponytailRung": "Rung 3 (Deleted custom closedGroups Set & click re-render loop)",
  "id": "atlas-templates.tree-disclosure-row"
},
    states: [
  {
    "id": "expanded",
    "trigger": "Default open attribute on <details>",
    "acceptance": "Twistie chevron rotates 90deg via CSS and Seti file rows are visible."
  },
  {
    "id": "collapsed",
    "trigger": "Activate <summary> via click, Enter, or Space",
    "acceptance": "Browser collapses child rows natively with zero JS state."
  },
  {
    "id": "selected-row",
    "trigger": "Select metadata.ts row",
    "acceptance": "Applies Code-OSS active row highlight token."
  },
  {
    "id": "action-reveal",
    "trigger": "Keyboard focus inside row or touch device",
    "acceptance": "Inline action buttons stay visible via :focus-within and @media (hover: none)."
  }
],
    parts: [
  {
    "id": "disclosure-summary",
    "role": "summary",
    "icon": "folder-opened",
    "grid": "16x16 (1200 UPM)",
    "keyboard": "Enter / Space",
    "description": "Native disclosure toggle.",
    "states": [
      "expanded",
      "collapsed",
      "selected-row",
      "action-reveal"
    ]
  },
  {
    "id": "twistie-chevron",
    "role": "img[aria-hidden]",
    "icon": "chevron-right",
    "grid": "16x16 (1200 UPM)",
    "keyboard": "CSS [open] rotate",
    "description": "Pure CSS rotation indicator.",
    "states": [
      "expanded",
      "collapsed",
      "selected-row",
      "action-reveal"
    ]
  },
  {
    "id": "seti-file-icon",
    "role": "img[aria-hidden]",
    "icon": "seti-toml",
    "grid": "16x16 (75 UPM)",
    "keyboard": "Click to inspect",
    "description": "Harmonized 1px Seti file-type icon.",
    "states": [
      "expanded",
      "collapsed",
      "selected-row",
      "action-reveal"
    ]
  },
  {
    "id": "inline-actions",
    "role": "toolbar",
    "icon": "git-compare",
    "grid": "16x16 (1200 UPM)",
    "keyboard": "Tab / Enter",
    "description": "Hover, focus-within, and touch-safe row actions.",
    "states": [
      "expanded",
      "collapsed",
      "selected-row",
      "action-reveal"
    ]
  }
],
  },
  {
    metadata: {
  "slug": "slot-density-inspector",
  "title": "Workbench glyph placement",
  "icon": "window",
  "summary": "Inspect a glyph on the Activity Bar, editor tab, compact close and status bar. Choose a placement to see its N03 token.",
  "mwgGuide": "component-specific-light-dark-theme + adapt-scrollbar-to-contrast-preferences",
  "mwgUrl": "https://github.com/GoogleChrome/modern-web-guidance-src/blob/main/guides/ui-atoms/component-specific-light-dark-theme/guide.md",
  "ponytailRung": "Rung 2 (Single 1200 UPM WOFF2 serves all 6 Code-OSS chrome slots)",
  "id": "atlas-templates.slot-density-inspector"
},
    states: [
  {
    "id": "wireframe-16px",
    "trigger": "Default 16px workbench density",
    "acceptance": "75 UPM stroke lands cleanly on 1px CSS pixel boundaries."
  },
  {
    "id": "activity-24px",
    "trigger": "Inspect 24px Activity Bar slot",
    "acceptance": "Renders inside color-scheme: only dark rail container."
  },
  {
    "id": "compact-12px",
    "trigger": "Inspect 12px compact chrome slot",
    "acceptance": "Verifies 12x12 *-compact optical clarity."
  },
  {
    "id": "statusbar-14px",
    "trigger": "Inspect 14px Status Bar item",
    "acceptance": "Verifies contrast against --gui3-wb-statusBar-background."
  }
],
    parts: [
  {
    "id": "slot-activity",
    "role": "region[only-dark]",
    "icon": "marvell",
    "grid": "24px on 48px rail",
    "keyboard": "Click to pin",
    "description": "Isolated dark rail preview.",
    "states": [
      "wireframe-16px",
      "activity-24px",
      "compact-12px",
      "statusbar-14px"
    ]
  },
  {
    "id": "slot-tab",
    "role": "tab",
    "icon": "close-compact",
    "grid": "16px + 12px close",
    "keyboard": "Click to pin",
    "description": "Editor tab icon + compact close.",
    "states": [
      "wireframe-16px",
      "activity-24px",
      "compact-12px",
      "statusbar-14px"
    ]
  },
  {
    "id": "slot-status",
    "role": "status",
    "icon": "pass",
    "grid": "14px dense",
    "keyboard": "Ctrl+J",
    "description": "Dense status bar slot.",
    "states": [
      "wireframe-16px",
      "activity-24px",
      "compact-12px",
      "statusbar-14px"
    ]
  }
],
  },
  {
    metadata: {
  "slug": "line-fill-dock-tabs",
  "title": "Dockview Multi-Pane Tabs, Line+Fill States & Figma Drag",
  "icon": "dock-float-window",
  "summary": "Pairs Remix/Phosphor *-line (inactive) and *-fill (active) tab states, IEC 60417 nf-iec-power switches, Iconify/UnoCSS selectors, and HTML5 SVG drag-to-Figma.",
  "mwgGuide": "natural-interactions + component-specific-light-dark-theme",
  "mwgUrl": "https://github.com/GoogleChrome/modern-web-guidance-src/blob/main/guides/user-experience/natural-interactions/guide.md",
  "ponytailRung": "Rung 3 (Native HTML5 DataTransfer image/svg+xml drag + paired *-line/*-fill glyphs)",
  "id": "atlas-templates.line-fill-dock-tabs"
},
    states: [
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
],
    parts: [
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
],
  },
];

export interface ProductIconChromeSlot {
  readonly slotId: string;
  readonly vscodeId: string;
  readonly region: 'Activity Bar' | 'Title Bar' | 'Explorer Tree' | 'Editor Tabs' | 'Bottom Panel' | 'Status Bar';
  readonly sizePx: 12 | 14 | 16 | 24;
  readonly token: string;
  readonly defaultIcon: string;
  readonly description: string;
}

export const PRODUCT_ICON_CHROME_SLOTS: readonly ProductIconChromeSlot[] = [
  { slotId: 'activity-catalog', vscodeId: 'explorer-view-icon', region: 'Activity Bar', sizePx: 24, token: '--gui3-activity-icon-size', defaultIcon: 'files', description: 'Primary Explorer / 75 Collections tree activity icon (48px rail).' },
  { slotId: 'activity-chip64', vscodeId: 'silicon-regdb-view-icon', region: 'Activity Bar', sizePx: 24, token: '--gui3-activity-icon-size', defaultIcon: 'register-database', description: 'Silicon Chip-Development Engineering (64 MIT glyphs, 0xF6D0-0xF70F).' },
  { slotId: 'activity-fixtures', vscodeId: 'run-view-icon', region: 'Activity Bar', sizePx: 24, token: '--gui3-activity-icon-size', defaultIcon: 'inspect', description: '10 Interactive GUI3 & Silicon Fixtures Lab (40 authored states).' },
  { slotId: 'activity-product-icons', vscodeId: 'extensions-view-icon', region: 'Activity Bar', sizePx: 24, token: '--gui3-activity-icon-size', defaultIcon: 'paintcan', description: '@gui3/product-icons VS Code 1.150.0 chrome slot remapper.' },
  { slotId: 'activity-exporter', vscodeId: 'source-control-view-icon', region: 'Activity Bar', sizePx: 24, token: '--gui3-activity-icon-size', defaultIcon: 'icon-subset-bag', description: 'Subset Bag, Branded u32 TypeScript/Rust exporter & Multi-Atlas Suite.' },
  { slotId: 'title-command-search', vscodeId: 'command-center-search', region: 'Title Bar', sizePx: 14, token: '--gui3-icon-status-size', defaultIcon: 'search', description: 'Title bar Command Center pill trigger (Ctrl+K / Cmd+K / Ctrl+P).' },
  { slotId: 'tree-twistie', vscodeId: 'tree-item-expanded', region: 'Explorer Tree', sizePx: 12, token: '--gui3-icon-compact-size', defaultIcon: 'chevron-right-compact', description: 'Collapsible VS Code sidebar tree group disclosure chevron (rotates 90deg).' },
  { slotId: 'tab-close', vscodeId: 'tab-close', region: 'Editor Tabs', sizePx: 12, token: '--gui3-icon-compact-size', defaultIcon: 'close-compact', description: 'Connected 7px-shoulder editor tab close button (12px compact grid).' },
  { slotId: 'tab-split', vscodeId: 'split-editor-right', region: 'Editor Tabs', sizePx: 16, token: '--gui3-icon-size', defaultIcon: 'split-horizontal', description: 'Editor group action bar Split Editor Right toggle.' },
  { slotId: 'panel-slot-tester', vscodeId: 'panel-terminal-icon', region: 'Bottom Panel', sizePx: 14, token: '--gui3-icon-status-size', defaultIcon: 'symbol-ruler', description: 'Collapsible Bottom Panel (Ctrl+J) Optical Slot & Tone Tester icon.' },
  { slotId: 'status-remote', vscodeId: 'statusbar-remote', region: 'Status Bar', sizePx: 14, token: '--gui3-icon-status-size', defaultIcon: 'remote', description: 'Status bar sovereign host badge (@gui3/atlas-framework 1.150.0).' },
  { slotId: 'status-bell', vscodeId: 'notifications-bell', region: 'Status Bar', sizePx: 14, token: '--gui3-icon-status-size', defaultIcon: 'bell', description: 'Status bar right-hand Notifications toast / center trigger.' },
];

export interface ModularAtlasSuiteItem {
  readonly trackId: string;
  readonly packageNames: string;
  readonly title: string;
  readonly icon: string;
  readonly status: 'Active Preview (This Atlas)' | 'Ready in Suite (Track 03)' | 'Queued Separate Build';
  readonly elementCount: string;
  readonly summary: string;
}

export const GUI3_MODULAR_ATLAS_SUITE_V0120: readonly ModularAtlasSuiteItem[] = [
  {
    trackId: 'Track 03A',
    packageNames: '@gui3/icons + @gui3/product-icons',
    title: 'Icons & Product-Icons Atlas v0.13.0',
    icon: 'register-database',
    status: 'Active Preview (This Atlas)',
    elementCount: '1,300 glyphs · 75 collections · 10 silicon/UI fixtures (40 states) · 2,311 CSS rules',
    summary: 'Full custom-icons.woff2 1200-UPM vector font, Ctrl+K instant search, 12-36px optical matrix, 16x16 UPM pixel-grid inspector, live chrome slot mapper, and TS/Rust u32 subset exporter.'
  },
  {
    trackId: 'Track 03B',
    packageNames: '@gui3/table (N10)',
    title: 'Table, Data Grid & CSR Register Map Atlas v0.13.0',
    icon: 'address-map-table',
    status: 'Queued Separate Build',
    elementCount: 'Virtualized Grid · 40px 0px-reflow compact bar · Frozen columns · [31:0] CSR bitfields',
    summary: 'Dedicated N10 Table & Hardware Register Map Atlas on the shared 1.150.0 @gui3/atlas-framework shell with multi-column sort, filter popovers, pinned columns, and inline hex/binary cell editors.'
  },
  {
    trackId: 'Track 03C',
    packageNames: '@gui3/containers + @gui3/workbench (N07)',
    title: '727 UI-Containers & 21 Dual-Host Shells Atlas v0.13.0',
    icon: 'layout',
    status: 'Ready in Suite (Track 03)',
    elementCount: '727 adopted UIC-* containers (7 tiers) · 21 N07 Web/Dioxus shells · Live Aux Windows',
    summary: 'Complete 727-container hierarchy (1-app through 7-token) with live UIC-* parent-child tree explorer, interactive 21 N07 dual-host shell switcher, and Ctrl+K universal search.'
  },
  {
    trackId: 'Track 03D',
    packageNames: '@gui3/forms (N09) + @gui3/primitives (N06)',
    title: '37-Export Primitives & Validated Forms Scenarios Atlas v0.13.0',
    icon: 'segmented-control',
    status: 'Queued Separate Build',
    elementCount: '37 N06 primitives · Schema forms · Hex/Unit/Voltage numeric steppers · Validation states',
    summary: 'Every N06 primitive button/badge/input/popover and N09 hardware/EDA engineering form scenario with live keyboard/ARIA state matrix and error-recovery flows.'
  },
  {
    trackId: 'Track 03E',
    packageNames: '@gui3/charts (N11) + @gui3/echarts-offline-bridge',
    title: '50,000-Point Telemetry, Eye/Shmoo & Offline Charts Atlas v0.13.0',
    icon: 'shmoo-plot-vdd-freq',
    status: 'Queued Separate Build',
    elementCount: 'Canvas LTTB decimation · VDD/Freq Shmoo · Bathtub BER · IR-Drop heatmaps',
    summary: 'Zero-CDN high-density telemetry charts, wafer bin maps, SERDES bathtub BER curves, and VDD-vs-Frequency Shmoo plots inside the 1.150.0 workbench.'
  },
  {
    trackId: 'Track 03F',
    packageNames: '@gui3/tree (N08) + @gui3/patterns (N12) + @gui3/graph (N20)',
    title: 'Virtualized Tree, Workflow Patterns & RTL/NoC Graph Atlas v0.13.0',
    icon: 'noc-mesh-router',
    status: 'Queued Separate Build',
    elementCount: '10k-node N08 tree · N12 command/wizard patterns · N20 DAG/NoC schematic canvas',
    summary: 'Keyboard roving-tabindex virtualized trees, multi-step silicon bring-up patterns, and interactive RTL/AXI/NoC schematic node-link graphs.'
  },
];
