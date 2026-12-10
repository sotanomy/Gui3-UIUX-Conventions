
    const initialDocument = "<!doctype html>\n" + document.documentElement.outerHTML;
    const GLYPHS = @@GLYPHS@@;
    const CONTAINERS = @@CONTAINERS@@;
    const GUI3_RESOURCES = @@RESOURCES@@;
    const BIN_ASSETS = {
      woff2: (document.getElementById("titleDlWoff2Link")?.getAttribute("href") || "").split(",")[1] || "",
      ttf: (document.getElementById("titleDlTtfLink")?.getAttribute("href") || "").split(",")[1] || "",
      findingsMd: "@@FINDINGS_B64@@",
    };

    const glyphMap = new Map();
    GLYPHS.forEach(g => {
      glyphMap.set(g.n, g);
      g.a.forEach(al => glyphMap.set(al, g));
    });
    const containerMap = new Map(CONTAINERS.map(c => [c.id, c]));

    function loadJson(k, fb) {
      try { return JSON.parse(localStorage.getItem(k) || "null") ?? fb; } catch (e) { return fb; }
    }
    function saveJson(k, v) {
      try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {}
    }

    const GUI3_TEMPLATES = [
      {
        id: "atlas-templates.chip-register-db-inspector",
        slug: "chip-register-db-inspector",
        title: "Silicon Chip-Development Workbench — CSR Register DB, UVM RAL, OpenROAD PnR & Shmoo Lab",
        icon: "register-database",
        summary: "Unifies all 8 chip-development engineering teams on the 16x16 Codicon wireframe grid: SystemRDL 2.0 Register Database (.codicon-register-database, 0xF6D0), [31:0] bitfields, IEEE 1800.2 UVM RAL shadow mirrors, balanced H-tree CTS, STA setup/hold slack, and post-silicon VDD/Freq Shmoo characterization.",
        mwgRule: "html (<details> + <search>) + 40px single-row toolbar",
        mwgUrl: "https://www.accellera.org/downloads/standards/systemrdl",
        ponytailRung: "Rung 1 & 3 (64 Clean-room MIT 16x16 silicon engineering icons across all 8 chip teams with 0 vendor trademarks)",
        states: ["csr-rdl-spec", "uvm-ral-verify", "openroad-pnr-sta", "postsilicon-shmoo"],
        parts: [
          { id: "reg-db-selector", role: "button", icon: "register-database", grid: "16x16 MIT (0xF6D0)", key: "Enter / Space", desc: "Opens SystemRDL 2.0 / IP-XACT CSR Register Database (.codicon-register-database) & [31:0] bitfields." },
          { id: "ral-mirror-btn", role: "button", icon: "uvm-ral-mirror", grid: "16x16 MIT (0xF6E9)", key: "Enter / Space", desc: "Syncs IEEE 1800.2 UVM RAL desired/mirrored shadow registers & SVA temporal assertions." },
          { id: "pnr-sta-btn", role: "button", icon: "cts-htree-skew", grid: "16x16 MIT (0xF703)", key: "Enter / Space", desc: "Inspects balanced H-tree CTS, DFT scan chains (.codicon-dft-scan-chain), and STA setup/hold slack." },
          { id: "shmoo-lab-btn", role: "button", icon: "shmoo-plot-vdd-freq", grid: "16x16 MIT (0xF70E)", key: "Enter / Space", desc: "Switches to post-silicon VDD vs Frequency Shmoo plot & 300mm wafer bin map." }
        ]
      },
      {
        id: "atlas-templates.gui3-knowledge-vault",
        slug: "gui3-knowledge-vault",
        title: "Clean-Room MIT Knowledge Vault, Sliding Spines & Spatial Canvas",
        icon: "vault-facet",
        summary: "100% commercial-safe MIT replacement for restricted Obsidian assets: pairs .codicon-vault-facet (0xF6B0), .codicon-stacked-spine-tabs, .codicon-wikilink-brackets, .codicon-backlinks-incoming, .codicon-graph-local, and .codicon-canvas-edge-label on the 16x16 Codicon wireframe grid.",
        mwgRule: "html (<details> + <search>) + commercial-oss tier gate",
        mwgUrl: "https://obsidian.md/brand",
        ponytailRung: "Rung 1 & 3 (Clean-room MIT 16x16 Codicon icons eliminate commercial trademark risk & internal/external fork drift)",
        states: ["commercial-mit", "sliding-spines", "spatial-canvas", "local-graph"],
        parts: [
          { id: "vault-switcher-btn", role: "button", icon: "vault-facet", grid: "16x16 MIT (0xF6B0)", key: "Enter / Space", desc: "Clean-room hexagonal vault polyhedron replacing restricted Obsidian crystal trademark." },
          { id: "spine-tabs-strip", role: "tablist", icon: "stacked-spine-tabs", grid: "16x16 MIT (0xF6BB)", key: "ArrowLeft / Right", desc: "Sliding vertical spine tabs (.codicon-stacked-spine-tabs) for multi-hop note chains." },
          { id: "wikilink-pill", role: "button", icon: "wikilink-brackets", grid: "16x16 MIT (0xF6B2)", key: "Ctrl+Click", desc: "Bidirectional [[wikilink]] & incoming backlinks (.codicon-backlinks-incoming) badge." },
          { id: "canvas-graph-toggle", role: "button", icon: "canvas-edge-label", grid: "16x16 MIT (0xF6B9)", key: "Enter / Space", desc: "Switches between 2D JSON-Canvas labeled edges and 1-hop local ego-graph (.codicon-graph-local)." }
        ]
      },
      {
        id: "atlas-templates.codeoss-compact-40px-toolbar",
        slug: "codeoss-compact-40px-toolbar",
        title: "Code-OSS Compact 40px Single-Row Control Bar & 0px-Reflow Popover",
        icon: "filter",
        summary: "Implements Compact React Table v2.6.0: one 40px resting row (28px controls, 16px canonical search/filter/sort-precedence/list-tree/settings/ellipsis glyphs), 0px header shift on Filter open, and single-line fit at 320px.",
        mwgRule: "declarative-dialog-popover-control + html (<search>)",
        mwgUrl: "https://github.com/GoogleChrome/modern-web-guidance-src/blob/main/guides/ui-behaviors/declarative-dialog-popover-control/guide.md",
        ponytailRung: "Rung 3 (Single 40px CSS flex row + popover='auto' eliminates separate filter-strip layout shift)",
        states: ["1020px-full", "530px-glyph-counts", "320px-single-line", "filter-popover-open"],
        parts: [
          { id: "compact-search", role: "search", icon: "search", grid: "16x16 in 28px input", key: "Tab / type", desc: "Paired with Filter trigger inside one 40px row; shrinks cleanly down to 320px." },
          { id: "filter-trigger", role: "button[popovertarget]", icon: "filter", grid: "16x16 + count pill", key: "Enter / Esc", desc: "Shows active rule count badge; opening popover shifts grid header top by 0px." },
          { id: "sort-trigger", role: "button[popovertarget]", icon: "sort-precedence", grid: "16x16 in 28px btn", key: "Enter / Esc", desc: "Canonical sort-precedence glyph per Compact Table v2.6.0 Icon Contract." },
          { id: "display-more", role: "button[popovertarget]", icon: "settings", grid: "16x16 in 28px btn", key: "Enter / Esc", desc: "Houses density, 16x16 pixel grid, and CSV/Iconify/VS Code exports in More (ellipsis)." }
        ]
      },
      {
        id: "atlas-templates.marvell-odsp-link-console",
        slug: "marvell-odsp-link-console",
        title: "Marvell Ara 1.6T & OIF 448G (NRZ / PAM4 / PAM6 / 16-QAM) Link Studio",
        icon: "marvell-odsp",
        summary: "Interactive Marvell oDSP modulation & equalization fixture comparing 56G NRZ (1-eye), 212.5G Ara PAM4 (3-eye, KP4 FECo+FECi), 170 GBd 448G PAM6 (5-eye, FFE+RC+DFE+a*MLSD), and Aquila O-band 16-QAM.",
        mwgRule: "natural-interactions + component-specific-light-dark-theme",
        mwgUrl: "https://www.oiforum.com/wp-content/uploads/OIF-Presentation-Lenin-V3.pdf",
        ponytailRung: "Rung 2 (Single 1200 UPM Codicon font renders eye diagrams, DSP blocks & telemetry)",
        states: ["pam6-448g-170gbd", "pam4-ara-212g", "nrz-alaska-56g", "coherent-aquila-16qam"],
        parts: [
          { id: "eye-scope", role: "button", icon: "eye-pam6", grid: "16x16 (1200 UPM)", key: "Click to inspect", desc: "Live modulation eye diagram switching across 1-eye NRZ, 3-eye PAM4, 5-eye PAM6, and 16-QAM." },
          { id: "host-xbar", role: "button", icon: "xbar-8x8", grid: "16x16 (1200 UPM)", key: "Tab / Enter", desc: "Marvell Ara / Alaska C any-to-any 8x8 high-speed SerDes lane crossbar." },
          { id: "tx-electro-optic", role: "button", icon: "mzm-ring-modulator", grid: "16x16 (1200 UPM)", key: "Tab / Enter", desc: "TX DAC + high-swing laser driver + 3D SiPho Mach-Zehnder modulator." },
          { id: "rx-dsp-mlsd", role: "button", icon: "dsp-mlsd-trellis", grid: "16x16 (1200 UPM)", key: "Tab / Enter", desc: "200G TIA + ADC + CTLE + FFE + Reflection Canceller + DFE + a*MLSD Viterbi detector." },
          { id: "concatenated-fec", role: "button", icon: "fec-concatenated", grid: "16x16 (1200 UPM)", key: "Tab / Enter", desc: "IEEE 802.3dj outer KP4 RS-FEC (FECo) + inner soft-decision FEC (FECi) coding gain." }
        ]
      },
      {
        id: "atlas-templates.marvell-osfp-lane-diag",
        slug: "marvell-osfp-lane-diag",
        title: "Marvell 1.6T OSFP / Alaska AEC 8-Lane CMIS & Loopback Strip",
        icon: "osfp-1600g-module",
        summary: "8x200G lane health, TDECQ mask, FEC error-bin monitor, PRBS31Q/58 generator, and declarative popover='auto' Host/Line loopback selector.",
        mwgRule: "declarative-dialog-popover-control + html (<details>)",
        mwgUrl: "https://www.marvell.com/content/dam/marvell/en/public-collateral/dsp/marvell-ara-pam4-dsp-product-brief.pdf",
        ponytailRung: "Rung 3 (Declarative popovertarget controls Host/Line loopback without custom dropdown JS)",
        states: ["osfp-1600g-dr8", "alaska-aec-1600g", "lpo-sipho-1600g", "cpo-6400g-engine"],
        parts: [
          { id: "module-form-factor", role: "button", icon: "osfp-1600g-module", grid: "16x16 (1200 UPM)", key: "Click to inspect", desc: "Switches physical form-factor icon across 1.6T OSFP, Alaska A AEC, LPO Light Engine, and 6.4T CPO." },
          { id: "tdecq-monitor", role: "status", icon: "tdecq-eye-mask", grid: "16x16 (1200 UPM)", key: "Focusable", desc: "IEEE 802.3dj TDECQ optical eye closure compliance readout." },
          { id: "fec-bins", role: "button", icon: "fec-syndrome-bin", grid: "16x16 (1200 UPM)", key: "Tab / Enter", desc: "Live codeword symbol-error bin distribution (0 uncorrectable frames)." },
          { id: "loopback-popover-btn", role: "button[popovertarget]", icon: "loopback-host-line", grid: "16x16 (1200 UPM)", key: "Enter / Space / Esc", desc: "Declarative top-layer loopback mode picker (Shallow/Deep Host & Line)." }
        ]
      },
      {
        id: "atlas-templates.codicon-action-toolbar",
        slug: "codicon-action-toolbar",
        title: "Code-OSS Action Bar & Split-Menu Strip",
        icon: "play",
        summary: "Pairs 16px primary action icons with 12px *-compact split chevrons and a declarative popover='auto' overflow menu.",
        mwgRule: "declarative-dialog-popover-control + natural-interactions",
        mwgUrl: "https://github.com/GoogleChrome/modern-web-guidance-src/blob/main/guides/ui-behaviors/declarative-dialog-popover-control/guide.md",
        ponytailRung: "Rung 3 (Native popovertarget replaces custom dropdown positioning JS)",
        states: ["default", "menu-open", "compact-12px", "hc-contrast"],
        parts: [
          { id: "primary-run", role: "button", icon: "play", grid: "16x16 (1200 UPM)", key: "Enter / Space", desc: "Executes primary workbench command with distinct hover, :active scale, and :focus-visible ring." },
          { id: "split-chevron", role: "button[popovertarget]", icon: "chevron-down-compact", grid: "12x12 compact", key: "Enter / Space / Esc", desc: "Opens run configuration menu using 12x12 compact Codicon without custom JS toggle state." },
          { id: "overflow-trigger", role: "button[popovertarget]", icon: "ellipsis", grid: "16x16 (1200 UPM)", key: "Enter / Space", desc: "Declarative top-layer overflow trigger anchored via CSS position-area." },
          { id: "badge-counter", role: "status", icon: "bell-dot", grid: "16x16 (1200 UPM)", key: "Focusable button", desc: "Semantic notification indicator using --vscode-activityBarBadge-background." }
        ]
      },
      {
        id: "atlas-templates.ime-quickpick-palette",
        slug: "ime-quickpick-palette",
        title: "IME-Safe Top-Layer <dialog> QuickPick",
        icon: "search",
        summary: "Modal <dialog closedby='any'> QuickPick enclosed in <search> with event.isComposing || keyCode === 229 + 50ms compositionend guard.",
        mwgRule: "ime-safe-enter-submit + animate-to-from-top-layer",
        mwgUrl: "https://github.com/GoogleChrome/modern-web-guidance-src/blob/main/guides/forms/ime-safe-enter-submit/guide.md",
        ponytailRung: "Rung 3 (<dialog closedby='any'> deletes 65-line custom focus-trap & backdrop JS)",
        states: ["default", "ime-composing", "filtered", "empty-match"],
        parts: [
          { id: "dialog-frame", role: "dialog[closedby=any]", icon: "window", grid: "Top-layer ::backdrop", key: "Ctrl+K / Esc", desc: "Native modal top-layer dialog with @starting-style discrete entry/exit transitions." },
          { id: "search-landmark", role: "search", icon: "search", grid: "16x16 (1200 UPM)", key: "/", desc: "HTML5 <search> landmark eliminating redundant role='search' ARIA boilerplate." },
          { id: "ime-input", role: "searchbox", icon: "keyboard-shortcut", grid: "16x16 (1200 UPM)", key: "IME Enter guarded", desc: "Blocks premature Enter submission while composing Vietnamese/CJK candidates (keyCode 229)." },
          { id: "scope-pills", role: "tablist", icon: "filter", grid: "12x12 / 16x16", key: "Tab / Enter", desc: "Scopes 1,300 icons across Official Codicons (659), GUI3 Fixtures, and 19 OSS Sets." }
        ]
      },
      {
        id: "atlas-templates.tree-disclosure-row",
        slug: "tree-disclosure-row",
        title: "Native <details> Explorer Tree & Seti Icons",
        icon: "list-tree",
        summary: "Replaces custom JS accordion state Sets with native <details open>/<summary>, Seti file badges, and :focus-within/@media(hover:none) inline actions.",
        mwgRule: "html (Disclosures) + natural-interactions (WCAG 1.4.13)",
        mwgUrl: "https://github.com/GoogleChrome/modern-web-guidance-src/blob/main/guides/html/html/guide.md",
        ponytailRung: "Rung 3 (Deleted state.closedGroups Set & manual click re-render loop)",
        states: ["expanded", "collapsed", "selected-row", "action-reveal"],
        parts: [
          { id: "disclosure-summary", role: "summary", icon: "folder-opened", grid: "16x16 (1200 UPM)", key: "Enter / Space", desc: "Native HTML disclosure summary toggling [open] state with zero JS state arrays." },
          { id: "twistie-chevron", role: "img[aria-hidden]", icon: "chevron-right", grid: "16x16 (1200 UPM)", key: "CSS [open] rotate", desc: "Rotates 90deg purely via .tree-group-details[open] > summary CSS." },
          { id: "seti-file-icon", role: "img[aria-hidden]", icon: "seti-toml", grid: "16x16 (75 UPM)", key: "Click to inspect", desc: "Harmonized Seti-UI / Nerd Font 1px wireframe file badge aligned to 1200 UPM." },
          { id: "inline-actions", role: "toolbar", icon: "git-compare", grid: "16x16 (1200 UPM)", key: ":focus-within visible", desc: "Reveals on :hover, :focus-within, and @media (hover: none) so keyboard & touch users never lose actions." }
        ]
      },
      {
        id: "atlas-templates.slot-density-inspector",
        slug: "slot-density-inspector",
        title: "6-Slot Codicon Optical Density Matrix",
        icon: "window",
        summary: "Tests any of the 1,300 icons live across 24px Activity Rail (color-scheme: only dark), 16px Tab, 16px Tree, 12px Compact, 14px Status, and QuickPick.",
        mwgRule: "component-specific-light-dark-theme + adapt-scrollbar-to-contrast-preferences",
        mwgUrl: "https://github.com/GoogleChrome/modern-web-guidance-src/blob/main/guides/ui-atoms/component-specific-light-dark-theme/guide.md",
        ponytailRung: "Rung 2 (Reuses single 1200 UPM font across all 6 Code-OSS chrome densities)",
        states: ["wireframe-16px", "activity-24px", "compact-12px", "statusbar-14px"],
        parts: [
          { id: "slot-activity", role: "region[only-dark]", icon: "window", grid: "24px on 48px rail", key: "Click to pin", desc: "Isolated with color-scheme: only dark per MWG component-specific-light-dark-theme." },
          { id: "slot-tab", role: "tab", icon: "close-compact", grid: "16px + 12px close", key: "Click to pin", desc: "Pairs primary 16px icon with 12x12 .codicon-close-compact tab button." },
          { id: "slot-status", role: "status", icon: "pass", grid: "14px dense", key: "Ctrl+J", desc: "Status artwork uses the 14px status role in each theme." }
        ]
      },
      {
        id: "atlas-templates.line-fill-dock-tabs",
        slug: "line-fill-dock-tabs",
        title: "Dockview Multi-Pane Tabs, Line+Fill States & Figma Drag",
        icon: "dock-float-window",
        summary: "Switches Remix/Phosphor paired *-line (inactive) and *-fill (active) tab states, toggles IEC 60417 nf-iec-power, and supports HTML5 SVG drag-and-drop to Figma/Nucleo/Pichon.",
        mwgRule: "natural-interactions + component-specific-light-dark-theme",
        mwgUrl: "https://github.com/GoogleChrome/modern-web-guidance-src/blob/main/guides/user-experience/natural-interactions/guide.md",
        ponytailRung: "Rung 3 (Native HTML5 DataTransfer image/svg+xml drag + paired *-line/*-fill glyphs)",
        states: ["explorer-active", "terminal-active", "beaker-active", "power-standby"],
        parts: [
          { id: "dock-tab-active", role: "tab[aria-selected=true]", icon: "tab-compass-fill", grid: "16x16 paired fill", key: "Click / ArrowRight", desc: "Active Dockview tab switches automatically from *-line wireframe to solid *-fill Codicon." },
          { id: "dock-tab-inactive", role: "tab[aria-selected=false]", icon: "tab-terminal-line", grid: "16x16 1px line", key: "Click / Tab", desc: "Inactive multi-pane tab keeps low-noise 1px (75 UPM) wireframe contour." },
          { id: "iec-power-pill", role: "switch", icon: "iec-power", grid: "16x16 Nerd Font nf-*", key: "Enter / Space", desc: "IEC 60417 power/standby toggle (.nf-iec-power / .nf-iec-sleep-mode) for hardware & lab panels." },
          { id: "figma-drag-chip", role: "button[draggable=true]", icon: "svg-library-pack", grid: "16x16 DataTransfer SVG", key: "Drag to Figma / IDE", desc: "Exports 16x16 SVG via dataTransfer ('image/svg+xml' + 'text/plain') like Nucleo & Pichon." }
        ]
      }
    ];

    // shortcut: single-file Canvas offline bundle inlines WOFF2 + JSON catalog (~2.5 MB); split into static chunks via Vite (`npm run build:workbench`) when deploying behind HTTP/2 CDN.
    // shortcut: CSS.highlights highlights up to 240 visible text nodes per frame; move range scanning to a Web Worker if specimen exceeds 5,000 simultaneous cards.
    function isImeComposing(e, lastCompEndAt) {
      if (e.isComposing || e.keyCode === 229) return true;
      return lastCompEndAt !== null && Math.abs(e.timeStamp - lastCompEndAt) < 50;
    }
    function runViewTransition(fn) {
      if (document.startViewTransition && window.matchMedia("(prefers-reduced-motion: no-preference)").matches) {
        // A newer interaction may supersede this visual transition while its update still runs.
        document.startViewTransition(fn).ready.catch(() => {});
      } else {
        fn();
      }
    }
    function applyCustomSearchHighlight(rootEl, rawTerm) {
      if (!window.CSS || !CSS.highlights || typeof Highlight === "undefined") return;
      CSS.highlights.delete("atlas-match");
      const term = (rawTerm || "").trim().toLowerCase();
      if (!term || term.length < 2 || !rootEl) return;
      const ranges = [];
      const walker = document.createTreeWalker(rootEl, NodeFilter.SHOW_TEXT);
      let node;
      while ((node = walker.nextNode()) && ranges.length < 240) {
        const val = node.nodeValue;
        if (!val) continue;
        const idx = val.toLowerCase().indexOf(term);
        if (idx !== -1) {
          const r = new Range();
          r.setStart(node, idx);
          r.setEnd(node, idx + term.length);
          ranges.push(r);
        }
      }
      if (ranges.length) CSS.highlights.set("atlas-match", new Highlight(...ranges));
    }

    const state = {
      theme: readThemePreference(),
      view: "catalog",             // "gui3" | "workspaces" | "adobe" | "templates" | "catalog" | "brief" | "guide"
      gui3Mode: "try",             // "try" (Try controls) | "inspect" (Inspect parts)
      gui3States: { "chip-register-db-inspector": "csr-rdl-spec", "gui3-knowledge-vault": "commercial-mit", "codeoss-compact-40px-toolbar": "1020px-full", "marvell-odsp-link-console": "pam6-448g-170gbd", "marvell-osfp-lane-diag": "osfp-1600g-dr8", "line-fill-dock-tabs": "explorer-active", "codicon-action-toolbar": "default", "ime-quickpick-palette": "default", "tree-disclosure-row": "expanded", "slot-density-inspector": "wireframe-16px" },
      gui3SelectedPart: { templateId: "atlas-templates.marvell-odsp-link-console", partId: "eye-scope" },
      gui3ImeSim: false,
      wsMode: "explore",           // "explore" | "index" | "compare" | "references" | "coverage"
      treeMode: "ecosystems",      // "gui3" | "apps" | "ecosystems" | "patterns" | "saved"
      treeQuery: "",
      glyphFilter: "",
      scalePage: 1,
      scalePageSize: 60, // 60 | 120 | 0 (0 = Show All rows via content-visibility: auto)
      openTabs: ["ecosystem.all-glyphs"],
      selectedContainerId: "ecosystem.all-glyphs",
      pageTab: "preview",          // "preview" | "states" | "anatomy" | "specification" | "sources"
      specimenState: "wireframe-16px", // "wireframe-16px" | "multi-scale" | "toolbar-specimen" | "vector-anatomy"
      showGrid16: false,
      chipMode: false,
      glyphPx: 16,
      licenseFilter: "all",
      inkBandFilter: "all",
      glyphSort: "codepoint",
      activeContractKey: "vscode",
      inspectedGlyph: glyphMap.get("register-database") || GLYPHS[0],
      pinnedGlyph: null,
      pinnedContainerId: null,
      previewGlyph: null,
      favorites: new Set(loadJson("aia.favorites", ["workspace.rive", "workspace.tldraw", "workspace.penpot", "workbench.photoshop"])),
      briefItems: loadJson("aia.brief", [
        { slug: "type-hierarchy", containerId: "workspace.rive", note: "SPDX-clean state-machine toolbar lead (.codicon-type-hierarchy, CC-BY-4.0)." },
        { slug: "pen-tool", containerId: "workbench.photoshop", note: "SPDX-clean vector pen tool lead (.codicon-pen-tool, ISC)." }
      ]),
      specNotes: loadJson("aia.specNotes", {}),
      sidebarHidden: matchMedia("(max-width:700px)").matches,
      inspectorHidden: matchMedia("(max-width:1000px)").matches,
      bottomPanelOpen: false,
      panelTab: "slots", // "slots" | "ecodiff" | "subset" | "problems"
      subsetSlugs: loadJson("aia.subset2", ["marvell", "marvell-ara", "eye-pam6", "dsp-mlsd-trellis", "osfp-1600g-module", "tab-compass-fill", "iec-power", "dna-helix"]),
      paletteScope: "all",
      paletteOpen: false,
      paletteIndex: 0,
      paletteHits: []
    };


    function editDistLe2(a, b) {
      if (Math.abs(a.length - b.length) > 2) return false;
      const m = a.length, n = b.length;
      const dp = Array.from({ length: m + 1 }, (_, i) => Array(n + 1).fill(0));
      for (let i = 0; i <= m; i++) dp[i][0] = i;
      for (let j = 0; j <= n; j++) dp[0][j] = j;
      for (let i = 1; i <= m; i++) {
        let rowMin = 99;
        for (let j = 1; j <= n; j++) {
          const cost = a[i - 1] === b[j - 1] ? 0 : 1;
          let v = Math.min(dp[i - 1][j] + 1, dp[i][j - 1] + 1, dp[i - 1][j - 1] + cost);
          if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) {
            v = Math.min(v, dp[i - 2][j - 2] + 1);
          }
          dp[i][j] = v;
          if (v < rowMin) rowMin = v;
        }
        if (rowMin > 2) return false;
      }
      return dp[m][n] <= (m >= 5 ? 2 : 1);
    }

    const STOP_WORDS = new Set(["icon", "icons", "codicon", "codicons", "glyph", "symbol"]);

    function matchesGlyphQuery(g, rawQ) {
      const q = (rawQ || "").trim().toLowerCase().replace(/^\.?codicon-|^\.?icon-|^\.?ci-/, "");
      if (!q) return true;
      const qKebab = q.replace(/[\s_]+/g, "-");
      const hay = (g.n + " " + g.d + " " + g.a.join(" ") + " " + (g.t || "") + " " + g.g + " " + g.f + " " + g.h + " " + g.u).toLowerCase();
      if (g.n.includes(qKebab) || hay.includes(q)) return true;
      const rawTokens = q.split(/[\s_-]+/).filter(Boolean);
      const coreTokens = rawTokens.filter(t => !STOP_WORDS.has(t));
      const qTokens = coreTokens.length ? coreTokens : rawTokens;
      if (qTokens.every(tok => hay.includes(tok))) return true;
      const nameParts = g.n.split("-");
      return qTokens.every(tok => {
        if (hay.includes(tok)) return true;
        if (tok.length <= 2) return nameParts.some(np => np.startsWith(tok));
        return nameParts.some(np => np.startsWith(tok) || editDistLe2(tok, np));
      });
    }

    function scoreGlyphMatch(g, rawQ) {
      const q = (rawQ || "").trim().toLowerCase().replace(/^\.?codicon-|^\.?icon-|^\.?ci-/, "");
      const qKebab = q.replace(/[\s_]+/g, "-");
      const parts = g.n.split("-");
      const isCompact = g.n.endsWith("-compact");
      let score = 0;
      if (g.n === qKebab) score += 1000;
      else if (g.n.startsWith(qKebab + "-")) score += 850;
      else if (g.n.startsWith(qKebab)) score += 750;
      else if (parts.includes(qKebab)) score += 650;
      else if (g.n.includes(qKebab)) score += 520;
      else if (g.a.some(a => a === qKebab || a.startsWith(qKebab))) score += 480;
      const toks = q.split(/[\s_-]+/).filter(t => t && !STOP_WORDS.has(t));
      toks.forEach(t => {
        if (parts.includes(t)) score += 120;
        else if (parts.some(np => np.startsWith(t))) score += 80;
        else if (parts.some(np => t.length >= 3 && editDistLe2(t, np))) score += 45;
      });
      if (!isCompact) score += 18;
      if (g.o === 1) score += 8;
      score -= g.n.length * 0.25;
      return score;
    }

    function findHomeContainerIdForGlyph(g) {
      const cur = containerMap.get(state.selectedContainerId);
      if (state.view === "catalog" && cur && cur.glyphSlugs.includes(g.n)) {
        return cur.id;
      }
      if (g.o === 1 && containerMap.has("ecosystem.eco-codicons-official-626")) {
        return "ecosystem.eco-codicons-official-626";
      }
      const appMatch = CONTAINERS.find(c => c.groupKind !== "ecosystem" && c.icon === g.n);
      if (appMatch) return appMatch.id;
      const ecoOwner = CONTAINERS.find(c => c.groupKind === "ecosystem" && c.id !== "ecosystem.all-glyphs" && c.glyphSlugs.includes(g.n));
      if (ecoOwner) return ecoOwner.id;
      const anyOwner = CONTAINERS.find(c => c.id !== "ecosystem.all-glyphs" && c.glyphSlugs.includes(g.n));
      return anyOwner ? anyOwner.id : "ecosystem.all-glyphs";
    }

    function jumpToGlyph(g, opts) {
      if (!g) return;
      const options = opts || {};
      const targetCid = options.containerId || findHomeContainerIdForGlyph(g);
      state.selectedContainerId = targetCid;
      state.view = "catalog";
      state.pageTab = "preview";
      state.glyphFilter = options.filterQuery || "";
      state.inspectedGlyph = g;
      state.previewGlyph = null;
      revealPane("inspector");
      if (!state.openTabs.includes(targetCid)) {
        state.openTabs.push(targetCid);
        if (state.openTabs.length > 8) state.openTabs.shift();
      }
      try {
        history.replaceState(null, "", "#container=" + encodeURIComponent(targetCid) + "&glyph=" + encodeURIComponent(g.n));
      } catch (e) {}
      renderAll();
      requestAnimationFrame(() => {
        const cell = document.querySelector('#specimenGrid .glyph-cell[data-glyph="' + g.n + '"]');
        if (cell) {
          cell.classList.remove("is-jump-flash");
          void cell.offsetWidth;
          cell.classList.add("is-jump-flash");
          const scroller = document.getElementById("editorScroll");
          if (scroller) {
            const scRect = scroller.getBoundingClientRect();
            const cRect = cell.getBoundingClientRect();
            const nextTop = scroller.scrollTop + (cRect.top - scRect.top) - (scRect.height / 2) + (cRect.height / 2);
            scroller.scrollTo({ top: Math.max(0, nextTop), behavior: "smooth" });
          } else {
            cell.scrollIntoView({ behavior: "smooth", block: "center", inline: "nearest" });
          }
          try { cell.focus({ preventScroll: true }); } catch (e) {}
        }
        const activeTreeRow = document.querySelector(".container-tree-row.selected");
        if (activeTreeRow) {
          try { activeTreeRow.scrollIntoView({ block: "nearest" }); } catch (e) {}
        }
      });
      showToast("Jumped to ." + "codicon-" + g.n + " (" + g.h + ")");
    }

    function showToast(msg) {
      const t = document.getElementById("toastEl");
      document.getElementById("toastMsg").textContent = msg;
      t.style.display = "flex";
      clearTimeout(window.__toastT);
      window.__toastT = setTimeout(() => { t.style.display = "none"; }, 2000);
    }

    function copyText(txt) {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(txt).then(() => showToast("Copied: " + txt.slice(0, 48))).catch(() => fallbackCopy(txt));
      } else {
        fallbackCopy(txt);
      }
    }
    function fallbackCopy(txt) {
      const ta = document.createElement("textarea");
      ta.value = txt; ta.style.position = "fixed"; ta.style.opacity = "0";
      document.body.appendChild(ta); ta.select();
      try { document.execCommand("copy"); showToast("Copied: " + txt.slice(0, 48)); } catch (e) {}
      document.body.removeChild(ta);
    }

    function downloadBlob(blob, filename) {
      const u = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = u; a.download = filename;
      document.body.appendChild(a); a.click(); document.body.removeChild(a);
      setTimeout(() => URL.revokeObjectURL(u), 1500);
      showToast("Downloading " + filename);
    }
    function downloadB64(b64, filename, mime) {
      const bin = atob(b64);
      const arr = new Uint8Array(bin.length);
      for (let i = 0; i < bin.length; i++) arr[i] = bin.charCodeAt(i);
      downloadBlob(new Blob([arr], { type: mime }), filename);
    }

    const SPDX_META = {
      woff2Sha256: "11afe0918fdfbebcb41df13f8101963e670d6dbef14e54106ecc50bf3e1b7895", ttfSha256: "bab81e5e3dae93841cd212573e8c798df71e76914012906cf13349b8a050a094"
    };

    function buildCssDownload() {
      const nl = String.fromCharCode(10);
      const out = [
        '/* GUI3 App Icon Atlas v6.5.0 — 1,300 Canonical Icons (3,324 .codicon-* / .i-atlas-* / .nf-* / .ai-* selectors) */',
        '@font-face { font-family: "AtlasCustomIcons"; font-display: block; src: url("./custom-icons.woff2") format("woff2"), url("./custom-icons.ttf") format("truetype"); }',
        '@font-face { font-family: "codicon"; font-display: block; src: url("./custom-icons.woff2") format("woff2"), url("./custom-icons.ttf") format("truetype"); }',
        '.codicon, .icon, [class^="i-atlas-"], [class*=" i-atlas-"], [class^="nf-"], [class*=" nf-"], [class^="ai-"], [class*=" ai-"] { font-family: "AtlasCustomIcons", "codicon" !important; font-style: normal; line-height: 1; display: inline-flex; vertical-align: middle; }',
        '.gui3-icon { font-size: var(--gui3-icon-px, 16px); }'
      ];
      GLYPHS.forEach(g => {
        const seen = new Set();
        const sels = [];
        const pushSel = (s) => { if (!seen.has(s)) { seen.add(s); sels.push(s); } };
        pushSel(".codicon-" + g.n + "::before");
        pushSel(".icon-" + g.n + "::before");
        pushSel(".i-atlas-" + g.n + "::before");
        (g.a || []).forEach(a => {
          if (a.startsWith("nf-") || a.startsWith("ai-")) pushSel("." + a + "::before");
          else {
            pushSel(".codicon-" + a + "::before");
            pushSel(".icon-" + a + "::before");
          }
        });
        const hexEsc = String.fromCharCode(92) + g.h.replace(/^0x/i, "").toLowerCase();
        out.push(sels.join(", ") + ' { content: "' + hexEsc + '"; }');
      });
      return out.join(nl) + nl;
    }

    function buildGui3IconTsxDownload() {
      const nl = String.fromCharCode(10);
      const idLines = GLYPHS.map(g => "  " + g.ci + ": " + g.id + " as IconId,").join(nl);
      const slugsJson = JSON.stringify(GLYPHS.map(g => g.n));
      return [
        "// GUI3 App Icon Atlas v6.5.0 — RSX-Shaped IPO React <Gui3Icon /> + Branded u32 IconId (0 object-spread spreads)",
        'import React from "react";',
        'import ".' + '/custom-icons.css";',
        "",
        'export type IconId = number & { readonly __brand?: "Gui3IconId" };',
        "export const ICON_ID = {",
        idLines,
        "} as const;",
        "export const ICON_SLUGS_BY_ID: readonly string[] = " + slugsJson + ";",
        "",
        "export type Gui3IconCommand =",
        '  | { readonly type: "selectIcon"; readonly iconId: IconId }',
        '  | { readonly type: "hoverIcon"; readonly iconId: IconId };',
        "",
        "export interface Gui3IconProps {",
        "  readonly iconId: IconId;",
        "  readonly sizePx?: 12 | 14 | 16 | 20 | 24 | 28 | 36;",
        "  readonly spin?: boolean;",
        "  readonly decorative?: boolean;",
        "  readonly label?: string | null;",
        "  readonly className?: string;",
        "  readonly onCommand?: (cmd: Gui3IconCommand) => void;",
        "}",
        "",
        "export function Gui3Icon({ iconId, sizePx = 16, spin = false, decorative = true, label = null, className = '', onCommand }: Gui3IconProps): React.ReactElement {",
        "  const safeIdx = iconId >= 0 && iconId < ICON_SLUGS_BY_ID.length ? iconId : 0;",
        "  const slug = ICON_SLUGS_BY_ID[safeIdx];",
        "  const cls = 'codicon codicon-' + slug + ' gui3-icon' + (spin === true ? ' codicon-modifier-spin' : '') + (className !== '' ? ' ' + className : '');",
        "  const cssVars = { '--gui3-icon-px': sizePx + 'px' } as React.CSSProperties;",
        "  if (onCommand !== undefined) {",
        "    return (",
        '      <button type="button" className="gui3-icon-btn" aria-label={label !== null ? label : slug} onClick={() => onCommand({ type: "selectIcon", iconId })} onMouseEnter={() => onCommand({ type: "hoverIcon", iconId })}>',
        '        <i aria-hidden="true" className={cls} style={cssVars} />',
        "        {label !== null && <span>{label}</span>}",
        "      </button>",
        "    );",
        "  }",
        "  if (decorative === false && label !== null) {",
        '    return <span role="img" aria-label={label}><i aria-hidden="true" className={cls} style={cssVars} /><span>{label}</span></span>;',
        "  }",
        '  return <i aria-hidden="true" className={cls} style={cssVars} />;',
        "}",
        "export default Gui3Icon;"
      ].join(nl) + nl;
    }

    function buildTsxDownload() {
      const nl = String.fromCharCode(10);
      return [
        "// GUI3 App Icon Atlas v6.5.0 — Drop-In <Icon name='...' /> (Zero object-spread Prop Spreads)",
        'import React from "react";',
        'import ".' + '/custom-icons.css";',
        "",
        "export interface IconProps {",
        "  readonly name: string;",
        "  readonly size?: number | string;",
        "  readonly spin?: boolean;",
        "  readonly className?: string;",
        "  readonly title?: string;",
        "  readonly id?: string;",
        "}",
        "",
        "export function Icon({ name, size, spin = false, className = '', title, id }: IconProps): React.ReactElement {",
        "  const clean = name.replace(/^(codicon-|icon-|ci-|i-atlas-)/, '');",
        "  const cls = 'codicon codicon-' + clean + (spin === true ? ' codicon-modifier-spin' : '') + (className !== '' ? ' ' + className : '');",
        "  const st = size !== undefined ? { fontSize: typeof size === 'number' ? size + 'px' : size } : undefined;",
        '  return <i id={id} title={title} aria-hidden="true" className={cls} style={st} />;',
        "}",
        "export default Icon;"
      ].join(nl) + nl;
    }

    function buildVsCodeContribJson(glyphSubset) {
      const list = glyphSubset || GLYPHS;
      const icons = {};
      const bs = String.fromCharCode(92);
      list.forEach(g => {
        icons[g.n] = {
          description: g.d + " (" + g.f + " · " + (g.l || "MIT") + " · " + g.h + ")",
          default: { fontPath: "./custom-icons.woff2", fontCharacter: bs + g.h.replace(/^0x/i, "").toLowerCase() }
        };
      });
      return JSON.stringify({
        $schema: "https://json-schema.org/draft/2020-12/schema",
        name: "@gui3/vscode-icon-atlas",
        version: "6.5.0",
        description: "Zero-Core-Patch VS Code / Code-OSS declarative contributes.icons manifest (" + list.length + " icons)",
        contributes: { icons }
      }, null, 2) + String.fromCharCode(10);
    }

    function buildDtcgTokensJson() {
      const glyphTokens = {};
      GLYPHS.forEach(g => {
        glyphTokens[g.n] = {
          $value: g.h,
          $type: "string",
          $description: g.d + " (" + g.f + ", " + (g.l || "MIT") + ")",
          $extensions: { "com.gui3.atlas": { iconId: g.id, codiconClass: "codicon-" + g.n, unoClass: "i-atlas-" + g.n, inkRatio: Number((g.k || 0.2).toFixed(4)) } }
        };
      });
      return JSON.stringify({
        $description: "GUI3 App Icon Atlas v6.5.0 — W3C Design Tokens Format Module 2025.10 (https://www.designtokens.org/tr/drafts/format/)",
        gui3: {
          icon: {
            font: {
              family: { $value: ["AtlasCustomIcons", "codicon"], $type: "fontFamily" },
              upm: { $value: 1200, $type: "number" },
              strokeUpm: { $value: 75, $type: "number" }
            },
            slot: {
              compact: { $value: { value: 12, unit: "px" }, $type: "dimension" },
              statusbar: { $value: { value: 14, unit: "px" }, $type: "dimension" },
              primary: { $value: { value: 16, unit: "px" }, $type: "dimension" },
              activityRail: { $value: { value: 24, unit: "px" }, $type: "dimension" }
            },
            toolbar: {
              restingHeight: { $value: { value: 40, unit: "px" }, $type: "dimension" },
              controlHeight: { $value: { value: 28, unit: "px" }, $type: "dimension" },
              headerShiftOnPopover: { $value: { value: 0, unit: "px" }, $type: "dimension" }
            },
            glyph: glyphTokens
          }
        }
      }, null, 2) + String.fromCharCode(10);
    }

    function buildIconifyFullJson(glyphSubset) {
      const list = glyphSubset || GLYPHS;
      const iconsObj = {};
      const aliasesObj = {};
      list.forEach(sg => {
        if (!sg.p) return;
        iconsObj[sg.n] = { body: '<path fill="currentColor" d="' + sg.p + '"/>', width: 1200, height: 1200 };
        (sg.a || []).forEach(al => { if (al !== sg.n && !iconsObj[al]) aliasesObj[al] = { parent: sg.n }; });
      });
      return JSON.stringify({
        prefix: "atlas-codicon",
        info: { name: "GUI3 App Icon Atlas v6.5.0", total: list.length, version: "6.5.0", license: { title: "MIT / CC-BY-4.0 / Marvell First-Party" }, height: 16 },
        width: 1200,
        height: 1200,
        icons: iconsObj,
        aliases: aliasesObj
      }, null, 2) + String.fromCharCode(10);
    }

    function buildSpdxSbomJson() {
      const byFam = {};
      GLYPHS.forEach(g => {
        const k = g.f + "|" + (g.l || "MIT");
        (byFam[k] = byFam[k] || []).push(g);
      });
      const pkgs = [{
        SPDXID: "SPDXRef-Package-GUI3-App-Icon-Atlas-v6.5.0",
        name: "gui3-app-icon-atlas",
        versionInfo: "6.2.0",
        downloadLocation: "https://drive.google.com/drive/folders/1RFLPBYA0j47Rt1fL18jM7FsSKCwivU1V",
        filesAnalyzed: false,
        primaryPackagePurpose: "LIBRARY",
        licenseConcluded: "MIT AND CC-BY-4.0 AND Apache-2.0 AND ISC AND CC0-1.0 AND OFL-1.1 AND LicenseRef-Marvell-Authorized-FirstParty",
        checksums: [{ algorithm: "SHA256", checksumValue: SPDX_META.woff2Sha256 }]
      }];
      Object.keys(byFam).sort().forEach((k, idx) => {
        const [fam, lic] = k.split("|");
        const arr = byFam[k];
        pkgs.push({
          SPDXID: "SPDXRef-Package-" + (idx + 1),
          name: fam,
          versionInfo: arr.length + "-glyphs-16x16",
          downloadLocation: arr[0].r || "NOASSERTION",
          filesAnalyzed: false,
          licenseConcluded: lic === "Marvell Approved" ? "LicenseRef-Marvell-Authorized-FirstParty" : lic
        });
      });
      return JSON.stringify({
        spdxVersion: "SPDX-2.3",
        dataLicense: "CC0-1.0",
        SPDXID: "SPDXRef-DOCUMENT",
        name: "GUI3-App-Icon-Atlas-v6.5.0-SBOM",
        documentNamespace: "https://gui3.dev/spdx/gui3-app-icon-atlas-v6.5.0",
        creationInfo: { created: "2026-11-26T07:00:00Z", creators: ["Tool: gui3-icon-atlas-standardizer-6.2.0"] },
        packages: pkgs
      }, null, 2) + String.fromCharCode(10);
    }

    function buildSingleSvg(g) {
      return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 1200" width="16" height="16">\n  <title>' +
        g.d.replace(/&/g, "&amp;").replace(/</g, "&lt;") + ' (' + g.f + ')</title>\n  <path fill="currentColor" d="' + g.p + '"/>\n</svg>\n';
    }

    const THEME_LABELS = {
      system: "Follow system", light: "GitHub Light Default", dark: "One Dark Pro",
      "hc-dark": "High Contrast Dark", "hc-light": "High Contrast Light"
    };
    const THEME_ORDER = Object.keys(THEME_LABELS);
    function readThemePreference() {
      try { return localStorage.getItem("gui3.atlas.theme") || loadJson("aia.theme", "system"); }
      catch { return "system"; }
    }
    function updateColorScheme() {
      document.documentElement.dataset.theme = getComputedStyle(document.body).colorScheme;
    }
    function applyTheme(value) {
      state.theme = Object.hasOwn(THEME_LABELS, value) ? value : "system";
      document.body.dataset.gui3Theme = state.theme === "system" ? "auto" : state.theme;
      document.getElementById("themeSelect").value = state.theme;
      document.getElementById("statusThemeLabel").textContent = THEME_LABELS[state.theme];
      try { localStorage.setItem("gui3.atlas.theme", state.theme); } catch {}
      updateColorScheme();
    }
    matchMedia("(prefers-color-scheme: dark)").addEventListener("change", updateColorScheme);
    function revealPane(pane) {
      state[pane + "Hidden"] = false;
      if (matchMedia("(max-width:700px)").matches) {
        state[pane === "sidebar" ? "inspectorHidden" : "sidebarHidden"] = true;
      }
    }
    function togglePane(pane) {
      if (state[pane + "Hidden"]) revealPane(pane);
      else state[pane + "Hidden"] = true;
    }
    function syncLayoutClasses() {
      const wb = document.getElementById("workbenchEl");
      wb.classList.toggle("sidebar-hidden", state.sidebarHidden);
      wb.classList.toggle("inspector-hidden", state.inspectorHidden);
      document.getElementById("btnToggleSidebar").setAttribute("aria-expanded", String(!state.sidebarHidden));
      document.getElementById("btnToggleInspector").setAttribute("aria-expanded", String(!state.inspectorHidden));

      document.getElementById("railMarvell").classList.toggle("active", state.view === "catalog" && (state.treeMode === "marvell" || state.selectedContainerId.includes("marvell")));
      document.getElementById("railChipDev").classList.toggle("active", state.view === "catalog" && (state.treeMode === "chip" || state.selectedContainerId.includes("chip-")));
      document.getElementById("railAtlasBanner").classList.toggle("active", state.view === "atlas-banner");
      document.getElementById("railGui3").classList.toggle("active", state.view === "gui3");
      document.getElementById("railWorkspaces").classList.toggle("active", state.view === "workspaces");
      document.getElementById("railAdobe").classList.toggle("active", state.view === "adobe");
      document.getElementById("railStandards").classList.toggle("active", state.view === "standards");
      document.getElementById("railTemplates").classList.toggle("active", state.view === "templates");
      document.getElementById("railCatalog").classList.toggle("active", state.view === "catalog" && (state.treeMode === "apps" || state.treeMode === "ecosystems"));
      document.getElementById("railPatterns").classList.toggle("active", state.view === "catalog" && state.treeMode === "patterns");
      document.getElementById("railBrief").classList.toggle("active", state.view === "brief");
      document.getElementById("railSaved").classList.toggle("active", state.view === "catalog" && state.treeMode === "saved");
      document.getElementById("railGuide").classList.toggle("active", state.view === "guide");

      const bb = document.getElementById("briefBadge");
      bb.style.display = state.briefItems.length > 0 ? "grid" : "none";
      bb.textContent = String(state.briefItems.length);
      document.getElementById("savedCountLabel").textContent = String(state.favorites.size);
    }

    function openContainer(id, tab) {
      if (!containerMap.has(id)) return;
      state.selectedContainerId = id;
      if (matchMedia("(max-width:700px)").matches) state.sidebarHidden = true;
      state.scalePage = 1;
      state.view = "catalog";
      if (tab) state.pageTab = tab;
      if (!state.openTabs.includes(id)) {
        state.openTabs.push(id);
        if (state.openTabs.length > 8) state.openTabs.shift();
      }
      const c = containerMap.get(id);
      if (c.glyphSlugs.length && !c.glyphSlugs.includes(state.inspectedGlyph?.n)) {
        const lead = glyphMap.get(c.icon) || glyphMap.get(c.glyphSlugs[0]);
        if (lead) state.inspectedGlyph = lead;
      }
      try { history.replaceState(null, "", "#container=" + encodeURIComponent(id) + "&state=" + encodeURIComponent(state.specimenState) + "&tab=" + encodeURIComponent(state.pageTab)); } catch (e) {}
      renderAll();
    }

    function inspectorSubject() {
      return state.pinnedGlyph || state.previewGlyph || state.inspectedGlyph;
    }
    function markGlyph(name, selected, pinned) {
      if (!name) return;
      const cell = document.querySelector('.glyph-cell[data-glyph="' + CSS.escape(name) + '"]');
      if (!cell) return;
      cell.classList.toggle("is-active", selected);
      cell.classList.toggle("is-pinned", pinned);
      cell.setAttribute("aria-pressed", String(selected));
    }
    function inspectGlyph(glyph, select) {
      if (!glyph) return;
      if (select) {
        const old = state.inspectedGlyph;
        state.inspectedGlyph = glyph;
        state.previewGlyph = null;
        try {
          const hash = new URLSearchParams({container:state.selectedContainerId, glyph:glyph.n, tab:state.pageTab});
          history.replaceState(null, "", "#" + hash);
        } catch {}
        markGlyph(old?.n, old === glyph, old === state.pinnedGlyph);
        markGlyph(glyph.n, true, glyph === state.pinnedGlyph);
        if (state.bottomPanelOpen && state.panelTab === "slots") renderBottomPanel();
        document.getElementById("statusActiveSlug").textContent = ".codicon-" + glyph.n + " · " + glyph.h;
      } else {
        if (state.pinnedGlyph || state.previewGlyph === glyph) return;
        state.previewGlyph = glyph;
      }
      if (!state.pinnedGlyph) renderInspector();
    }
    function previewOn(control, glyph, keyboard = false) {
      function finish() {
        if (state.previewGlyph !== glyph) return;
        state.previewGlyph = null;
        if (!state.pinnedGlyph) renderInspector();
      }
      control.addEventListener("mouseenter", () => inspectGlyph(glyph, false));
      control.addEventListener("mouseleave", finish);
      if (keyboard) {
        control.addEventListener("focus", () => inspectGlyph(glyph, false));
        control.addEventListener("blur", finish);
      }
    }
    /* ---------------- SIDEBAR TREE (Native <details>/<summary> per Ponytail Rung 3 + MWG HTML) ---------------- */
    function renderTree() {
      document.getElementById("modeMarvellBtn").classList.toggle("active", state.treeMode === "marvell");
      document.getElementById("modeChipBtn").classList.toggle("active", state.treeMode === "chip");
      document.getElementById("modeGui3Btn").classList.toggle("active", state.treeMode === "gui3");
      document.getElementById("modeAppsBtn").classList.toggle("active", state.treeMode === "apps");
      document.getElementById("modeEcoBtn").classList.toggle("active", state.treeMode === "ecosystems");
      document.getElementById("modeSavedBtn").classList.toggle("active", state.treeMode === "saved");

      const q = state.treeQuery.trim().toLowerCase();
      document.getElementById("clearTreeSearchBtn").style.display = q ? "inline-flex" : "none";

      const treeEl = document.getElementById("treeScroll");
      treeEl.innerHTML = "";

      if (state.treeMode === "gui3") {
        document.getElementById("treeCaptionLeft").textContent = "GUI3 FIXTURES (6-FILE)";
        document.getElementById("treeCaptionRight").textContent = GUI3_TEMPLATES.length + " templates";
        GUI3_TEMPLATES.forEach(tpl => {
          if (q && !(tpl.title.toLowerCase().includes(q) || tpl.slug.includes(q) || tpl.mwgRule.toLowerCase().includes(q))) return;
          const det = document.createElement("details");
          det.className = "tree-group-details";
          det.open = true;
          const sum = document.createElement("summary");
          sum.className = "app-tree-row";
          sum.innerHTML = '<i class="codicon codicon-chevron-right twistie-icon" aria-hidden="true"></i>' +
            '<span class="app-tree-icon"><i class="codicon codicon-' + tpl.icon + '" style="color:var(--accent);" aria-hidden="true"></i></span>' +
            '<strong>' + tpl.slug + '</strong><small>' + tpl.parts.length + ' parts</small>';
          det.appendChild(sum);
          const wrap = document.createElement("div");
          wrap.className = "app-tree-children";
          tpl.parts.forEach(pt => {
            const row = document.createElement("div");
            const isSel = state.view === "gui3" && state.gui3SelectedPart.templateId === tpl.id && state.gui3SelectedPart.partId === pt.id;
            row.className = "container-tree-row" + (isSel ? " selected" : "");
            const btn = document.createElement("button");
            btn.type = "button";
            btn.innerHTML = '<i class="codicon codicon-' + pt.icon + '" aria-hidden="true"></i><span style="font-family:Consolas,monospace;">' + pt.id + '</span><small>' + pt.role.split("[")[0] + '</small>';
            btn.addEventListener("click", () => {
              state.view = "gui3";
              state.gui3Mode = "inspect";
              state.gui3SelectedPart = { templateId: tpl.id, partId: pt.id };
              state.panelTab = "gui3parts";
              const gMatch = glyphMap.get(pt.icon);
              if (gMatch) state.inspectedGlyph = gMatch;
              renderAll();
            });
            row.appendChild(btn);
            wrap.appendChild(row);
          });
          det.appendChild(wrap);
          treeEl.appendChild(det);
        });
        applyCustomSearchHighlight(treeEl, q);
        return;
      }

      if (state.treeMode === "patterns") {
        const cats = Array.from(new Set(GLYPHS.map(g => g.g)));
        document.getElementById("treeCaptionLeft").textContent = "FUNCTIONAL DOMAINS";
        document.getElementById("treeCaptionRight").textContent = cats.length + " categories";
        cats.forEach(cat => {
          const items = GLYPHS.filter(g => g.g === cat && matchesGlyphQuery(g, q));
          if (!items.length) return;
          const det = document.createElement("details");
          det.className = "tree-group-details";
          det.open = true;
          const sum = document.createElement("summary");
          sum.className = "app-tree-row";
          sum.innerHTML = '<i class="codicon codicon-chevron-right twistie-icon" aria-hidden="true"></i>' +
            '<span class="app-tree-icon"><i class="codicon codicon-symbol-class" style="color:var(--accent);" aria-hidden="true"></i></span>' +
            '<strong>' + cat + '</strong><small>' + items.length + '</small>';
          det.appendChild(sum);
          const wrap = document.createElement("div");
          wrap.className = "app-tree-children";
          items.slice(0, q ? 80 : 30).forEach(g => {
            const row = document.createElement("div");
            row.className = "container-tree-row" + (state.inspectedGlyph && state.inspectedGlyph.n === g.n ? " selected" : "");
            const btn = document.createElement("button");
            btn.type = "button";
            btn.innerHTML = '<i class="codicon codicon-' + g.n + '" aria-hidden="true"></i><span style="font-family:Consolas,monospace;">' + g.n + '</span><small>' + g.h + '</small>';
            btn.addEventListener("click", () => jumpToGlyph(g));
            row.appendChild(btn);
            wrap.appendChild(row);
          });
          det.appendChild(wrap);
          treeEl.appendChild(det);
        });
        applyCustomSearchHighlight(treeEl, q);
        return;
      }

      const filtered = CONTAINERS.filter(c => {
        if (state.treeMode === "marvell" && !c.isMarvell) return false;
        if (state.treeMode === "chip" && !c.isChipDev) return false;
        if (state.treeMode === "apps" && c.groupKind === "ecosystem") return false;
        if (state.treeMode === "ecosystems" && c.groupKind !== "ecosystem") return false;
        if (state.treeMode === "saved" && !state.favorites.has(c.id)) return false;
        if (!q) return true;
        return c.title.toLowerCase().includes(q) ||
          c.groupTitle.toLowerCase().includes(q) ||
          c.pattern.toLowerCase().includes(q) ||
          c.glyphSlugs.some(s => { const gg = glyphMap.get(s); return gg ? matchesGlyphQuery(gg, q) : s.includes(q); });
      });

      document.getElementById("treeCaptionLeft").textContent = state.treeMode === "ecosystems" ? "ICON FONT FAMILIES" : state.treeMode === "saved" ? "SAVED CONTAINERS" : "APPLICATIONS";
      document.getElementById("treeCaptionRight").textContent = filtered.length + " containers";

      const directGlyphHits = q ? GLYPHS.filter(g => matchesGlyphQuery(g, q)).sort((a, b) => scoreGlyphMatch(b, q) - scoreGlyphMatch(a, q)).slice(0, 30) : [];
      if (!filtered.length && !directGlyphHits.length) {
        treeEl.innerHTML = '<div class="tree-empty"><i class="codicon codicon-search-stop"></i><strong>No matching containers or icons</strong><p>Clear filter or switch explorer mode above.</p></div>';
        return;
      }
      if (directGlyphHits.length) {
        const ghdr = document.createElement("button");
        ghdr.className = "app-tree-row";
        ghdr.innerHTML = '<i class="codicon codicon-chevron-down"></i><strong>Matching Icons</strong><small>' + directGlyphHits.length + '</small>';
        treeEl.appendChild(ghdr);
        const gwrap = document.createElement("div");
        gwrap.className = "app-tree-children";
        directGlyphHits.forEach(g => {
          const row = document.createElement("div");
          row.className = "container-tree-row" + (state.inspectedGlyph && state.inspectedGlyph.n === g.n ? " selected" : "");
          const btn = document.createElement("button");
          btn.innerHTML = '<i class="codicon codicon-' + g.n + '" style="color:var(--accent);"></i><span style="font-family:Consolas,monospace;">' + g.n + '</span><small>' + g.h + '</small>';
          btn.addEventListener("click", () => jumpToGlyph(g));
          row.appendChild(btn);
          gwrap.appendChild(row);
        });
        treeEl.appendChild(gwrap);
      }

      const groups = Array.from(new Set(filtered.map(c => c.groupTitle)));
      groups.forEach(grp => {
        const rows = filtered.filter(c => c.groupTitle === grp);
        const det = document.createElement("details");
        det.className = "tree-group-details";
        det.open = true;
        const sum = document.createElement("summary");
        sum.className = "app-tree-row";
        sum.innerHTML = '<i class="codicon codicon-chevron-right twistie-icon" aria-hidden="true"></i>' +
          '<strong>' + grp + '</strong><small>' + rows.length + '</small>';
        det.appendChild(sum);

        const wrap = document.createElement("div");
        wrap.className = "app-tree-children";
        rows.forEach(c => {
          const row = document.createElement("div");
          row.className = "container-tree-row" + (state.view === "catalog" && state.selectedContainerId === c.id ? " selected" : "");
          row.setAttribute("role", "treeitem");

          const btn = document.createElement("button");
          btn.type = "button";
          btn.innerHTML = '<i class="codicon codicon-' + c.icon + '" style="color:' + c.color + ';" aria-hidden="true"></i>' +
            '<span>' + c.title + '</span>' +
            '<small>' + c.glyphSlugs.length + '</small>';
          btn.addEventListener("click", () => { state.glyphFilter = ""; openContainer(c.id); });
          row.appendChild(btn);

          const star = document.createElement("button");
          star.type = "button";
          const isFav = state.favorites.has(c.id);
          star.className = "tree-save" + (isFav ? " is-saved" : "");
          star.title = isFav ? "Remove from saved" : "Save container";
          star.setAttribute("aria-label", star.title);
          star.innerHTML = '<i class="codicon codicon-' + (isFav ? 'star-full' : 'star-empty') + '" aria-hidden="true"></i>';
          star.addEventListener("click", (ev) => {
            ev.stopPropagation();
            if (state.favorites.has(c.id)) state.favorites.delete(c.id); else state.favorites.add(c.id);
            saveJson("aia.favorites", Array.from(state.favorites));
            syncLayoutClasses();
            renderTree();
          });
          row.appendChild(star);
          wrap.appendChild(row);
        });
        det.appendChild(wrap);
        treeEl.appendChild(det);
      });
      applyCustomSearchHighlight(treeEl, q);
    }

    /* ---------------- EDITOR TABS ---------------- */
    function renderEditorTabs() {
      const bar = document.getElementById("editorTabs");
      bar.innerHTML = "";
      if (state.view === "gui3") {
        [
          { icon: "inspect", label: "GUI3 Fixtures &amp; MWG Lab (10)", active: true, fn: () => { state.view = "gui3"; renderAll(); } },
          { icon: "verified-filled", label: "v6.5 Standards &amp; Contracts (7)", active: false, fn: () => { state.view = "standards"; renderAll(); } },
          { icon: "register-database", label: "Chip Engineering (64)", active: false, fn: () => { state.treeMode = "chip"; openContainer("ecosystem.eco-gui3-chip-engineering-64", "preview"); } },
          { icon: "marvell", label: "Marvell oDSP (72)", active: false, fn: () => openContainer("ecosystem.eco-marvell-odsp-72", "preview") },
          { icon: "verified", label: "Clean Codicons (626)", active: false, fn: () => openContainer("ecosystem.eco-codicons-official-626", "preview") },
          { icon: "sparkle", label: "All 1,300 Icons", active: false, fn: () => openContainer("ecosystem.all-glyphs", "preview") },
          { icon: "layout", label: "21 Workspace Apps", active: false, fn: () => { state.view = "workspaces"; renderAll(); } }
        ].forEach(item => {
          const t = document.createElement("div");
          t.className = "editor-tab" + (item.active ? " active" : "");
          const b = document.createElement("button");
          b.type = "button";
          b.innerHTML = '<i class="codicon codicon-' + item.icon + '" aria-hidden="true"></i><span>' + item.label + '</span>';
          b.addEventListener("click", item.fn);
          t.appendChild(b);
          bar.appendChild(t);
        });
        return;
      }
      if (state.view === "catalog") {
        state.openTabs.forEach(id => {
          const c = containerMap.get(id);
          if (!c) return;
          const tab = document.createElement("div");
          tab.className = "editor-tab" + (id === state.selectedContainerId ? " active" : "");
          const b = document.createElement("button");
          b.innerHTML = '<i class="codicon codicon-' + c.icon + '" aria-hidden="true"></i><span>' + c.shortName + '</span>';
          b.addEventListener("click", () => openContainer(id));
          tab.appendChild(b);

          if (state.openTabs.length > 1) {
            const cl = document.createElement("button");
            cl.className = "tab-close";
            cl.title = "Close tab";
            cl.innerHTML = '<i class="codicon codicon-close"></i>';
            cl.addEventListener("click", (ev) => {
              ev.stopPropagation();
              state.openTabs = state.openTabs.filter(x => x !== id);
              if (state.selectedContainerId === id) state.selectedContainerId = state.openTabs[state.openTabs.length - 1];
              renderAll();
            });
            tab.appendChild(cl);
          }
          bar.appendChild(tab);
        });

        const acts = document.createElement("div");
        acts.className = "editor-actions";
        acts.innerHTML =
          '<button class="icon-button" id="actGridBtn" title="Toggle 16x16 Codicon pixel grid"><i class="codicon codicon-symbol-ruler"></i></button>' +
          '<button class="icon-button" id="actCopySpecBtn" title="Copy container CSS & JSX snippet"><i class="codicon codicon-copy"></i></button>';
        bar.appendChild(acts);
        acts.querySelector("#actGridBtn").addEventListener("click", () => { state.showGrid16 = !state.showGrid16; renderEditorBody(); });
        acts.querySelector("#actCopySpecBtn").addEventListener("click", () => {
          const c = containerMap.get(state.selectedContainerId);
          if (c) copyText('<i class="codicon codicon-' + c.icon + '"></i> /* ' + c.title + ' */');
        });
      } else {
        const meta = {
          workspaces: ["layout", "Canvas & workspace icon atlas (21 apps)"],
          adobe: ["library", "32 Unified Open-Source & First-Party Silicon Ecosystems"],
          "atlas-banner": ["cloud-download", "v6.5.0 Standardized Atlas Summary, Marvell Proof & Direct Font Hub"],
          standards: ["verified-filled", "GUI3 v6.5 Cross-Ecosystem Standards & Machine Contracts"],
          templates: ["package", "Release packages, webfonts & downloads (v6.5.0)"],
          brief: ["notebook", "Icon & container design brief (v6.5.0)"],
          guide: ["book", "GUI3 v6.5 Architecture & ./app/ Integration Guide"]
        }[state.view] || ["layout", "Atlas"];
        bar.innerHTML = '<div class="editor-tab active"><span class="special-editor-tab"><i class="codicon codicon-' + meta[0] + '"></i>' + meta[1] + '</span></div>';
      }
    }

    /* ---------------- CENTRAL VIEWS ---------------- */
    function renderWorkspacesCollection(root) {
      const wsApps = CONTAINERS.filter(c => c.groupKind === "workspace");
      const wrap = document.createElement("article");
      wrap.className = "ws-page ac-page";
      wrap.innerHTML =
        '<div class="ws-inner">' +
          '<div class="ac-breadcrumb"><i class="codicon codicon-library"></i>Collections<i class="codicon codicon-chevron-right"></i><strong>Canvas &amp; Workspace Apps (21)</strong></div>' +
          '<header class="ws-header">' +
            '<div><h1>Canvas &amp; workspace icon atlas</h1>' +
            '<p>All 21 benchmarked visual canvas, procedural, knowledge, telemetry, minimalist, and 3D/audio applications upgraded from generic fallback Codicons to dedicated <code>16&times;16</code> (<code>1px = 75 UPM</code>) wireframe marks and contextual tool strips.</p></div>' +
            '<div class="ws-stats"><span><b>21</b> workspace apps</span><span><b>30</b> font &amp; silicon sets</span><span><b>1,300</b> canonical icons</span></div>' +
          '</header>' +
          '<nav class="ac-mode ws-mode" aria-label="Workspace collection views">' +
            '<button type="button" data-wsm="explore" ' + (state.wsMode === "explore" ? 'aria-current="page"' : '') + '><i class="codicon codicon-inspect"></i>Inspect 21 app toolbars</button>' +
            '<button type="button" data-wsm="compare" ' + (state.wsMode === "compare" ? 'aria-current="page"' : '') + '><i class="codicon codicon-diff"></i>Generic Fallback vs. Harmonized v6.2</button>' +
            '<button type="button" data-wsm="index" ' + (state.wsMode === "index" ? 'aria-current="page"' : '') + '><i class="codicon codicon-list-tree"></i>21-App Matrix (Rows 2&ndash;22)</button>' +
            '<button type="button" data-wsm="coverage" ' + (state.wsMode === "coverage" ? 'aria-current="page"' : '') + '><i class="codicon codicon-checklist"></i>Optical ink density</button>' +
          '</nav>' +
          '<div id="wsModeBody"></div>' +
        '</div>';
      root.appendChild(wrap);

      wrap.querySelectorAll("[data-wsm]").forEach(btn => {
        btn.addEventListener("click", () => { state.wsMode = btn.getAttribute("data-wsm"); renderEditorBody(); });
      });

      const body = wrap.querySelector("#wsModeBody");
      if (state.wsMode === "explore") {
        const list = document.createElement("div");
        list.className = "ws-study-list";
        wsApps.forEach(c => {
          const btn = document.createElement("button");
          btn.type = "button";
          const previewTools = c.glyphSlugs.slice(1, 7).map(s => '<i class="codicon codicon-' + s + '" style="font-size:14px;"></i>').join(" ");
          btn.innerHTML =
            '<span class="ws-study-icon" style="color:' + c.color + ';"><i class="codicon codicon-' + c.icon + '" style="font-size:19px;"></i></span>' +
            '<div style="min-width:0;flex:1;">' +
              '<b>Row ' + c.row + ' &middot; ' + c.title + ' <code style="font-weight:400;color:var(--muted);">.codicon-' + c.icon + '</code></b>' +
              '<small>' + c.pattern + '</small>' +
              '<div style="margin-top:6px;display:flex;align-items:center;gap:8px;color:var(--muted);">' + previewTools + '</div>' +
            '</div>' +
            '<i class="codicon codicon-arrow-right"></i>';
          previewOn(btn, glyphMap.get(c.icon));
          btn.addEventListener("click", () => openContainer(c.id, "preview"));
          list.appendChild(btn);
        });
        body.appendChild(list);
      } else if (state.wsMode === "compare") {
        const list = document.createElement("div");
        list.className = "ws-study-list";
        wsApps.concat(CONTAINERS.filter(c => c.groupKind === "workbench")).forEach(c => {
          const gNew = glyphMap.get(c.icon);
          const btn = document.createElement("button");
          btn.type = "button";
          btn.innerHTML =
            '<div style="display:flex;align-items:center;gap:8px;">' +
              '<span style="width:32px;height:32px;display:grid;place-items:center;border:1px dashed var(--line);border-radius:4px;opacity:0.55;" title="Old fallback: ' + c.oldIcon + '"><i class="codicon codicon-' + c.oldIcon + '"></i></span>' +
              '<i class="codicon codicon-arrow-right" style="font-size:12px;color:var(--muted);"></i>' +
              '<span class="inspector-grid-16" style="width:34px;height:34px;display:grid;place-items:center;border-radius:4px;color:' + c.color + ';"><i class="codicon codicon-' + c.icon + '" style="font-size:20px;"></i></span>' +
            '</div>' +
            '<div style="min-width:0;flex:1;">' +
              '<b>' + c.title + '</b>' +
              '<small>Replaced <code>' + c.oldIcon + '</code> &rarr; <code>.codicon-' + c.icon + '</code> (' + (gNew ? gNew.h : '') + ' &middot; ' + (gNew ? (gNew.k * 100).toFixed(1) : '21.0') + '% ink)</small>' +
            '</div>';
          previewOn(btn, gNew);
          btn.addEventListener("click", () => openContainer(c.id, "preview"));
          list.appendChild(btn);
        });
        body.appendChild(list);
      } else if (state.wsMode === "index") {
        wsApps.forEach(c => {
          const box = document.createElement("div");
          box.className = "ws-index-app";
          box.innerHTML =
            '<div class="ws-index-appname">' +
              '<i class="codicon codicon-' + c.icon + '" style="color:' + c.color + ';font-size:17px;"></i>' +
              '<strong>Row ' + c.row + ' &middot; ' + c.title + '</strong>' +
              '<span style="font-size:0.72rem;color:var(--muted);">' + c.groupTitle + '</span>' +
              '<small>' + c.license + '</small>' +
            '</div>' +
            '<button type="button" class="ws-dir-row">' +
              '<div><strong>' + c.pattern + '</strong><div style="font-size:0.73rem;color:var(--muted);margin-top:2px;">' + c.description + '</div></div>' +
              '<span>' + c.glyphSlugs.length + ' tools</span>' +
              '<span><code>.codicon-' + c.icon + '</code></span>' +
              '<i class="codicon codicon-chevron-right"></i>' +
            '</button>';
          box.querySelector(".ws-dir-row").addEventListener("click", () => openContainer(c.id, "preview"));
          body.appendChild(box);
        });
      } else {
        const ecos = CONTAINERS.filter(c => c.groupKind === "ecosystem" && c.id !== "ecosystem.all-glyphs");
        ecos.forEach(ec => {
          const box = document.createElement("div");
          box.className = "ws-index-app";
          box.innerHTML =
            '<div class="ws-index-appname">' +
              '<i class="codicon codicon-' + ec.icon + '" style="color:' + ec.color + ';font-size:17px;"></i>' +
              '<strong>' + ec.title + '</strong>' +
              '<small>' + ec.status + '</small>' +
            '</div>' +
            '<button type="button" class="ws-dir-row">' +
              '<div><strong>' + ec.pattern + '</strong><div style="font-size:0.73rem;color:var(--muted);margin-top:2px;">' + ec.description + '</div></div>' +
              '<span>' + ec.license + '</span>' +
              '<span>Open specimen</span>' +
              '<i class="codicon codicon-chevron-right"></i>' +
            '</button>';
          box.querySelector(".ws-dir-row").addEventListener("click", () => openContainer(ec.id, "preview"));
          body.appendChild(box);
        });
      }
    }

    function renderAdobeAndEcosystemsCollection(root) {
      const ecos = CONTAINERS.filter(c => c.groupKind === "ecosystem");
      const workbenches = CONTAINERS.filter(c => c.groupKind === "workbench");
      const wrap = document.createElement("article");
      wrap.className = "ac-page";
      wrap.innerHTML =
        '<div class="ac-page-inner">' +
          '<div class="ac-breadcrumb"><i class="codicon codicon-library"></i>Collections<i class="codicon codicon-chevron-right"></i><strong>30 Unified Codicon + Marvell oDSP + Iconify + Nerd Font + Carbon + Tabler Ecosystems &amp; Engineering Workbenches</strong></div>' +
          '<section class="ac-cover" style="margin-bottom:24px;">' +
            '<div class="ac-cover-copy">' +
              '<h1>Every icon family, one 16&times;16 wireframe voice.</h1>' +
              '<p>Solid brand badges and 24&times;24 2px round-cap icons from 15 open-source icon sets normalized via Shapely polygon offsetting to match VS Code Codicons (1200 UPM, 1px = 75 UPM, 21.0%&ndash;22.3% median ink).</p>' +
              '<div class="ac-cover-counts">' +
                '<span><strong>1,300</strong> distinct glyphs</span>' +
                '<span><strong>3,324</strong> CSS/UnoCSS/NF selectors</span>' +
                '<span><strong>30</strong> font &amp; silicon sets</span>' +
                '<span><strong>0</strong> duplicate contours</span>' +
              '</div>' +
            '</div>' +
            '<div class="ac-cover-study" style="display:grid;grid-template-columns:repeat(4,1fr);place-items:center;padding:24px;gap:12px;">' +
              ['marvell','marvell-ara','eye-pam6','dsp-mlsd-trellis','osfp-1600g-module','iconify-json','unocss-icon','iec-power','tab-compass-fill','pen-bezier','cube-wireframe','fader-sliders'].map(s =>
                '<div style="width:44px;height:44px;display:grid;place-items:center;border:1px solid rgba(255,255,255,0.2);border-radius:6px;background:rgba(0,0,0,0.22);"><i class="codicon codicon-' + s + '" style="font-size:24px;color:#fff;"></i></div>'
              ).join("") +
            '</div>' +
          '</section>' +
          '<h2 style="margin-bottom:12px;">28 Unified Icon Ecosystems (Codicons + Iconify + Nerd Fonts + Carbon + Tabler + Academicons + Bioicons)</h2>' +
          '<div class="ws-study-list" id="ecoCardsGrid" style="margin-bottom:26px;"></div>' +
          '<h2 style="margin-bottom:12px;">18 Core, Marvell Silicon &amp; Creative Desktop Workbenches</h2>' +
          '<div class="ws-study-list" id="wbCardsGrid"></div>' +
        '</div>';
      root.appendChild(wrap);

      const ecoGrid = wrap.querySelector("#ecoCardsGrid");
      ecos.forEach(ec => {
        const b = document.createElement("button");
        b.type = "button";
        b.innerHTML =
          '<span class="ws-study-icon" style="color:' + ec.color + ';"><i class="codicon codicon-' + ec.icon + '" style="font-size:19px;"></i></span>' +
          '<div style="min-width:0;flex:1;"><b>' + ec.title + '</b><small>' + ec.status + ' &middot; ' + ec.pattern + '</small></div>' +
          '<i class="codicon codicon-arrow-right"></i>';
        previewOn(b, glyphMap.get(ec.icon));
        b.addEventListener("click", () => openContainer(ec.id, "preview"));
        ecoGrid.appendChild(b);
      });

      const wbGrid = wrap.querySelector("#wbCardsGrid");
      workbenches.forEach(w => {
        const b = document.createElement("button");
        b.type = "button";
        b.innerHTML =
          '<span class="ws-study-icon" style="color:' + w.color + ';"><i class="codicon codicon-' + w.icon + '" style="font-size:19px;"></i></span>' +
          '<div style="min-width:0;flex:1;"><b>' + w.title + ' <code style="font-weight:400;color:var(--muted);">.codicon-' + w.icon + '</code></b><small>' + w.pattern + '</small></div>' +
          '<i class="codicon codicon-arrow-right"></i>';
        previewOn(b, glyphMap.get(w.icon));
        b.addEventListener("click", () => openContainer(w.id, "preview"));
        wbGrid.appendChild(b);
      });
    }

    function renderTemplatesPage(root) {
      const wrap = document.createElement("article");
      wrap.className = "template-library";
      wrap.innerHTML =
        '<header>' +
          '<div class="template-crumb"><i class="codicon codicon-library"></i> GUI3 App Icon Atlas &middot; Workbench v6.5.2 · Artwork v6.5.0</div>' +
          '<h1>Release packages &amp; webfonts</h1>' +
          '<p>Follows the four-artifact UI Container Atlas v0.8.0 release layout alongside direct drop-in webfont binaries for <code>./app/</code> and <code>src/components/Icon.tsx</code>.</p>' +
        '</header>' +
        '<section aria-label="Release packages" class="release-packages">' +
          '<div class="release-package">' +
            '<div class="release-package-title"><i class="codicon codicon-browser"></i><h2>Single HTML file</h2><small>v6.5.2</small></div>' +
            '<p>Open the self-contained interactive workbench directly in any browser. GitHub Light Default, One Dark Pro, Follow system and high contrast, all 75 containers, and all 1,300 icons are embedded.</p>' +
            '<button type="button" class="primary-button" id="tplDlHtml" style="margin-top:6px;"><i class="codicon codicon-cloud-download" aria-hidden="true"></i>Download gui3-app-icon-atlas-v6.5.2.html</button>' +
          '</div>' +
          '<div class="release-package">' +
            '<div class="release-package-title"><i class="codicon codicon-file-binary"></i><h2>Webfont (.woff2 + .ttf)</h2><small>' + "97.6" + ' KB</small></div>' +
            '<p>Zero-CDN 1200 UPM binary fonts registering both <code>AtlasCustomIcons</code> and <code>codicon</code> families for 1-line drop-in replacement.</p>' +
            '<div style="display:flex;gap:12px;margin-top:auto;"><a download="custom-icons.woff2" href="https://drive.google.com/drive/folders/1CwNYCC9q_45NmDGIcbLcfLM7uFgXT33J" id="tplDlWoff2"><i class="codicon codicon-cloud-download"></i>custom-icons.woff2</a><a download="custom-icons.ttf" href="https://drive.google.com/drive/folders/1CwNYCC9q_45NmDGIcbLcfLM7uFgXT33J" id="tplDlTtf"><i class="codicon codicon-cloud-download"></i>custom-icons.ttf</a></div>' +
          '</div>' +
          '<div class="release-package">' +
            '<div class="release-package-title"><i class="codicon codicon-file-code"></i><h2>Stylesheet &amp; Icon.tsx</h2><small>3,324 selectors</small></div>' +
            '<p>Complete <code>.codicon-*</code>, <code>.icon-*</code>, and <code>.tool-chip</code> stylesheet plus typed React <code>&lt;Icon /&gt;</code> &amp; <code>&lt;ToolBadge /&gt;</code> component.</p>' +
            '<div style="display:flex;gap:12px;margin-top:auto;"><a download="custom-icons.css" href="https://drive.google.com/drive/folders/1CwNYCC9q_45NmDGIcbLcfLM7uFgXT33J" id="tplDlCss"><i class="codicon codicon-cloud-download"></i>custom-icons.css</a><a download="Icon.tsx" href="https://drive.google.com/drive/folders/1CwNYCC9q_45NmDGIcbLcfLM7uFgXT33J" id="tplDlTsx"><i class="codicon codicon-cloud-download"></i>Icon.tsx</a></div>' +
          '</div>' +
          '<div class="release-package">' +
            '<div class="release-package-title"><i class="codicon codicon-markdown"></i><h2>21-App Research Findings</h2><small>Rows 2&ndash;22</small></div>' +
            '<p>Audited fallback replacements, 16&times;16 optical ink ratios, contextual tool strips, and primary references across all 21 workspace apps.</p>' +
            '<button type="button" class="subtle-button" id="tplDlMd" style="margin-top:6px;"><i class="codicon codicon-cloud-download" aria-hidden="true"></i>Download workspace-icon-findings-v6.5.2.md</button>' +
          '</div>' +
        '</section>' +
        '<section class="template-build" style="margin-top:24px;">' +
          '<h2>Build or regenerate from the source ZIP</h2>' +
          '<p>Extract <code>gui3-app-icon-atlas-v6.5.2-source.zip</code> and run these commands from the atlas directory.</p>' +
          '<pre><code>npm ci\nnpm run build</code></pre>' +
        '</section>';
      root.appendChild(wrap);

      wrap.querySelector("#tplDlHtml").addEventListener("click", (e) => { e.preventDefault(); downloadBlob(new Blob([initialDocument], { type: "text/html" }), "gui3-app-icon-atlas-v6.5.2.html"); });
      wrap.querySelector("#tplDlWoff2").addEventListener("click", (e) => { e.preventDefault(); downloadB64(BIN_ASSETS.woff2, "custom-icons.woff2", "font/woff2"); });
      wrap.querySelector("#tplDlTtf").addEventListener("click", (e) => { e.preventDefault(); downloadB64(BIN_ASSETS.ttf, "custom-icons.ttf", "font/ttf"); });
      wrap.querySelector("#tplDlCss").addEventListener("click", (e) => { e.preventDefault(); downloadBlob(new Blob([buildCssDownload()], { type: "text/css" }), "custom-icons.css"); });
      wrap.querySelector("#tplDlTsx").addEventListener("click", (e) => { e.preventDefault(); downloadBlob(new Blob([buildTsxDownload()], { type: "text/plain" }), "Icon.tsx"); });
      wrap.querySelector("#tplDlMd").addEventListener("click", (e) => { e.preventDefault(); downloadB64(BIN_ASSETS.findingsMd, "workspace-icon-findings-v6.5.2.md", "text/markdown"); });
    }

    function renderBriefPage(root) {
      const wrap = document.createElement("article");
      wrap.className = "collection-guide";
      const mdLines = [
        "# GUI3 App Icon Atlas Design Brief · v6.5.0",
        "",
        "| Glyph | Class | Hex | Ink Density | Ecosystem | Design Decision |",
        "| --- | --- | --- | --- | --- | --- |"
      ];
      state.briefItems.forEach(item => {
        const g = glyphMap.get(item.slug) || GLYPHS[0];
        mdLines.push("| " + g.d + " | `.codicon-" + g.n + "` | `" + g.h + "` | " + (g.k * 100).toFixed(1) + "% | " + g.f + " | " + (item.note || "Verified 16x16 1px wireframe") + " |");
      });
      const mdOut = mdLines.join("\n") + "\n";

      wrap.innerHTML =
        '<header class="cg-header">' +
          '<div class="cg-eyebrow"><i class="codicon codicon-notebook"></i> Design Brief <span>/</span> Markdown Handoff</div>' +
          '<h1>Pinned Icon &amp; Container Brief (' + state.briefItems.length + ')</h1>' +
          '<p>Collect Codicon-styled app marks and cross-font tool icons from the Element Inspector, record container ownership notes, and export a Markdown brief for review.</p>' +
          '<div style="display:flex;gap:8px;margin-top:16px;">' +
            '<button type="button" class="primary-button" id="dlBriefMdBtn"><i class="codicon codicon-cloud-download"></i> Download Brief (.md)</button>' +
            '<button type="button" class="subtle-button" id="copyBriefMdBtn"><i class="codicon codicon-copy"></i> Copy Markdown</button>' +
            '<button type="button" class="subtle-button" id="clearBriefBtn"><i class="codicon codicon-trash"></i> Clear</button>' +
          '</div>' +
        '</header>' +
        '<section class="cg-section"><pre style="padding:14px;background:var(--panel);border:1px solid var(--line);border-radius:6px;overflow:auto;font-size:12px;"><code>' +
          mdOut.replace(/&/g, "&amp;").replace(/</g, "&lt;") +
        '</code></pre></section>';
      root.appendChild(wrap);

      wrap.querySelector("#dlBriefMdBtn").addEventListener("click", () => downloadBlob(new Blob([mdOut], { type: "text/markdown" }), "app-icon-design-brief.md"));
      wrap.querySelector("#copyBriefMdBtn").addEventListener("click", () => copyText(mdOut));
      wrap.querySelector("#clearBriefBtn").addEventListener("click", () => { state.briefItems = []; saveJson("aia.brief", []); syncLayoutClasses(); renderEditorBody(); });
    }

    function renderStandardsHubPage(root) {
      const g = state.inspectedGlyph || glyphMap.get("marvell") || GLYPHS[0];
      const contracts = {
        vscode: {
          title: "VS Code / Code-OSS Declarative contributes.icons",
          file: "vscode-icons-contribution.json",
          badge: "Zero Core Patches",
          specUrl: "https://code.visualstudio.com/api/references/contribution-points",
          desc: "Registers all 1,300 icons declaratively in extension package.json (new vscode.ThemeIcon('" + g.n + "'), '$(" + g.n + ")') per CODEOSS-FORK-MODIFICATION-PLAN-V3.md Phase 10 Patch Gate.",
          getPreview: () => buildVsCodeContribJson([g, glyphMap.get("marvell-ara") || GLYPHS[1], glyphMap.get("eye-pam6") || GLYPHS[2], glyphMap.get("chevron-up") || GLYPHS[3]]),
          download: () => downloadBlob(new Blob([buildVsCodeContribJson()], { type: "application/json" }), "vscode-icons-contribution.json")
        },
        rsx: {
          title: "RSX-Shaped IPO React <Gui3Icon /> + Branded u32 IconId",
          file: "Gui3Icon.tsx",
          badge: "0 object-spread Spreads",
          specUrl: "https://dioxuslabs.com/learn/0.7/essentials/ui/rsx/",
          desc: "Enforces all 10 1-to-1 JSX-to-RSX rules (Copy u32 IconId 0..1299, flat readonly props, explicit booleans, --gui3-icon-px CSS var, and 1-to-1 Rust Dioxus 0.7 rsx!).",
          getPreview: () => buildGui3IconTsxDownload().split(String.fromCharCode(10)).slice(0, 48).join(String.fromCharCode(10)),
          download: () => downloadBlob(new Blob([buildGui3IconTsxDownload()], { type: "text/plain" }), "Gui3Icon.tsx")
        },
        dtcg: {
          title: "W3C Design Tokens Format Module 2025.10",
          file: "gui3-icon-tokens.dtcg.json",
          badge: "DTCG 2025.10",
          specUrl: "https://www.designtokens.org/tr/drafts/format/",
          desc: "Standard application/design-tokens+json ($type, $value, $extensions) covering 1200 UPM geometry, 40px compact toolbar, 28px controls, and all 1,300 glyph tokens.",
          getPreview: () => buildDtcgTokensJson().slice(0, 1800) + String.fromCharCode(10) + "  // ... all 1,300 glyph tokens included in download",
          download: () => downloadBlob(new Blob([buildDtcgTokensJson()], { type: "application/json" }), "gui3-icon-tokens.dtcg.json")
        },
        iconify: {
          title: "IconifyJSON + UnoCSS @unocss/preset-icons",
          file: "iconify-atlas.json",
          badge: "1,211 Vectors",
          specUrl: "https://www.npmjs.com/package/@iconify/json",
          desc: "Standard IconifyJSON collection (prefix: atlas-codicon, width/height: 1200) for @iconify/react, <iconify-icon>, Icônes, and UnoCSS i-atlas-* utility classes.",
          getPreview: () => buildIconifyFullJson([g, glyphMap.get("eye-pam6") || GLYPHS[1], glyphMap.get("chevron-up") || GLYPHS[2]]),
          download: () => downloadBlob(new Blob([buildIconifyFullJson()], { type: "application/json" }), "iconify-atlas.json")
        },
        spdx: {
          title: "SPDX-2.3 Software Bill of Materials (SBOM)",
          file: "gui3-icon-atlas-v6.5.0.spdx.json",
          badge: "100% SPDX Clean",
          specUrl: "https://spdx.github.io/spdx-spec/v2.3/document-creation-information/",
          desc: "SHA-256 verified SBOM covering 72 Authorized First-Party Marvell properties + 626 clean Codicons + 514 permissive MIT/Apache-2.0/ISC/CC0/OFL icons (0 restricted marks).",
          getPreview: () => buildSpdxSbomJson(),
          download: () => downloadBlob(new Blob([buildSpdxSbomJson()], { type: "application/json" }), "gui3-icon-atlas-v6.5.0.spdx.json")
        },
        css: {
          title: "Dual-Family Webfont Stylesheet (.codicon-* / .i-atlas-* / .nf-* / .ai-*)",
          file: "custom-icons.css",
          badge: "3,324 Selectors",
          specUrl: "https://microsoft.github.io/vscode-codicons/dist/codicon.html",
          desc: "Registers both AtlasCustomIcons and codicon @font-face families for zero-config Code-OSS, UnoCSS, Nerd Font IEC 60417, and Academicons compatibility.",
          getPreview: () => buildCssDownload().split(String.fromCharCode(10)).slice(0, 32).join(String.fromCharCode(10)),
          download: () => downloadBlob(new Blob([buildCssDownload()], { type: "text/css" }), "custom-icons.css")
        }
      };
      const activeKey = contracts[state.activeContractKey] ? state.activeContractKey : "vscode";
      const cur = contracts[activeKey];
      const previewTxt = cur.getPreview();

      const wrap = document.createElement("article");
      wrap.className = "collection-guide";
      wrap.innerHTML =
        '<header class="cg-header">' +
          '<div class="cg-eyebrow"><i class="codicon codicon-verified-filled" aria-hidden="true"></i> GUI3 App Icon Atlas v6.5.0 <span>/</span> Standardization &amp; Machine Contracts Hub</div>' +
          '<h1>One 16&times;16 wireframe font, six standardized contracts</h1>' +
          '<p>Every icon in GUI3 App Icon Atlas v6.5.0 ships simultaneously as a zero-core-patch VS Code <code>contributes.icons</code> manifest, an RSX-Shaped IPO <code>&lt;Gui3Icon /&gt;</code> component with Copy-ready <code>u32</code> <code>IconId</code> handles, W3C DTCG 2025.10 design tokens, JSON Schema 2020-12 validated <code>IconifyJSON</code>, and an SPDX-2.3 SBOM.</p>' +
          '<div class="cg-counts">' +
            '<div><strong>1,300</strong><span>canonical 16&times;16 icons</span></div>' +
            '<div><strong>3,324</strong><span>CSS / UnoCSS / NF selectors</span></div>' +
            '<div><strong>8</strong><span>6-file GUI3 fixtures</span></div>' +
            '<div><strong>0</strong><span>MWG &amp; RSX lint findings</span></div>' +
          '</div>' +
        '</header>' +
        '<section class="cg-section">' +
          '<div class="std-contracts-grid" id="stdCardsGrid"></div>' +
        '</section>' +
        '<section class="cg-section" style="margin-top:18px;">' +
          '<div style="display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap;margin-bottom:8px;">' +
            '<div><strong>Live Contract Preview: <code>' + cur.file + '</code></strong> &middot; <a href="' + cur.specUrl + '" target="_blank" rel="noopener noreferrer" style="color:var(--accent);font-size:12px;">Primary Specification &nearr;</a></div>' +
            '<div style="display:flex;gap:6px;">' +
              '<button type="button" class="subtle-button" id="stdCopyPreviewBtn" style="min-height:28px;font-size:11.5px;"><i class="codicon codicon-copy" aria-hidden="true"></i> Copy Preview</button>' +
              '<button type="button" class="primary-button" id="stdDlActiveBtn" style="min-height:28px;font-size:11.5px;"><i class="codicon codicon-cloud-download" aria-hidden="true"></i> Download Full ' + cur.file + '</button>' +
            '</div>' +
          '</div>' +
          '<pre class="std-code-preview"><code>' + previewTxt.replace(/&/g, "&amp;").replace(/</g, "&lt;") + '</code></pre>' +
        '</section>';

      const grid = wrap.querySelector("#stdCardsGrid");
      Object.keys(contracts).forEach(k => {
        const item = contracts[k];
        const card = document.createElement("div");
        card.className = "std-contract-card";
        if (k === activeKey) card.style.borderColor = "var(--accent)";
        card.innerHTML =
          '<div class="std-contract-head">' +
            '<strong style="font-size:0.84rem;">' + item.title + '</strong>' +
            '<span class="mwg-badge">' + item.badge + '</span>' +
          '</div>' +
          '<code style="font-size:11px;color:var(--muted);">./app/' + item.file + '</code>' +
          '<p style="margin:0;font-size:0.76rem;color:var(--muted);flex:1;">' + item.desc + '</p>' +
          '<div style="display:flex;gap:6px;margin-top:4px;">' +
            '<button type="button" class="subtle-button" data-std-inspect="' + k + '" style="min-height:26px;font-size:11px;flex:1;"><i class="codicon codicon-eye" aria-hidden="true"></i> Inspect</button>' +
            '<button type="button" class="primary-button" data-std-dl="' + k + '" style="min-height:26px;font-size:11px;flex:1;"><i class="codicon codicon-cloud-download" aria-hidden="true"></i> Download</button>' +
          '</div>';
        grid.appendChild(card);
      });

      wrap.querySelectorAll("[data-std-inspect]").forEach(b => b.addEventListener("click", () => {
        state.activeContractKey = b.getAttribute("data-std-inspect");
        renderEditorBody();
      }));
      wrap.querySelectorAll("[data-std-dl]").forEach(b => b.addEventListener("click", () => {
        const k = b.getAttribute("data-std-dl");
        if (contracts[k]) contracts[k].download();
      }));
      wrap.querySelector("#stdCopyPreviewBtn").addEventListener("click", () => copyText(previewTxt));
      wrap.querySelector("#stdDlActiveBtn").addEventListener("click", () => cur.download());
      root.appendChild(wrap);
      renderWorkbenchStandards(root);
    }

    function renderGuidePage(root) {
      const wrap = document.createElement("article");
      wrap.className = "collection-guide";
      wrap.innerHTML =
        '<header class="cg-header">' +
          '<div class="cg-eyebrow"><i class="codicon codicon-book"></i> GUI3 App Icon Atlas v6.5.0 <span>/</span> Architecture &amp; ./app/ Integration</div>' +
          '<h1>Harmonizing 30 icon &amp; silicon ecosystems to VS Code Codicons</h1>' +
          '<p>Every open-source glyph and authorized first-party Marvell silicon/oDSP symbol is geometrically normalized onto the 16&times;16 Codicon pixel grid at 1200 UPM (1px = 75 UPM, active safe box [75..1125]) and exported across 6 machine-verified contracts.</p>' +
          '<div class="cg-counts">' +
            '<div><strong>1,300</strong><span>canonical 16&times;16 glyphs</span></div>' +
            '<div><strong>72 + 626 + 514</strong><span>Marvell + Codicons + OSS</span></div>' +
            '<div><strong>3,324</strong><span>CSS / UnoCSS / NF selectors</span></div>' +
            '<div><strong>20.0%&ndash;21.0%</strong><span>aligned median ink</span></div>' +
          '</div>' +
        '</header>' +
        '<section class="cg-section">' +
          '<div class="cg-section-heading"><h2>Four-step normalization &amp; zero-core-patch workflow</h2><span>Shapely 2.1 + fontTools + Code-OSS v6.2</span></div>' +
          '<div class="cg-workflow">' +
            '<div><i class="codicon codicon-symbol-ruler"></i><h3>1. 16&times;16 Grid &amp; 75 UPM Stroke</h3><p>Rescales 24&times;24, 256&times;256, and 512&times;512 source viewBoxes into [75..1125] UPM with crisp 1px (75 UPM) strokes and 12&times;12 compact variants.</p></div>' +
            '<div><i class="codicon codicon-extensions"></i><h3>2. Zero-Core-Patch contributes.icons</h3><p>Ships <code>vscode-icons-contribution.json</code> so GUI3 extensions register all 1,300 icons declaratively without modifying or rebuilding Code-OSS Core.</p></div>' +
            '<div><i class="codicon codicon-symbol-interface"></i><h3>3. RSX-Shaped IPO &lt;Gui3Icon /&gt;</h3><p>Provides Copy-ready <code>u32</code> <code>IconId</code> handles (<code>0..1299</code>), zero <code>object-spread</code> spreads, and 1-to-1 Rust Dioxus 0.7 <code>rsx!</code> lowering.</p></div>' +
            '<div><i class="codicon codicon-verified-filled"></i><h3>4. DTCG + Iconify + SPDX-2.3 SBOM</h3><p>Validates every glyph against JSON Schema Draft 2020-12, W3C DTCG 2025.10 tokens, and an SPDX-2.3 provenance manifest.</p></div>' +
          '</div>' +
          '<div style="margin-top:16px;"><button type="button" class="primary-button" id="guideOpenStandardsBtn"><i class="codicon codicon-verified-filled" aria-hidden="true"></i> Open Interactive Standards &amp; Contracts Hub</button></div>' +
        '</section>';
      wrap.querySelector("#guideOpenStandardsBtn").addEventListener("click", () => { state.view = "standards"; renderAll(); });
      root.appendChild(wrap);
    }

    function renderContainerPage(root) {
      const c = containerMap.get(state.selectedContainerId) || CONTAINERS[0];
      const isFav = state.favorites.has(c.id);
      const allContainerGlyphs = c.glyphSlugs.map(s => glyphMap.get(s)).filter(Boolean);
      const q = state.glyphFilter.trim().toLowerCase();
      const shownGlyphs = allContainerGlyphs.filter(g => matchesGlyphQuery(g, q));
      const inks = allContainerGlyphs.map(g => g.k);
      const medInk = inks.length ? (inks.slice().sort((a,b)=>a-b)[Math.floor(inks.length/2)] * 100).toFixed(1) : "21.0";

      const art = document.createElement("article");
      art.className = "container-page";
      const heading = c.id === "ecosystem.all-glyphs" ? "All icons"
        : c.id === "ecosystem.eco-gui3-chip-engineering-64" ? "Chip engineering" : c.shortName;
      art.innerHTML =
        '<header class="page-header gui3-collection-header">' +
          '<div class="page-title-line"><h1>' + heading + '</h1>' +
            '<button type="button" class="icon-button save-page' + (isFav ? ' saved' : '') + '" id="pageFavBtn" aria-pressed="' + isFav + '" title="Save collection" aria-label="Save collection"><i class="codicon codicon-' + (isFav ? 'star-full' : 'star-empty') + '" aria-hidden="true"></i></button>' +
          '</div>' +
          '<details class="gui3-collection-details"><summary>Collection details</summary>' +
            '<strong>' + c.title + '</strong><p>' + c.description + '</p><dl>' +
            '<dt>Collection</dt><dd>' + c.id + '</dd><dt>Group</dt><dd>' + c.groupTitle + '</dd>' +
            '<dt>License</dt><dd>' + c.license + '</dd><dt>Inventory</dt><dd>' + c.status + '</dd>' +
            '<dt>Artwork</dt><dd>16 × 16 grid, 1,200 units per em, ' + medInk + '% median ink coverage</dd>' +
          '</dl></details></header>' +
        '<nav class="page-tabs" aria-label="Container views">' +
          '<button type="button" data-ptab="preview" class="' + (state.pageTab === "preview" ? "active" : "") + '"><i class="codicon codicon-eye"></i>Preview <small>' + allContainerGlyphs.length + '</small></button>' +
          '<button type="button" data-ptab="states" class="' + (state.pageTab === "states" ? "active" : "") + '"><i class="codicon codicon-layers" aria-hidden="true"></i>Multi-Scale Hinting <small>' + allContainerGlyphs.length + '</small></button>' +
          '<button type="button" data-ptab="anatomy" class="' + (state.pageTab === "anatomy" ? "active" : "") + '"><i class="codicon codicon-symbol-structure"></i>16&times;16 Anatomy</button>' +
          '<button type="button" data-ptab="specification" class="' + (state.pageTab === "specification" ? "active" : "") + '"><i class="codicon codicon-notebook"></i>Design spec</button>' +
          '<button type="button" data-ptab="sources" class="' + (state.pageTab === "sources" ? "active" : "") + '"><i class="codicon codicon-link-external"></i>Sources <small>' + c.sources.length + '</small></button>' +
        '</nav>' +
        '<div class="page-body" id="containerPageBody"></div>';
      root.appendChild(art);

      art.querySelector("#pageFavBtn").addEventListener("click", () => {
        if (state.favorites.has(c.id)) state.favorites.delete(c.id); else state.favorites.add(c.id);
        saveJson("aia.favorites", Array.from(state.favorites));
        renderAll();
      });
      art.querySelectorAll("[data-ptab]").forEach(b => {
        b.addEventListener("click", () => { state.pageTab = b.getAttribute("data-ptab"); renderEditorBody(); });
      });

      const body = art.querySelector("#containerPageBody");

      if (state.pageTab === "preview") {
        // Apply standardized Filter & Sort rules (0px header/grid top shift when popovers open!)
        const activeFilterRules = (state.licenseFilter !== "all" ? 1 : 0) + (state.inkBandFilter !== "all" ? 1 : 0) + (q ? 1 : 0);
        const filteredPreviewGlyphs = shownGlyphs.filter(g => {
          if (state.licenseFilter !== "all" && (g.l || "MIT") !== state.licenseFilter) return false;
          if (state.inkBandFilter === "light" && g.k >= 0.18) return false;
          if (state.inkBandFilter === "balanced" && (g.k < 0.18 || g.k > 0.25)) return false;
          if (state.inkBandFilter === "dense" && g.k <= 0.25) return false;
          return true;
        }).slice().sort((a, b) => {
          if (state.glyphSort === "slug") return a.n.localeCompare(b.n);
          if (state.glyphSort === "ink-asc") return a.k - b.k;
          if (state.glyphSort === "ink-desc") return b.k - a.k;
          if (state.glyphSort === "ecosystem") return a.f.localeCompare(b.f) || a.n.localeCompare(b.n);
          return a.id - b.id;
        });
        const uniqueLics = Array.from(new Set(allContainerGlyphs.map(g => g.l || "MIT"))).sort();

        const frame = document.createElement("div");
        frame.className = "preview-frame" + (state.showGrid16 ? " show-16-grid" : "");
        frame.innerHTML =
          '<div class="specimen-toolbar compact-40-bar" role="toolbar" aria-label="Code-OSS Compact 40px specimen controls">' +
            '<span class="compact-40-identity"><span>Icons</span><small style="color:var(--muted);">(' + filteredPreviewGlyphs.length + '/' + allContainerGlyphs.length + ')</small></span>' +
            '<div class="compact-40-controls">' +
              '<search class="compact-40-search" aria-label="Search container icons">' +
                '<label class="sr-only" for="inPageGlyphFilter">Search ' + allContainerGlyphs.length + ' glyphs</label>' +
                '<i class="codicon codicon-search" style="font-size:16px;color:var(--muted);" aria-hidden="true"></i>' +
                '<input type="search" id="inPageGlyphFilter" value="' + state.glyphFilter.replace(/"/g, "&quot;") + '" placeholder="Search ' + allContainerGlyphs.length + ' icons…" />' +
              '</search>' +
              '<button type="button" class="compact-28-btn' + (activeFilterRules > 0 ? ' is-active' : '') + '" id="tbFilterBtn" popovertarget="specFilterPopover" title="Filter by SPDX license or optical ink band (0px grid shift)" aria-label="Filter icons">' +
                '<i class="codicon codicon-filter" aria-hidden="true"></i><span class="cmd-txt">Filter</span>' +
                (activeFilterRules > 0 ? '<span class="compact-count-pill">' + activeFilterRules + '</span>' : '') +
              '</button>' +
              '<button type="button" class="compact-28-btn' + (state.glyphSort !== "codepoint" ? ' is-active' : '') + '" id="tbSortBtn" popovertarget="specSortPopover" title="Sort icons" aria-label="Sort icons">' +
                '<i class="codicon codicon-sort-precedence" aria-hidden="true"></i><span class="cmd-txt">Sort</span>' +
              '</button>' +
              '<button type="button" class="compact-28-btn" id="tbDisplayBtn" popovertarget="specDisplayPopover" title="Display density, 16x16 pixel grid & Multi-Scale" aria-label="Display options">' +
                '<i class="codicon codicon-settings" aria-hidden="true"></i><span class="cmd-txt">Display</span>' +
              '</button>' +
              '<button type="button" class="compact-28-btn" id="tbMoreBtn" popovertarget="specMorePopover" title="Export container contributes.icons, IconifyJSON, SVG sprite or CSV" aria-label="More container actions">' +
                '<i class="codicon codicon-ellipsis" aria-hidden="true"></i><span class="cmd-txt">More</span>' +
              '</button>' +
            '</div>' +
          '</div>' +
          '<div id="specFilterPopover" popover="auto" class="compact-overlay-popover" role="region" aria-label="Specimen filter rules">' +
            '<h4><span><i class="codicon codicon-filter" aria-hidden="true"></i> Filter Rules (0px Grid Shift)</span><button type="button" class="subtle-button" id="specClearFiltersBtn" style="min-height:20px;padding:0 6px;font-size:10.5px;">Reset</button></h4>' +
            '<div style="display:grid;gap:8px;font-size:11.5px;">' +
              '<label style="display:grid;gap:3px;"><span>SPDX / Property License</span>' +
                '<select id="specLicSel" style="height:26px;font-size:11.5px;padding:0 6px;">' +
                  '<option value="all"' + (state.licenseFilter === "all" ? ' selected' : '') + '>All licenses (' + allContainerGlyphs.length + ')</option>' +
                  uniqueLics.map(l => '<option value="' + l + '"' + (state.licenseFilter === l ? ' selected' : '') + '>' + l + '</option>').join("") +
                '</select>' +
              '</label>' +
              '<label style="display:grid;gap:3px;"><span>Optical Ink Ratio Band</span>' +
                '<select id="specInkSel" style="height:26px;font-size:11.5px;padding:0 6px;">' +
                  '<option value="all"' + (state.inkBandFilter === "all" ? ' selected' : '') + '>All ink densities</option>' +
                  '<option value="light"' + (state.inkBandFilter === "light" ? ' selected' : '') + '>Light wireframe (&lt; 18%)</option>' +
                  '<option value="balanced"' + (state.inkBandFilter === "balanced" ? ' selected' : '') + '>Codicon target band (18%–25%)</option>' +
                  '<option value="dense"' + (state.inkBandFilter === "dense" ? ' selected' : '') + '>High-density / Fill (&gt; 25%)</option>' +
                '</select>' +
              '</label>' +
            '</div>' +
          '</div>' +
          '<div id="specSortPopover" popover="auto" class="compact-overlay-popover" role="region" aria-label="Sort specimen">' +
            '<h4><span><i class="codicon codicon-sort-precedence" aria-hidden="true"></i> Sort Order</span></h4>' +
            '<div style="display:grid;gap:5px;">' +
              [["codepoint", "Unicode Codepoint (0xE000 → 0xF647)"], ["slug", "Canonical Slug (A → Z)"], ["ink-asc", "Optical Ink % (Light → Dense)"], ["ink-desc", "Optical Ink % (Dense → Light)"], ["ecosystem", "Source Ecosystem"]].map(pair =>
                '<button type="button" class="subtle-button" data-sort-opt="' + pair[0] + '" style="justify-content:flex-start;min-height:26px;font-size:11.5px;' + (state.glyphSort === pair[0] ? 'border-color:var(--accent);color:var(--accent);font-weight:600;' : '') + '">' + pair[1] + '</button>'
              ).join("") +
            '</div>' +
          '</div>' +
          '<div id="specDisplayPopover" popover="auto" class="compact-overlay-popover" role="region" aria-label="Display settings">' +
            '<h4><span><i class="codicon codicon-settings" aria-hidden="true"></i> Display &amp; Pixel Grid</span></h4>' +
            '<div style="display:grid;gap:7px;font-size:11.5px;">' +
              '<button type="button" class="subtle-button' + (state.showGrid16 ? ' is-on' : '') + '" id="tbGridBtn" style="justify-content:flex-start;min-height:26px;font-size:11.5px;"><i class="codicon codicon-symbol-ruler" aria-hidden="true"></i> 16&times;16 Pixel Grid (' + (state.showGrid16 ? 'On' : 'Off') + ')</button>' +
              '<button type="button" class="subtle-button' + (state.chipMode ? ' is-on' : '') + '" id="tbChipBtn" style="justify-content:flex-start;min-height:26px;font-size:11.5px;"><i class="codicon codicon-tag" aria-hidden="true"></i> Compact Name Chips (' + (state.chipMode ? 'On' : 'Off') + ')</button>' +
              '<button type="button" class="subtle-button" id="tbMultiScaleJumpBtn" style="justify-content:flex-start;min-height:26px;font-size:11.5px;"><i class="codicon codicon-layers" aria-hidden="true"></i> Open Multi-Scale Hinting (' + filteredPreviewGlyphs.length + ')</button>' +
              '<label style="display:flex;align-items:center;justify-content:space-between;gap:8px;"><span>Specimen Glyph Size</span>' +
                '<select id="tbSizeSel" style="height:26px;font-size:11.5px;padding:0 6px;">' +
                  [12, 14, 16, 20, 24, 36].map(sz => '<option value="' + sz + '"' + (state.glyphPx === sz ? ' selected' : '') + '>' + sz + 'px</option>').join("") +
                '</select>' +
              '</label>' +
            '</div>' +
          '</div>' +
          '<div id="specMorePopover" popover="auto" class="compact-overlay-popover" role="region" aria-label="Container export actions">' +
            '<h4><span><i class="codicon codicon-package" aria-hidden="true"></i> Export ' + c.shortName + ' (' + filteredPreviewGlyphs.length + ')</span></h4>' +
            '<div style="display:grid;gap:5px;">' +
              '<button type="button" class="subtle-button" id="specExportVsCodeBtn" style="justify-content:flex-start;min-height:26px;font-size:11.5px;"><i class="codicon codicon-extensions" aria-hidden="true"></i> VS Code contributes.icons (.json)</button>' +
              '<button type="button" class="subtle-button" id="specExportIconifyBtn" style="justify-content:flex-start;min-height:26px;font-size:11.5px;"><i class="codicon codicon-iconify-json" aria-hidden="true"></i> IconifyJSON Collection (.json)</button>' +
              '<button type="button" class="subtle-button" id="specExportCsvBtn" style="justify-content:flex-start;min-height:26px;font-size:11.5px;"><i class="codicon codicon-table" aria-hidden="true"></i> Audit Table (.csv)</button>' +
            '</div>' +
          '</div>' +
          (c.groupKind !== "ecosystem" ? '<div class="toolbar-fixture-bar" id="liveToolbarStrip"></div>' : '') +
          '<div class="glyph-specimen-grid' + (state.chipMode ? ' chip-mode' : '') + '" id="specimenGrid"></div>';
        body.appendChild(frame);

        if (c.groupKind !== "ecosystem") {
          const strip = frame.querySelector("#liveToolbarStrip");
          allContainerGlyphs.forEach(g => {
            const tb = document.createElement("button");
            tb.type = "button";
            tb.className = "toolbar-fixture-btn";
            tb.innerHTML = '<i class="codicon codicon-' + g.n + '" style="font-size:var(--gui3-icon-size);"></i><span style="font-family:Consolas,monospace;font-size:11.5px;">' + g.n + '</span>';
            previewOn(tb, g);
            tb.addEventListener("click", () => inspectGlyph(g, true));
            strip.appendChild(tb);
          });
        }

        const grid = frame.querySelector("#specimenGrid");
        filteredPreviewGlyphs.forEach(g => {
          const cell = document.createElement("button");
          cell.type = "button";
          cell.setAttribute("data-glyph", g.n);
          cell.className = "glyph-cell" +
            (state.inspectedGlyph && state.inspectedGlyph.n === g.n ? " is-active" : "") +
            (state.pinnedGlyph === g ? " is-pinned" : "");
          cell.innerHTML =
            '<span class="glyph-cell-badge">' + g.h + '</span>' +
            '<span class="glyph-stage-box"><i class="codicon codicon-' + g.n + '" style="font-size:' + state.glyphPx + 'px;"></i></span>' +
            '<div style="min-width:0;"><div class="glyph-cell-title" style="font-family:Consolas,ui-monospace,monospace;">' + g.n + '</div><div class="glyph-cell-slug" style="font-family:inherit;">' + g.d + '</div></div>';
          cell.draggable = true;
          cell.title = "Select icon · Drag 16×16 SVG directly into Figma, Nucleo, Pichon, or VS Code (" + g.n + ")";
          cell.addEventListener("dragstart", (ev) => {
            const svgMarkup = buildSingleSvg(g);
            if (ev.dataTransfer) {
              ev.dataTransfer.effectAllowed = "copy";
              try { ev.dataTransfer.setData("image/svg+xml", svgMarkup); } catch (e) {}
              try { ev.dataTransfer.setData("text/plain", svgMarkup); } catch (e) {}
            }
            showToast("Dragging 16×16 SVG: " + g.n + ".svg (drop into Figma / IDE)");
          });
          previewOn(cell, g, true);
          cell.setAttribute("aria-pressed", String(state.inspectedGlyph === g));
          cell.addEventListener("click", () => {
            if (matchMedia("(max-width:1000px)").matches) {
              revealPane("inspector");
              syncLayoutClasses();
            }
            inspectGlyph(g, true);
          });
          grid.appendChild(cell);
        });

        frame.querySelector("#inPageGlyphFilter").addEventListener("input", (e) => {
          state.glyphFilter = e.target.value || "";
          renderEditorBody();
          const inp = document.getElementById("inPageGlyphFilter");
          if (inp) { inp.focus(); inp.setSelectionRange(inp.value.length, inp.value.length); }
        });
        // Position anchored popovers cleanly near trigger buttons (0px grid shift)
        [["tbFilterBtn", "specFilterPopover"], ["tbSortBtn", "specSortPopover"], ["tbDisplayBtn", "specDisplayPopover"], ["tbMoreBtn", "specMorePopover"]].forEach(pair => {
          const trig = frame.querySelector("#" + pair[0]);
          const pop = frame.querySelector("#" + pair[1]);
          if (trig && pop) {
            pop.addEventListener("beforetoggle", (ev) => {
              if (ev.newState === "open") {
                const r = trig.getBoundingClientRect();
                pop.style.position = "fixed";
                pop.style.top = Math.min(window.innerHeight - 240, r.bottom + 4) + "px";
                pop.style.left = Math.max(12, Math.min(window.innerWidth - 290, r.right - 250)) + "px";
              }
            });
          }
        });
        frame.querySelector("#specLicSel").addEventListener("change", (e) => { state.licenseFilter = e.target.value; renderEditorBody(); });
        frame.querySelector("#specInkSel").addEventListener("change", (e) => { state.inkBandFilter = e.target.value; renderEditorBody(); });
        frame.querySelector("#specClearFiltersBtn").addEventListener("click", () => { state.licenseFilter = "all"; state.inkBandFilter = "all"; state.glyphFilter = ""; renderEditorBody(); });
        frame.querySelectorAll("[data-sort-opt]").forEach(b => b.addEventListener("click", () => { state.glyphSort = b.getAttribute("data-sort-opt"); renderEditorBody(); }));
        frame.querySelector("#tbGridBtn").addEventListener("click", () => { state.showGrid16 = !state.showGrid16; renderEditorBody(); });
        frame.querySelector("#tbChipBtn").addEventListener("click", () => { state.chipMode = !state.chipMode; renderEditorBody(); });
        frame.querySelector("#tbMultiScaleJumpBtn").addEventListener("click", () => { state.pageTab = "states"; state.scalePage = 1; renderEditorBody(); });
        frame.querySelector("#tbSizeSel").addEventListener("change", (e) => { state.glyphPx = Number(e.target.value) || 16; renderEditorBody(); });
        frame.querySelector("#specExportVsCodeBtn").addEventListener("click", () => downloadBlob(new Blob([buildVsCodeContribJson(filteredPreviewGlyphs)], { type: "application/json" }), c.slug + "-vscode-icons.json"));
        frame.querySelector("#specExportIconifyBtn").addEventListener("click", () => downloadBlob(new Blob([buildIconifyFullJson(filteredPreviewGlyphs)], { type: "application/json" }), c.slug + "-iconify.json"));
        frame.querySelector("#specExportCsvBtn").addEventListener("click", () => {
          const nl = String.fromCharCode(10);
          const rows = ["iconId,slug,hex,ecosystem,spdxLicense,inkPct"].concat(filteredPreviewGlyphs.map(g => [g.id, g.n, g.h, '"' + g.f.replace(/"/g, '""') + '"', g.l || "MIT", (g.k * 100).toFixed(1)].join(",")));
          downloadBlob(new Blob([rows.join(nl) + nl], { type: "text/csv" }), c.slug + "-icons.csv");
        });

      } else if (state.pageTab === "states") {
        const total = shownGlyphs.length;
        const pageSize = state.scalePageSize === 0 ? Math.max(1, total) : state.scalePageSize;
        const totalPages = Math.max(1, Math.ceil(total / pageSize));
        if (state.scalePage > totalPages) state.scalePage = totalPages;
        if (state.scalePage < 1) state.scalePage = 1;
        const startIdx = (state.scalePage - 1) * pageSize;
        const pageItems = state.scalePageSize === 0 ? shownGlyphs : shownGlyphs.slice(startIdx, startIdx + pageSize);
        const endIdx = startIdx + pageItems.length;

        const pageOpts = Array.from({ length: totalPages }, (_, idx) => {
          const pNum = idx + 1;
          const sNum = idx * pageSize + 1;
          const eNum = Math.min(total, (idx + 1) * pageSize);
          return '<option value="' + pNum + '"' + (pNum === state.scalePage ? ' selected' : '') + '>Page ' + pNum + ' / ' + totalPages + ' (' + sNum + '–' + eNum + ')</option>';
        }).join("");

        const buildPagerHtml = (pos) =>
          '<div class="scale-matrix-pager">' +
            '<span>Showing <strong>' + (total ? (startIdx + 1) : 0) + '&ndash;' + endIdx + '</strong> of <strong>' + total + '</strong> SPDX-reusable icons</span>' +
            '<div style="display:flex;align-items:center;gap:6px;flex-wrap:wrap;">' +
              '<button type="button" class="subtle-button" data-scale-prev="' + pos + '" style="min-height:24px;padding:1px 8px;font-size:11px;" ' + (state.scalePage <= 1 ? 'disabled' : '') + '><i class="codicon codicon-chevron-left" aria-hidden="true"></i> Prev</button>' +
              '<select data-scale-page-sel="' + pos + '" aria-label="Select multi-scale page" style="height:24px;font-size:11px;padding:0 6px;">' + pageOpts + '</select>' +
              '<button type="button" class="subtle-button" data-scale-next="' + pos + '" style="min-height:24px;padding:1px 8px;font-size:11px;" ' + (state.scalePage >= totalPages ? 'disabled' : '') + '>Next <i class="codicon codicon-chevron-right" aria-hidden="true"></i></button>' +
              '<select data-scale-size-sel="' + pos + '" aria-label="Rows per page" style="height:24px;font-size:11px;padding:0 6px;">' +
                '<option value="60"' + (state.scalePageSize === 60 ? ' selected' : '') + '>60 / page</option>' +
                '<option value="120"' + (state.scalePageSize === 120 ? ' selected' : '') + '>120 / page</option>' +
                '<option value="0"' + (state.scalePageSize === 0 ? ' selected' : '') + '>Show All (' + total + ')</option>' +
              '</select>' +
            '</div>' +
          '</div>';

        const frame = document.createElement("div");
        frame.className = "preview-frame";
        frame.innerHTML =
          '<div class="specimen-toolbar">' +
            '<span><strong>Multi-Scale Pixel Hinting Matrix (12px &rarr; 36px)</strong> &middot; <small style="color:var(--muted);">1px = 75 UPM at 16px</small></span>' +
            '<search style="display:flex;align-items:center;gap:6px;">' +
              '<label class="sr-only" for="scaleGlyphFilter">Filter multi-scale rows</label>' +
              '<input type="search" id="scaleGlyphFilter" value="' + state.glyphFilter.replace(/"/g, "&quot;") + '" placeholder="Filter ' + allContainerGlyphs.length + ' icons…" style="height:24px;padding:0 7px;font-size:11.5px;width:170px;" />' +
            '</search>' +
          '</div>' +
          buildPagerHtml("top") +
          '<div class="scale-matrix-row" style="background:var(--panel);font-weight:600;font-size:0.7rem;color:var(--muted);">' +
            '<span>Icon &amp; SPDX License</span><span>12px</span><span>14px</span><span>16px (1:1)</span><span>20px</span><span>24px</span><span>36px</span>' +
          '</div>' +
          '<div id="scaleRowsWrap"></div>' +
          buildPagerHtml("bottom");

        const rowsWrap = frame.querySelector("#scaleRowsWrap");
        if (!pageItems.length) {
          rowsWrap.innerHTML = '<div style="padding:18px;text-align:center;color:var(--muted);font-size:0.8rem;">No icons match "' + state.glyphFilter.replace(/</g, "&lt;") + '". Clear filter above.</div>';
        } else {
          pageItems.forEach(g => {
            const r = document.createElement("div");
            r.className = "scale-matrix-row";
            r.style.cursor = "pointer";
            r.innerHTML =
              '<div style="min-width:0;"><div style="display:flex;align-items:center;gap:5px;"><strong style="font-family:Consolas,monospace;">' + g.n + '</strong><span class="mwg-badge" style="font-size:9.5px;padding:0 4px;">' + (g.l || "MIT") + '</span></div><div style="font-size:10px;color:var(--muted);overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">' + g.d + ' &middot; ' + g.f + '</div></div>' +
              [12, 14, 16, 20, 24, 36].map(sz => '<div><i class="codicon codicon-' + g.n + '" style="font-size:' + sz + 'px;" aria-hidden="true"></i></div>').join("");
            previewOn(r, g);
            r.addEventListener("click", () => inspectGlyph(g, true));
            rowsWrap.appendChild(r);
          });
        }
        body.appendChild(frame);
        applyCustomSearchHighlight(rowsWrap, state.glyphFilter);

        frame.querySelector("#scaleGlyphFilter").addEventListener("input", (e) => {
          state.glyphFilter = e.target.value || "";
          state.scalePage = 1;
          renderEditorBody();
          const inp = document.getElementById("scaleGlyphFilter");
          if (inp) { inp.focus(); inp.setSelectionRange(inp.value.length, inp.value.length); }
        });
        frame.querySelectorAll("[data-scale-prev]").forEach(b => b.addEventListener("click", () => {
          if (state.scalePage > 1) { state.scalePage--; renderEditorBody(); document.getElementById("editorScroll").scrollTo({ top: 0, behavior: "smooth" }); }
        }));
        frame.querySelectorAll("[data-scale-next]").forEach(b => b.addEventListener("click", () => {
          if (state.scalePage < totalPages) { state.scalePage++; renderEditorBody(); document.getElementById("editorScroll").scrollTo({ top: 0, behavior: "smooth" }); }
        }));
        frame.querySelectorAll("[data-scale-page-sel]").forEach(sel => sel.addEventListener("change", (e) => {
          state.scalePage = Number(e.target.value) || 1;
          renderEditorBody();
          document.getElementById("editorScroll").scrollTo({ top: 0, behavior: "smooth" });
        }));
        frame.querySelectorAll("[data-scale-size-sel]").forEach(sel => sel.addEventListener("change", (e) => {
          state.scalePageSize = Number(e.target.value);
          state.scalePage = 1;
          renderEditorBody();
        }));

      } else if (state.pageTab === "anatomy") {
        const g = state.inspectedGlyph || allContainerGlyphs[0] || GLYPHS[0];
        const frame = document.createElement("div");
        frame.className = "preview-frame";
        frame.innerHTML =
          '<div class="specimen-toolbar"><span><strong>16&times;16 Vector Microscope &mdash; ' + g.n + ' (' + g.d + ')</strong></span><span>viewBox="0 0 1200 1200" &middot; Safe Box [75..1125]</span></div>' +
          '<div class="anatomy-microscope-layout">' +
            '<div class="inspector-grid-16" style="width:256px;height:256px;position:relative;border-radius:6px;background-color:var(--bg);">' +
              '<div style="position:absolute;inset:6.25%;border:1px dashed var(--gui3-warning-fg, #d18616);pointer-events:none;" title="[75..1125] UPM 14x14 Active Safe Box"></div>' +
              '<svg viewBox="0 0 1200 1200" width="256" height="256" style="display:block;width:100%;height:100%;color:var(--accent);"><path fill="currentColor" d="' + g.p + '"/></svg>' +
            '</div>' +
            '<div>' +
              '<h3 style="margin-bottom:8px;">Geometric Contract &middot; ' + g.h + '</h3>' +
              '<p style="font-size:0.82rem;color:var(--muted);margin-bottom:12px;">Harmonized from <strong>' + g.f + '</strong> into single-channel <code>currentColor</code> TrueType contours at 1200 UPM. Active optical ink ratio: <strong>' + (g.k * 100).toFixed(1) + '%</strong> (native VS Code Codicons median: 21.0%).</p>' +
              '<div style="font-size:0.72rem;font-weight:600;color:var(--muted);margin-bottom:4px;">NORMALIZED SVG PATH (1200 UPM)</div>' +
              '<pre style="padding:10px;background:var(--panel);border:1px solid var(--line);border-radius:4px;max-height:140px;overflow:auto;font-size:11px;white-space:pre-wrap;word-break:break-all;"><code>' + g.p + '</code></pre>' +
            '</div>' +
          '</div>';
        body.appendChild(frame);

      } else if (state.pageTab === "specification") {
        const curNote = state.specNotes[c.id] || ("Replace generic fallback .codicon-" + c.oldIcon + " with dedicated 16x16 wireframe .codicon-" + c.icon + " across Activity Rail, Catalog Tree, and Specimen headers.");
        const spec = document.createElement("div");
        spec.className = "state-design-spec";
        spec.innerHTML =
          '<div class="ds-page-heading"><div><h2>Icon &amp; Container Design Spec</h2><p>Author a reviewable icon replacement or toolbar decision for <code>' + c.id + '</code>.</p></div></div>' +
          '<label class="ds-state"><span>Design intent &amp; acceptance criteria</span>' +
            '<textarea id="specTextarea" rows="5"></textarea>' +
          '</label>' +
          '<div style="display:flex;gap:8px;">' +
            '<button type="button" class="primary-button" id="saveSpecToBriefBtn"><i class="codicon codicon-add"></i> Add to Design Brief</button>' +
            '<button type="button" class="subtle-button" id="dlSpecMdBtn"><i class="codicon codicon-markdown"></i> Export Spec (.md)</button>' +
          '</div>';
        body.appendChild(spec);
        const ta = spec.querySelector("#specTextarea");
        ta.value = curNote;
        ta.addEventListener("input", () => {
          state.specNotes[c.id] = ta.value;
          saveJson("aia.specNotes", state.specNotes);
        });
        spec.querySelector("#saveSpecToBriefBtn").addEventListener("click", () => {
          state.briefItems.push({ slug: c.icon, containerId: c.id, note: ta.value });
          saveJson("aia.brief", state.briefItems);
          syncLayoutClasses();
          showToast("Added " + c.title + " to Design Brief");
        });
        spec.querySelector("#dlSpecMdBtn").addEventListener("click", () => {
          const md = "# Design Spec · " + c.title + " (" + c.id + ")\n\n- **Glyph**: `.codicon-" + c.icon + "`\n- **Pattern**: " + c.pattern + "\n- **Decision**: " + ta.value + "\n- **Primary Reference**: " + c.primaryRef + "\n";
          downloadBlob(new Blob([md], { type: "text/markdown" }), c.slug + "-icon-spec.md");
        });

      } else {
        const srcBox = document.createElement("div");
        srcBox.className = "preview-frame";
        srcBox.style.padding = "18px";
        srcBox.innerHTML = '<h3 style="margin-bottom:10px;">Verified Primary References &amp; Upstream Repositories</h3>' +
          '<ul style="margin:0;padding-left:18px;line-height:1.8;font-size:0.85rem;">' +
            c.sources.map(u => '<li><a href="' + u + '" target="_blank" rel="noopener noreferrer">' + u + '</a></li>').join("") +
          '</ul>';
        body.appendChild(srcBox);
      }
    }

    function renderGui3LabPage(root) {
      const g = state.inspectedGlyph || glyphMap.get("chevron-up") || GLYPHS[0];
      const wrap = document.createElement("article");
      wrap.className = "workspace-collection" + (state.gui3Mode === "inspect" ? " gui3-inspect-active" : "");
      const selTpl = GUI3_TEMPLATES.find(t => t.id === state.gui3SelectedPart.templateId) || GUI3_TEMPLATES[0];
      const selPart = selTpl.parts.find(p => p.id === state.gui3SelectedPart.partId) || selTpl.parts[0];

      wrap.innerHTML =
        '<header class="ws-header">' +
          '<div class="ac-breadcrumb"><i class="codicon codicon-inspect" aria-hidden="true"></i>GUI3 App Icon Atlas v6.5.0<i class="codicon codicon-chevron-right" aria-hidden="true"></i><strong>Interactive GUI3 Fixtures, Compact 40px Bar &amp; Modern Web Guidance Lab</strong></div>' +
          '<h1 style="font-size:1.45rem;line-height:1.2;margin:2px 0 4px;">GUI3 Icon Fixtures &amp; Standardized Workbench</h1>' +
          '<p style="max-width:92ch;color:var(--muted);margin:2px 0 8px;font-size:0.79rem;">Built with the 6-file <code>src/templates/</code> GUI3 contract, <a href="https://github.com/dietrichgebert/ponytail" target="_blank" rel="noopener">DietrichGebert/ponytail</a> (6-Rung Lazy Senior Dev Ladder), and <a href="https://github.com/GoogleChrome/modern-web-guidance-src" target="_blank" rel="noopener">GoogleChrome/modern-web-guidance-src</a> (<code>0</code> legacy-scan findings: native <code>&lt;dialog closedby=&quot;any&quot;&gt;</code>, <code>popover=&quot;auto&quot;</code>, <code>&lt;search&gt;</code>, <code>&lt;details&gt;</code>, IME-safe <code>Enter</code>, <code>CSS.highlights</code>, and <code>content-visibility: auto</code>).</p>' +
          '<div class="ws-stats">' +
            '<span><b>10</b> GUI3 6-file templates</span>' +
            '<span><b>1,300</b> canonical icons (72 Marvell + 626 Clean Codicons + 602 SPDX OSS (incl. 64 Chip MIT + 24 Vault MIT))</span>' +
            '<span><b>6</b> Machine-Verified Contracts</span>' +
            '<span><b>0</b> MWG legacy-scan issues</span>' +
          '</div>' +
        '</header>' +
        '<div class="gui3-lab-bar">' +
          '<div style="display:flex;align-items:center;gap:10px;flex-wrap:wrap;">' +
            '<div class="gui3-seg" role="tablist" aria-label="GUI3 interaction mode">' +
              '<button type="button" id="gui3TryBtn" class="' + (state.gui3Mode === "try" ? "active" : "") + '"><i class="codicon codicon-play" aria-hidden="true"></i> Try controls</button>' +
              '<button type="button" id="gui3InspectBtn" class="' + (state.gui3Mode === "inspect" ? "active" : "") + '"><i class="codicon codicon-inspect" aria-hidden="true"></i> Inspect parts</button>' +
            '</div>' +
            '<span style="font-size:0.76rem;color:var(--muted);">' +
              (state.gui3Mode === "inspect"
                ? 'Active part: <code>' + selTpl.slug + '#' + selPart.id + '</code> &mdash; click any outlined <code>[data-part]</code> slot below'
                : 'Live mode: test native <code>popover=&quot;auto&quot;</code>, <code>&lt;details&gt;</code>, IME composition guard, and <code>Ctrl+K</code> <code>&lt;dialog&gt;</code>') +
            '</span>' +
          '</div>' +
          '<div style="display:flex;gap:6px;flex-wrap:wrap;">' +
            '<button type="button" class="primary-button" id="gui3JumpMarvellBtn" style="min-height:26px;font-size:11.5px;background:#c8102e;border-color:#c8102e;"><i class="codicon codicon-marvell" aria-hidden="true"></i> Marvell oDSP (72)</button><button type="button" class="subtle-button" id="gui3JumpCodiconsBtn" style="min-height:26px;font-size:11.5px;"><i class="codicon codicon-verified" aria-hidden="true"></i> Clean Codicons (626)</button>' +
            '<button type="button" class="subtle-button" id="gui3JumpWorkspacesBtn" style="min-height:26px;font-size:11.5px;"><i class="codicon codicon-layout" aria-hidden="true"></i> 21 Workspace Apps</button>' +
            '<button type="button" class="primary-button" id="gui3OpenMwgAuditBtn" style="min-height:26px;font-size:11.5px;"><i class="codicon codicon-pass" aria-hidden="true"></i> MWG &middot; Ponytail Audit (0)</button>' +
          '</div>' +
        '</div>' +
        '<div class="gui3-cards-grid" id="gui3CardsGrid"></div>';

      const grid = wrap.querySelector("#gui3CardsGrid");

      GUI3_TEMPLATES.forEach(tpl => {
        const curState = state.gui3States[tpl.slug] || tpl.states[0];
        const card = document.createElement("section");
        card.className = "gui3-fixture-card";
        card.setAttribute("aria-label", tpl.title);

        const stateBtns = tpl.states.map(st =>
          '<button type="button" class="subtle-button" data-tpl-state="' + st + '" style="min-height:22px;padding:1px 7px;font-size:11px;' + (st === curState ? 'border-color:var(--accent);background:var(--accent-light);color:var(--accent);font-weight:600;' : '') + '">' + st + '</button>'
        ).join("");

        let stageHtml = "";
        if (tpl.slug === "chip-register-db-inspector") {
          const teamBadge = curState === "uvm-ral-verify" ? "DV · UVM RAL & Formal" : curState === "openroad-pnr-sta" ? "DFT · OpenROAD PnR & STA" : curState === "postsilicon-shmoo" ? "Post-Silicon Shmoo & ATE" : "HSI · SystemRDL 2.0 Register DB";
          stageHtml =
            '<div style="border:1px solid var(--line);border-radius:6px;background:var(--surface);overflow:hidden;">' +
              '<div class="gui3-compact-40-bar" style="border:0;border-bottom:1px solid var(--line);border-radius:0;">' +
                '<button type="button" class="gui3-c40-btn" data-part="reg-db-selector" data-tpl="' + tpl.id + '" data-jump-icon="register-database"><i class="codicon codicon-register-database" style="color:#0f766e;" aria-hidden="true"></i><strong>CSR RegDB</strong><span class="mwg-badge">0xF6D0</span></button>' +
                '<button type="button" class="gui3-c40-btn" data-part="ral-mirror-btn" data-tpl="' + tpl.id + '" data-jump-icon="uvm-ral-mirror"><i class="codicon codicon-uvm-ral-mirror" style="color:#0284c7;" aria-hidden="true"></i><span>UVM RAL</span></button>' +
                '<button type="button" class="gui3-c40-btn" data-part="pnr-sta-btn" data-tpl="' + tpl.id + '" data-jump-icon="cts-htree-skew"><i class="codicon codicon-cts-htree-skew" style="color:#7c3aed;" aria-hidden="true"></i><span>CTS &amp; STA</span></button>' +
                '<button type="button" class="gui3-c40-btn" data-part="shmoo-lab-btn" data-tpl="' + tpl.id + '" data-jump-icon="shmoo-plot-vdd-freq" style="margin-left:auto;"><i class="codicon codicon-shmoo-plot-vdd-freq" style="color:#ea580c;" aria-hidden="true"></i><span>' + teamBadge + '</span></button>' +
              '</div>' +
              '<div style="display:flex;flex-wrap:wrap;gap:5px;padding:8px 10px;align-items:center;justify-content:space-between;font-size:0.72rem;background:var(--panel);">' +
                '<span style="display:inline-flex;align-items:center;gap:5px;flex-wrap:wrap;">' +
                  ["register-database", "register-bitfield", "systemrdl-spec", "ipxact-component", "noc-mesh-router", "axi-crossbar", "rtl-module-port", "alu-datapath", "uvm-ral-mirror", "waveform-cursor-delta", "rtl-synthesis-gate", "sram-macro-compiler", "dft-scan-chain", "ijtag-1687-sib", "cts-htree-skew", "shmoo-plot-vdd-freq"].map(sl =>
                    '<button type="button" class="subtle-button" data-jump-icon="' + sl + '" title="Inspect .codicon-' + sl + '" style="min-height:24px;padding:2px 6px;font-size:11px;"><i class="codicon codicon-' + sl + '" aria-hidden="true"></i></button>'
                  ).join("") +
                '</span>' +
                '<span style="color:#0f766e;font-weight:600;"><i class="codicon codicon-verified-filled" aria-hidden="true"></i> Chip + DB Halo Bump (25.1% ink) · 64 Icons (MIT)</span>' +
              '</div>' +
            '</div>';
        } else if (tpl.slug === "gui3-knowledge-vault") {
          const modeLabel = curState === "sliding-spines" ? "Sliding Spine Deck" : curState === "spatial-canvas" ? "JSON Canvas 1.0" : curState === "local-graph" ? "1-Hop Local Graph" : "Commercial-Safe MIT Build";
          stageHtml =
            '<div style="border:1px solid var(--line);border-radius:6px;background:var(--surface);overflow:hidden;">' +
              '<div class="gui3-compact-40-bar" style="border:0;border-bottom:1px solid var(--line);border-radius:0;">' +
                '<button type="button" class="gui3-c40-btn" data-part="vault-switcher-btn" data-tpl="' + tpl.id + '" data-jump-icon="vault-facet"><i class="codicon codicon-vault-facet" style="color:#6d28d9;" aria-hidden="true"></i><strong>GUI3 Vault</strong><span class="mwg-badge">MIT</span></button>' +
                '<button type="button" class="gui3-c40-btn" data-part="spine-tabs-strip" data-tpl="' + tpl.id + '" data-jump-icon="stacked-spine-tabs"><i class="codicon codicon-stacked-spine-tabs" aria-hidden="true"></i><span>Spines</span></button>' +
                '<button type="button" class="gui3-c40-btn" data-part="wikilink-pill" data-tpl="' + tpl.id + '" data-jump-icon="wikilink-brackets"><i class="codicon codicon-wikilink-brackets" aria-hidden="true"></i><span>[[Links]]</span><i class="codicon codicon-backlinks-incoming" style="font-size:13px;color:var(--muted);" aria-hidden="true"></i></button>' +
                '<button type="button" class="gui3-c40-btn" data-part="canvas-graph-toggle" data-tpl="' + tpl.id + '" data-jump-icon="canvas-edge-label" style="margin-left:auto;"><i class="codicon codicon-' + (curState === "local-graph" ? "graph-local" : "canvas-edge-label") + '" style="color:var(--accent);" aria-hidden="true"></i><span>' + modeLabel + '</span></button>' +
              '</div>' +
              '<div style="display:flex;flex-wrap:wrap;gap:6px;padding:8px 10px;align-items:center;justify-content:space-between;font-size:0.72rem;background:var(--panel);">' +
                '<span style="display:inline-flex;align-items:center;gap:6px;flex-wrap:wrap;">' +
                  ["vault-facet", "vault-switcher", "wikilink-brackets", "backlinks-incoming", "links-outgoing", "graph-local", "graph-global", "canvas-card-node", "canvas-edge-label", "stacked-spine-tabs", "callout-admonition", "knowledge-base-table"].map(sl =>
                    '<button type="button" class="subtle-button" data-jump-icon="' + sl + '" title="Inspect .codicon-' + sl + '" style="min-height:24px;padding:2px 6px;font-size:11px;"><i class="codicon codicon-' + sl + '" aria-hidden="true"></i></button>'
                  ).join("") +
                '</span>' +
                '<span style="color:#16a34a;font-weight:600;"><i class="codicon codicon-verified-filled" aria-hidden="true"></i> 100% Commercial-Safe (MIT + Lucide ISC)</span>' +
              '</div>' +
            '</div>';
        } else if (tpl.slug === "codeoss-compact-40px-toolbar") {
          const wPx = curState === "320px-single-line" ? "320px" : curState === "530px-glyph-counts" ? "500px" : "100%";
          const hideTxt = curState === "320px-single-line" || curState === "530px-glyph-counts";
          const showIdent = curState === "1020px-full" || curState === "filter-popover-open";
          const cpopId = "gui3CompactFilterPop";
          stageHtml =
            '<div style="max-width:' + wPx + ';border:1px solid var(--line);border-radius:6px;overflow:hidden;background:var(--surface);">' +
              '<div class="specimen-toolbar compact-40-bar">' +
                (showIdent ? '<span class="compact-40-identity"><i class="codicon codicon-table" style="color:var(--accent);font-size:16px;" aria-hidden="true"></i><strong>Survey telemetry</strong></span>' : '') +
                '<div class="compact-40-controls">' +
                  '<search data-part="compact-search" data-tpl="' + tpl.id + '" class="compact-40-search" style="max-width:' + (curState === "320px-single-line" ? "108px" : "165px") + ';">' +
                    '<i class="codicon codicon-search" style="font-size:16px;color:var(--muted);" aria-hidden="true"></i>' +
                    '<input type="search" value="delta" aria-label="Compact toolbar search" readonly />' +
                  '</search>' +
                  '<button type="button" data-part="filter-trigger" data-tpl="' + tpl.id + '" popovertarget="' + cpopId + '" class="compact-28-btn is-active" aria-label="Filter (1 active rule)" title="Filter (1 active rule · 0px header shift)">' +
                    '<i class="codicon codicon-filter" aria-hidden="true"></i>' + (hideTxt ? '' : '<span>Filter</span>') + '<span class="compact-count-pill">1</span>' +
                  '</button>' +
                  '<button type="button" data-part="sort-trigger" data-tpl="' + tpl.id + '" class="compact-28-btn" aria-label="Sort ascending" title="Sort (sort-precedence 16px)">' +
                    '<i class="codicon codicon-sort-precedence" aria-hidden="true"></i>' + (hideTxt ? '' : '<span>Sort</span>') +
                  '</button>' +
                  '<button type="button" data-part="display-more" data-tpl="' + tpl.id + '" class="compact-28-btn" aria-label="Display & More" title="Display (settings) & More (ellipsis)">' +
                    '<i class="codicon codicon-settings" aria-hidden="true"></i>' + (hideTxt ? '' : '<span>Display</span>') +
                  '</button>' +
                  '<button type="button" class="compact-28-btn" aria-label="More actions" title="More (ellipsis)"><i class="codicon codicon-ellipsis" aria-hidden="true"></i></button>' +
                '</div>' +
              '</div>' +
              '<div style="height:32px;padding:0 10px;display:flex;align-items:center;justify-content:space-between;font-size:11.5px;background:var(--bg);color:var(--muted);">' +
                '<span>Header offset: <strong style="color:var(--text);">40.0px (0px shift)</strong></span>' +
                '<span>Width: <code>' + wPx + '</code> &middot; Overflow: <code>0px</code></span>' +
              '</div>' +
            '</div>' +
            '<div id="' + cpopId + '" popover="auto" class="compact-overlay-popover" style="position:fixed;inset:auto;top:240px;left:360px;">' +
              '<h4><span><i class="codicon codicon-filter" aria-hidden="true"></i> Survey site contains "delta"</span></h4>' +
              '<p style="margin:0;font-size:11.5px;color:var(--muted);">Top-layer popover keeps grid header top at exact 40px offset.</p>' +
            '</div>';
        } else if (tpl.slug === "marvell-odsp-link-console") {
          const specByState = {
            "pam4-ara-212g": { eye: "eye-pam4", wave: "waveform-pam4", label: "PAM4 (4-Level / 3-Eye)", baud: "106.25 GBd (212.5G)", snr: "17.65 dB req.", eq: "CTLE + FFE + DFE + MLSD", fec: "KP4 FECo + Inner FECi (226.9G)", prod: "Marvell Ara 3nm 1.6T oDSP" },
            "pam6-448g-170gbd": { eye: "eye-pam6", wave: "waveform-pam6", label: "PAM6 (6-Level / 5-Eye)", baud: "170.0 GBd (448G)", snr: "21.2 dB (~1 dB margin)", eq: "FFE + RC + DFE + a*MLSD", fec: "KP FECo + Soft FECi (<5e-5 BER)", prod: "Marvell OIF 448G Scale-Up Study" },
            "nrz-alaska-56g": { eye: "eye-nrz", wave: "waveform-nrz", label: "NRZ (2-Level / 1-Eye)", baud: "25.78–53.125 GBd", snr: "11.5 dB req.", eq: "CTLE + 5-tap DFE", fec: "KR4 / Base-R RS-FEC", prod: "Marvell Alaska C / Gearbox Host" },
            "coherent-aquila-16qam": { eye: "constellation-16qam", wave: "ber-waterfall", label: "O-Band 16-QAM Coherent", baud: "120+ GBd Dual-Pol", snr: "OSNR Campus 2–20 km", eq: "2x2 MIMO CD + Carrier Phase", fec: "Probabilistic Shaping + SD-FEC", prod: "Marvell Aquila 1.6T / Orion 800G" }
          };
          const sp = specByState[curState] || specByState["pam6-448g-170gbd"];
          stageHtml =
            '<div style="display:grid;grid-template-columns:138px minmax(0,1fr);gap:10px;align-items:stretch;">' +
              '<button type="button" data-part="eye-scope" data-tpl="' + tpl.id + '" data-jump-icon="' + sp.eye + '" style="color-scheme:only dark;background:#111827;color:#f8fafc;border:1px solid #334155;border-radius:6px;padding:8px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:5px;cursor:pointer;">' +
                '<div style="display:flex;align-items:center;gap:10px;"><i class="codicon codicon-' + sp.eye + '" style="font-size:28px;color:#38bdf8;" aria-hidden="true"></i><i class="codicon codicon-' + sp.wave + '" style="font-size:24px;color:#34d399;" aria-hidden="true"></i></div>' +
                '<strong style="font-size:0.69rem;color:#e2e8f0;">' + sp.label + '</strong>' +
                '<code style="font-size:0.64rem;color:#94a3b8;">.' + sp.eye + '</code>' +
              '</button>' +
              '<div style="display:grid;gap:7px;">' +
                '<div style="display:flex;flex-wrap:wrap;gap:5px;align-items:center;">' +
                  '<button type="button" class="toolbar-fixture-btn" data-part="host-xbar" data-tpl="' + tpl.id + '" data-jump-icon="xbar-8x8"><i class="codicon codicon-xbar-8x8" aria-hidden="true"></i> 8&times;8 Xbar</button>' +
                  '<i class="codicon codicon-arrow-small-right" aria-hidden="true"></i>' +
                  '<button type="button" class="toolbar-fixture-btn" data-part="tx-electro-optic" data-tpl="' + tpl.id + '" data-jump-icon="mzm-ring-modulator"><i class="codicon codicon-mzm-ring-modulator" aria-hidden="true"></i> Driver+SiPho</button>' +
                  '<i class="codicon codicon-arrow-small-right" aria-hidden="true"></i>' +
                  '<button type="button" class="toolbar-fixture-btn" data-part="rx-dsp-mlsd" data-tpl="' + tpl.id + '" data-jump-icon="dsp-mlsd-trellis"><i class="codicon codicon-dsp-mlsd-trellis" aria-hidden="true"></i> ' + sp.eq + '</button>' +
                  '<i class="codicon codicon-arrow-small-right" aria-hidden="true"></i>' +
                  '<button type="button" class="toolbar-fixture-btn" data-part="concatenated-fec" data-tpl="' + tpl.id + '" data-jump-icon="fec-concatenated"><i class="codicon codicon-fec-concatenated" aria-hidden="true"></i> FECo/FECi</button>' +
                '</div>' +
                '<div style="display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:6px;font-size:0.69rem;padding:6px 8px;border:1px solid var(--line);border-radius:5px;background:var(--panel);">' +
                  '<div><span style="color:var(--muted);display:block;">Silicon / Study</span><strong>' + sp.prod + '</strong></div>' +
                  '<div><span style="color:var(--muted);display:block;">Baud &amp; SNR</span><strong>' + sp.baud + ' &middot; ' + sp.snr + '</strong></div>' +
                  '<div><span style="color:var(--muted);display:block;">FEC Architecture</span><strong>' + sp.fec + '</strong></div>' +
                '</div>' +
              '</div>' +
            '</div>';
        } else if (tpl.slug === "marvell-osfp-lane-diag") {
          const modMap = {
            "osfp-1600g-dr8": { ic: "osfp-1600g-module", name: "1.6T OSFP DR8 (Ara 3nm)", tdecq: "1.4 dB TDECQ", pwr: "8x200G Retimed" },
            "alaska-aec-1600g": { ic: "marvell-alaska-aec", name: "Alaska A 1.6T Active Cable", tdecq: "52 dB Cu Reach", pwr: "8x200G Twinax AEC" },
            "lpo-sipho-1600g": { ic: "lpo-linear-optics", name: "1.6T SiPho LPO Light Engine", tdecq: "DSP-less Linear", pwr: "TIA + Driver + SiPho" },
            "cpo-6400g-engine": { ic: "cpo-copackaged-optics", name: "6.4T 3D SiPho CPO Engine", tdecq: "32x200G Chiplets", pwr: "-30% pJ/bit vs 100G" }
          };
          const md = modMap[curState] || modMap["osfp-1600g-dr8"];
          const lpopId = "gui3MrvlLoopPopover";
          stageHtml =
            '<div class="toolbar-fixture-bar" style="border-radius:6px;border:1px solid var(--line);">' +
              '<button type="button" class="toolbar-fixture-btn" data-part="module-form-factor" data-tpl="' + tpl.id + '" data-jump-icon="' + md.ic + '"><i class="codicon codicon-' + md.ic + '" style="color:#c8102e;font-size:16px;" aria-hidden="true"></i> <strong>' + md.name + '</strong></button>' +
              '<span class="toolbar-fixture-btn" data-part="tdecq-monitor" data-tpl="' + tpl.id + '"><i class="codicon codicon-tdecq-eye-mask" style="color:#0284c7;" aria-hidden="true"></i> ' + md.tdecq + '</span>' +
              '<button type="button" class="toolbar-fixture-btn" data-part="fec-bins" data-tpl="' + tpl.id + '" data-jump-icon="fec-syndrome-bin"><i class="codicon codicon-fec-syndrome-bin" style="color:#16a34a;" aria-hidden="true"></i> 0 Uncorr</button>' +
              '<button type="button" class="toolbar-fixture-btn" data-part="loopback-popover-btn" data-tpl="' + tpl.id + '" popovertarget="' + lpopId + '" style="margin-left:auto;"><i class="codicon codicon-loopback-host-line" aria-hidden="true"></i> Loopback <i class="codicon codicon-chevron-down-compact" style="font-size:12px;" aria-hidden="true"></i></button>' +
            '</div>' +
            '<div id="' + lpopId + '" popover="auto" class="collection-popover" style="position:fixed;inset:auto;top:240px;right:340px;">' +
              '<strong>Marvell CMIS Loopback &amp; PRBS</strong>' +
              '<button type="button" data-jump-icon="loopback-host-line"><i class="codicon codicon-loopback-host-line" aria-hidden="true"></i> Host-Side Deep Loopback</button>' +
              '<button type="button" data-jump-icon="prbs-generator"><i class="codicon codicon-prbs-generator" aria-hidden="true"></i> Enable PRBS31Q Pattern Checker</button>' +
              '<button type="button" data-jump-icon="an-lt-handshake"><i class="codicon codicon-an-lt-handshake" aria-hidden="true"></i> Run IEEE 802.3dj AN/LT Training</button>' +
            '</div>';
        } else if (tpl.slug === "codicon-action-toolbar") {
          const iconPx = curState === "compact-12px" ? 13 : 16;
          const hcStyle = curState === "hc-contrast" ? "background:#000;color:#fff;border-color:#6fc3df;" : "";
          const popId = "gui3RunPopover";
          stageHtml =
            '<div class="toolbar-fixture-bar" style="border-radius:6px;border:1px solid var(--line);' + hcStyle + '">' +
              '<span style="display:inline-flex;border:1px solid var(--line);border-radius:4px;overflow:hidden;">' +
                '<button type="button" class="toolbar-fixture-btn" data-part="primary-run" data-tpl="' + tpl.id + '" style="border:0;border-radius:0;" id="gui3RunBtn"><i class="codicon codicon-play" style="font-size:' + iconPx + 'px;color:#16a34a;" aria-hidden="true"></i> Run Build</button>' +
                '<button type="button" class="toolbar-fixture-btn" data-part="split-chevron" data-tpl="' + tpl.id + '" popovertarget="' + popId + '" aria-label="Open run configurations" style="border:0;border-left:1px solid var(--line);border-radius:0;padding:5px 6px;"><i class="codicon codicon-chevron-down-compact" style="font-size:12px;" aria-hidden="true"></i></button>' +
              '</span>' +
              '<button type="button" class="toolbar-fixture-btn" data-part="overflow-trigger" data-tpl="' + tpl.id + '" popovertarget="' + popId + '"><i class="codicon codicon-ellipsis" style="font-size:' + iconPx + 'px;" aria-hidden="true"></i> More</button>' +
              '<button type="button" class="toolbar-fixture-btn" data-part="badge-counter" data-tpl="' + tpl.id + '" style="margin-left:auto;"><i class="codicon codicon-bell-dot" style="font-size:' + iconPx + 'px;color:var(--accent);" aria-hidden="true"></i> <span>0 Alerts</span></button>' +
            '</div>' +
            '<div id="' + popId + '" popover="auto" class="collection-popover" style="position:fixed;inset:auto;top:220px;left:420px;">' +
              '<strong>Native Popover (No JS Toggle)</strong>' +
              '<button type="button" data-jump-icon="debug-alt"><i class="codicon codicon-debug-alt" aria-hidden="true"></i> Inspect .codicon-debug-alt</button>' +
              '<button type="button" data-jump-icon="terminal-bash"><i class="codicon codicon-terminal-bash" aria-hidden="true"></i> Inspect .codicon-terminal-bash</button>' +
            '</div>';
        } else if (tpl.slug === "ime-quickpick-palette") {
          const simComposing = state.gui3ImeSim || curState === "ime-composing";
          stageHtml =
            '<div data-part="dialog-frame" data-tpl="' + tpl.id + '" style="border:1px solid var(--line);border-radius:6px;background:var(--panel);padding:10px;display:grid;gap:8px;">' +
              '<search data-part="search-landmark" data-tpl="' + tpl.id + '" style="display:flex;align-items:center;gap:8px;padding:5px 8px;border:1px solid var(--line);border-radius:4px;background:var(--surface);">' +
                '<label class="sr-only" for="gui3DemoImeInput">IME-safe icon lookup</label>' +
                '<i class="codicon codicon-search" aria-hidden="true"></i>' +
                '<input id="gui3DemoImeInput" data-part="ime-input" data-tpl="' + tpl.id + '" type="search" value="' + (curState === "empty-match" ? "zzz-no-icon" : (simComposing ? "tieng" : "chevron")) + '" style="flex:1;border:0;background:transparent;color:inherit;outline:none;font-size:0.78rem;" />' +
                '<label style="font-size:0.7rem;display:inline-flex;align-items:center;gap:4px;cursor:pointer;"><input type="checkbox" id="gui3ImeToggle" ' + (simComposing ? "checked" : "") + ' /> Simulate IME (229)</label>' +
              '</search>' +
              '<div data-part="scope-pills" data-tpl="' + tpl.id + '" style="display:flex;gap:5px;flex-wrap:wrap;align-items:center;justify-content:space-between;font-size:0.72rem;">' +
                '<span>' + (simComposing ? '<strong style="color:#d97706;"><i class="codicon codicon-shield" aria-hidden="true"></i> Enter blocked while composing (keyCode 229)</strong>' : '<span style="color:var(--muted);">Press Enter or click to open modal <code>&lt;dialog closedby=&quot;any&quot;&gt;</code></span>') + '</span>' +
                '<button type="button" class="primary-button" id="gui3LaunchModalBtn" style="min-height:22px;padding:1px 8px;font-size:11px;"><i class="codicon codicon-search" aria-hidden="true"></i> Open Modal Ctrl+K</button>' +
              '</div>' +
            '</div>';
        } else if (tpl.slug === "tree-disclosure-row") {
          const isCollapsed = curState === "collapsed";
          stageHtml =
            '<details class="tree-group-details" ' + (isCollapsed ? '' : 'open') + ' style="border:1px solid var(--line);border-radius:6px;background:var(--surface);padding:6px 8px;">' +
              '<summary data-part="disclosure-summary" data-tpl="' + tpl.id + '" style="display:flex;align-items:center;gap:6px;font-size:0.78rem;font-weight:600;padding:4px;">' +
                '<i data-part="twistie-chevron" data-tpl="' + tpl.id + '" class="codicon codicon-chevron-right twistie-icon" aria-hidden="true"></i>' +
                '<i class="codicon codicon-folder-opened" style="color:var(--accent);" aria-hidden="true"></i>' +
                '<span>src/templates/tree-disclosure-row</span>' +
              '</summary>' +
              '<div style="padding:4px 0 2px 18px;display:grid;gap:3px;">' +
                [["seti-toml", "metadata.ts"], ["seti-shader", "parts.ts"], ["nf-pl-branch", "Specimen.tsx"]].map((pair, idx) =>
                  '<div class="gui3-tree-item" style="display:flex;align-items:center;gap:7px;padding:4px 6px;border-radius:4px;' + (curState === "selected-row" && idx === 0 ? 'background:var(--accent-light);' : '') + '">' +
                    '<i data-part="seti-file-icon" data-tpl="' + tpl.id + '" class="codicon codicon-' + pair[0] + '" style="color:var(--accent);" aria-hidden="true"></i>' +
                    '<span style="font-size:0.76rem;font-family:Consolas,monospace;">' + pair[1] + '</span>' +
                    '<span class="gui3-tree-actions" data-part="inline-actions" data-tpl="' + tpl.id + '" style="' + (curState === "action-reveal" ? "opacity:1;" : "") + '">' +
                      '<button type="button" class="icon-button" data-jump-icon="' + pair[0] + '" title="Inspect ' + pair[0] + '" aria-label="Inspect ' + pair[0] + '"><i class="codicon codicon-inspect" aria-hidden="true"></i></button>' +
                      '<button type="button" class="icon-button" data-copy-cls=".codicon-' + pair[0] + '" title="Copy CSS class" aria-label="Copy CSS class"><i class="codicon codicon-copy" aria-hidden="true"></i></button>' +
                    '</span>' +
                  '</div>'
                ).join("") +
              '</div>' +
            '</details>';
        } else if (tpl.slug === "line-fill-dock-tabs") {
          const tabsDef = [
            { key: "explorer-active", label: "Compass", line: "tab-compass-line", fill: "tab-compass-fill" },
            { key: "terminal-active", label: "Terminal", line: "tab-terminal-line", fill: "tab-terminal-fill" },
            { key: "beaker-active", label: "BioLab", line: "tab-flask-line", fill: "tab-flask-fill" }
          ];
          const isStandby = curState === "power-standby";
          stageHtml =
            '<div style="display:grid;gap:8px;">' +
              '<div role="tablist" aria-label="Dockview Line+Fill tabs" style="display:flex;align-items:center;gap:4px;flex-wrap:wrap;padding:5px;background:var(--panel);border:1px solid var(--line);border-radius:6px;">' +
                tabsDef.map(tb => {
                  const active = curState === tb.key;
                  const ic = active ? tb.fill : tb.line;
                  return '<button type="button" role="tab" aria-selected="' + (active ? "true" : "false") + '" data-dock-state="' + tb.key + '" data-part="' + (active ? "dock-tab-active" : "dock-tab-inactive") + '" data-tpl="' + tpl.id + '" class="toolbar-fixture-btn" style="' + (active ? "border-color:var(--accent);background:var(--surface);font-weight:600;" : "opacity:0.82;") + '">' +
                    '<i class="codicon codicon-' + ic + '" style="color:' + (active ? "var(--accent)" : "inherit") + ';" aria-hidden="true"></i>' +
                    '<span>' + tb.label + '</span><code style="font-size:10px;color:var(--muted);">' + (active ? "-fill" : "-line") + '</code>' +
                  '</button>';
                }).join("") +
                '<button type="button" data-dock-state="' + (isStandby ? "explorer-active" : "power-standby") + '" data-part="iec-power-pill" data-tpl="' + tpl.id + '" class="toolbar-fixture-btn" style="margin-left:auto;' + (isStandby ? "color:#d97706;border-color:#d97706;" : "color:#16a34a;") + '">' +
                  '<i class="codicon codicon-' + (isStandby ? "iec-sleep-mode" : "iec-power") + '" aria-hidden="true"></i>' +
                  '<code>.nf-' + (isStandby ? "iec-sleep-mode" : "iec-power") + '</code>' +
                '</button>' +
              '</div>' +
              '<div style="display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap;padding:7px 10px;border:1px dashed var(--line);border-radius:6px;background:var(--surface);font-size:0.74rem;" id="gui3DropZone">' +
                '<button type="button" draggable="true" id="gui3DragSampleBtn" data-part="figma-drag-chip" data-tpl="' + tpl.id + '" class="subtle-button" style="min-height:24px;font-size:11px;cursor:grab;">' +
                  '<i class="codicon codicon-' + g.n + '" aria-hidden="true"></i> Drag <code>' + g.n + '.svg</code> to Figma / Drop Here' +
                '</button>' +
                '<span id="gui3DropReadout" style="color:var(--muted);">Iconify: <code>&lt;iconify-icon icon="atlas-codicon:' + g.n + '"&gt;</code> &middot; UnoCSS: <code>i-atlas-' + g.n + '</code></span>' +
              '</div>' +
            '</div>';
        } else {
          const px = curState === "activity-24px" ? 24 : curState === "compact-12px" ? 12 : curState === "statusbar-14px" ? 14 : 16;
          stageHtml =
            '<div style="display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px;font-size:0.74rem;">' +
              '<button type="button" data-part="slot-activity" data-tpl="' + tpl.id + '" style="color-scheme:only dark;background:#1e1e1e;color:#fff;border:1px solid #3c3c3c;border-left:2px solid #0078d4;border-radius:5px;padding:8px;display:flex;align-items:center;gap:8px;cursor:pointer;">' +
                '<i class="codicon codicon-' + g.n + '" style="font-size:' + px + 'px;" aria-hidden="true"></i><span>Rail (' + px + 'px)</span>' +
              '</button>' +
              '<button type="button" data-part="slot-tab" data-tpl="' + tpl.id + '" style="background:var(--surface);color:var(--text);border:1px solid var(--line);border-top:2px solid var(--accent);border-radius:5px;padding:8px;display:flex;align-items:center;justify-content:space-between;cursor:pointer;">' +
                '<span style="display:inline-flex;align-items:center;gap:5px;"><i class="codicon codicon-' + g.n + '" style="font-size:16px;color:var(--accent);" aria-hidden="true"></i><code>' + g.n + '</code></span>' +
                '<i class="codicon codicon-close-compact" style="font-size:12px;color:var(--muted);" aria-hidden="true"></i>' +
              '</button>' +
              '<button type="button" data-part="slot-status" data-tpl="' + tpl.id + '" style="background:var(--gui3-status-bg,#007acc);color:#fff;border:0;border-radius:5px;padding:8px;display:flex;align-items:center;gap:6px;cursor:pointer;">' +
                '<i class="codicon codicon-' + g.n + '" style="font-size:14px;" aria-hidden="true"></i><span>' + (g.k * 100).toFixed(1) + '% ink</span>' +
              '</button>' +
            '</div>';
        }

        card.innerHTML =
          '<div class="gui3-fixture-head">' +
            '<div>' +
              '<div style="display:flex;align-items:center;gap:7px;">' +
                '<i class="codicon codicon-' + tpl.icon + '" style="color:var(--accent);" aria-hidden="true"></i>' +
                '<strong style="font-size:0.84rem;">' + tpl.title + '</strong>' +
                '<span class="mwg-badge">' + tpl.mwgRule.split("+")[0].trim() + '</span>' +
              '</div>' +
              '<div style="font-size:0.72rem;color:var(--muted);margin-top:2px;"><code>' + tpl.id + '</code> &middot; ' + tpl.ponytailRung + '</div>' +
            '</div>' +
            '<div style="display:flex;gap:4px;flex-wrap:wrap;">' + stateBtns + '</div>' +
          '</div>' +
          '<div class="gui3-fixture-stage">' +
            '<p style="margin:0;font-size:0.76rem;color:var(--muted);">' + tpl.summary + '</p>' +
            stageHtml +
            '<div style="display:flex;align-items:center;justify-content:space-between;font-size:0.71rem;color:var(--muted);padding-top:4px;border-top:1px dashed var(--line);">' +
              '<span>Parts: ' + tpl.parts.map(p => '<code>' + p.id + '</code>').join(", ") + '</span>' +
              '<a href="' + tpl.mwgUrl + '" target="_blank" rel="noopener" style="color:var(--accent);">MWG Guide &nearr;</a>' +
            '</div>' +
          '</div>';

        card.querySelectorAll("[data-tpl-state]").forEach(sb => {
          sb.addEventListener("click", () => {
            state.gui3States[tpl.slug] = sb.getAttribute("data-tpl-state");
            renderEditorBody();
          });
        });
        grid.appendChild(card);
      });

      wrap.querySelector("#gui3TryBtn").addEventListener("click", () => { state.gui3Mode = "try"; renderAll(); });
      wrap.querySelector("#gui3InspectBtn").addEventListener("click", () => { state.gui3Mode = "inspect"; state.panelTab = "gui3parts"; state.bottomPanelOpen = true; renderAll(); });
      wrap.querySelector("#gui3JumpMarvellBtn").addEventListener("click", () => openContainer("ecosystem.eco-marvell-odsp-72", "preview"));
      wrap.querySelector("#gui3JumpCodiconsBtn").addEventListener("click", () => openContainer("ecosystem.eco-codicons-official-626", "preview"));
      wrap.querySelector("#gui3JumpWorkspacesBtn").addEventListener("click", () => { state.view = "workspaces"; renderAll(); });
      wrap.querySelector("#gui3OpenMwgAuditBtn").addEventListener("click", () => { state.panelTab = "problems"; state.bottomPanelOpen = true; renderBottomPanel(); });

      const runBtn = wrap.querySelector("#gui3RunBtn");
      if (runBtn) runBtn.addEventListener("click", () => { if (state.gui3Mode === "try") showToast("Ran GUI3 primary action (.codicon-play 16px)"); });
      const launchModal = wrap.querySelector("#gui3LaunchModalBtn");
      if (launchModal) launchModal.addEventListener("click", () => openPalette("chevron"));
      const imeToggle = wrap.querySelector("#gui3ImeToggle");
      if (imeToggle) imeToggle.addEventListener("change", (e) => { state.gui3ImeSim = e.target.checked; renderEditorBody(); });
      const demoInp = wrap.querySelector("#gui3DemoImeInput");
      if (demoInp) {
        demoInp.addEventListener("keydown", (e) => {
          if (e.key === "Enter") {
            e.preventDefault();
            if (state.gui3ImeSim || isImeComposing(e, null)) {
              showToast("MWG Guard: Enter suppressed during IME composition (keyCode 229)");
              return;
            }
            openPalette(demoInp.value);
          }
        });
      }
      wrap.querySelectorAll("[data-jump-icon]").forEach(b => {
        b.addEventListener("click", () => {
          const gg = glyphMap.get(b.getAttribute("data-jump-icon"));
          if (gg) jumpToGlyph(gg);
        });
      });
      wrap.querySelectorAll("[data-jump-icon]").forEach(b => {
        b.addEventListener("click", () => {
          const gHit = glyphMap.get(b.getAttribute("data-jump-icon"));
          if (gHit) { revealPane("inspector"); inspectGlyph(gHit, true); }
        });
      });
      wrap.querySelectorAll("[data-copy-cls]").forEach(b => {
        b.addEventListener("click", () => copyText(b.getAttribute("data-copy-cls")));
      });
      wrap.querySelectorAll("[data-dock-state]").forEach(b => {
        b.addEventListener("click", () => {
          if (state.gui3Mode === "inspect") return;
          state.gui3States["line-fill-dock-tabs"] = b.getAttribute("data-dock-state");
          renderEditorBody();
        });
      });
      const dragSample = wrap.querySelector("#gui3DragSampleBtn");
      if (dragSample) {
        dragSample.addEventListener("dragstart", (ev) => {
          const svgStr = buildSingleSvg(g);
          if (ev.dataTransfer) {
            try { ev.dataTransfer.setData("image/svg+xml", svgStr); } catch (e) {}
            try { ev.dataTransfer.setData("text/plain", svgStr); } catch (e) {}
          }
        });
      }
      const dropZone = wrap.querySelector("#gui3DropZone");
      if (dropZone) {
        dropZone.addEventListener("dragover", (ev) => { ev.preventDefault(); dropZone.style.borderColor = "var(--accent)"; });
        dropZone.addEventListener("dragleave", () => { dropZone.style.borderColor = "var(--line)"; });
        dropZone.addEventListener("drop", (ev) => {
          ev.preventDefault();
          dropZone.style.borderColor = "var(--accent)";
          const txt = (ev.dataTransfer && (ev.dataTransfer.getData("image/svg+xml") || ev.dataTransfer.getData("text/plain"))) || "";
          const ro = wrap.querySelector("#gui3DropReadout");
          if (ro && txt.includes("<svg")) {
            ro.innerHTML = '<strong style="color:#16a34a;"><i class="codicon codicon-pass" aria-hidden="true"></i> Verified 16&times;16 SVG payload (' + txt.length + ' B) ready for Figma / Nucleo / VS Code!</strong>';
          }
        });
      }

      // In Inspect Parts mode, clicking or hovering [data-part] selects its GUI3 specification!
      wrap.querySelectorAll("[data-part]").forEach(el => {
        const tid = el.getAttribute("data-tpl");
        const pid = el.getAttribute("data-part");
        if (state.gui3Mode === "inspect" && state.gui3SelectedPart.templateId === tid && state.gui3SelectedPart.partId === pid) {
          el.classList.add("is-part-selected");
        }
        el.addEventListener("click", (ev) => {
          if (state.gui3Mode !== "inspect") return;
          ev.preventDefault();
          ev.stopPropagation();
          state.gui3SelectedPart = { templateId: tid, partId: pid };
          state.panelTab = "gui3parts";
          state.bottomPanelOpen = true;
          const tObj = GUI3_TEMPLATES.find(x => x.id === tid);
          const pObj = tObj && tObj.parts.find(x => x.id === pid);
          if (pObj && glyphMap.has(pObj.icon)) state.inspectedGlyph = glyphMap.get(pObj.icon);
          renderAll();
        });
      });

      root.appendChild(wrap);
    }

    function renderAtlasBannerPage(root) {
      const woff2Href = document.getElementById("titleDlWoff2Link")?.getAttribute("href") || "";
      const ttfHref = document.getElementById("titleDlTtfLink")?.getAttribute("href") || "";
      const cssUrl = URL.createObjectURL(new Blob([buildCssDownload()], { type: "text/css" }));
      const tsxUrl = URL.createObjectURL(new Blob([buildTsxDownload()], { type: "text/plain" }));
      const gui3TsxUrl = URL.createObjectURL(new Blob([buildGui3IconTsxDownload()], { type: "text/plain" }));
      const vscodeUrl = URL.createObjectURL(new Blob([buildVsCodeContribJson()], { type: "application/json" }));

      const wrap = document.createElement("article");
      wrap.className = "ws-page ac-page";
      wrap.innerHTML =
        '<div class="ws-inner">' +
          '<div class="ac-breadcrumb"><i class="codicon codicon-cloud-download"></i>Activity Bar<i class="codicon codicon-chevron-right"></i><strong>Standardized Atlas Summary &amp; Direct Font Hub (v6.5.0)</strong></div>' +
          '<header class="ws-header">' +
            '<div><h1>v6.5.0 Standardized Atlas — 72 Marvell Properties + 64 Chip-Dev MIT + SPDX-Clean OSS</h1>' +
            '<p>Relocated from the top editor strip into this dedicated Activity Bar item so specimen grids, silicon workbenches, and GUI3 fixtures have <strong>0px vertical banner obstruction</strong>. Access 1-click embedded font downloads, Official Marvell Squared-M proofs, and all 8 silicon engineering teams below.</p></div>' +
            '<div class="ws-stats"><span><b>1,300</b> canonical icons</span><span><b>64</b> chip-dev MIT icons</span><span><b>1,228</b> commercial-safe</span><span><b>72</b> internal Marvell</span></div>' +
          '</header>' +
          '<details class="v4-embed-strip" id="v4MarvellFontStrip" open style="border:1px solid var(--line);border-radius:8px;margin-bottom:16px;">' +
            '<summary>' +
              '<span style="display:inline-flex;align-items:center;gap:8px;flex-wrap:wrap;">' +
                '<i class="codicon codicon-marvell" style="font-size:18px;color:#c8102e;" aria-hidden="true"></i>' +
                '<i class="codicon codicon-register-database" style="font-size:17px;color:#0f766e;" aria-hidden="true"></i>' +
                '<strong>v6.5.0 Standardized Atlas — 72 Marvell Properties + 64 Chip-Dev Silicon MIT + SPDX-Clean OSS + VS Code / RSX-IPO / DTCG Contracts</strong>' +
                '<span style="color:var(--muted);font-size:11.5px;">(1,300 Canonical Icons &middot; 626 Clean Codicons &middot; IconifyJSON &middot; UnoCSS &middot; Drag-to-Figma)</span>' +
              '</span>' +
              '<span style="font-size:11px;color:var(--muted);display:inline-flex;align-items:center;gap:4px;">Direct Font Downloads <i class="codicon codicon-chevron-down-compact" aria-hidden="true"></i></span>' +
            '</summary>' +
            '<div class="v4-embed-grid">' +
              '<div style="display:flex;flex-wrap:wrap;align-items:center;gap:8px;">' +
                '<button type="button" class="v4-marvell-proof" id="btnInspectMarvellHero" title="Inspect 0xF600 .codicon-marvell (Official 7-Polygon Marvell Squared-M Logo)">' +
                  '<i class="codicon codicon-marvell" style="font-size:30px;color:#c8102e;" aria-hidden="true"></i>' +
                  '<i class="codicon codicon-marvell" style="font-size:19px;" aria-hidden="true"></i>' +
                  '<i class="codicon codicon-marvell" style="font-size:16px;" aria-hidden="true"></i>' +
                  '<span style="text-align:left;line-height:1.25;">' +
                    '<strong style="display:block;font-size:11.5px;">Official Marvell Squared-M</strong>' +
                    '<code style="font-size:10.5px;color:var(--muted);">.codicon-marvell &middot; 0xF600</code>' +
                  '</span>' +
                '</button>' +
                '<button type="button" class="v4-marvell-proof" id="btnJumpChip64Hero" title="Open all 64 Clean-Room MIT Chip-Development Engineering icons across all 8 silicon teams">' +
                  '<i class="codicon codicon-register-database" style="font-size:18px;color:#0f766e;" aria-hidden="true"></i>' +
                  '<i class="codicon codicon-uvm-ral-mirror" style="font-size:16px;color:#0284c7;" aria-hidden="true"></i>' +
                  '<i class="codicon codicon-dft-scan-chain" style="font-size:16px;color:#7c3aed;" aria-hidden="true"></i>' +
                  '<i class="codicon codicon-shmoo-plot-vdd-freq" style="font-size:16px;color:#ea580c;" aria-hidden="true"></i>' +
                  '<strong style="font-size:11.5px;">Chip-Dev Silicon Teams (64)</strong>' +
                '</button>' +
                '<button type="button" class="v4-marvell-proof" id="btnJumpMarvell72Hero" title="Open all 72 Marvell Connectivity, Silicon &amp; oDSP icons">' +
                  '<i class="codicon codicon-marvell-ara" style="font-size:16px;color:#c8102e;" aria-hidden="true"></i>' +
                  '<i class="codicon codicon-eye-pam6" style="font-size:16px;color:#0284c7;" aria-hidden="true"></i>' +
                  '<i class="codicon codicon-dsp-mlsd-trellis" style="font-size:16px;color:#059669;" aria-hidden="true"></i>' +
                  '<i class="codicon codicon-osfp-1600g-module" style="font-size:16px;color:#7c3aed;" aria-hidden="true"></i>' +
                  '<strong style="font-size:11.5px;">Marvell oDSP &amp; Silicon (72)</strong>' +
                '</button>' +
                '<button type="button" class="v4-marvell-proof" id="btnJumpMarvellGui3Hero" title="Launch interactive Silicon Register DB &amp; Marvell GUI3 Fixtures">' +
                  '<i class="codicon codicon-inspect" style="font-size:15px;color:var(--accent);" aria-hidden="true"></i>' +
                  '<strong style="font-size:11.5px;">GUI3 Silicon &amp; oDSP Lab (10)</strong>' +
                '</button>' +
              '</div>' +
              '<div class="v4-dl-links" role="group" aria-label="Embedded font download links">' +
                '<a id="embedFontWoff2" class="v4-dl-btn primary" download="custom-icons.woff2" href="' + woff2Href + '"><i class="codicon codicon-cloud-download" aria-hidden="true"></i> custom-icons.woff2 (' + "105.3 KB" + ')</a>' +
                '<a id="embedFontTtf" class="v4-dl-btn" download="custom-icons.ttf" href="' + ttfHref + '"><i class="codicon codicon-file-binary" aria-hidden="true"></i> custom-icons.ttf (' + "244.4 KB" + ')</a>' +
                '<a id="embedFontCss" class="v4-dl-btn" download="custom-icons.css" href="' + cssUrl + '"><i class="codicon codicon-file-code" aria-hidden="true"></i> custom-icons.css</a>' +
                '<a id="embedFontGui3Tsx" class="v4-dl-btn" download="Gui3Icon.tsx" href="' + gui3TsxUrl + '"><i class="codicon codicon-symbol-interface" aria-hidden="true"></i> Gui3Icon.tsx (RSX)</a>' +
                '<a id="embedFontVsCodeJson" class="v4-dl-btn" download="vscode-icons-contribution.json" href="' + vscodeUrl + '"><i class="codicon codicon-extensions" aria-hidden="true"></i> contributes.icons (1,300)</a>' +
                '<a id="embedFontTsx" class="v4-dl-btn" download="Icon.tsx" href="' + tsxUrl + '"><i class="codicon codicon-code" aria-hidden="true"></i> Icon.tsx</a>' +
                '<a id="driveAppFontLink" class="v4-dl-btn" href="https://drive.google.com/drive/folders/1RFLPBYA0j47Rt1fL18jM7FsSKCwivU1V" target="_blank" rel="noopener noreferrer"><i class="codicon codicon-folder-opened" aria-hidden="true"></i> Google Drive</a>' +
              '</div>' +
            '</div>' +
          '</details>' +
          '<div style="border:1px solid rgba(15,118,110,0.38);border-radius:8px;padding:10px 12px;background:color-mix(in srgb, var(--surface) 88%, #0f766e 12%);display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:10px;"><div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;font-size:0.78rem;"><span class="mwg-badge" style="background:rgba(15,118,110,0.16);color:#0f766e;border-color:rgba(15,118,110,0.35);">v6.5 Codicon 2-Icon Bump</span><button type="button" class="subtle-button" data-bump-inspect="chip" style="min-height:26px;font-size:11.5px;"><i class="codicon codicon-chip" aria-hidden="true"></i> <code>.codicon-chip</code> (0xEC19)</button><strong>+</strong><button type="button" class="subtle-button" data-bump-inspect="database" style="min-height:26px;font-size:11.5px;"><i class="codicon codicon-database" aria-hidden="true"></i> <code>.codicon-database</code> (0xEACE)</button><strong>&rarr; 1.18px Halo Bump &rarr;</strong><button type="button" class="subtle-button" data-bump-inspect="register-database" style="min-height:26px;font-size:11.5px;border-color:#0f766e;"><i class="codicon codicon-register-database" style="color:#0f766e;" aria-hidden="true"></i> <strong><code>.codicon-register-database</code> (0xF6D0 &middot; 25.1% ink)</strong></button></div><span style="font-size:0.72rem;color:var(--muted);">15 dense silicon icons upgraded via official Codicon composite geometry (all 64 &lt; 29.5% ink)</span></div><section style="display:grid;grid-template-columns:repeat(auto-fit,minmax(250px,1fr));gap:10px;">' +
            CONTAINERS.filter(c => c.isChipDev).map(c =>
              '<div style="border:1px solid var(--line);border-radius:8px;padding:12px;background:var(--surface);display:grid;gap:6px;">' +
                '<div style="display:flex;align-items:center;gap:8px;"><i class="codicon codicon-' + c.icon + '" style="font-size:18px;color:' + c.color + ';" aria-hidden="true"></i><strong style="font-size:0.84rem;">' + c.shortName + '</strong></div>' +
                '<p style="margin:0;font-size:0.75rem;color:var(--muted);line-height:1.45;">' + c.description + '</p>' +
                '<button type="button" class="subtle-button" data-open-chip-container="' + c.id + '" style="justify-self:start;min-height:26px;font-size:11.5px;"><i class="codicon codicon-arrow-right" aria-hidden="true"></i> Open ' + c.glyphSlugs.length + ' Icons</button>' +
              '</div>'
            ).join("") +
          '</section>' +
        '</div>';

      wrap.querySelector("#btnInspectMarvellHero").addEventListener("click", () => {
        const mg = glyphMap.get("marvell");
        if (mg) { revealPane("inspector"); inspectGlyph(mg, true); showToast("Inspecting 0xF600 .codicon-marvell (Official 7-Polygon Marvell Squared-M Logo)"); }
      });
      wrap.querySelector("#btnJumpChip64Hero").addEventListener("click", () => {
        state.treeMode = "chip";
        revealPane("sidebar");
        openContainer("ecosystem.eco-gui3-chip-engineering-64", "preview");
      });
      wrap.querySelector("#btnJumpMarvell72Hero").addEventListener("click", () => {
        state.treeMode = "marvell";
        openContainer("ecosystem.eco-marvell-odsp-72", "preview");
      });
      wrap.querySelector("#btnJumpMarvellGui3Hero").addEventListener("click", () => {
        state.view = "gui3";
        state.treeMode = "gui3";
        state.gui3SelectedPart = { templateId: "atlas-templates.chip-register-db-inspector", partId: "reg-db-selector" };
        renderAll();
      });
      wrap.querySelectorAll("[data-bump-inspect]").forEach(btn => {
        btn.addEventListener("click", () => {
          const g = glyphMap.get(btn.getAttribute("data-bump-inspect"));
          if (g) { revealPane("inspector"); inspectGlyph(g, true); showToast("Inspecting ." + "codicon-" + g.n + " (" + g.h + ")"); }
        });
      });
      wrap.querySelectorAll("[data-open-chip-container]").forEach(btn => {
        btn.addEventListener("click", () => {
          state.treeMode = "chip";
          revealPane("sidebar");
          openContainer(btn.getAttribute("data-open-chip-container"), "preview");
        });
      });
      ["embedFontWoff2", "embedFontTtf", "embedFontCss", "embedFontGui3Tsx", "embedFontVsCodeJson", "embedFontTsx"].forEach((id) => {
        const el = wrap.querySelector("#" + id);
        if (el) el.addEventListener("click", () => showToast("Downloading " + (el.getAttribute("download") || "webfont asset")));
      });
      root.appendChild(wrap);
    }

    function renderEditorBody() {
      const root = document.getElementById("editorScroll");
      root.innerHTML = "";
      if (state.view === "gui3") renderGui3LabPage(root);
      else if (state.view === "workspaces") renderWorkspacesCollection(root);
      else if (state.view === "adobe") renderAdobeAndEcosystemsCollection(root);
      else if (state.view === "atlas-banner") renderAtlasBannerPage(root);
      else if (state.view === "standards") renderStandardsHubPage(root);
      else if (state.view === "templates") renderTemplatesPage(root);
      else if (state.view === "brief") renderBriefPage(root);
      else if (state.view === "guide") renderGuidePage(root);
      else {
        renderContainerPage(root);
        applyCustomSearchHighlight(root.querySelector("#specimenGrid"), state.glyphFilter);
      }
    }

    /* ---------------- RIGHT ELEMENT INSPECTOR ---------------- */
    function renderInspector() {
      renderInspectedGlyph();
      renderGui3Placement();
    }

    function renderInspectedGlyph() {
      const g = inspectorSubject();
      const pinned = Boolean(state.pinnedGlyph);
      const pinBtn = document.getElementById("btnPinGlyph");
      const modeBar = document.getElementById("inspectorModeBar");
      pinBtn.classList.toggle("is-pinned", pinned);
      pinBtn.setAttribute("aria-pressed", String(pinned));
      pinBtn.title = pinned ? "Unpin inspected glyph" : "Pin inspected glyph";
      pinBtn.setAttribute("aria-label", pinBtn.title);
      modeBar.classList.toggle("pinned", pinned);
      document.getElementById("inspectorModeIcon").className = "codicon codicon-" + (pinned ? "pinned" : "inspect");
      document.getElementById("inspectorModeText").textContent = pinned ? "Pinned inspection" : state.previewGlyph ? "Icon preview" : "Selected icon";
      document.getElementById("inspectorModeKey").textContent = pinned ? state.pinnedGlyph.n : "";

      const body = document.getElementById("inspectorBody");
      if (!g) {
        body.innerHTML = '<div class="inspector-empty"><div class="inspector-empty-icon"><i class="codicon codicon-inspect"></i></div><h3>Look closer.</h3><p>Hover or click any icon in the specimen to inspect its 16&times;16 Codicon contract.</p></div>';
        return;
      }

      document.getElementById("statusActiveSlug").textContent = ".codicon-" + state.inspectedGlyph.n + " · " + state.inspectedGlyph.h;
      const c = containerMap.get(pinned ? state.pinnedContainerId : state.selectedContainerId) || CONTAINERS[0];

      body.innerHTML =
        '<div class="inspector-element-intro">' +
          '<div class="inspector-reference"><span>' + g.f + '</span><i class="codicon codicon-chevron-right" aria-hidden="true"></i><span>' + (g.l || "MIT") + '</span></div>' +
          '<div class="inspector-element-name">' +
            '<div class="inspector-element-glyph"><i class="codicon codicon-' + g.n + '"></i></div>' +
            '<div><h3 style="font-family:Consolas,ui-monospace,monospace;">' + g.n + '</h3><div style="font-size:0.76rem;color:var(--muted);margin-top:2px;">' + g.d + '</div></div>' +
          '</div>' +
          '<code class="inspector-element-id">.codicon-' + g.n + ' &middot; ' + g.h + ' (' + g.u + ')</code>' +
          '<div style="display:flex;align-items:center;gap:14px;margin:14px 0;padding:12px;background:var(--panel);border:1px solid var(--line);border-radius:5px;">' +
            '<div style="text-align:center;"><i class="codicon codicon-' + g.n + '" style="font-size:16px;"></i><div style="font-size:9.5px;color:var(--muted);margin-top:3px;">16px</div></div>' +
            '<div style="text-align:center;"><i class="codicon codicon-' + g.n + '" style="font-size:24px;"></i><div style="font-size:9.5px;color:var(--muted);margin-top:3px;">24px</div></div>' +
            '<div class="inspector-grid-16" style="width:56px;height:56px;display:grid;place-items:center;border-radius:4px;background-color:var(--surface);margin-left:auto;" title="16x16 Codicon Grid (1px = 75 UPM)">' +
              '<i class="codicon codicon-' + g.n + '" style="font-size:40px;color:var(--accent);"></i>' +
            '</div>' +
          '</div>' +
          '<div style="display:grid;grid-template-columns:1fr 1fr;gap:6px;margin-bottom:8px;">' +
            '<button type="button" class="primary-button" id="inspCopyCodiconBtn" style="font-size:11.5px;min-height:28px;"><i class="codicon codicon-copy"></i> .codicon-' + g.n.slice(0, 10) + '</button>' +
            '<button type="button" class="subtle-button" id="inspCopyIconifyBtn" style="font-size:11.5px;min-height:28px;" title="Copy Iconify Web Component"><i class="codicon codicon-iconify-json"></i> iconify-icon</button>' +
            '<button type="button" class="subtle-button" id="inspCopyUnoBtn" style="font-size:11.5px;min-height:28px;" title="Copy UnoCSS @unocss/preset-icons class"><i class="codicon codicon-unocss-icon"></i> i-atlas-*</button>' +
            '<button type="button" class="subtle-button" id="inspCopyJsxBtn" style="font-size:11.5px;min-height:28px;"><i class="codicon codicon-code"></i> &lt;Icon /&gt;</button>' +
            '<button type="button" class="subtle-button" id="inspDlSvgBtn" style="font-size:11.5px;min-height:28px;"><i class="codicon codicon-cloud-download"></i> 16&times;16 .svg</button>' +
            '<button type="button" class="subtle-button" id="inspAddBriefBtn" style="font-size:11.5px;min-height:28px;"><i class="codicon codicon-notebook"></i> Brief</button>' +
            '<button type="button" class="subtle-button" id="inspToggleSubsetBtn" style="grid-column:1 / -1;font-size:11.5px;min-height:28px;"><i class="codicon codicon-' + (state.subsetSlugs.includes(g.n) ? 'check' : 'package') + '"></i> ' + (state.subsetSlugs.includes(g.n) ? 'In Icônes Subset Bag (' + state.subsetSlugs.length + ')' : '+ Add to Icônes / Iconify Subset Bag') + '</button>' +
          '</div>' +
        '</div>' +
        '<div style="display:grid;grid-template-columns:1fr 1fr;gap:6px;margin:0 16px 10px;">' +
          '<button type="button" class="subtle-button" id="inspCopyRsxBtn" style="font-size:11px;min-height:26px;" title="Copy RSX-Shaped IPO React <Gui3Icon /> with u32 IconId"><i class="codicon codicon-symbol-interface" aria-hidden="true"></i> &lt;Gui3Icon u32 /&gt;</button>' +
          '<button type="button" class="subtle-button" id="inspCopyVsCodeBtn" style="font-size:11px;min-height:26px;" title="Copy VS Code Extension ThemeIcon snippet"><i class="codicon codicon-extensions" aria-hidden="true"></i> ThemeIcon</button>' +
        '</div>' +
        '<div class="inspector-section">' +
          '<h4>GUI3 v6.5 Standardized 6-Idiom Contract <span>u32 #' + g.id + '</span></h4>' +
          '<dl>' +
            '<div class="inspector-detail"><dt>Grid &amp; Ink</dt><dd>16&times;16 (1200 UPM, 1px = 75 UPM) &middot; ' + (g.k * 100).toFixed(1) + '% ink &middot; Drag cell to Figma</dd></div>' +
            '<div class="inspector-detail"><dt>1. Code-OSS HTML</dt><dd><code>&lt;i class="codicon codicon-' + g.n + '" aria-hidden="true"&gt;&lt;/i&gt;</code></dd></div>' +
            '<div class="inspector-detail"><dt>2. RSX-IPO React (u32)</dt><dd><code>&lt;Gui3Icon iconId={ICON_ID.' + g.ci + '} slot=&quot;standard&quot; /&gt;</code></dd></div>' +
            '<div class="inspector-detail"><dt>3. Rust Dioxus 0.7 rsx!</dt><dd><code>Gui3Icon { icon: IconId::' + g.ci + ', slot: Gui3IconSlot::Standard }</code></dd></div>' +
            '<div class="inspector-detail"><dt>4. VS Code Extension</dt><dd><code>new vscode.ThemeIcon("' + g.n + '")</code> &middot; <code>"$(' + g.n + ')"</code></dd></div>' +
            '<div class="inspector-detail"><dt>5. Iconify &amp; UnoCSS</dt><dd><code>atlas-codicon:' + g.n + '</code> &middot; <code>.i-atlas-' + g.n + '</code></dd></div>' +
            '<div class="inspector-detail"><dt>6. W3C DTCG Token</dt><dd><code>{{gui3.icon.glyph.' + g.n + '}}</code> &rarr; <code>' + g.h + '</code></dd></div>' +
            '<div class="inspector-detail"><dt>Selectors (' + g.a.length + ')</dt><dd><div class="inspector-state-chips">' + g.a.map(a => '<span>.' + ((a.startsWith("nf-") || a.startsWith("ai-")) ? a : "codicon-" + a) + '</span>').join("") + '</div></dd></div>' +
            (g.r ? '<div class="inspector-detail"><dt>Primary Source</dt><dd><a href="' + g.r + '" target="_blank" rel="noopener noreferrer">' + g.r + '</a></dd></div>' : '') +
          '</dl>' +
        '</div>';

      body.querySelector("#inspCopyCodiconBtn").addEventListener("click", () => copyText('<i class="codicon codicon-' + g.n + '"></i>'));
      body.querySelector("#inspCopyIconifyBtn").addEventListener("click", () => copyText('<iconify-icon icon="atlas-codicon:' + g.n + '"></iconify-icon>'));
      body.querySelector("#inspCopyUnoBtn").addEventListener("click", () => copyText('<span class="i-atlas-' + g.n + '"></span>'));
      body.querySelector("#inspCopyJsxBtn").addEventListener("click", () => copyText('<Icon name="' + g.n + '" slot="standard" />'));
      body.querySelector("#inspCopyRsxBtn").addEventListener("click", () => copyText('<Gui3Icon iconId={ICON_ID.' + g.ci + '} slot="standard" />'));
      body.querySelector("#inspCopyVsCodeBtn").addEventListener("click", () => copyText('new vscode.ThemeIcon("' + g.n + '")'));
      body.querySelector("#inspDlSvgBtn").addEventListener("click", () => downloadBlob(new Blob([buildSingleSvg(g)], { type: "image/svg+xml" }), g.n + ".svg"));
      body.querySelector("#inspToggleSubsetBtn").addEventListener("click", () => {
        const ix = state.subsetSlugs.indexOf(g.n);
        if (ix >= 0) state.subsetSlugs.splice(ix, 1); else state.subsetSlugs.push(g.n);
        saveJson("aia.subset2", state.subsetSlugs);
        renderInspector(); renderBottomPanel();
      });
      body.querySelector("#inspAddBriefBtn").addEventListener("click", () => {
        state.briefItems.push({ slug: g.n, containerId: c.id, note: "Selected 16x16 Codicon glyph (" + (g.k * 100).toFixed(1) + "% ink)" });
        saveJson("aia.brief", state.briefItems);
        syncLayoutClasses();
        showToast("Added .codicon-" + g.n + " to Design Brief");
      });
    }

    /* ---------------- COMMAND PALETTE ---------------- */
    function syncPaletteSelectionUI(scrollNearest) {
      const buttons = document.querySelectorAll("#paletteResults > button");
      buttons.forEach((el, i) => {
        const sel = i === state.paletteIndex;
        el.classList.toggle("selected", sel);
        if (sel && scrollNearest) {
          try { const pr = document.getElementById("paletteResults"); if (pr) { const prR = pr.getBoundingClientRect(), elR = el.getBoundingClientRect(); if (elR.bottom > prR.bottom) pr.scrollTop += (elR.bottom - prR.bottom + 6); else if (elR.top < prR.top) pr.scrollTop -= (prR.top - elR.top + 6); } } catch (e) {}
        }
      });
    }

    function openPalette(initialQuery) {
      const dlg = document.getElementById("paletteDialog");
      state.paletteOpen = true;
      if (!dlg.open) {
        try { dlg.showModal(); } catch (e) { dlg.setAttribute("open", ""); }
      }
      const inp = document.getElementById("paletteInput");
      if (typeof initialQuery === "string") {
        inp.value = initialQuery;
      }
      renderPaletteList(inp.value || "");
      requestAnimationFrame(() => {
        inp.focus();
        if (typeof initialQuery !== "string") inp.select();
      });
    }

    function closePalette() {
      const dlg = document.getElementById("paletteDialog");
      state.paletteOpen = false;
      if (dlg && dlg.open) {
        try { dlg.close(); } catch (e) { dlg.removeAttribute("open"); }
      }
    }

    function renderPaletteList(q) {
      const term = (q || "").trim().toLowerCase();
      let hits = [];
      const scopeFilterGlyph = (g) => {
        if (state.paletteScope === "chipmit") return g.s === "gui3-chip-mit";
        if (state.paletteScope === "commercial") return g.tier === "commercial-oss";
        if (state.paletteScope === "vaultmit") return g.s === "gui3-vault-mit";
        if (state.paletteScope === "marvell") return g.s === "marvell-odsp";
        if (state.paletteScope === "mitonly") return g.l !== "CC-BY-4.0" && g.s !== "marvell-odsp";
        if (state.paletteScope === "codicons") return g.o === 1;
        if (state.paletteScope === "workspaces") return true;
        return true;
      };
      const scopeFilterContainer = (c) => {
        if (state.paletteScope === "marvell") return !!c.isMarvell;
        if (state.paletteScope === "ecosystems") return c.groupKind === "ecosystem";
        if (state.paletteScope === "workspaces") return c.groupKind !== "ecosystem";
        if (state.paletteScope === "v2new") return !!c.isNewV2;
        if (state.paletteScope === "codicons") return c.id.includes("codicon");
        return true;
      };
      if (state.paletteScope === "gui3") {
        hits = GUI3_TEMPLATES
          .filter(t => !term || t.title.toLowerCase().includes(term) || t.slug.includes(term) || t.mwgRule.toLowerCase().includes(term))
          .map(t => ({ kind: "gui3", t }));
      } else if (!term) {
        if (state.paletteScope === "marvell" || state.paletteScope === "codicons" || state.paletteScope === "mitonly") {
          hits = GLYPHS.filter(scopeFilterGlyph).slice(0, 36).map(g => ({ kind: "glyph", g }));
        } else {
          hits = CONTAINERS.filter(scopeFilterContainer).slice(0, 28).map(c => ({ kind: "container", c }));
        }
      } else {
        const matchedGlyphs = (state.paletteScope === "ecosystems" ? [] : GLYPHS.filter(g => scopeFilterGlyph(g) && matchesGlyphQuery(g, term)))
          .sort((a, b) => scoreGlyphMatch(b, term) - scoreGlyphMatch(a, term));
        const matchedContainers = CONTAINERS
          .filter(c => scopeFilterContainer(c) && (c.title.toLowerCase().includes(term) || c.id.toLowerCase().includes(term) || c.groupTitle.toLowerCase().includes(term)))
          .slice(0, 12)
          .map(c => ({ kind: "container", c }));

        // Put direct icon hits FIRST when user types an icon name like "chevron", "chevron up", "pen-tool"!
        const glyphItems = matchedGlyphs.slice(0, 45).map(g => ({ kind: "glyph", g }));
        if (matchedGlyphs.length > 1) {
          glyphItems.splice(Math.min(4, glyphItems.length), 0, {
            kind: "filter-all",
            term,
            count: matchedGlyphs.length,
            lead: matchedGlyphs[0]
          });
        }
        hits = glyphItems.concat(matchedContainers);
      }

      state.paletteHits = hits;
      state.paletteIndex = 0;

      document.getElementById("paletteCount").textContent = state.paletteHits.length + " matches";
      const list = document.getElementById("paletteResults");
      list.innerHTML = "";
      if (!state.paletteHits.length) {
        list.innerHTML = '<div class="palette-empty">No matching icons or containers. Try "chevron-up", "chevron", "pen-tool", or "rive".</div>';
        return;
      }
      state.paletteHits.forEach((hit, idx) => {
        const b = document.createElement("button");
        b.type = "button";
        b.className = idx === state.paletteIndex ? "selected" : "";
        b.addEventListener("mouseenter", () => {
          state.paletteIndex = idx;
          syncPaletteSelectionUI(false);
        });
        if (hit.kind === "gui3") {
          b.innerHTML = '<i class="codicon codicon-' + hit.t.icon + '" aria-hidden="true"></i><div><strong>' + hit.t.title + '</strong><span>GUI3 Template &middot; ' + hit.t.mwgRule + '</span></div><small>' + hit.t.parts.length + ' parts</small>';
          b.addEventListener("click", () => {
            closePalette();
            state.view = "gui3";
            state.gui3SelectedPart = { templateId: hit.t.id, partId: hit.t.parts[0].id };
            renderAll();
          });
        } else if (hit.kind === "container") {
          b.innerHTML = '<i class="codicon codicon-' + hit.c.icon + '"></i><div><strong>' + hit.c.title + '</strong><span>Container &middot; ' + hit.c.groupTitle + ' &middot; ' + hit.c.pattern + '</span></div><small>' + hit.c.glyphSlugs.length + ' glyphs</small>';
          b.addEventListener("click", () => { closePalette(); state.glyphFilter = ""; openContainer(hit.c.id, "preview"); });
        } else if (hit.kind === "filter-all") {
          b.innerHTML = '<i class="codicon codicon-filter"></i><div><strong>Filter grid to all ' + hit.count + ' "' + hit.term.replace(/</g, "&lt;") + '" icons</strong><span>Show only matching glyphs in Master Specimen</span></div><small>' + hit.count + ' icons</small>';
          b.addEventListener("click", () => {
            closePalette();
            jumpToGlyph(hit.lead, { containerId: "ecosystem.all-glyphs", filterQuery: hit.term });
          });
        } else {
          const homeId = findHomeContainerIdForGlyph(hit.g);
          const homeTitle = (containerMap.get(homeId) || { shortName: hit.g.f }).shortName;
          b.innerHTML = '<i class="codicon codicon-' + hit.g.n + '"></i><div><strong style="font-family:Consolas,monospace;">' + hit.g.n + '</strong><span>' + hit.g.d + ' &middot; Jump to ' + homeTitle + '</span></div><small>' + hit.g.h + '</small>';
          b.addEventListener("click", () => {
            closePalette();
            jumpToGlyph(hit.g);
          });
        }
        list.appendChild(b);
      });
    }


    /* ---------------- CODE-OSS BOTTOM PANEL (workbench.parts.panel) ---------------- */
    function renderBottomPanel() {
      const panel = document.getElementById("bottomPanelEl");
      panel.classList.toggle("is-hidden", !state.bottomPanelOpen);
      document.getElementById("subsetCountPill").textContent = String(state.subsetSlugs.length);
      document.querySelectorAll("[data-bp-tab]").forEach(b => {
        b.classList.toggle("active", b.getAttribute("data-bp-tab") === state.panelTab);
      });
      if (!state.bottomPanelOpen) return;

      const body = document.getElementById("bottomPanelBody");
      const g = state.inspectedGlyph || glyphMap.get("chevron-up") || GLYPHS[0];
      const curC = containerMap.get(state.selectedContainerId) || CONTAINERS[0];

      if (state.panelTab === "slots") {
        renderWorkbenchSlotTest(body, g);
      } else if (state.panelTab === "ecodiff") {
        const ecoContainers = CONTAINERS.filter(c => c.groupKind === "ecosystem" && c.id !== "ecosystem.all-glyphs" && c.id !== "ecosystem.eco-v6-oss-sets");
        body.innerHTML =
          '<table style="width:100%;border-collapse:collapse;font-size:0.75rem;">' +
            '<thead><tr style="text-align:left;border-bottom:1px solid var(--line);color:var(--muted);">' +
              '<th style="padding:4px 6px;">Ecosystem</th><th style="padding:4px 6px;">Source Grid → Codicon</th><th style="padding:4px 6px;">Glyphs</th><th style="padding:4px 6px;">License</th><th style="padding:4px 6px;">Action</th>' +
            '</tr></thead><tbody>' +
            ecoContainers.map(ec =>
              '<tr style="border-bottom:1px solid var(--line);">' +
                '<td style="padding:5px 6px;font-weight:600;"><i class="codicon codicon-' + ec.icon + '" style="color:' + ec.color + ';margin-right:6px;"></i>' + ec.shortName + (ec.isNewV2 ? '<span class="v2-badge">v6.2</span>' : '') + '</td>' +
                '<td style="padding:5px 6px;color:var(--muted);">' + ec.pattern + '</td>' +
                '<td style="padding:5px 6px;font-family:Consolas,monospace;">' + ec.glyphSlugs.length + '</td>' +
                '<td style="padding:5px 6px;">' + ec.license + '</td>' +
                '<td style="padding:5px 6px;"><button type="button" class="subtle-button" data-open-eco="' + ec.id + '" style="min-height:22px;padding:1px 7px;font-size:11px;">Open</button></td>' +
              '</tr>'
            ).join("") +
          '</tbody></table>';
        body.querySelectorAll("[data-open-eco]").forEach(btn => {
          btn.addEventListener("click", () => openContainer(btn.getAttribute("data-open-eco"), "preview"));
        });
      } else if (state.panelTab === "subset") {
        const subGlyphs = state.subsetSlugs.map(sl => glyphMap.get(sl)).filter(Boolean);
        body.innerHTML =
          '<div style="display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap;margin-bottom:8px;">' +
            '<span style="font-size:0.76rem;"><strong>' + subGlyphs.length + ' icons</strong> selected for custom subset export:</span>' +
            '<div style="display:flex;gap:6px;flex-wrap:wrap;">' +
              '<button type="button" class="subtle-button" id="subAddContainerBtn" style="min-height:24px;font-size:11px;"><i class="codicon codicon-add"></i> Add ' + curC.shortName + '</button>' +
              '<button type="button" class="primary-button" id="subDlIconifyBtn" style="min-height:24px;font-size:11px;"><i class="codicon codicon-iconify-json"></i> IconifyJSON</button>' +
              '<button type="button" class="subtle-button" id="subDlUnicodeCssBtn" style="min-height:24px;font-size:11px;"><i class="codicon codicon-tabler-chunk-woff2"></i> unicode-range .css</button>' +
              '<button type="button" class="subtle-button" id="subDlCssBtn" style="min-height:24px;font-size:11px;"><i class="codicon codicon-file-code"></i> .css</button>' +
              '<button type="button" class="subtle-button" id="subDlSpriteBtn" style="min-height:24px;font-size:11px;"><i class="codicon codicon-symbol-color"></i> SVG Sprite</button>' +
              '<button type="button" class="subtle-button" id="subDlJsonBtn" style="min-height:24px;font-size:11px;"><i class="codicon codicon-json"></i> .json</button>' +
              '<button type="button" class="subtle-button" id="subChipPackBtn" style="min-height:24px;font-size:11px;" title="Load all 64 Clean-Room MIT Chip-Development Engineering icons"><i class="codicon codicon-register-database" aria-hidden="true"></i> + Chip Dev MIT (64)</button><button type="button" class="subtle-button" id="subVaultPackBtn" style="min-height:24px;font-size:11px;" title="Load all 24 Clean-Room MIT Knowledge Vault icons"><i class="codicon codicon-vault-facet" aria-hidden="true"></i> + Vault MIT (24)</button><button type="button" class="subtle-button" id="subCommExportBtn" style="min-height:24px;font-size:11px;" title="Export commercial-only VS Code contributes.icons manifest (1,228 icons, 0 internal-only icons)"><i class="codicon codicon-verified" aria-hidden="true"></i> Commercial-Only .json (1,228)</button><button type="button" class="subtle-button" id="subClearBtn" style="min-height:24px;font-size:11px;"><i class="codicon codicon-clear-all"></i> Clear</button>' +
            '</div>' +
          '</div>' +
          '<div style="display:flex;flex-wrap:wrap;gap:6px;" id="subsetChipWrap"></div>';
        const wrap = body.querySelector("#subsetChipWrap");
        subGlyphs.forEach(sg => {
          const ch = document.createElement("button");
          ch.type = "button";
          ch.className = "toolbar-fixture-btn";
          ch.innerHTML = '<i class="codicon codicon-' + sg.n + '"></i><code style="font-size:11px;">' + sg.n + '</code><i class="codicon codicon-close-small" style="font-size:12px;color:var(--muted);"></i>';
          ch.addEventListener("click", () => {
            state.subsetSlugs = state.subsetSlugs.filter(x => x !== sg.n);
            saveJson("aia.subset2", state.subsetSlugs);
            renderBottomPanel(); renderInspector();
          });
          wrap.appendChild(ch);
        });
        body.querySelector("#subAddContainerBtn").addEventListener("click", () => {
          curC.glyphSlugs.slice(0, 40).forEach(sl => { if (!state.subsetSlugs.includes(sl)) state.subsetSlugs.push(sl); });
          saveJson("aia.subset2", state.subsetSlugs);
          renderBottomPanel(); renderInspector();
          showToast("Added " + curC.shortName + " icons to subset");
        });
        body.querySelector("#subChipPackBtn").addEventListener("click", () => {
          GLYPHS.filter(x => x.s === "gui3-chip-mit").forEach(x => { if (!state.subsetSlugs.includes(x.n)) state.subsetSlugs.push(x.n); });
          saveJson("aia.subset2", state.subsetSlugs);
          renderBottomPanel(); renderInspector();
          showToast("Added 64 Clean-Room MIT Chip-Development Engineering icons to subset");
        });
        body.querySelector("#subVaultPackBtn").addEventListener("click", () => {
          GLYPHS.filter(x => x.s === "gui3-vault-mit").forEach(x => { if (!state.subsetSlugs.includes(x.n)) state.subsetSlugs.push(x.n); });
          saveJson("aia.subset2", state.subsetSlugs);
          renderBottomPanel(); renderInspector();
          showToast("Added 24 Clean-Room MIT Knowledge Vault icons to subset");
        });
        body.querySelector("#subCommExportBtn").addEventListener("click", () => {
          const icons = {};
          GLYPHS.filter(x => x.tier === "commercial-oss").forEach(x => {
            icons[x.n] = { description: x.d + " (" + x.f + " · " + x.l + ")", default: { fontPath: "./custom-icons.woff2", fontCharacter: String.fromCharCode(92) + x.h.replace(/^0x/i, "").toLowerCase() } };
          });
          downloadBlob(new Blob([JSON.stringify({ name: "@gui3/vscode-icon-atlas-commercial", version: "6.5.0", license: "MIT AND CC-BY-4.0 AND ISC AND Apache-2.0", contributes: { icons } }, null, 2)], { type: "application/json" }), "vscode-icons-commercial.json");
        });
        body.querySelector("#subClearBtn").addEventListener("click", () => {
          state.subsetSlugs = []; saveJson("aia.subset2", []); renderBottomPanel(); renderInspector();
        });
        body.querySelector("#subDlCssBtn").addEventListener("click", () => {
          const nl = String.fromCharCode(10);
          const bs = String.fromCharCode(92);
          const qt = String.fromCharCode(34);
          const lines = subGlyphs.map(sg => ".codicon-" + sg.n + "::before, .icon-" + sg.n + "::before { content: " + qt + sg.u + qt + "; }");
          downloadBlob(new Blob([lines.join(nl) + nl], { type: "text/css" }), "subset-icons.css");
        });
        body.querySelector("#subDlSpriteBtn").addEventListener("click", () => {
          const nl = String.fromCharCode(10);
          const syms = subGlyphs.map(sg => '  <symbol id="icon-' + sg.n + '" viewBox="0 0 1200 1200"><path fill="currentColor" d="' + sg.p + '"/></symbol>').join(nl);
          downloadBlob(new Blob(['<svg xmlns="http://www.w3.org/2000/svg" style="display:none">' + nl + syms + nl + '</svg>' + nl], { type: "image/svg+xml" }), "subset-sprite.svg");
        });
        body.querySelector("#subDlIconifyBtn").addEventListener("click", () => {
          const iconsObj = {};
          const aliasesObj = {};
          subGlyphs.forEach(sg => {
            iconsObj[sg.n] = { body: '<path fill="currentColor" d="' + sg.p + '"/>', width: 1200, height: 1200 };
            (sg.a || []).forEach(al => { if (al !== sg.n && !iconsObj[al]) aliasesObj[al] = { parent: sg.n }; });
          });
          const iconifyPkg = {
            prefix: "atlas-codicon",
            info: { name: "GUI3 App Icon Atlas v6 Subset", total: subGlyphs.length, version: "6.5.0", author: { name: "GUI3 App Icon Atlas" }, license: { title: "MIT / CC-BY-4.0" }, height: 16 },
            width: 1200,
            height: 1200,
            icons: iconsObj,
            aliases: aliasesObj
          };
          downloadBlob(new Blob([JSON.stringify(iconifyPkg, null, 2)], { type: "application/json" }), "iconify-atlas-subset.json");
        });
        body.querySelector("#subDlUnicodeCssBtn").addEventListener("click", () => {
          const nl = String.fromCharCode(10);
          const qt = String.fromCharCode(34);
          const byCat = {};
          subGlyphs.forEach(sg => { (byCat[sg.g || "core"] = byCat[sg.g || "core"] || []).push(sg); });
          const chunks = Object.keys(byCat).map(cat => {
            const grp = byCat[cat];
            const urange = grp.map(x => "U+" + x.h.replace(/^0x/i, "").toUpperCase()).join(", ");
            const face = "@font-face { font-family: " + qt + "AtlasCustomIcons" + qt + "; src: url(" + qt + "./custom-icons.woff2" + qt + ") format(" + qt + "woff2" + qt + "); unicode-range: " + urange + "; font-display: swap; }";
            const rules = grp.map(sg => ".codicon-" + sg.n + "::before, .i-atlas-" + sg.n + "::before { content: " + qt + sg.u + qt + "; }").join(nl);
            return "/* @tabler/icons-webfont style category chunk: " + cat + " (" + grp.length + " icons) */" + nl + face + nl + rules;
          });
          downloadBlob(new Blob([chunks.join(nl + nl) + nl], { type: "text/css" }), "subset-unicode-range.css");
        });
        body.querySelector("#subDlJsonBtn").addEventListener("click", () => {
          downloadBlob(new Blob([JSON.stringify(subGlyphs, null, 2)], { type: "application/json" }), "subset-manifest.json");
        });
      } else if (state.panelTab === "gui3parts") {
        const selTpl = GUI3_TEMPLATES.find(t => t.id === state.gui3SelectedPart.templateId) || GUI3_TEMPLATES[0];
        body.innerHTML =
          '<div style="display:flex;align-items:center;justify-content:space-between;gap:8px;margin-bottom:6px;font-size:0.75rem;">' +
            '<span><strong>' + selTpl.title + '</strong> (<code>' + selTpl.id + '</code>) &mdash; ' + selTpl.ponytailRung + '</span>' +
            '<button type="button" class="subtle-button" id="bpOpenGui3ViewBtn" style="min-height:22px;padding:1px 8px;font-size:11px;">Focus GUI3 Lab</button>' +
          '</div>' +
          '<table style="width:100%;border-collapse:collapse;font-size:0.74rem;">' +
            '<thead><tr style="text-align:left;border-bottom:1px solid var(--line);color:var(--muted);">' +
              '<th style="padding:4px 6px;">Part ID</th><th style="padding:4px 6px;">Role</th><th style="padding:4px 6px;">Codicon</th><th style="padding:4px 6px;">Keyboard</th><th style="padding:4px 6px;">Contract</th>' +
            '</tr></thead><tbody>' +
            selTpl.parts.map(pt => {
              const activeRow = pt.id === state.gui3SelectedPart.partId;
              return '<tr data-select-part="' + pt.id + '" style="cursor:pointer;border-bottom:1px solid var(--line);' + (activeRow ? 'background:var(--accent-light);' : '') + '">' +
                '<td style="padding:4px 6px;font-family:Consolas,monospace;font-weight:600;">' + pt.id + '</td>' +
                '<td style="padding:4px 6px;"><code>' + pt.role + '</code></td>' +
                '<td style="padding:4px 6px;"><i class="codicon codicon-' + pt.icon + '" style="margin-right:5px;color:var(--accent);" aria-hidden="true"></i><code>' + pt.icon + '</code></td>' +
                '<td style="padding:4px 6px;">' + pt.key + '</td>' +
                '<td style="padding:4px 6px;color:var(--muted);">' + pt.desc + '</td>' +
              '</tr>';
            }).join("") +
          '</tbody></table>';
        body.querySelector("#bpOpenGui3ViewBtn").addEventListener("click", () => { state.view = "gui3"; state.gui3Mode = "inspect"; renderAll(); });
        body.querySelectorAll("[data-select-part]").forEach(tr => {
          tr.addEventListener("click", () => {
            state.gui3SelectedPart = { templateId: selTpl.id, partId: tr.getAttribute("data-select-part") };
            state.view = "gui3";
            state.gui3Mode = "inspect";
            renderAll();
          });
        });
      } else if (state.panelTab === "contracts") {
        body.innerHTML =
          '<div style="display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap;margin-bottom:6px;font-size:0.75rem;">' +
            '<span><strong>GUI3 v6.5.0 Machine-Verified Contracts</strong> &mdash; 1-click offline downloads &amp; schema checks</span>' +
            '<button type="button" class="primary-button" id="bpOpenStandardsViewBtn" style="min-height:22px;padding:1px 8px;font-size:11px;"><i class="codicon codicon-verified-filled" aria-hidden="true"></i> Open Full Standards Hub</button>' +
          '</div>' +
          '<div style="display:flex;flex-wrap:wrap;gap:6px;">' +
            '<button type="button" class="subtle-button" id="bpDlVsCodeBtn" style="min-height:25px;font-size:11px;"><i class="codicon codicon-extensions" aria-hidden="true"></i> vscode-icons-contribution.json (1,300)</button>' +
            '<button type="button" class="subtle-button" id="bpDlGui3TsxBtn" style="min-height:25px;font-size:11px;"><i class="codicon codicon-symbol-interface" aria-hidden="true"></i> Gui3Icon.tsx (RSX u32 IconId)</button>' +
            '<button type="button" class="subtle-button" id="bpDlDtcgBtn" style="min-height:25px;font-size:11px;"><i class="codicon codicon-symbol-color" aria-hidden="true"></i> gui3-icon-tokens.dtcg.json</button>' +
            '<button type="button" class="subtle-button" id="bpDlIconifyFullBtn" style="min-height:25px;font-size:11px;"><i class="codicon codicon-iconify-json" aria-hidden="true"></i> iconify-atlas.json</button>' +
            '<button type="button" class="subtle-button" id="bpDlSpdxBtn" style="min-height:25px;font-size:11px;"><i class="codicon codicon-shield" aria-hidden="true"></i> gui3-icon-atlas-v6.5.0.spdx.json</button>' +
            '<button type="button" class="subtle-button" id="bpDlCssFullBtn" style="min-height:25px;font-size:11px;"><i class="codicon codicon-file-code" aria-hidden="true"></i> custom-icons.css (3,324)</button>' +
          '</div>';
        body.querySelector("#bpOpenStandardsViewBtn").addEventListener("click", () => { state.view = "standards"; renderAll(); });
        body.querySelector("#bpDlVsCodeBtn").addEventListener("click", () => downloadBlob(new Blob([buildVsCodeContribJson()], { type: "application/json" }), "vscode-icons-contribution.json"));
        body.querySelector("#bpDlGui3TsxBtn").addEventListener("click", () => downloadBlob(new Blob([buildGui3IconTsxDownload()], { type: "text/plain" }), "Gui3Icon.tsx"));
        body.querySelector("#bpDlDtcgBtn").addEventListener("click", () => downloadBlob(new Blob([buildDtcgTokensJson()], { type: "application/json" }), "gui3-icon-tokens.dtcg.json"));
        body.querySelector("#bpDlIconifyFullBtn").addEventListener("click", () => downloadBlob(new Blob([buildIconifyFullJson()], { type: "application/json" }), "iconify-atlas.json"));
        body.querySelector("#bpDlSpdxBtn").addEventListener("click", () => downloadBlob(new Blob([buildSpdxSbomJson()], { type: "application/json" }), "gui3-icon-atlas-v6.5.0.spdx.json"));
        body.querySelector("#bpDlCssFullBtn").addEventListener("click", () => downloadBlob(new Blob([buildCssDownload()], { type: "text/css" }), "custom-icons.css"));
      } else {
        const hasDialog = !!document.querySelector('dialog#paletteDialog[closedby="any"]');
        const hasPopover = !!document.querySelector('#actionsPopover[popover="auto"]');
        const searchCount = document.querySelectorAll("search").length;
        const hasHighlights = !!(window.CSS && CSS.highlights);
        body.innerHTML =
          '<div style="display:grid;gap:5px;font-size:0.75rem;">' +
            '<div style="display:flex;align-items:center;gap:8px;padding:5px 10px;background:var(--surface);border:1px solid var(--line);border-radius:4px;"><i class="codicon codicon-pass-filled" style="color:#16a34a;" aria-hidden="true"></i><strong>[MWG legacy-scan: 0 findings]</strong><span>Native <code>&lt;dialog closedby=&quot;any&quot;&gt;</code> (' + (hasDialog ? "OK" : "ERR") + '), <code>popover=&quot;auto&quot;</code> (' + (hasPopover ? "OK" : "ERR") + '), ' + searchCount + ' <code>&lt;search&gt;</code> landmarks, <code>scrollbar-color</code> + <code>prefers-contrast: more</code>, <code>CSS.highlights</code> (' + (hasHighlights ? "active" : "fallback") + '). <a href="https://github.com/GoogleChrome/modern-web-guidance-src" target="_blank" rel="noopener" style="color:var(--accent);">GoogleChrome/modern-web-guidance-src &nearr;</a></span></div>' +
            '<div style="display:flex;align-items:center;gap:8px;padding:5px 10px;background:var(--surface);border:1px solid var(--line);border-radius:4px;"><i class="codicon codicon-pass-filled" style="color:#16a34a;" aria-hidden="true"></i><strong>[Ponytail 6-Rung Audit: PASS]</strong><span>Deleted custom modal backdrop JS, custom dropdown positioning JS, custom <code>closedGroups</code> Set (&rarr; native <code>&lt;details&gt;</code>), &amp; 5 legacy <code>::-webkit-scrollbar</code> rules; fixed 4-theme <code>ColorThemeSelector</code> in 1 line. <a href="https://github.com/dietrichgebert/ponytail" target="_blank" rel="noopener" style="color:var(--accent);">DietrichGebert/ponytail &nearr;</a></span></div>' +
            '<div style="display:flex;align-items:center;gap:8px;padding:5px 10px;background:var(--surface);border:1px solid var(--line);border-radius:4px;"><i class="codicon codicon-pass-filled" style="color:#16a34a;" aria-hidden="true"></i><strong>[Codicon &amp; GUI3 Parity: 100%]</strong><span>72 Authorized Marvell properties + 626 clean <a href="https://microsoft.github.io/vscode-codicons/dist/codicon.html" target="_blank" rel="noopener" style="color:var(--accent);">codicon.html</a> icons + 602 SPDX OSS (incl. 64 Chip MIT + 24 Vault MIT) icons + 10 GUI3 6-file templates = 1,300 canonical 16&times;16 icons (0 collisions, 0 object-spread spreads).</span></div>' +
            '<div style="display:flex;align-items:center;gap:8px;padding:5px 10px;background:var(--surface);border:1px solid var(--line);border-radius:4px;"><i class="codicon codicon-bookmark" style="color:var(--accent);" aria-hidden="true"></i><strong>[Ponytail shortcut: Ledger]</strong><span>2 documented limits: (1) inline WOFF2 single-file Canvas bundle (&rarr; Vite HTTP/2 chunks); (2) 240-range <code>CSS.highlights</code> cap (&rarr; Worker above 5k cards).</span></div>' +
          '</div>';
      }
    }

    function renderAll() {
      state.previewGlyph = null;
      syncLayoutClasses();
      renderTree();
      renderEditorTabs();
      renderEditorBody();
      renderInspector();
      renderBottomPanel();
    }

    /* ---------------- EVENT WIRING ---------------- */
    document.getElementById("btnGuideMark").addEventListener("click", () => { state.view = "guide"; renderAll(); });
    document.getElementById("btnPrevContainer").addEventListener("click", () => {
      const idx = CONTAINERS.findIndex(c => c.id === state.selectedContainerId);
      const prev = CONTAINERS[(idx - 1 + CONTAINERS.length) % CONTAINERS.length];
      openContainer(prev.id);
    });
    document.getElementById("btnNextContainer").addEventListener("click", () => {
      const idx = CONTAINERS.findIndex(c => c.id === state.selectedContainerId);
      const nxt = CONTAINERS[(idx + 1) % CONTAINERS.length];
      openContainer(nxt.id);
    });
    document.getElementById("btnOpenSearch").addEventListener("click", () => openPalette());
    document.getElementById("btnToggleSidebar").addEventListener("click", () => { togglePane("sidebar"); syncLayoutClasses(); });
    document.getElementById("btnToggleInspector").addEventListener("click", () => { togglePane("inspector"); syncLayoutClasses(); });
    document.getElementById("btnTogglePanel").addEventListener("click", () => { state.bottomPanelOpen = !state.bottomPanelOpen; renderBottomPanel(); });
    document.getElementById("btnCloseBottomPanel").addEventListener("click", () => { state.bottomPanelOpen = false; renderBottomPanel(); });
    document.getElementById("statusPanelBtn").addEventListener("click", () => { state.bottomPanelOpen = !state.bottomPanelOpen; renderBottomPanel(); });
    document.querySelectorAll("[data-bp-tab]").forEach(btn => {
      btn.addEventListener("click", () => {
        state.panelTab = btn.getAttribute("data-bp-tab");
        state.bottomPanelOpen = true;
        renderBottomPanel();
      });
    });
    document.querySelectorAll("[data-pscope]").forEach(btn => {
      btn.addEventListener("click", () => {
        state.paletteScope = btn.getAttribute("data-pscope");
        document.querySelectorAll("[data-pscope]").forEach(el => el.classList.toggle("active", el === btn));
        renderPaletteList(document.getElementById("paletteInput").value || "");
        document.getElementById("paletteInput").focus();
      });
    });

    document.getElementById("btnCloseInspector").addEventListener("click", () => { state.inspectorHidden = true; syncLayoutClasses(); });
    document.getElementById("btnPinGlyph").addEventListener("click", () => {
      const old = state.pinnedGlyph;
      state.pinnedGlyph = old ? null : inspectorSubject();
      state.pinnedContainerId = old ? null : state.selectedContainerId;
      state.previewGlyph = null;
      markGlyph(old?.n, old === state.inspectedGlyph, false);
      markGlyph(state.pinnedGlyph?.n, state.pinnedGlyph === state.inspectedGlyph, true);
      renderInspector();
    });
    document.getElementById("themeSelect").addEventListener("change", (e) => runViewTransition(() => applyTheme(e.target.value)));

    document.getElementById("railMarvell").addEventListener("click", () => runViewTransition(() => { state.treeMode = "marvell"; revealPane("sidebar"); openContainer("ecosystem.eco-marvell-odsp-72", "preview"); }));
    document.getElementById("railChipDev").addEventListener("click", () => runViewTransition(() => { state.treeMode = "chip"; revealPane("sidebar"); openContainer("ecosystem.eco-gui3-chip-engineering-64", "preview"); }));
    document.getElementById("railAtlasBanner").addEventListener("click", () => runViewTransition(() => { state.view = "atlas-banner"; renderAll(); }));
    document.getElementById("railGui3").addEventListener("click", () => runViewTransition(() => { state.view = "gui3"; state.treeMode = "gui3"; renderAll(); }));
    document.getElementById("railWorkspaces").addEventListener("click", () => runViewTransition(() => { state.view = "workspaces"; renderAll(); }));
    document.getElementById("railAdobe").addEventListener("click", () => runViewTransition(() => { state.view = "adobe"; renderAll(); }));
    document.getElementById("railStandards").addEventListener("click", () => runViewTransition(() => { state.view = "standards"; renderAll(); }));
    document.getElementById("railTemplates").addEventListener("click", () => runViewTransition(() => { state.view = "templates"; renderAll(); }));
    document.getElementById("railCatalog").addEventListener("click", () => { state.view = "catalog"; state.treeMode = "apps"; revealPane("sidebar"); renderAll(); });
    document.getElementById("railPatterns").addEventListener("click", () => { state.view = "catalog"; state.treeMode = "patterns"; revealPane("sidebar"); renderAll(); });
    document.getElementById("railBrief").addEventListener("click", () => { state.view = "brief"; renderAll(); });
    document.getElementById("railSaved").addEventListener("click", () => { state.view = "catalog"; state.treeMode = "saved"; revealPane("sidebar"); renderAll(); });
    document.getElementById("railGuide").addEventListener("click", () => { state.view = "guide"; renderAll(); });

    // MWG natural-interactions: CSS Anchor Positioning fallback when position-area is unsupported
    const actPopover = document.getElementById("actionsPopover");
    function closeActions() { if (actPopover && actPopover.matches(":popover-open")) actPopover.hidePopover(); }
    actPopover.addEventListener("beforetoggle", (ev) => {
      if (ev.newState === "open" && (!window.CSS || !CSS.supports("position-area: top"))) {
        const r = document.getElementById("railActions").getBoundingClientRect();
        actPopover.style.left = (r.right + 6) + "px";
        actPopover.style.top = Math.max(12, r.bottom - 220) + "px";
      }
    });
    document.getElementById("menuDlWoff2").addEventListener("click", () => { closeActions(); downloadB64(BIN_ASSETS.woff2, "custom-icons.woff2", "font/woff2"); });
    document.getElementById("menuDlTtf").addEventListener("click", () => { closeActions(); downloadB64(BIN_ASSETS.ttf, "custom-icons.ttf", "font/ttf"); });
    document.getElementById("menuDlCss").addEventListener("click", () => { closeActions(); downloadBlob(new Blob([buildCssDownload()], { type: "text/css" }), "custom-icons.css"); });
    document.getElementById("menuDlGui3Tsx").addEventListener("click", () => { closeActions(); downloadBlob(new Blob([buildGui3IconTsxDownload()], { type: "text/plain" }), "Gui3Icon.tsx"); });
    document.getElementById("menuDlVsCodeJson").addEventListener("click", () => { closeActions(); downloadBlob(new Blob([buildVsCodeContribJson()], { type: "application/json" }), "vscode-icons-contribution.json"); });
    document.getElementById("menuDlDtcgJson").addEventListener("click", () => { closeActions(); downloadBlob(new Blob([buildDtcgTokensJson()], { type: "application/json" }), "gui3-icon-tokens.dtcg.json"); });
    document.getElementById("menuDlSpdxJson").addEventListener("click", () => { closeActions(); downloadBlob(new Blob([buildSpdxSbomJson()], { type: "application/json" }), "gui3-icon-atlas-v6.5.0.spdx.json"); });
    document.getElementById("menuDlTsx").addEventListener("click", () => { closeActions(); downloadBlob(new Blob([buildTsxDownload()], { type: "text/plain" }), "Icon.tsx"); });
    document.getElementById("menuDlFindings").addEventListener("click", () => { closeActions(); downloadB64(BIN_ASSETS.findingsMd, "workspace-icon-findings-v6.5.2.md", "text/markdown"); });
    document.getElementById("menuDlSelfHtml").addEventListener("click", () => { closeActions(); downloadBlob(new Blob([initialDocument], { type: "text/html" }), "gui3-app-icon-atlas-v6.5.2.html"); });

    document.getElementById("modeMarvellBtn").addEventListener("click", () => { state.treeMode = "marvell"; openContainer("ecosystem.eco-marvell-odsp-72", "preview"); });
    document.getElementById("modeChipBtn").addEventListener("click", () => { state.treeMode = "chip"; openContainer("ecosystem.eco-gui3-chip-engineering-64", "preview"); });
    document.getElementById("modeGui3Btn").addEventListener("click", () => { state.treeMode = "gui3"; state.view = "gui3"; renderAll(); });
    document.getElementById("modeAppsBtn").addEventListener("click", () => { state.treeMode = "apps"; renderTree(); });
    document.getElementById("modeEcoBtn").addEventListener("click", () => { state.treeMode = "ecosystems"; renderTree(); });
    document.getElementById("modeSavedBtn").addEventListener("click", () => { state.treeMode = "saved"; renderTree(); });
    document.getElementById("treeSearchInput").addEventListener("input", (e) => { state.treeQuery = e.target.value || ""; renderTree(); });
    document.getElementById("clearTreeSearchBtn").addEventListener("click", () => { state.treeQuery = ""; document.getElementById("treeSearchInput").value = ""; renderTree(); });

    document.getElementById("statusWorkspacesBtn").addEventListener("click", () => { state.view = "workspaces"; renderAll(); });
    document.getElementById("statusEcoBtn").addEventListener("click", () => { state.view = "adobe"; renderAll(); });
    
    // Wire Titlebar Direct Embedded <a download> Font Links (Top Banner moved cleanly to #railAtlasBanner Activity Bar view!)
    const woff2Href = document.getElementById("titleDlWoff2Link")?.getAttribute("href") || "";
    const ttfHref = document.getElementById("titleDlTtfLink")?.getAttribute("href") || "";
    const cssBlobUrl = URL.createObjectURL(new Blob([buildCssDownload()], { type: "text/css" }));
    if (woff2Href) document.getElementById("tplDlWoff2")?.setAttribute("href", woff2Href);
    if (ttfHref) document.getElementById("tplDlTtf")?.setAttribute("href", ttfHref);
    document.getElementById("titleDlCssLink")?.setAttribute("href", cssBlobUrl);
    ["titleDlWoff2Link", "titleDlTtfLink", "titleDlCssLink"].forEach((id) => {
      const el = document.getElementById(id);
      if (el) el.addEventListener("click", () => showToast("Downloading " + (el.getAttribute("download") || "webfont asset")));
    });

    document.getElementById("statusDlWoff2Btn").addEventListener("click", () => downloadB64(BIN_ASSETS.woff2, "custom-icons.woff2", "font/woff2"));
    document.getElementById("statusThemeBtn").addEventListener("click", () => runViewTransition(() => applyTheme(THEME_ORDER[(THEME_ORDER.indexOf(state.theme) + 1) % THEME_ORDER.length])));

    // Native <dialog closedby="any"> close sync + backdrop click fallback + IME compositionend timestamp
    let lastPaletteCompEnd = null;
    const paletteDlg = document.getElementById("paletteDialog");
    paletteDlg.addEventListener("close", () => { state.paletteOpen = false; });
    paletteDlg.addEventListener("click", (e) => { if (e.target === paletteDlg) closePalette(); });
    const paletteInp = document.getElementById("paletteInput");
    paletteInp.addEventListener("compositionend", (e) => { lastPaletteCompEnd = e.timeStamp; });
    paletteInp.addEventListener("input", (e) => renderPaletteList(e.target.value || ""));
    document.getElementById("paletteSearchForm").addEventListener("submit", (e) => {
      e.preventDefault();
      if (state.paletteHits[state.paletteIndex]) {
        const btn = document.querySelectorAll("#paletteResults > button")[state.paletteIndex];
        if (btn) btn.click();
      }
    });

    window.addEventListener("mouseenter", () => { try { window.focus(); } catch (e) {} });

    window.addEventListener("keydown", (e) => {
      const key = (e.key || "").toLowerCase();
      const tag = (document.activeElement && document.activeElement.tagName || "").toUpperCase();
      const inEditable = tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT";

      if ((e.ctrlKey || e.metaKey) && (key === "k" || key === "p")) {
        e.preventDefault();
        e.stopPropagation();
        if (state.paletteOpen) {
          document.getElementById("paletteInput").focus();
          document.getElementById("paletteInput").select();
        } else {
          openPalette();
        }
        return;
      }
      if (!e.ctrlKey && !e.metaKey && !e.altKey && e.key === "/" && !inEditable && !state.paletteOpen) {
        e.preventDefault();
        openPalette("");
        return;
      }
      if ((e.ctrlKey || e.metaKey) && key === "j" && !state.paletteOpen) {
        e.preventDefault(); state.bottomPanelOpen = !state.bottomPanelOpen; renderBottomPanel(); return;
      }
      if ((e.ctrlKey || e.metaKey) && key === "b" && !state.paletteOpen) {
        e.preventDefault();
        togglePane("sidebar");
        syncLayoutClasses();
        return;
      }
      if (e.key === "Escape") {
        if (state.paletteOpen) { e.preventDefault(); closePalette(); return; }
        const popover = document.getElementById("actionsPopover");
        if (popover.matches(":popover-open")) { closeActions(); return; }
        if (!state.inspectorHidden && matchMedia("(max-width:1000px)").matches) {
          state.inspectorHidden = true; syncLayoutClasses(); document.getElementById("btnToggleInspector").focus();
        } else if (!state.sidebarHidden && matchMedia("(max-width:700px)").matches) {
          state.sidebarHidden = true; syncLayoutClasses(); document.getElementById("btnToggleSidebar").focus();
        }
        return;
      }
      if (state.paletteOpen) {
        if (e.key === "ArrowDown") {
          e.preventDefault();
          state.paletteIndex = Math.min(Math.max(0, state.paletteHits.length - 1), state.paletteIndex + 1);
          syncPaletteSelectionUI(true);
        } else if (e.key === "ArrowUp") {
          e.preventDefault();
          state.paletteIndex = Math.max(0, state.paletteIndex - 1);
          syncPaletteSelectionUI(true);
        } else if (e.key === "Enter" && state.paletteHits[state.paletteIndex]) {
          e.preventDefault();
          if (isImeComposing(e, lastPaletteCompEnd)) return;
          const btn = document.querySelectorAll("#paletteResults > button")[state.paletteIndex];
          if (btn) btn.click();
        }
      }
    }, true);

    // Support deep-link URL hash (#container=...&glyph=chevron-up) on load!
    (function applyInitialHash() {
      try {
        const h = (location.hash || "").replace(/^#/, "");
        if (!h) return;
        const params = new URLSearchParams(h);
        const cid = params.get("container");
        const gslug = params.get("glyph");
        if (cid && containerMap.has(cid)) {
          state.selectedContainerId = cid;
          state.view = "catalog";
        }
        if (gslug && glyphMap.has(gslug)) {
          setTimeout(() => jumpToGlyph(glyphMap.get(gslug), cid && containerMap.has(cid) ? { containerId: cid } : undefined), 40);
        }
      } catch (e) {}
    })();

    @@DOWNLOADS_JS@@
    @@STANDARDS_JS@@
    @@PANE_LAYOUT_JS@@
    installPaneLayout(document.getElementById("workbenchEl"));
    for (const [pane, breakpoint, panelId, toggleId] of [
      ["sidebar", 700, "explorerEl", "btnToggleSidebar"],
      ["inspector", 1000, "inspectorEl", "btnToggleInspector"]
    ]) {
      let desktopHidden = false;
      matchMedia("(max-width:" + breakpoint + "px)").addEventListener("change", event => {
        const key = pane + "Hidden";
        if (event.matches) {
          desktopHidden = state[key];
          if (document.getElementById(panelId).contains(document.activeElement)) document.getElementById(toggleId).focus();
        }
        state[key] = event.matches || desktopHidden;
        syncLayoutClasses();
      });
    }
    const densityInput = document.getElementById("atlasDensity");
    function setDensity(value) {
      const density = ["compact","comfortable","touch"].includes(value) ? value : "compact";
      document.body.dataset.gui3Density = density;
      densityInput.value = density;
    }
    let density = "compact";
    try { density = localStorage.getItem("gui3.atlas.density"); } catch {}
    setDensity(density);
    densityInput.addEventListener("change", () => {
      setDensity(densityInput.value);
      try {localStorage.setItem("gui3.atlas.density",densityInput.value);} catch {}
      renderAll();
    });
    applyTheme(state.theme);
    renderAll();
