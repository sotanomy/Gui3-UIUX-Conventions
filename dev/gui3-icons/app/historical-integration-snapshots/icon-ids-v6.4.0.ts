// GUI3 App Icon Atlas v6.4.0 — Branded Copy-Ready u32 IconId Table (1,300 Icons: 1,228 Commercial OSS + 72 Internal Marvell)
export type IconId = number & { readonly __brand: 'Gui3IconId' };

export const ICON_SLUGS: readonly string[] = [
  "add", "lightbulb", "repo", "repo-forked", "git-pull-request", "record-keys", "tag", "person", "source-control", "mirror", "star-empty", "comment", "warning", "search", "sign-out", "sign-in", "eye", "circle-filled", "primitive-square", "edit", "info", "lock", "close", "sync", "desktop-download", "beaker", "vm", "file", "ellipsis", "reply", "organization", "new-file", "new-folder", "trash", "history", "folder", "terminal", "symbol-event", "error", "symbol-variable", "symbol-array", "symbol-namespace", "symbol-method", "symbol-boolean", "symbol-numeric", "symbol-structure", "symbol-parameter", "symbol-key", "go-to-file", "symbol-enum", "symbol-ruler", "activate-breakpoints", "archive", "arrow-both", "arrow-down", "arrow-left", "arrow-right", "arrow-small-down", "arrow-small-left", "arrow-small-right", "arrow-small-up", "arrow-up", "bell", "bold", "book", "bookmark", "debug-breakpoint-conditional-unverified", "debug-breakpoint-conditional", "debug-breakpoint-data-unverified", "debug-breakpoint-data", "debug-breakpoint-log-unverified", "debug-breakpoint-log", "briefcase", "broadcast", "browser", "bug", "calendar", "case-sensitive", "check", "checklist", "chevron-down", "chevron-left", "chevron-right", "chevron-up", "chrome-close", "chrome-maximize", "chrome-minimize", "chrome-restore", "circle", "circle-slash", "circuit-board", "clear-all", "clippy", "close-all", "cloud-download", "cloud-upload", "code", "collapse-all", "color-mode", "comment-discussion", "credit-card", "dash", "dashboard", "database", "debug-continue", "debug-disconnect", "debug-pause", "debug-restart", "debug-start", "debug-step-into", "debug-step-out", "debug-step-over", "debug-stop", "debug", "device-camera-video", "device-camera", "device-mobile", "diff-added", "diff-ignored", "diff-modified", "diff-removed", "diff-renamed", "diff", "discard", "editor-layout", "empty-window", "exclude", "extensions", "eye-closed", "file-binary", "file-code", "file-media", "file-pdf", "file-submodule", "file-symlink-directory", "file-symlink-file", "file-zip", "files", "filter", "flame", "fold-down", "fold-up", "fold", "folder-active", "folder-opened", "gear", "gift", "gist-secret", "git-commit", "git-compare", "git-merge", "globe", "grabber", "graph", "gripper", "heart", "home", "horizontal-rule", "hubot", "inbox", "issue-reopened", "issues", "italic", "jersey", "json", "kebab-vertical", "key", "law", "lightbulb-autofix", "link-external", "link", "list-ordered", "list-unordered", "live-share", "loading", "location", "mail-read", "mail", "markdown", "megaphone", "mention", "milestone", "mortar-board", "move", "multiple-windows", "mute", "no-newline", "note", "octoface", "open-preview", "package", "paintcan", "pin", "play", "plug", "preserve-case", "preview", "project", "pulse", "question", "quote", "radio-tower", "reactions", "references", "refresh", "regex", "remote-explorer", "remote", "remove", "replace-all", "replace", "repo-clone", "repo-force-push", "repo-pull", "repo-push", "report", "request-changes", "rocket", "root-folder-opened", "root-folder", "rss", "save-all", "save-as", "save", "screen-full", "screen-normal", "search-stop", "server", "settings-gear", "settings", "shield", "smiley", "sort-precedence", "split-horizontal", "split-vertical", "squirrel", "star-full", "star-half", "symbol-class", "symbol-color", "symbol-constant", "symbol-enum-member", "symbol-field", "symbol-file", "symbol-interface", "symbol-keyword", "symbol-misc", "symbol-operator", "symbol-property", "symbol-snippet", "tasklist", "telescope", "text-size", "three-bars", "thumbsdown", "thumbsup", "tools", "triangle-down", "triangle-left", "triangle-right", "triangle-up", "unfold", "unlock", "unmute", "unverified", "verified", "versions", "vm-active", "vm-outline", "vm-running", "watch", "whitespace", "whole-word", "window", "word-wrap", "zoom-in", "zoom-out", "list-filter", "list-flat", "list-selection", "list-tree", "debug-breakpoint-function-unverified", "debug-breakpoint-function", "debug-stackframe-active", "circle-small-filled", "debug-stackframe", "debug-breakpoint-unsupported", "symbol-string", "debug-reverse-continue", "debug-step-back", "debug-restart-frame", "debug-alt", "call-incoming", "call-outgoing", "menu", "expand-all", "feedback", "group-by-ref-type", "ungroup-by-ref-type", "account", "bell-dot", "debug-console", "library", "output", "run-all", "sync-ignored", "pinned", "server-process", "server-environment", "pass", "stop-circle", "play-circle", "record", "debug-alt-small", "vm-connect", "cloud", "merge", "export", "graph-left", "magnet", "notebook", "redo", "check-all", "pinned-dirty", "pass-filled", "circle-large-filled", "circle-large", "combine", "table", "variable-group", "type-hierarchy", "type-hierarchy-sub", "type-hierarchy-super", "git-pull-request-create", "run-above", "run-below", "notebook-template", "debug-rerun", "workspace-trusted", "workspace-untrusted", "workspace-unknown", "terminal-cmd", "terminal-debian", "terminal-linux", "terminal-powershell", "terminal-tmux", "terminal-ubuntu", "terminal-bash", "arrow-swap", "copy", "person-add", "filter-filled", "wand", "debug-line-by-line", "inspect", "layers", "layers-dot", "layers-active", "compass", "compass-dot", "compass-active", "issue-draft", "git-pull-request-closed", "git-pull-request-draft", "debug-all", "debug-coverage", "run-errors", "folder-library", "debug-continue-small", "beaker-stop", "graph-line", "graph-scatter", "pie-chart", "bracket-dot", "bracket-error", "lock-small", "verified-filled", "newline", "layout", "layout-activitybar-left", "layout-activitybar-right", "layout-panel-left", "layout-panel-center", "layout-panel-justify", "layout-panel-right", "layout-panel", "layout-sidebar-left", "layout-sidebar-right", "layout-statusbar", "layout-menubar", "layout-centered", "target", "indent", "record-small", "error-small", "arrow-circle-down", "arrow-circle-left", "arrow-circle-right", "arrow-circle-up", "layout-sidebar-right-off", "layout-panel-off", "layout-sidebar-left-off", "blank", "heart-filled", "map", "map-filled", "circle-small", "bell-slash", "bell-slash-dot", "comment-unresolved", "git-pull-request-go-to-changes", "git-pull-request-new-changes", "search-fuzzy", "comment-draft", "send", "sparkle", "insert", "mic", "thumbsdown-filled", "thumbsup-filled", "coffee", "snake", "game", "vr", "chip", "piano", "music", "mic-filled", "repo-fetch", "lightbulb-sparkle", "robot", "sparkle-filled", "diff-multiple", "surround-with", "share", "git-stash", "git-stash-apply", "git-stash-pop", "code-oss", "run-coverage", "run-all-coverage", "coverage", "map-vertical", "map-vertical-filled", "go-to-search", "percentage", "git-fetch", "add-small", "agent", "arrow-circle-up-sparkle", "ask", "attach", "build", "chat-export", "chat-import", "chat-sparkle", "chat-sparkle-error", "chat-sparkle-warning", "clockface", "close-small", "cloud-small", "code-review", "collection", "collection-small", "comment-discussion-quote", "comment-discussion-sparkle", "compare", "cursor", "debug-connected", "developer-tools", "diff-single", "download", "edit-code", "edit-session", "edit-sparkle", "eraser", "extensions-large", "file-text", "fish1-happy", "fish1-neutral", "fish1-sad", "fish1-very-sad", "fish2-happy", "fish2-neutral", "fish2-sad", "fish2-very-sad", "fish3-happy", "fish3-neutral", "fish3-sad", "fish3-very-sad", "fish4-happy", "fish4-neutral", "fish4-sad", "fish4-very-sad", "flag", "forward", "gist", "git-branch", "git-branch-changes", "git-branch-checkout", "git-branch-conflicts", "git-branch-staged-changes", "git-pull-request-comment", "git-pull-request-done", "git-pull-request-error", "go-to-editing-session", "gripper-corner", "important", "index-zero", "keyboard-tab", "keyboard-tab-above", "keyboard-tab-below", "layout-density-compact", "layout-density-default", "layout-panel-dock", "layout-sidebar-left-dock", "layout-sidebar-right-dock", "lightbulb-empty", "mcp", "merge-into", "metered-connection", "mic-download", "mic-off", "microsoft", "new-collection", "new-session", "open-in-product", "open-in-window", "person-voice", "person-voice-filled", "quotes", "remove-small", "rename", "repo-pinned", "repo-selected", "report-question", "right-panel-hide", "right-panel-show", "run-with-deps", "screen-cut", "search-large", "search-sparkle", "send-to-remote-agent", "session-in-progress", "share-window", "skip", "strikethrough", "symbol-method-arrow", "terminal-git-bash", "terminal-secure", "thinking", "trophy", "unarchive", "unpin", "vm-pending", "vm-small", "voice-mode", "voice-mode-download", "window-active", "worktree", "worktree-small", "add-compact", "agent-compact", "arrow-up-compact", "ask-compact", "attach-compact", "beaker-compact", "book-compact", "check-compact", "checklist-compact", "chevron-down-compact", "chevron-left-compact", "chevron-right-compact", "chevron-up-compact", "circle-filled-compact", "circle-slash-compact", "circle-small-filled-compact", "close-compact", "cloud-compact", "cloud-download-compact", "cloud-upload-compact", "collapse-all-compact", "comment-compact", "comment-unresolved-compact", "debug-connected-compact", "debug-disconnect-compact", "edit-compact", "error-compact", "file-media-compact", "folder-compact", "folder-opened-compact", "gear-compact", "git-branch-compact", "important-compact", "library-compact", "lightbulb-compact", "loading-compact", "mic-compact", "mic-download-compact", "mic-off-compact", "pass-compact", "pass-filled-compact", "person-voice-compact", "person-voice-filled-compact", "project-compact", "record-keys-compact", "refresh-compact", "remote-compact", "repo-compact", "repo-forked-compact", "rocket-compact", "run-compact", "search-compact", "session-in-progress-compact", "settings-compact", "shield-compact", "sparkle-compact", "symbol-color-compact", "sync-compact", "terminal-compact", "vm-compact", "voice-mode-compact", "voice-mode-download-compact", "warning-compact", "window-compact", "worktree-compact", "marvell", "marvell-odsp", "marvell-ara", "marvell-nova", "marvell-spica", "marvell-orion", "marvell-aquila", "marvell-colorz", "marvell-alaska-phy", "marvell-alaska-aec", "marvell-alaska-pcie", "marvell-teralynx", "marvell-structera", "marvell-octeon", "marvell-sipho-3d", "marvell-custom-xpu", "marvell-cpc", "inphi-heritage", "eye-nrz", "eye-pam4", "eye-pam6", "eye-pam8", "waveform-nrz", "waveform-pam4", "waveform-pam6", "constellation-16qam", "gearbox-nrz-pam4", "gray-code-mapper", "rlm-linearity", "tdecq-eye-mask", "bathtub-ber", "ber-waterfall", "nyquist-insertion-loss", "jitter-histogram", "serdes-diff-pair", "snr-margin-gauge", "dsp-adc-sar", "dsp-dac-tx", "dsp-ctle", "dsp-ffe-taps", "dsp-dfe-loop", "dsp-mlsd-trellis", "dsp-cdr-pll", "fec-concatenated", "fec-syndrome-bin", "xbar-8x8", "prbs-generator", "loopback-host-line", "an-lt-handshake", "retimer-clock-clean", "ptp-1588-sync", "macsec-line-crypto", "reflection-canceller", "cmis-i2c-telemetry", "tia-amplifier", "laser-modulator-driver", "cw-laser-source", "mzm-ring-modulator", "pd-photodiode-array", "wdm-8lambda-mux", "osfp-1600g-module", "qsfp-dd-module", "lpo-linear-optics", "tro-lro-optics", "cpo-copackaged-optics", "npo-near-packaged", "aec-active-cable", "dac-backplane-trace", "ualink-scaleup-mesh", "pcie-retimer-lane", "cxl-memory-pool", "roce-ib-xdr-fabric", "dag-pipeline", "swimlane-board", "petri-token", "bipartite-bridge", "pen-tool", "bezier-curve", "pen-tool-plus", "pen-tool-minus", "lasso", "polygon-lasso", "magic-wand", "pipette", "brush", "spray-can", "stamp", "bandage", "paint-bucket", "gradient", "crop", "slice", "scissors", "artboard", "grid-dots", "crosshair", "perspective", "blend", "border-radius", "line-weight", "align-start-vertical", "align-center-vertical", "align-end-vertical", "align-start-horizontal", "align-center-horizontal", "align-end-horizontal", "align-horizontal-space-around", "align-vertical-space-around", "squares-unite", "squares-subtract", "squares-intersect", "squares-exclude", "squares-divide", "flip-horizontal", "flip-vertical", "rotate-cw", "rotate-ccw", "scaling", "skew-x", "layout-list", "cube", "axis-3d", "orbit", "orthographic", "extrude-face", "fillet", "revolve", "boolean-3d", "uv-unwrap", "bone", "vertex-snap", "edge-loop", "face-normals", "voxels", "point-cloud", "sphere", "hemisphere", "frustum", "sliders-vertical", "dialpad", "audio-waveform", "keyboard-music", "metronome", "audio-lines", "wave-sine", "logic-edge-rise", "logic-edge-fall", "bus-bundle", "wave-square", "trigger-threshold", "playhead", "keyframe", "ease-in-out", "scissors-line-dashed", "ripple-trim", "timecode", "loop-region", "headphones", "heading-1", "heading-2", "heading-3", "underline", "subscript", "superscript", "pilcrow", "align-left", "align-center", "align-right", "align-justify", "text-quote", "callout", "slash", "list-collapse", "row-insert-bottom", "column-insert-right", "merge-cells-horizontal", "sigma", "asterisk", "key-round", "fingerprint", "shield-check", "api-gateway", "webhook", "gpu", "memory-stick", "hard-drive", "container", "boxes", "network", "brick-wall", "qr-code", "barcode", "nfc", "wifi", "battery-charging", "sun", "moon", "chart-candlestick", "chart-area", "radar", "gauge", "toggle-right", "toggle-left", "segmented-control", "breadcrumbs", "kanban", "chart-gantt", "mind-map", "command", "option", "arrow-big-up", "mouse-pointer-click", "hand", "pushpin", "sparkles", "receipt", "wallet", "wand-sparkles", "panel-bottom-open", "panel-bottom-close", "picture-in-picture-2", "upload", "box-select", "square-terminal", "component-1", "component-2", "component-instance", "component-boolean", "component-placeholder", "tokens", "dimensions", "aspect-ratio", "margin", "padding", "border-all", "border-split", "border-dashed", "border-dotted", "corners", "section", "view-grid", "view-vertical", "view-horizontal", "mixer-horizontal", "mask-on", "mask-off", "shadow", "shadow-inner", "opacity", "blending-mode", "letter-case-capitalize", "line-height", "adjustments-horizontal", "academic-cap", "archive-box-arrow-down", "arrows-pointing-out", "arrows-pointing-in", "arrows-right-left", "arrows-up-down", "backspace", "banknotes", "bars-arrow-down", "bars-arrow-up", "bolt-slash", "building-library", "building-office-2", "chart-bar-square", "clipboard-document-check", "clipboard-document-list", "command-line", "cpu-chip", "cube-transparent", "currency-dollar", "document-magnifying-glass", "funnel", "queue-list", "rectangle-group", "swatch", "viewfinder-circle", "cloud-arrow-up", "bare-metal-server", "bastion-host", "block-storage", "object-storage", "cloud-satellite", "data-vis-1", "data-lineage", "data-refinery", "decision-tree", "edge-node", "edge-cluster", "event-schedule", "flow-stream", "hybrid-networking", "iot-platform", "machine-learning-model", "mainframe", "microservices-1", "model-alt", "network-4", "neural-network", "pipeline", "policy", "rule-draft", "security-services", "topology-bus", "virtual-private-cloud", "3d-select-face", "3d-select-edge", "3d-select-point", "3d-select-solid", "3d-bridge", "3d-draft-arc", "ar-tag", "vr-tag", "color-wheel", "cylinder", "depth", "drone", "gimbal", "keyframe-align-center", "keyframe-position", "lens", "ease-curve-control-points", "orthogonal-view", "panorama-enlarge", "pcb", "perspective-view", "prism", "projector", "rings", "scanning", "voice-square", "sound-high", "media-video-list", "aperture", "award", "cast", "chevrons-down", "chevrons-left", "chevrons-right", "chevrons-up", "cloud-lightning", "cloud-rain", "columns", "corner-down-right", "corner-up-left", "droplet", "fast-forward", "rewind", "feather", "film", "life-buoy", "navigation-2", "sunrise", "thermometer", "trending-up", "wind", "seti-package-json", "seti-toml", "seti-yaml", "seti-lock", "seti-makefile", "seti-env", "seti-svg", "seti-shader", "seti-proto", "seti-csv", "seti-license", "nf-pl-left-hard", "nf-pl-right-hard", "nf-pl-branch", "nf-pl-linenr", "nf-pl-readonly", "nf-pl-hostname", "nf-shell-lambda", "nf-shell-exit-ok", "landmark", "mountain", "volcano", "ferry", "rail-metro", "airport", "heliport", "charging-station", "harbor", "lighthouse", "campsite", "park", "hospital", "bridge", "windmill", "observation-tower", "aerialway", "parking", "recycling", "monument", "castle", "fuel", "dam", "water", "ab-testing", "adjust-vertical", "board-column", "certificate", "chart-funnel", "chat-bubble-dots", "command-palette", "coupon", "cursor-text", "desk-lamp", "divider-line", "double-check", "drawer", "dropdown-menu", "grid-masonry", "kanban-card", "keyboard-shortcut", "miniplayer", "notification-badge", "split-cells", "sticker", "timeline-vertical", "gauge-high", "align-text-both", "bezier", "arxiv", "orcid", "doi", "pubmed", "open-access", "bibtex", "cv-academic", "preprint", "peer-review", "citation-graph", "dataset-open", "jupyter-book", "dna-helix", "rna-strand", "microscope-lab", "petri-dish", "centrifuge-tube", "flask-conical", "pipette-micro", "pcr-cycler", "benzene-ring", "protein-fold", "cell-nucleus", "well-plate-96", "chromatography", "spectrometer", "oscilloscope", "logic-analyzer", "waveform-ecg", "bioreactor", "iec-power", "iec-toggle-power", "iec-power-on", "iec-sleep-mode", "iec-power-off", "nf-tmux", "nf-neovim", "nf-vim", "nf-microchip", "nf-serial-port", "nf-usb-port", "nf-fpga", "nf-pomodoro", "nf-linux-tux", "nf-pl-left-soft", "nf-pl-right-soft", "nf-git-ahead", "nf-ssh-tunnel", "carbon-data-structured", "carbon-tree-view-alt", "carbon-flow-connection", "carbon-node-plus", "carbon-chart-scatter", "carbon-chart-candlestick", "carbon-chart-radar", "carbon-chart-box-plot", "carbon-chart-sankey", "carbon-chart-treemap", "carbon-chemistry-lab", "carbon-ai-governance", "carbon-prompt-template", "carbon-vector-index", "carbon-kube-pod", "carbon-container-registry", "carbon-load-balancer", "carbon-firewall-shield", "carbon-timeseries", "carbon-function-math", "carbon-sigma-sum", "carbon-tensor-grid", "carbon-calibrate", "carbon-observability", "layout-dock", "layout-board-split", "layout-navbar-collapse", "layout-bottombar-expand", "columns-three", "freeze-row", "freeze-column", "table-import", "table-export", "table-options", "filter-cog", "sort-asc-numbers", "sort-desc-letters", "binary-tree-2", "topology-ring", "topology-star", "git-cherry-pick", "git-squash", "variable-plus", "brackets-contain", "math-integral", "math-matrix", "gizmo-3d", "uv-grid", "dock-splitview", "dock-float-window", "dock-popout-window", "dock-edge-pin", "panel-left-dashed", "panel-right-dashed", "panel-bottom-dashed", "tab-pinned", "diff-inline", "diff-side-by-side", "composer-sparkle", "context-at", "codebase-index", "apply-patch", "reject-patch", "icon-json-schema", "icon-subset-bag", "atomic-css-icon", "svg-library-pack", "svg-drag-drop", "tab-folder-line", "tab-folder-fill", "tab-terminal-line", "tab-terminal-fill", "tab-database-line", "tab-database-fill", "tab-cpu-line", "tab-cpu-fill", "tab-compass-line", "tab-compass-fill", "tab-stack-line", "tab-stack-fill", "tab-flask-line", "tab-flask-fill", "tab-bug-line", "tab-bug-fill", "oscillator-sine", "oscillator-square", "oscillator-triangle", "oscillator-sawtooth", "csg-union", "csg-difference", "csg-intersection", "csg-xor", "asic-die", "silicon-wafer", "chiplet-3d", "serdes-eye", "dfe-equalizer", "cdr-pll-synth", "pcie-bus", "cxl-fabric", "uci-express", "jtag-tap", "clock-tree", "timing-slack", "logic-gate-and", "logic-gate-or", "logic-gate-xor", "flip-flop-dff", "mux-trapezoid", "scada-synoptic", "plc-ladder", "modbus-bus", "vault-facet", "vault-switcher", "wikilink-brackets", "backlinks-incoming", "links-outgoing", "unlinked-mentions", "graph-local", "graph-global", "canvas-card-node", "canvas-edge-label", "canvas-group-frame", "stacked-spine-tabs", "ribbon-rail-left", "daily-calendar-note", "yaml-frontmatter-props", "callout-admonition", "block-embed-transclude", "tag-hierarchy-hash", "heading-fold-crease", "outline-toc-tree", "quick-switcher-bolt", "markdown-live-preview", "knowledge-base-table", "vault-sync-verified", "register-database", "register-bitfield", "address-map-table", "systemrdl-spec", "ipxact-component", "csr-access-rw", "register-reset-val", "hsi-header-gen", "noc-mesh-router", "axi-crossbar", "apb-ahb-bridge", "cache-coherency", "mmu-iommu-tlb", "dma-descriptor-ring", "interrupt-plic", "mailbox-spinlock", "rtl-module-port", "fsm-state-bubble", "pipeline-stage-reg", "fifo-elastic-buf", "arbiter-round-robin", "alu-datapath", "cdc-synchronizer", "clock-gating-icg", "uvm-testbench", "uvm-ral-mirror", "sva-assertion-prop", "functional-coverage", "waveform-cursor-delta", "formal-cone-proof", "vip-bfm-agent", "regression-seed-pass", "rtl-synthesis-gate", "lec-equiv-cone", "lint-rule-waiver", "rdc-reset-domain", "netlist-hierarchy", "eco-patch-gate", "sram-macro-compiler", "efuse-otp-array", "dft-scan-chain", "atpg-fault-stuck", "mbist-collar-mem", "lbist-misr-prpg", "boundary-scan-bsdl", "ijtag-1687-sib", "occ-onchip-clock", "silicon-trace-ela", "floorplan-die-halo", "macro-keepout-grid", "stdcell-row-legal", "cts-htree-skew", "pdn-power-straps", "routing-via-stack", "drc-spacing-check", "lvs-layout-schem", "sta-setup-hold", "sdc-clock-constraint", "spef-rc-parasitic", "upf-power-domain", "ir-drop-heatmap", "wafer-map-bin", "shmoo-plot-vdd-freq", "ate-probe-card"
];

export const ICON_IS_COMMERCIAL_SAFE: readonly boolean[] = [
  true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, false, false, false, false, false, false, false, false, false, false, false, false, false, false, false, false, false, false, false, false, false, false, false, false, false, false, false, false, false, false, false, false, false, false, false, false, false, false, false, false, false, false, false, false, false, false, false, false, false, false, false, false, false, false, false, false, false, false, false, false, false, false, false, false, false, false, false, false, false, false, false, false, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true
];

export const ICON = {
  ADD: 0 as IconId, // .add (0xEA60 · commercial-oss)
  LIGHTBULB: 1 as IconId, // .lightbulb (0xEA61 · commercial-oss)
  REPO: 2 as IconId, // .repo (0xEA62 · commercial-oss)
  REPO_FORKED: 3 as IconId, // .repo-forked (0xEA63 · commercial-oss)
  GIT_PULL_REQUEST: 4 as IconId, // .git-pull-request (0xEA64 · commercial-oss)
  RECORD_KEYS: 5 as IconId, // .record-keys (0xEA65 · commercial-oss)
  TAG: 6 as IconId, // .tag (0xEA66 · commercial-oss)
  PERSON: 7 as IconId, // .person (0xEA67 · commercial-oss)
  SOURCE_CONTROL: 8 as IconId, // .source-control (0xEA68 · commercial-oss)
  MIRROR: 9 as IconId, // .mirror (0xEA69 · commercial-oss)
  STAR_EMPTY: 10 as IconId, // .star-empty (0xEA6A · commercial-oss)
  COMMENT: 11 as IconId, // .comment (0xEA6B · commercial-oss)
  WARNING: 12 as IconId, // .warning (0xEA6C · commercial-oss)
  SEARCH: 13 as IconId, // .search (0xEA6D · commercial-oss)
  SIGN_OUT: 14 as IconId, // .sign-out (0xEA6E · commercial-oss)
  SIGN_IN: 15 as IconId, // .sign-in (0xEA6F · commercial-oss)
  EYE: 16 as IconId, // .eye (0xEA70 · commercial-oss)
  CIRCLE_FILLED: 17 as IconId, // .circle-filled (0xEA71 · commercial-oss)
  PRIMITIVE_SQUARE: 18 as IconId, // .primitive-square (0xEA72 · commercial-oss)
  EDIT: 19 as IconId, // .edit (0xEA73 · commercial-oss)
  INFO: 20 as IconId, // .info (0xEA74 · commercial-oss)
  LOCK: 21 as IconId, // .lock (0xEA75 · commercial-oss)
  CLOSE: 22 as IconId, // .close (0xEA76 · commercial-oss)
  SYNC: 23 as IconId, // .sync (0xEA77 · commercial-oss)
  DESKTOP_DOWNLOAD: 24 as IconId, // .desktop-download (0xEA78 · commercial-oss)
  BEAKER: 25 as IconId, // .beaker (0xEA79 · commercial-oss)
  VM: 26 as IconId, // .vm (0xEA7A · commercial-oss)
  FILE: 27 as IconId, // .file (0xEA7B · commercial-oss)
  ELLIPSIS: 28 as IconId, // .ellipsis (0xEA7C · commercial-oss)
  REPLY: 29 as IconId, // .reply (0xEA7D · commercial-oss)
  ORGANIZATION: 30 as IconId, // .organization (0xEA7E · commercial-oss)
  NEW_FILE: 31 as IconId, // .new-file (0xEA7F · commercial-oss)
  NEW_FOLDER: 32 as IconId, // .new-folder (0xEA80 · commercial-oss)
  TRASH: 33 as IconId, // .trash (0xEA81 · commercial-oss)
  HISTORY: 34 as IconId, // .history (0xEA82 · commercial-oss)
  FOLDER: 35 as IconId, // .folder (0xEA83 · commercial-oss)
  TERMINAL: 36 as IconId, // .terminal (0xEA85 · commercial-oss)
  SYMBOL_EVENT: 37 as IconId, // .symbol-event (0xEA86 · commercial-oss)
  ERROR: 38 as IconId, // .error (0xEA87 · commercial-oss)
  SYMBOL_VARIABLE: 39 as IconId, // .symbol-variable (0xEA88 · commercial-oss)
  SYMBOL_ARRAY: 40 as IconId, // .symbol-array (0xEA8A · commercial-oss)
  SYMBOL_NAMESPACE: 41 as IconId, // .symbol-namespace (0xEA8B · commercial-oss)
  SYMBOL_METHOD: 42 as IconId, // .symbol-method (0xEA8C · commercial-oss)
  SYMBOL_BOOLEAN: 43 as IconId, // .symbol-boolean (0xEA8F · commercial-oss)
  SYMBOL_NUMERIC: 44 as IconId, // .symbol-numeric (0xEA90 · commercial-oss)
  SYMBOL_STRUCTURE: 45 as IconId, // .symbol-structure (0xEA91 · commercial-oss)
  SYMBOL_PARAMETER: 46 as IconId, // .symbol-parameter (0xEA92 · commercial-oss)
  SYMBOL_KEY: 47 as IconId, // .symbol-key (0xEA93 · commercial-oss)
  GO_TO_FILE: 48 as IconId, // .go-to-file (0xEA94 · commercial-oss)
  SYMBOL_ENUM: 49 as IconId, // .symbol-enum (0xEA95 · commercial-oss)
  SYMBOL_RULER: 50 as IconId, // .symbol-ruler (0xEA96 · commercial-oss)
  ACTIVATE_BREAKPOINTS: 51 as IconId, // .activate-breakpoints (0xEA97 · commercial-oss)
  ARCHIVE: 52 as IconId, // .archive (0xEA98 · commercial-oss)
  ARROW_BOTH: 53 as IconId, // .arrow-both (0xEA99 · commercial-oss)
  ARROW_DOWN: 54 as IconId, // .arrow-down (0xEA9A · commercial-oss)
  ARROW_LEFT: 55 as IconId, // .arrow-left (0xEA9B · commercial-oss)
  ARROW_RIGHT: 56 as IconId, // .arrow-right (0xEA9C · commercial-oss)
  ARROW_SMALL_DOWN: 57 as IconId, // .arrow-small-down (0xEA9D · commercial-oss)
  ARROW_SMALL_LEFT: 58 as IconId, // .arrow-small-left (0xEA9E · commercial-oss)
  ARROW_SMALL_RIGHT: 59 as IconId, // .arrow-small-right (0xEA9F · commercial-oss)
  ARROW_SMALL_UP: 60 as IconId, // .arrow-small-up (0xEAA0 · commercial-oss)
  ARROW_UP: 61 as IconId, // .arrow-up (0xEAA1 · commercial-oss)
  BELL: 62 as IconId, // .bell (0xEAA2 · commercial-oss)
  BOLD: 63 as IconId, // .bold (0xEAA3 · commercial-oss)
  BOOK: 64 as IconId, // .book (0xEAA4 · commercial-oss)
  BOOKMARK: 65 as IconId, // .bookmark (0xEAA5 · commercial-oss)
  DEBUG_BREAKPOINT_CONDITIONAL_UNVERIFIED: 66 as IconId, // .debug-breakpoint-conditional-unverified (0xEAA6 · commercial-oss)
  DEBUG_BREAKPOINT_CONDITIONAL: 67 as IconId, // .debug-breakpoint-conditional (0xEAA7 · commercial-oss)
  DEBUG_BREAKPOINT_DATA_UNVERIFIED: 68 as IconId, // .debug-breakpoint-data-unverified (0xEAA8 · commercial-oss)
  DEBUG_BREAKPOINT_DATA: 69 as IconId, // .debug-breakpoint-data (0xEAA9 · commercial-oss)
  DEBUG_BREAKPOINT_LOG_UNVERIFIED: 70 as IconId, // .debug-breakpoint-log-unverified (0xEAAA · commercial-oss)
  DEBUG_BREAKPOINT_LOG: 71 as IconId, // .debug-breakpoint-log (0xEAAB · commercial-oss)
  BRIEFCASE: 72 as IconId, // .briefcase (0xEAAC · commercial-oss)
  BROADCAST: 73 as IconId, // .broadcast (0xEAAD · commercial-oss)
  BROWSER: 74 as IconId, // .browser (0xEAAE · commercial-oss)
  BUG: 75 as IconId, // .bug (0xEAAF · commercial-oss)
  CALENDAR: 76 as IconId, // .calendar (0xEAB0 · commercial-oss)
  CASE_SENSITIVE: 77 as IconId, // .case-sensitive (0xEAB1 · commercial-oss)
  CHECK: 78 as IconId, // .check (0xEAB2 · commercial-oss)
  CHECKLIST: 79 as IconId, // .checklist (0xEAB3 · commercial-oss)
  CHEVRON_DOWN: 80 as IconId, // .chevron-down (0xEAB4 · commercial-oss)
  CHEVRON_LEFT: 81 as IconId, // .chevron-left (0xEAB5 · commercial-oss)
  CHEVRON_RIGHT: 82 as IconId, // .chevron-right (0xEAB6 · commercial-oss)
  CHEVRON_UP: 83 as IconId, // .chevron-up (0xEAB7 · commercial-oss)
  CHROME_CLOSE: 84 as IconId, // .chrome-close (0xEAB8 · commercial-oss)
  CHROME_MAXIMIZE: 85 as IconId, // .chrome-maximize (0xEAB9 · commercial-oss)
  CHROME_MINIMIZE: 86 as IconId, // .chrome-minimize (0xEABA · commercial-oss)
  CHROME_RESTORE: 87 as IconId, // .chrome-restore (0xEABB · commercial-oss)
  CIRCLE: 88 as IconId, // .circle (0xEABC · commercial-oss)
  CIRCLE_SLASH: 89 as IconId, // .circle-slash (0xEABD · commercial-oss)
  CIRCUIT_BOARD: 90 as IconId, // .circuit-board (0xEABE · commercial-oss)
  CLEAR_ALL: 91 as IconId, // .clear-all (0xEABF · commercial-oss)
  CLIPPY: 92 as IconId, // .clippy (0xEAC0 · commercial-oss)
  CLOSE_ALL: 93 as IconId, // .close-all (0xEAC1 · commercial-oss)
  CLOUD_DOWNLOAD: 94 as IconId, // .cloud-download (0xEAC2 · commercial-oss)
  CLOUD_UPLOAD: 95 as IconId, // .cloud-upload (0xEAC3 · commercial-oss)
  CODE: 96 as IconId, // .code (0xEAC4 · commercial-oss)
  COLLAPSE_ALL: 97 as IconId, // .collapse-all (0xEAC5 · commercial-oss)
  COLOR_MODE: 98 as IconId, // .color-mode (0xEAC6 · commercial-oss)
  COMMENT_DISCUSSION: 99 as IconId, // .comment-discussion (0xEAC7 · commercial-oss)
  CREDIT_CARD: 100 as IconId, // .credit-card (0xEAC9 · commercial-oss)
  DASH: 101 as IconId, // .dash (0xEACC · commercial-oss)
  DASHBOARD: 102 as IconId, // .dashboard (0xEACD · commercial-oss)
  DATABASE: 103 as IconId, // .database (0xEACE · commercial-oss)
  DEBUG_CONTINUE: 104 as IconId, // .debug-continue (0xEACF · commercial-oss)
  DEBUG_DISCONNECT: 105 as IconId, // .debug-disconnect (0xEAD0 · commercial-oss)
  DEBUG_PAUSE: 106 as IconId, // .debug-pause (0xEAD1 · commercial-oss)
  DEBUG_RESTART: 107 as IconId, // .debug-restart (0xEAD2 · commercial-oss)
  DEBUG_START: 108 as IconId, // .debug-start (0xEAD3 · commercial-oss)
  DEBUG_STEP_INTO: 109 as IconId, // .debug-step-into (0xEAD4 · commercial-oss)
  DEBUG_STEP_OUT: 110 as IconId, // .debug-step-out (0xEAD5 · commercial-oss)
  DEBUG_STEP_OVER: 111 as IconId, // .debug-step-over (0xEAD6 · commercial-oss)
  DEBUG_STOP: 112 as IconId, // .debug-stop (0xEAD7 · commercial-oss)
  DEBUG: 113 as IconId, // .debug (0xEAD8 · commercial-oss)
  DEVICE_CAMERA_VIDEO: 114 as IconId, // .device-camera-video (0xEAD9 · commercial-oss)
  DEVICE_CAMERA: 115 as IconId, // .device-camera (0xEADA · commercial-oss)
  DEVICE_MOBILE: 116 as IconId, // .device-mobile (0xEADB · commercial-oss)
  DIFF_ADDED: 117 as IconId, // .diff-added (0xEADC · commercial-oss)
  DIFF_IGNORED: 118 as IconId, // .diff-ignored (0xEADD · commercial-oss)
  DIFF_MODIFIED: 119 as IconId, // .diff-modified (0xEADE · commercial-oss)
  DIFF_REMOVED: 120 as IconId, // .diff-removed (0xEADF · commercial-oss)
  DIFF_RENAMED: 121 as IconId, // .diff-renamed (0xEAE0 · commercial-oss)
  DIFF: 122 as IconId, // .diff (0xEAE1 · commercial-oss)
  DISCARD: 123 as IconId, // .discard (0xEAE2 · commercial-oss)
  EDITOR_LAYOUT: 124 as IconId, // .editor-layout (0xEAE3 · commercial-oss)
  EMPTY_WINDOW: 125 as IconId, // .empty-window (0xEAE4 · commercial-oss)
  EXCLUDE: 126 as IconId, // .exclude (0xEAE5 · commercial-oss)
  EXTENSIONS: 127 as IconId, // .extensions (0xEAE6 · commercial-oss)
  EYE_CLOSED: 128 as IconId, // .eye-closed (0xEAE7 · commercial-oss)
  FILE_BINARY: 129 as IconId, // .file-binary (0xEAE8 · commercial-oss)
  FILE_CODE: 130 as IconId, // .file-code (0xEAE9 · commercial-oss)
  FILE_MEDIA: 131 as IconId, // .file-media (0xEAEA · commercial-oss)
  FILE_PDF: 132 as IconId, // .file-pdf (0xEAEB · commercial-oss)
  FILE_SUBMODULE: 133 as IconId, // .file-submodule (0xEAEC · commercial-oss)
  FILE_SYMLINK_DIRECTORY: 134 as IconId, // .file-symlink-directory (0xEAED · commercial-oss)
  FILE_SYMLINK_FILE: 135 as IconId, // .file-symlink-file (0xEAEE · commercial-oss)
  FILE_ZIP: 136 as IconId, // .file-zip (0xEAEF · commercial-oss)
  FILES: 137 as IconId, // .files (0xEAF0 · commercial-oss)
  FILTER: 138 as IconId, // .filter (0xEAF1 · commercial-oss)
  FLAME: 139 as IconId, // .flame (0xEAF2 · commercial-oss)
  FOLD_DOWN: 140 as IconId, // .fold-down (0xEAF3 · commercial-oss)
  FOLD_UP: 141 as IconId, // .fold-up (0xEAF4 · commercial-oss)
  FOLD: 142 as IconId, // .fold (0xEAF5 · commercial-oss)
  FOLDER_ACTIVE: 143 as IconId, // .folder-active (0xEAF6 · commercial-oss)
  FOLDER_OPENED: 144 as IconId, // .folder-opened (0xEAF7 · commercial-oss)
  GEAR: 145 as IconId, // .gear (0xEAF8 · commercial-oss)
  GIFT: 146 as IconId, // .gift (0xEAF9 · commercial-oss)
  GIST_SECRET: 147 as IconId, // .gist-secret (0xEAFA · commercial-oss)
  GIT_COMMIT: 148 as IconId, // .git-commit (0xEAFC · commercial-oss)
  GIT_COMPARE: 149 as IconId, // .git-compare (0xEAFD · commercial-oss)
  GIT_MERGE: 150 as IconId, // .git-merge (0xEAFE · commercial-oss)
  GLOBE: 151 as IconId, // .globe (0xEB01 · commercial-oss)
  GRABBER: 152 as IconId, // .grabber (0xEB02 · commercial-oss)
  GRAPH: 153 as IconId, // .graph (0xEB03 · commercial-oss)
  GRIPPER: 154 as IconId, // .gripper (0xEB04 · commercial-oss)
  HEART: 155 as IconId, // .heart (0xEB05 · commercial-oss)
  HOME: 156 as IconId, // .home (0xEB06 · commercial-oss)
  HORIZONTAL_RULE: 157 as IconId, // .horizontal-rule (0xEB07 · commercial-oss)
  HUBOT: 158 as IconId, // .hubot (0xEB08 · commercial-oss)
  INBOX: 159 as IconId, // .inbox (0xEB09 · commercial-oss)
  ISSUE_REOPENED: 160 as IconId, // .issue-reopened (0xEB0B · commercial-oss)
  ISSUES: 161 as IconId, // .issues (0xEB0C · commercial-oss)
  ITALIC: 162 as IconId, // .italic (0xEB0D · commercial-oss)
  JERSEY: 163 as IconId, // .jersey (0xEB0E · commercial-oss)
  JSON: 164 as IconId, // .json (0xEB0F · commercial-oss)
  KEBAB_VERTICAL: 165 as IconId, // .kebab-vertical (0xEB10 · commercial-oss)
  KEY: 166 as IconId, // .key (0xEB11 · commercial-oss)
  LAW: 167 as IconId, // .law (0xEB12 · commercial-oss)
  LIGHTBULB_AUTOFIX: 168 as IconId, // .lightbulb-autofix (0xEB13 · commercial-oss)
  LINK_EXTERNAL: 169 as IconId, // .link-external (0xEB14 · commercial-oss)
  LINK: 170 as IconId, // .link (0xEB15 · commercial-oss)
  LIST_ORDERED: 171 as IconId, // .list-ordered (0xEB16 · commercial-oss)
  LIST_UNORDERED: 172 as IconId, // .list-unordered (0xEB17 · commercial-oss)
  LIVE_SHARE: 173 as IconId, // .live-share (0xEB18 · commercial-oss)
  LOADING: 174 as IconId, // .loading (0xEB19 · commercial-oss)
  LOCATION: 175 as IconId, // .location (0xEB1A · commercial-oss)
  MAIL_READ: 176 as IconId, // .mail-read (0xEB1B · commercial-oss)
  MAIL: 177 as IconId, // .mail (0xEB1C · commercial-oss)
  MARKDOWN: 178 as IconId, // .markdown (0xEB1D · commercial-oss)
  MEGAPHONE: 179 as IconId, // .megaphone (0xEB1E · commercial-oss)
  MENTION: 180 as IconId, // .mention (0xEB1F · commercial-oss)
  MILESTONE: 181 as IconId, // .milestone (0xEB20 · commercial-oss)
  MORTAR_BOARD: 182 as IconId, // .mortar-board (0xEB21 · commercial-oss)
  MOVE: 183 as IconId, // .move (0xEB22 · commercial-oss)
  MULTIPLE_WINDOWS: 184 as IconId, // .multiple-windows (0xEB23 · commercial-oss)
  MUTE: 185 as IconId, // .mute (0xEB24 · commercial-oss)
  NO_NEWLINE: 186 as IconId, // .no-newline (0xEB25 · commercial-oss)
  NOTE: 187 as IconId, // .note (0xEB26 · commercial-oss)
  OCTOFACE: 188 as IconId, // .octoface (0xEB27 · commercial-oss)
  OPEN_PREVIEW: 189 as IconId, // .open-preview (0xEB28 · commercial-oss)
  PACKAGE: 190 as IconId, // .package (0xEB29 · commercial-oss)
  PAINTCAN: 191 as IconId, // .paintcan (0xEB2A · commercial-oss)
  PIN: 192 as IconId, // .pin (0xEB2B · commercial-oss)
  PLAY: 193 as IconId, // .play (0xEB2C · commercial-oss)
  PLUG: 194 as IconId, // .plug (0xEB2D · commercial-oss)
  PRESERVE_CASE: 195 as IconId, // .preserve-case (0xEB2E · commercial-oss)
  PREVIEW: 196 as IconId, // .preview (0xEB2F · commercial-oss)
  PROJECT: 197 as IconId, // .project (0xEB30 · commercial-oss)
  PULSE: 198 as IconId, // .pulse (0xEB31 · commercial-oss)
  QUESTION: 199 as IconId, // .question (0xEB32 · commercial-oss)
  QUOTE: 200 as IconId, // .quote (0xEB33 · commercial-oss)
  RADIO_TOWER: 201 as IconId, // .radio-tower (0xEB34 · commercial-oss)
  REACTIONS: 202 as IconId, // .reactions (0xEB35 · commercial-oss)
  REFERENCES: 203 as IconId, // .references (0xEB36 · commercial-oss)
  REFRESH: 204 as IconId, // .refresh (0xEB37 · commercial-oss)
  REGEX: 205 as IconId, // .regex (0xEB38 · commercial-oss)
  REMOTE_EXPLORER: 206 as IconId, // .remote-explorer (0xEB39 · commercial-oss)
  REMOTE: 207 as IconId, // .remote (0xEB3A · commercial-oss)
  REMOVE: 208 as IconId, // .remove (0xEB3B · commercial-oss)
  REPLACE_ALL: 209 as IconId, // .replace-all (0xEB3C · commercial-oss)
  REPLACE: 210 as IconId, // .replace (0xEB3D · commercial-oss)
  REPO_CLONE: 211 as IconId, // .repo-clone (0xEB3E · commercial-oss)
  REPO_FORCE_PUSH: 212 as IconId, // .repo-force-push (0xEB3F · commercial-oss)
  REPO_PULL: 213 as IconId, // .repo-pull (0xEB40 · commercial-oss)
  REPO_PUSH: 214 as IconId, // .repo-push (0xEB41 · commercial-oss)
  REPORT: 215 as IconId, // .report (0xEB42 · commercial-oss)
  REQUEST_CHANGES: 216 as IconId, // .request-changes (0xEB43 · commercial-oss)
  ROCKET: 217 as IconId, // .rocket (0xEB44 · commercial-oss)
  ROOT_FOLDER_OPENED: 218 as IconId, // .root-folder-opened (0xEB45 · commercial-oss)
  ROOT_FOLDER: 219 as IconId, // .root-folder (0xEB46 · commercial-oss)
  RSS: 220 as IconId, // .rss (0xEB47 · commercial-oss)
  SAVE_ALL: 221 as IconId, // .save-all (0xEB49 · commercial-oss)
  SAVE_AS: 222 as IconId, // .save-as (0xEB4A · commercial-oss)
  SAVE: 223 as IconId, // .save (0xEB4B · commercial-oss)
  SCREEN_FULL: 224 as IconId, // .screen-full (0xEB4C · commercial-oss)
  SCREEN_NORMAL: 225 as IconId, // .screen-normal (0xEB4D · commercial-oss)
  SEARCH_STOP: 226 as IconId, // .search-stop (0xEB4E · commercial-oss)
  SERVER: 227 as IconId, // .server (0xEB50 · commercial-oss)
  SETTINGS_GEAR: 228 as IconId, // .settings-gear (0xEB51 · commercial-oss)
  SETTINGS: 229 as IconId, // .settings (0xEB52 · commercial-oss)
  SHIELD: 230 as IconId, // .shield (0xEB53 · commercial-oss)
  SMILEY: 231 as IconId, // .smiley (0xEB54 · commercial-oss)
  SORT_PRECEDENCE: 232 as IconId, // .sort-precedence (0xEB55 · commercial-oss)
  SPLIT_HORIZONTAL: 233 as IconId, // .split-horizontal (0xEB56 · commercial-oss)
  SPLIT_VERTICAL: 234 as IconId, // .split-vertical (0xEB57 · commercial-oss)
  SQUIRREL: 235 as IconId, // .squirrel (0xEB58 · commercial-oss)
  STAR_FULL: 236 as IconId, // .star-full (0xEB59 · commercial-oss)
  STAR_HALF: 237 as IconId, // .star-half (0xEB5A · commercial-oss)
  SYMBOL_CLASS: 238 as IconId, // .symbol-class (0xEB5B · commercial-oss)
  SYMBOL_COLOR: 239 as IconId, // .symbol-color (0xEB5C · commercial-oss)
  SYMBOL_CONSTANT: 240 as IconId, // .symbol-constant (0xEB5D · commercial-oss)
  SYMBOL_ENUM_MEMBER: 241 as IconId, // .symbol-enum-member (0xEB5E · commercial-oss)
  SYMBOL_FIELD: 242 as IconId, // .symbol-field (0xEB5F · commercial-oss)
  SYMBOL_FILE: 243 as IconId, // .symbol-file (0xEB60 · commercial-oss)
  SYMBOL_INTERFACE: 244 as IconId, // .symbol-interface (0xEB61 · commercial-oss)
  SYMBOL_KEYWORD: 245 as IconId, // .symbol-keyword (0xEB62 · commercial-oss)
  SYMBOL_MISC: 246 as IconId, // .symbol-misc (0xEB63 · commercial-oss)
  SYMBOL_OPERATOR: 247 as IconId, // .symbol-operator (0xEB64 · commercial-oss)
  SYMBOL_PROPERTY: 248 as IconId, // .symbol-property (0xEB65 · commercial-oss)
  SYMBOL_SNIPPET: 249 as IconId, // .symbol-snippet (0xEB66 · commercial-oss)
  TASKLIST: 250 as IconId, // .tasklist (0xEB67 · commercial-oss)
  TELESCOPE: 251 as IconId, // .telescope (0xEB68 · commercial-oss)
  TEXT_SIZE: 252 as IconId, // .text-size (0xEB69 · commercial-oss)
  THREE_BARS: 253 as IconId, // .three-bars (0xEB6A · commercial-oss)
  THUMBSDOWN: 254 as IconId, // .thumbsdown (0xEB6B · commercial-oss)
  THUMBSUP: 255 as IconId, // .thumbsup (0xEB6C · commercial-oss)
  TOOLS: 256 as IconId, // .tools (0xEB6D · commercial-oss)
  TRIANGLE_DOWN: 257 as IconId, // .triangle-down (0xEB6E · commercial-oss)
  TRIANGLE_LEFT: 258 as IconId, // .triangle-left (0xEB6F · commercial-oss)
  TRIANGLE_RIGHT: 259 as IconId, // .triangle-right (0xEB70 · commercial-oss)
  TRIANGLE_UP: 260 as IconId, // .triangle-up (0xEB71 · commercial-oss)
  UNFOLD: 261 as IconId, // .unfold (0xEB73 · commercial-oss)
  UNLOCK: 262 as IconId, // .unlock (0xEB74 · commercial-oss)
  UNMUTE: 263 as IconId, // .unmute (0xEB75 · commercial-oss)
  UNVERIFIED: 264 as IconId, // .unverified (0xEB76 · commercial-oss)
  VERIFIED: 265 as IconId, // .verified (0xEB77 · commercial-oss)
  VERSIONS: 266 as IconId, // .versions (0xEB78 · commercial-oss)
  VM_ACTIVE: 267 as IconId, // .vm-active (0xEB79 · commercial-oss)
  VM_OUTLINE: 268 as IconId, // .vm-outline (0xEB7A · commercial-oss)
  VM_RUNNING: 269 as IconId, // .vm-running (0xEB7B · commercial-oss)
  WATCH: 270 as IconId, // .watch (0xEB7C · commercial-oss)
  WHITESPACE: 271 as IconId, // .whitespace (0xEB7D · commercial-oss)
  WHOLE_WORD: 272 as IconId, // .whole-word (0xEB7E · commercial-oss)
  WINDOW: 273 as IconId, // .window (0xEB7F · commercial-oss)
  WORD_WRAP: 274 as IconId, // .word-wrap (0xEB80 · commercial-oss)
  ZOOM_IN: 275 as IconId, // .zoom-in (0xEB81 · commercial-oss)
  ZOOM_OUT: 276 as IconId, // .zoom-out (0xEB82 · commercial-oss)
  LIST_FILTER: 277 as IconId, // .list-filter (0xEB83 · commercial-oss)
  LIST_FLAT: 278 as IconId, // .list-flat (0xEB84 · commercial-oss)
  LIST_SELECTION: 279 as IconId, // .list-selection (0xEB85 · commercial-oss)
  LIST_TREE: 280 as IconId, // .list-tree (0xEB86 · commercial-oss)
  DEBUG_BREAKPOINT_FUNCTION_UNVERIFIED: 281 as IconId, // .debug-breakpoint-function-unverified (0xEB87 · commercial-oss)
  DEBUG_BREAKPOINT_FUNCTION: 282 as IconId, // .debug-breakpoint-function (0xEB88 · commercial-oss)
  DEBUG_STACKFRAME_ACTIVE: 283 as IconId, // .debug-stackframe-active (0xEB89 · commercial-oss)
  CIRCLE_SMALL_FILLED: 284 as IconId, // .circle-small-filled (0xEB8A · commercial-oss)
  DEBUG_STACKFRAME: 285 as IconId, // .debug-stackframe (0xEB8B · commercial-oss)
  DEBUG_BREAKPOINT_UNSUPPORTED: 286 as IconId, // .debug-breakpoint-unsupported (0xEB8C · commercial-oss)
  SYMBOL_STRING: 287 as IconId, // .symbol-string (0xEB8D · commercial-oss)
  DEBUG_REVERSE_CONTINUE: 288 as IconId, // .debug-reverse-continue (0xEB8E · commercial-oss)
  DEBUG_STEP_BACK: 289 as IconId, // .debug-step-back (0xEB8F · commercial-oss)
  DEBUG_RESTART_FRAME: 290 as IconId, // .debug-restart-frame (0xEB90 · commercial-oss)
  DEBUG_ALT: 291 as IconId, // .debug-alt (0xEB91 · commercial-oss)
  CALL_INCOMING: 292 as IconId, // .call-incoming (0xEB92 · commercial-oss)
  CALL_OUTGOING: 293 as IconId, // .call-outgoing (0xEB93 · commercial-oss)
  MENU: 294 as IconId, // .menu (0xEB94 · commercial-oss)
  EXPAND_ALL: 295 as IconId, // .expand-all (0xEB95 · commercial-oss)
  FEEDBACK: 296 as IconId, // .feedback (0xEB96 · commercial-oss)
  GROUP_BY_REF_TYPE: 297 as IconId, // .group-by-ref-type (0xEB97 · commercial-oss)
  UNGROUP_BY_REF_TYPE: 298 as IconId, // .ungroup-by-ref-type (0xEB98 · commercial-oss)
  ACCOUNT: 299 as IconId, // .account (0xEB99 · commercial-oss)
  BELL_DOT: 300 as IconId, // .bell-dot (0xEB9A · commercial-oss)
  DEBUG_CONSOLE: 301 as IconId, // .debug-console (0xEB9B · commercial-oss)
  LIBRARY: 302 as IconId, // .library (0xEB9C · commercial-oss)
  OUTPUT: 303 as IconId, // .output (0xEB9D · commercial-oss)
  RUN_ALL: 304 as IconId, // .run-all (0xEB9E · commercial-oss)
  SYNC_IGNORED: 305 as IconId, // .sync-ignored (0xEB9F · commercial-oss)
  PINNED: 306 as IconId, // .pinned (0xEBA0 · commercial-oss)
  SERVER_PROCESS: 307 as IconId, // .server-process (0xEBA2 · commercial-oss)
  SERVER_ENVIRONMENT: 308 as IconId, // .server-environment (0xEBA3 · commercial-oss)
  PASS: 309 as IconId, // .pass (0xEBA4 · commercial-oss)
  STOP_CIRCLE: 310 as IconId, // .stop-circle (0xEBA5 · commercial-oss)
  PLAY_CIRCLE: 311 as IconId, // .play-circle (0xEBA6 · commercial-oss)
  RECORD: 312 as IconId, // .record (0xEBA7 · commercial-oss)
  DEBUG_ALT_SMALL: 313 as IconId, // .debug-alt-small (0xEBA8 · commercial-oss)
  VM_CONNECT: 314 as IconId, // .vm-connect (0xEBA9 · commercial-oss)
  CLOUD: 315 as IconId, // .cloud (0xEBAA · commercial-oss)
  MERGE: 316 as IconId, // .merge (0xEBAB · commercial-oss)
  EXPORT: 317 as IconId, // .export (0xEBAC · commercial-oss)
  GRAPH_LEFT: 318 as IconId, // .graph-left (0xEBAD · commercial-oss)
  MAGNET: 319 as IconId, // .magnet (0xEBAE · commercial-oss)
  NOTEBOOK: 320 as IconId, // .notebook (0xEBAF · commercial-oss)
  REDO: 321 as IconId, // .redo (0xEBB0 · commercial-oss)
  CHECK_ALL: 322 as IconId, // .check-all (0xEBB1 · commercial-oss)
  PINNED_DIRTY: 323 as IconId, // .pinned-dirty (0xEBB2 · commercial-oss)
  PASS_FILLED: 324 as IconId, // .pass-filled (0xEBB3 · commercial-oss)
  CIRCLE_LARGE_FILLED: 325 as IconId, // .circle-large-filled (0xEBB4 · commercial-oss)
  CIRCLE_LARGE: 326 as IconId, // .circle-large (0xEBB5 · commercial-oss)
  COMBINE: 327 as IconId, // .combine (0xEBB6 · commercial-oss)
  TABLE: 328 as IconId, // .table (0xEBB7 · commercial-oss)
  VARIABLE_GROUP: 329 as IconId, // .variable-group (0xEBB8 · commercial-oss)
  TYPE_HIERARCHY: 330 as IconId, // .type-hierarchy (0xEBB9 · commercial-oss)
  TYPE_HIERARCHY_SUB: 331 as IconId, // .type-hierarchy-sub (0xEBBA · commercial-oss)
  TYPE_HIERARCHY_SUPER: 332 as IconId, // .type-hierarchy-super (0xEBBB · commercial-oss)
  GIT_PULL_REQUEST_CREATE: 333 as IconId, // .git-pull-request-create (0xEBBC · commercial-oss)
  RUN_ABOVE: 334 as IconId, // .run-above (0xEBBD · commercial-oss)
  RUN_BELOW: 335 as IconId, // .run-below (0xEBBE · commercial-oss)
  NOTEBOOK_TEMPLATE: 336 as IconId, // .notebook-template (0xEBBF · commercial-oss)
  DEBUG_RERUN: 337 as IconId, // .debug-rerun (0xEBC0 · commercial-oss)
  WORKSPACE_TRUSTED: 338 as IconId, // .workspace-trusted (0xEBC1 · commercial-oss)
  WORKSPACE_UNTRUSTED: 339 as IconId, // .workspace-untrusted (0xEBC2 · commercial-oss)
  WORKSPACE_UNKNOWN: 340 as IconId, // .workspace-unknown (0xEBC3 · commercial-oss)
  TERMINAL_CMD: 341 as IconId, // .terminal-cmd (0xEBC4 · commercial-oss)
  TERMINAL_DEBIAN: 342 as IconId, // .terminal-debian (0xEBC5 · commercial-oss)
  TERMINAL_LINUX: 343 as IconId, // .terminal-linux (0xEBC6 · commercial-oss)
  TERMINAL_POWERSHELL: 344 as IconId, // .terminal-powershell (0xEBC7 · commercial-oss)
  TERMINAL_TMUX: 345 as IconId, // .terminal-tmux (0xEBC8 · commercial-oss)
  TERMINAL_UBUNTU: 346 as IconId, // .terminal-ubuntu (0xEBC9 · commercial-oss)
  TERMINAL_BASH: 347 as IconId, // .terminal-bash (0xEBCA · commercial-oss)
  ARROW_SWAP: 348 as IconId, // .arrow-swap (0xEBCB · commercial-oss)
  COPY: 349 as IconId, // .copy (0xEBCC · commercial-oss)
  PERSON_ADD: 350 as IconId, // .person-add (0xEBCD · commercial-oss)
  FILTER_FILLED: 351 as IconId, // .filter-filled (0xEBCE · commercial-oss)
  WAND: 352 as IconId, // .wand (0xEBCF · commercial-oss)
  DEBUG_LINE_BY_LINE: 353 as IconId, // .debug-line-by-line (0xEBD0 · commercial-oss)
  INSPECT: 354 as IconId, // .inspect (0xEBD1 · commercial-oss)
  LAYERS: 355 as IconId, // .layers (0xEBD2 · commercial-oss)
  LAYERS_DOT: 356 as IconId, // .layers-dot (0xEBD3 · commercial-oss)
  LAYERS_ACTIVE: 357 as IconId, // .layers-active (0xEBD4 · commercial-oss)
  COMPASS: 358 as IconId, // .compass (0xEBD5 · commercial-oss)
  COMPASS_DOT: 359 as IconId, // .compass-dot (0xEBD6 · commercial-oss)
  COMPASS_ACTIVE: 360 as IconId, // .compass-active (0xEBD7 · commercial-oss)
  ISSUE_DRAFT: 361 as IconId, // .issue-draft (0xEBD9 · commercial-oss)
  GIT_PULL_REQUEST_CLOSED: 362 as IconId, // .git-pull-request-closed (0xEBDA · commercial-oss)
  GIT_PULL_REQUEST_DRAFT: 363 as IconId, // .git-pull-request-draft (0xEBDB · commercial-oss)
  DEBUG_ALL: 364 as IconId, // .debug-all (0xEBDC · commercial-oss)
  DEBUG_COVERAGE: 365 as IconId, // .debug-coverage (0xEBDD · commercial-oss)
  RUN_ERRORS: 366 as IconId, // .run-errors (0xEBDE · commercial-oss)
  FOLDER_LIBRARY: 367 as IconId, // .folder-library (0xEBDF · commercial-oss)
  DEBUG_CONTINUE_SMALL: 368 as IconId, // .debug-continue-small (0xEBE0 · commercial-oss)
  BEAKER_STOP: 369 as IconId, // .beaker-stop (0xEBE1 · commercial-oss)
  GRAPH_LINE: 370 as IconId, // .graph-line (0xEBE2 · commercial-oss)
  GRAPH_SCATTER: 371 as IconId, // .graph-scatter (0xEBE3 · commercial-oss)
  PIE_CHART: 372 as IconId, // .pie-chart (0xEBE4 · commercial-oss)
  BRACKET_DOT: 373 as IconId, // .bracket-dot (0xEBE5 · commercial-oss)
  BRACKET_ERROR: 374 as IconId, // .bracket-error (0xEBE6 · commercial-oss)
  LOCK_SMALL: 375 as IconId, // .lock-small (0xEBE7 · commercial-oss)
  VERIFIED_FILLED: 376 as IconId, // .verified-filled (0xEBE9 · commercial-oss)
  NEWLINE: 377 as IconId, // .newline (0xEBEA · commercial-oss)
  LAYOUT: 378 as IconId, // .layout (0xEBEB · commercial-oss)
  LAYOUT_ACTIVITYBAR_LEFT: 379 as IconId, // .layout-activitybar-left (0xEBEC · commercial-oss)
  LAYOUT_ACTIVITYBAR_RIGHT: 380 as IconId, // .layout-activitybar-right (0xEBED · commercial-oss)
  LAYOUT_PANEL_LEFT: 381 as IconId, // .layout-panel-left (0xEBEE · commercial-oss)
  LAYOUT_PANEL_CENTER: 382 as IconId, // .layout-panel-center (0xEBEF · commercial-oss)
  LAYOUT_PANEL_JUSTIFY: 383 as IconId, // .layout-panel-justify (0xEBF0 · commercial-oss)
  LAYOUT_PANEL_RIGHT: 384 as IconId, // .layout-panel-right (0xEBF1 · commercial-oss)
  LAYOUT_PANEL: 385 as IconId, // .layout-panel (0xEBF2 · commercial-oss)
  LAYOUT_SIDEBAR_LEFT: 386 as IconId, // .layout-sidebar-left (0xEBF3 · commercial-oss)
  LAYOUT_SIDEBAR_RIGHT: 387 as IconId, // .layout-sidebar-right (0xEBF4 · commercial-oss)
  LAYOUT_STATUSBAR: 388 as IconId, // .layout-statusbar (0xEBF5 · commercial-oss)
  LAYOUT_MENUBAR: 389 as IconId, // .layout-menubar (0xEBF6 · commercial-oss)
  LAYOUT_CENTERED: 390 as IconId, // .layout-centered (0xEBF7 · commercial-oss)
  TARGET: 391 as IconId, // .target (0xEBF8 · commercial-oss)
  INDENT: 392 as IconId, // .indent (0xEBF9 · commercial-oss)
  RECORD_SMALL: 393 as IconId, // .record-small (0xEBFA · commercial-oss)
  ERROR_SMALL: 394 as IconId, // .error-small (0xEBFB · commercial-oss)
  ARROW_CIRCLE_DOWN: 395 as IconId, // .arrow-circle-down (0xEBFC · commercial-oss)
  ARROW_CIRCLE_LEFT: 396 as IconId, // .arrow-circle-left (0xEBFD · commercial-oss)
  ARROW_CIRCLE_RIGHT: 397 as IconId, // .arrow-circle-right (0xEBFE · commercial-oss)
  ARROW_CIRCLE_UP: 398 as IconId, // .arrow-circle-up (0xEBFF · commercial-oss)
  LAYOUT_SIDEBAR_RIGHT_OFF: 399 as IconId, // .layout-sidebar-right-off (0xEC00 · commercial-oss)
  LAYOUT_PANEL_OFF: 400 as IconId, // .layout-panel-off (0xEC01 · commercial-oss)
  LAYOUT_SIDEBAR_LEFT_OFF: 401 as IconId, // .layout-sidebar-left-off (0xEC02 · commercial-oss)
  BLANK: 402 as IconId, // .blank (0xEC03 · commercial-oss)
  HEART_FILLED: 403 as IconId, // .heart-filled (0xEC04 · commercial-oss)
  MAP: 404 as IconId, // .map (0xEC05 · commercial-oss)
  MAP_FILLED: 405 as IconId, // .map-filled (0xEC06 · commercial-oss)
  CIRCLE_SMALL: 406 as IconId, // .circle-small (0xEC07 · commercial-oss)
  BELL_SLASH: 407 as IconId, // .bell-slash (0xEC08 · commercial-oss)
  BELL_SLASH_DOT: 408 as IconId, // .bell-slash-dot (0xEC09 · commercial-oss)
  COMMENT_UNRESOLVED: 409 as IconId, // .comment-unresolved (0xEC0A · commercial-oss)
  GIT_PULL_REQUEST_GO_TO_CHANGES: 410 as IconId, // .git-pull-request-go-to-changes (0xEC0B · commercial-oss)
  GIT_PULL_REQUEST_NEW_CHANGES: 411 as IconId, // .git-pull-request-new-changes (0xEC0C · commercial-oss)
  SEARCH_FUZZY: 412 as IconId, // .search-fuzzy (0xEC0D · commercial-oss)
  COMMENT_DRAFT: 413 as IconId, // .comment-draft (0xEC0E · commercial-oss)
  SEND: 414 as IconId, // .send (0xEC0F · commercial-oss)
  SPARKLE: 415 as IconId, // .sparkle (0xEC10 · commercial-oss)
  INSERT: 416 as IconId, // .insert (0xEC11 · commercial-oss)
  MIC: 417 as IconId, // .mic (0xEC12 · commercial-oss)
  THUMBSDOWN_FILLED: 418 as IconId, // .thumbsdown-filled (0xEC13 · commercial-oss)
  THUMBSUP_FILLED: 419 as IconId, // .thumbsup-filled (0xEC14 · commercial-oss)
  COFFEE: 420 as IconId, // .coffee (0xEC15 · commercial-oss)
  SNAKE: 421 as IconId, // .snake (0xEC16 · commercial-oss)
  GAME: 422 as IconId, // .game (0xEC17 · commercial-oss)
  VR: 423 as IconId, // .vr (0xEC18 · commercial-oss)
  CHIP: 424 as IconId, // .chip (0xEC19 · commercial-oss)
  PIANO: 425 as IconId, // .piano (0xEC1A · commercial-oss)
  MUSIC: 426 as IconId, // .music (0xEC1B · commercial-oss)
  MIC_FILLED: 427 as IconId, // .mic-filled (0xEC1C · commercial-oss)
  REPO_FETCH: 428 as IconId, // .repo-fetch (0xEC1D · commercial-oss)
  LIGHTBULB_SPARKLE: 429 as IconId, // .lightbulb-sparkle (0xEC1F · commercial-oss)
  ROBOT: 430 as IconId, // .robot (0xEC20 · commercial-oss)
  SPARKLE_FILLED: 431 as IconId, // .sparkle-filled (0xEC21 · commercial-oss)
  DIFF_MULTIPLE: 432 as IconId, // .diff-multiple (0xEC23 · commercial-oss)
  SURROUND_WITH: 433 as IconId, // .surround-with (0xEC24 · commercial-oss)
  SHARE: 434 as IconId, // .share (0xEC25 · commercial-oss)
  GIT_STASH: 435 as IconId, // .git-stash (0xEC26 · commercial-oss)
  GIT_STASH_APPLY: 436 as IconId, // .git-stash-apply (0xEC27 · commercial-oss)
  GIT_STASH_POP: 437 as IconId, // .git-stash-pop (0xEC28 · commercial-oss)
  CODE_OSS: 438 as IconId, // .code-oss (0xEC2B · commercial-oss)
  RUN_COVERAGE: 439 as IconId, // .run-coverage (0xEC2C · commercial-oss)
  RUN_ALL_COVERAGE: 440 as IconId, // .run-all-coverage (0xEC2D · commercial-oss)
  COVERAGE: 441 as IconId, // .coverage (0xEC2E · commercial-oss)
  MAP_VERTICAL: 442 as IconId, // .map-vertical (0xEC30 · commercial-oss)
  MAP_VERTICAL_FILLED: 443 as IconId, // .map-vertical-filled (0xEC31 · commercial-oss)
  GO_TO_SEARCH: 444 as IconId, // .go-to-search (0xEC32 · commercial-oss)
  PERCENTAGE: 445 as IconId, // .percentage (0xEC33 · commercial-oss)
  GIT_FETCH: 446 as IconId, // .git-fetch (0xF101 · commercial-oss)
  ADD_SMALL: 447 as IconId, // .add-small (0xED04 · commercial-oss)
  AGENT: 448 as IconId, // .agent (0xED05 · commercial-oss)
  ARROW_CIRCLE_UP_SPARKLE: 449 as IconId, // .arrow-circle-up-sparkle (0xED06 · commercial-oss)
  ASK: 450 as IconId, // .ask (0xED07 · commercial-oss)
  ATTACH: 451 as IconId, // .attach (0xED08 · commercial-oss)
  BUILD: 452 as IconId, // .build (0xED09 · commercial-oss)
  CHAT_EXPORT: 453 as IconId, // .chat-export (0xED0A · commercial-oss)
  CHAT_IMPORT: 454 as IconId, // .chat-import (0xED0B · commercial-oss)
  CHAT_SPARKLE: 455 as IconId, // .chat-sparkle (0xED0C · commercial-oss)
  CHAT_SPARKLE_ERROR: 456 as IconId, // .chat-sparkle-error (0xED0D · commercial-oss)
  CHAT_SPARKLE_WARNING: 457 as IconId, // .chat-sparkle-warning (0xED0E · commercial-oss)
  CLOCKFACE: 458 as IconId, // .clockface (0xED0F · commercial-oss)
  CLOSE_SMALL: 459 as IconId, // .close-small (0xED10 · commercial-oss)
  CLOUD_SMALL: 460 as IconId, // .cloud-small (0xED11 · commercial-oss)
  CODE_REVIEW: 461 as IconId, // .code-review (0xED12 · commercial-oss)
  COLLECTION: 462 as IconId, // .collection (0xED13 · commercial-oss)
  COLLECTION_SMALL: 463 as IconId, // .collection-small (0xED14 · commercial-oss)
  COMMENT_DISCUSSION_QUOTE: 464 as IconId, // .comment-discussion-quote (0xED15 · commercial-oss)
  COMMENT_DISCUSSION_SPARKLE: 465 as IconId, // .comment-discussion-sparkle (0xED16 · commercial-oss)
  COMPARE: 466 as IconId, // .compare (0xED17 · commercial-oss)
  CURSOR: 467 as IconId, // .cursor (0xED18 · commercial-oss)
  DEBUG_CONNECTED: 468 as IconId, // .debug-connected (0xED19 · commercial-oss)
  DEVELOPER_TOOLS: 469 as IconId, // .developer-tools (0xED1A · commercial-oss)
  DIFF_SINGLE: 470 as IconId, // .diff-single (0xED1B · commercial-oss)
  DOWNLOAD: 471 as IconId, // .download (0xED1C · commercial-oss)
  EDIT_CODE: 472 as IconId, // .edit-code (0xED1D · commercial-oss)
  EDIT_SESSION: 473 as IconId, // .edit-session (0xED1E · commercial-oss)
  EDIT_SPARKLE: 474 as IconId, // .edit-sparkle (0xED1F · commercial-oss)
  ERASER: 475 as IconId, // .eraser (0xED20 · commercial-oss)
  EXTENSIONS_LARGE: 476 as IconId, // .extensions-large (0xED21 · commercial-oss)
  FILE_TEXT: 477 as IconId, // .file-text (0xED22 · commercial-oss)
  FISH1_HAPPY: 478 as IconId, // .fish1-happy (0xED23 · commercial-oss)
  FISH1_NEUTRAL: 479 as IconId, // .fish1-neutral (0xED24 · commercial-oss)
  FISH1_SAD: 480 as IconId, // .fish1-sad (0xED25 · commercial-oss)
  FISH1_VERY_SAD: 481 as IconId, // .fish1-very-sad (0xED26 · commercial-oss)
  FISH2_HAPPY: 482 as IconId, // .fish2-happy (0xED27 · commercial-oss)
  FISH2_NEUTRAL: 483 as IconId, // .fish2-neutral (0xED28 · commercial-oss)
  FISH2_SAD: 484 as IconId, // .fish2-sad (0xED29 · commercial-oss)
  FISH2_VERY_SAD: 485 as IconId, // .fish2-very-sad (0xED2A · commercial-oss)
  FISH3_HAPPY: 486 as IconId, // .fish3-happy (0xED2B · commercial-oss)
  FISH3_NEUTRAL: 487 as IconId, // .fish3-neutral (0xED2C · commercial-oss)
  FISH3_SAD: 488 as IconId, // .fish3-sad (0xED2D · commercial-oss)
  FISH3_VERY_SAD: 489 as IconId, // .fish3-very-sad (0xED2E · commercial-oss)
  FISH4_HAPPY: 490 as IconId, // .fish4-happy (0xED2F · commercial-oss)
  FISH4_NEUTRAL: 491 as IconId, // .fish4-neutral (0xED30 · commercial-oss)
  FISH4_SAD: 492 as IconId, // .fish4-sad (0xED31 · commercial-oss)
  FISH4_VERY_SAD: 493 as IconId, // .fish4-very-sad (0xED32 · commercial-oss)
  FLAG: 494 as IconId, // .flag (0xED33 · commercial-oss)
  FORWARD: 495 as IconId, // .forward (0xED34 · commercial-oss)
  GIST: 496 as IconId, // .gist (0xED35 · commercial-oss)
  GIT_BRANCH: 497 as IconId, // .git-branch (0xED36 · commercial-oss)
  GIT_BRANCH_CHANGES: 498 as IconId, // .git-branch-changes (0xED37 · commercial-oss)
  GIT_BRANCH_CHECKOUT: 499 as IconId, // .git-branch-checkout (0xED38 · commercial-oss)
  GIT_BRANCH_CONFLICTS: 500 as IconId, // .git-branch-conflicts (0xED39 · commercial-oss)
  GIT_BRANCH_STAGED_CHANGES: 501 as IconId, // .git-branch-staged-changes (0xED3A · commercial-oss)
  GIT_PULL_REQUEST_COMMENT: 502 as IconId, // .git-pull-request-comment (0xED3B · commercial-oss)
  GIT_PULL_REQUEST_DONE: 503 as IconId, // .git-pull-request-done (0xED3C · commercial-oss)
  GIT_PULL_REQUEST_ERROR: 504 as IconId, // .git-pull-request-error (0xED3D · commercial-oss)
  GO_TO_EDITING_SESSION: 505 as IconId, // .go-to-editing-session (0xED3E · commercial-oss)
  GRIPPER_CORNER: 506 as IconId, // .gripper-corner (0xED3F · commercial-oss)
  IMPORTANT: 507 as IconId, // .important (0xED40 · commercial-oss)
  INDEX_ZERO: 508 as IconId, // .index-zero (0xED41 · commercial-oss)
  KEYBOARD_TAB: 509 as IconId, // .keyboard-tab (0xED42 · commercial-oss)
  KEYBOARD_TAB_ABOVE: 510 as IconId, // .keyboard-tab-above (0xED43 · commercial-oss)
  KEYBOARD_TAB_BELOW: 511 as IconId, // .keyboard-tab-below (0xED44 · commercial-oss)
  LAYOUT_DENSITY_COMPACT: 512 as IconId, // .layout-density-compact (0xED45 · commercial-oss)
  LAYOUT_DENSITY_DEFAULT: 513 as IconId, // .layout-density-default (0xED46 · commercial-oss)
  LAYOUT_PANEL_DOCK: 514 as IconId, // .layout-panel-dock (0xED47 · commercial-oss)
  LAYOUT_SIDEBAR_LEFT_DOCK: 515 as IconId, // .layout-sidebar-left-dock (0xED48 · commercial-oss)
  LAYOUT_SIDEBAR_RIGHT_DOCK: 516 as IconId, // .layout-sidebar-right-dock (0xED49 · commercial-oss)
  LIGHTBULB_EMPTY: 517 as IconId, // .lightbulb-empty (0xED4A · commercial-oss)
  MCP: 518 as IconId, // .mcp (0xED4B · commercial-oss)
  MERGE_INTO: 519 as IconId, // .merge-into (0xED4C · commercial-oss)
  METERED_CONNECTION: 520 as IconId, // .metered-connection (0xED4D · commercial-oss)
  MIC_DOWNLOAD: 521 as IconId, // .mic-download (0xED4E · commercial-oss)
  MIC_OFF: 522 as IconId, // .mic-off (0xED4F · commercial-oss)
  MICROSOFT: 523 as IconId, // .microsoft (0xED50 · commercial-oss)
  NEW_COLLECTION: 524 as IconId, // .new-collection (0xED51 · commercial-oss)
  NEW_SESSION: 525 as IconId, // .new-session (0xED52 · commercial-oss)
  OPEN_IN_PRODUCT: 526 as IconId, // .open-in-product (0xED53 · commercial-oss)
  OPEN_IN_WINDOW: 527 as IconId, // .open-in-window (0xED54 · commercial-oss)
  PERSON_VOICE: 528 as IconId, // .person-voice (0xED55 · commercial-oss)
  PERSON_VOICE_FILLED: 529 as IconId, // .person-voice-filled (0xED56 · commercial-oss)
  QUOTES: 530 as IconId, // .quotes (0xED57 · commercial-oss)
  REMOVE_SMALL: 531 as IconId, // .remove-small (0xED58 · commercial-oss)
  RENAME: 532 as IconId, // .rename (0xED59 · commercial-oss)
  REPO_PINNED: 533 as IconId, // .repo-pinned (0xED5A · commercial-oss)
  REPO_SELECTED: 534 as IconId, // .repo-selected (0xED5B · commercial-oss)
  REPORT_QUESTION: 535 as IconId, // .report-question (0xED5C · commercial-oss)
  RIGHT_PANEL_HIDE: 536 as IconId, // .right-panel-hide (0xED5D · commercial-oss)
  RIGHT_PANEL_SHOW: 537 as IconId, // .right-panel-show (0xED5E · commercial-oss)
  RUN_WITH_DEPS: 538 as IconId, // .run-with-deps (0xED5F · commercial-oss)
  SCREEN_CUT: 539 as IconId, // .screen-cut (0xED60 · commercial-oss)
  SEARCH_LARGE: 540 as IconId, // .search-large (0xED61 · commercial-oss)
  SEARCH_SPARKLE: 541 as IconId, // .search-sparkle (0xED62 · commercial-oss)
  SEND_TO_REMOTE_AGENT: 542 as IconId, // .send-to-remote-agent (0xED63 · commercial-oss)
  SESSION_IN_PROGRESS: 543 as IconId, // .session-in-progress (0xED64 · commercial-oss)
  SHARE_WINDOW: 544 as IconId, // .share-window (0xED65 · commercial-oss)
  SKIP: 545 as IconId, // .skip (0xED66 · commercial-oss)
  STRIKETHROUGH: 546 as IconId, // .strikethrough (0xED67 · commercial-oss)
  SYMBOL_METHOD_ARROW: 547 as IconId, // .symbol-method-arrow (0xED68 · commercial-oss)
  TERMINAL_GIT_BASH: 548 as IconId, // .terminal-git-bash (0xED69 · commercial-oss)
  TERMINAL_SECURE: 549 as IconId, // .terminal-secure (0xED6A · commercial-oss)
  THINKING: 550 as IconId, // .thinking (0xED6B · commercial-oss)
  TROPHY: 551 as IconId, // .trophy (0xED6C · commercial-oss)
  UNARCHIVE: 552 as IconId, // .unarchive (0xED6D · commercial-oss)
  UNPIN: 553 as IconId, // .unpin (0xED6E · commercial-oss)
  VM_PENDING: 554 as IconId, // .vm-pending (0xED6F · commercial-oss)
  VM_SMALL: 555 as IconId, // .vm-small (0xED70 · commercial-oss)
  VOICE_MODE: 556 as IconId, // .voice-mode (0xED71 · commercial-oss)
  VOICE_MODE_DOWNLOAD: 557 as IconId, // .voice-mode-download (0xED72 · commercial-oss)
  WINDOW_ACTIVE: 558 as IconId, // .window-active (0xED73 · commercial-oss)
  WORKTREE: 559 as IconId, // .worktree (0xED74 · commercial-oss)
  WORKTREE_SMALL: 560 as IconId, // .worktree-small (0xED75 · commercial-oss)
  ADD_COMPACT: 561 as IconId, // .add-compact (0xEE00 · commercial-oss)
  AGENT_COMPACT: 562 as IconId, // .agent-compact (0xEE01 · commercial-oss)
  ARROW_UP_COMPACT: 563 as IconId, // .arrow-up-compact (0xEE02 · commercial-oss)
  ASK_COMPACT: 564 as IconId, // .ask-compact (0xEE03 · commercial-oss)
  ATTACH_COMPACT: 565 as IconId, // .attach-compact (0xEE04 · commercial-oss)
  BEAKER_COMPACT: 566 as IconId, // .beaker-compact (0xEE05 · commercial-oss)
  BOOK_COMPACT: 567 as IconId, // .book-compact (0xEE06 · commercial-oss)
  CHECK_COMPACT: 568 as IconId, // .check-compact (0xEE07 · commercial-oss)
  CHECKLIST_COMPACT: 569 as IconId, // .checklist-compact (0xEE08 · commercial-oss)
  CHEVRON_DOWN_COMPACT: 570 as IconId, // .chevron-down-compact (0xEE09 · commercial-oss)
  CHEVRON_LEFT_COMPACT: 571 as IconId, // .chevron-left-compact (0xEE0A · commercial-oss)
  CHEVRON_RIGHT_COMPACT: 572 as IconId, // .chevron-right-compact (0xEE0B · commercial-oss)
  CHEVRON_UP_COMPACT: 573 as IconId, // .chevron-up-compact (0xEE0C · commercial-oss)
  CIRCLE_FILLED_COMPACT: 574 as IconId, // .circle-filled-compact (0xEE0D · commercial-oss)
  CIRCLE_SLASH_COMPACT: 575 as IconId, // .circle-slash-compact (0xEE0E · commercial-oss)
  CIRCLE_SMALL_FILLED_COMPACT: 576 as IconId, // .circle-small-filled-compact (0xEE0F · commercial-oss)
  CLOSE_COMPACT: 577 as IconId, // .close-compact (0xEE10 · commercial-oss)
  CLOUD_COMPACT: 578 as IconId, // .cloud-compact (0xEE11 · commercial-oss)
  CLOUD_DOWNLOAD_COMPACT: 579 as IconId, // .cloud-download-compact (0xEE12 · commercial-oss)
  CLOUD_UPLOAD_COMPACT: 580 as IconId, // .cloud-upload-compact (0xEE13 · commercial-oss)
  COLLAPSE_ALL_COMPACT: 581 as IconId, // .collapse-all-compact (0xEE14 · commercial-oss)
  COMMENT_COMPACT: 582 as IconId, // .comment-compact (0xEE15 · commercial-oss)
  COMMENT_UNRESOLVED_COMPACT: 583 as IconId, // .comment-unresolved-compact (0xEE16 · commercial-oss)
  DEBUG_CONNECTED_COMPACT: 584 as IconId, // .debug-connected-compact (0xEE17 · commercial-oss)
  DEBUG_DISCONNECT_COMPACT: 585 as IconId, // .debug-disconnect-compact (0xEE18 · commercial-oss)
  EDIT_COMPACT: 586 as IconId, // .edit-compact (0xEE19 · commercial-oss)
  ERROR_COMPACT: 587 as IconId, // .error-compact (0xEE1A · commercial-oss)
  FILE_MEDIA_COMPACT: 588 as IconId, // .file-media-compact (0xEE1B · commercial-oss)
  FOLDER_COMPACT: 589 as IconId, // .folder-compact (0xEE1C · commercial-oss)
  FOLDER_OPENED_COMPACT: 590 as IconId, // .folder-opened-compact (0xEE1D · commercial-oss)
  GEAR_COMPACT: 591 as IconId, // .gear-compact (0xEE1E · commercial-oss)
  GIT_BRANCH_COMPACT: 592 as IconId, // .git-branch-compact (0xEE1F · commercial-oss)
  IMPORTANT_COMPACT: 593 as IconId, // .important-compact (0xEE20 · commercial-oss)
  LIBRARY_COMPACT: 594 as IconId, // .library-compact (0xEE21 · commercial-oss)
  LIGHTBULB_COMPACT: 595 as IconId, // .lightbulb-compact (0xEE22 · commercial-oss)
  LOADING_COMPACT: 596 as IconId, // .loading-compact (0xEE23 · commercial-oss)
  MIC_COMPACT: 597 as IconId, // .mic-compact (0xEE24 · commercial-oss)
  MIC_DOWNLOAD_COMPACT: 598 as IconId, // .mic-download-compact (0xEE25 · commercial-oss)
  MIC_OFF_COMPACT: 599 as IconId, // .mic-off-compact (0xEE26 · commercial-oss)
  PASS_COMPACT: 600 as IconId, // .pass-compact (0xEE27 · commercial-oss)
  PASS_FILLED_COMPACT: 601 as IconId, // .pass-filled-compact (0xEE28 · commercial-oss)
  PERSON_VOICE_COMPACT: 602 as IconId, // .person-voice-compact (0xEE29 · commercial-oss)
  PERSON_VOICE_FILLED_COMPACT: 603 as IconId, // .person-voice-filled-compact (0xEE2A · commercial-oss)
  PROJECT_COMPACT: 604 as IconId, // .project-compact (0xEE2B · commercial-oss)
  RECORD_KEYS_COMPACT: 605 as IconId, // .record-keys-compact (0xEE2C · commercial-oss)
  REFRESH_COMPACT: 606 as IconId, // .refresh-compact (0xEE2D · commercial-oss)
  REMOTE_COMPACT: 607 as IconId, // .remote-compact (0xEE2E · commercial-oss)
  REPO_COMPACT: 608 as IconId, // .repo-compact (0xEE2F · commercial-oss)
  REPO_FORKED_COMPACT: 609 as IconId, // .repo-forked-compact (0xEE30 · commercial-oss)
  ROCKET_COMPACT: 610 as IconId, // .rocket-compact (0xEE31 · commercial-oss)
  RUN_COMPACT: 611 as IconId, // .run-compact (0xEE32 · commercial-oss)
  SEARCH_COMPACT: 612 as IconId, // .search-compact (0xEE33 · commercial-oss)
  SESSION_IN_PROGRESS_COMPACT: 613 as IconId, // .session-in-progress-compact (0xEE34 · commercial-oss)
  SETTINGS_COMPACT: 614 as IconId, // .settings-compact (0xEE35 · commercial-oss)
  SHIELD_COMPACT: 615 as IconId, // .shield-compact (0xEE36 · commercial-oss)
  SPARKLE_COMPACT: 616 as IconId, // .sparkle-compact (0xEE37 · commercial-oss)
  SYMBOL_COLOR_COMPACT: 617 as IconId, // .symbol-color-compact (0xEE38 · commercial-oss)
  SYNC_COMPACT: 618 as IconId, // .sync-compact (0xEE39 · commercial-oss)
  TERMINAL_COMPACT: 619 as IconId, // .terminal-compact (0xEE3A · commercial-oss)
  VM_COMPACT: 620 as IconId, // .vm-compact (0xEE3B · commercial-oss)
  VOICE_MODE_COMPACT: 621 as IconId, // .voice-mode-compact (0xEE3C · commercial-oss)
  VOICE_MODE_DOWNLOAD_COMPACT: 622 as IconId, // .voice-mode-download-compact (0xEE3D · commercial-oss)
  WARNING_COMPACT: 623 as IconId, // .warning-compact (0xEE3E · commercial-oss)
  WINDOW_COMPACT: 624 as IconId, // .window-compact (0xEE3F · commercial-oss)
  WORKTREE_COMPACT: 625 as IconId, // .worktree-compact (0xEE40 · commercial-oss)
  MARVELL: 626 as IconId, // .marvell (0xF600 · internal-marvell)
  MARVELL_ODSP: 627 as IconId, // .marvell-odsp (0xF601 · internal-marvell)
  MARVELL_ARA: 628 as IconId, // .marvell-ara (0xF602 · internal-marvell)
  MARVELL_NOVA: 629 as IconId, // .marvell-nova (0xF603 · internal-marvell)
  MARVELL_SPICA: 630 as IconId, // .marvell-spica (0xF604 · internal-marvell)
  MARVELL_ORION: 631 as IconId, // .marvell-orion (0xF605 · internal-marvell)
  MARVELL_AQUILA: 632 as IconId, // .marvell-aquila (0xF606 · internal-marvell)
  MARVELL_COLORZ: 633 as IconId, // .marvell-colorz (0xF607 · internal-marvell)
  MARVELL_ALASKA_PHY: 634 as IconId, // .marvell-alaska-phy (0xF608 · internal-marvell)
  MARVELL_ALASKA_AEC: 635 as IconId, // .marvell-alaska-aec (0xF609 · internal-marvell)
  MARVELL_ALASKA_PCIE: 636 as IconId, // .marvell-alaska-pcie (0xF60A · internal-marvell)
  MARVELL_TERALYNX: 637 as IconId, // .marvell-teralynx (0xF60B · internal-marvell)
  MARVELL_STRUCTERA: 638 as IconId, // .marvell-structera (0xF60C · internal-marvell)
  MARVELL_OCTEON: 639 as IconId, // .marvell-octeon (0xF60D · internal-marvell)
  MARVELL_SIPHO_3D: 640 as IconId, // .marvell-sipho-3d (0xF60E · internal-marvell)
  MARVELL_CUSTOM_XPU: 641 as IconId, // .marvell-custom-xpu (0xF60F · internal-marvell)
  MARVELL_CPC: 642 as IconId, // .marvell-cpc (0xF610 · internal-marvell)
  INPHI_HERITAGE: 643 as IconId, // .inphi-heritage (0xF611 · internal-marvell)
  EYE_NRZ: 644 as IconId, // .eye-nrz (0xF612 · internal-marvell)
  EYE_PAM4: 645 as IconId, // .eye-pam4 (0xF613 · internal-marvell)
  EYE_PAM6: 646 as IconId, // .eye-pam6 (0xF614 · internal-marvell)
  EYE_PAM8: 647 as IconId, // .eye-pam8 (0xF615 · internal-marvell)
  WAVEFORM_NRZ: 648 as IconId, // .waveform-nrz (0xF616 · internal-marvell)
  WAVEFORM_PAM4: 649 as IconId, // .waveform-pam4 (0xF617 · internal-marvell)
  WAVEFORM_PAM6: 650 as IconId, // .waveform-pam6 (0xF618 · internal-marvell)
  CONSTELLATION_16QAM: 651 as IconId, // .constellation-16qam (0xF619 · internal-marvell)
  GEARBOX_NRZ_PAM4: 652 as IconId, // .gearbox-nrz-pam4 (0xF61A · internal-marvell)
  GRAY_CODE_MAPPER: 653 as IconId, // .gray-code-mapper (0xF61B · internal-marvell)
  RLM_LINEARITY: 654 as IconId, // .rlm-linearity (0xF61C · internal-marvell)
  TDECQ_EYE_MASK: 655 as IconId, // .tdecq-eye-mask (0xF61D · internal-marvell)
  BATHTUB_BER: 656 as IconId, // .bathtub-ber (0xF61E · internal-marvell)
  BER_WATERFALL: 657 as IconId, // .ber-waterfall (0xF61F · internal-marvell)
  NYQUIST_INSERTION_LOSS: 658 as IconId, // .nyquist-insertion-loss (0xF620 · internal-marvell)
  JITTER_HISTOGRAM: 659 as IconId, // .jitter-histogram (0xF621 · internal-marvell)
  SERDES_DIFF_PAIR: 660 as IconId, // .serdes-diff-pair (0xF622 · internal-marvell)
  SNR_MARGIN_GAUGE: 661 as IconId, // .snr-margin-gauge (0xF623 · internal-marvell)
  DSP_ADC_SAR: 662 as IconId, // .dsp-adc-sar (0xF624 · internal-marvell)
  DSP_DAC_TX: 663 as IconId, // .dsp-dac-tx (0xF625 · internal-marvell)
  DSP_CTLE: 664 as IconId, // .dsp-ctle (0xF626 · internal-marvell)
  DSP_FFE_TAPS: 665 as IconId, // .dsp-ffe-taps (0xF627 · internal-marvell)
  DSP_DFE_LOOP: 666 as IconId, // .dsp-dfe-loop (0xF628 · internal-marvell)
  DSP_MLSD_TRELLIS: 667 as IconId, // .dsp-mlsd-trellis (0xF629 · internal-marvell)
  DSP_CDR_PLL: 668 as IconId, // .dsp-cdr-pll (0xF62A · internal-marvell)
  FEC_CONCATENATED: 669 as IconId, // .fec-concatenated (0xF62B · internal-marvell)
  FEC_SYNDROME_BIN: 670 as IconId, // .fec-syndrome-bin (0xF62C · internal-marvell)
  XBAR_8X8: 671 as IconId, // .xbar-8x8 (0xF62D · internal-marvell)
  PRBS_GENERATOR: 672 as IconId, // .prbs-generator (0xF62E · internal-marvell)
  LOOPBACK_HOST_LINE: 673 as IconId, // .loopback-host-line (0xF62F · internal-marvell)
  AN_LT_HANDSHAKE: 674 as IconId, // .an-lt-handshake (0xF630 · internal-marvell)
  RETIMER_CLOCK_CLEAN: 675 as IconId, // .retimer-clock-clean (0xF631 · internal-marvell)
  PTP_1588_SYNC: 676 as IconId, // .ptp-1588-sync (0xF632 · internal-marvell)
  MACSEC_LINE_CRYPTO: 677 as IconId, // .macsec-line-crypto (0xF633 · internal-marvell)
  REFLECTION_CANCELLER: 678 as IconId, // .reflection-canceller (0xF634 · internal-marvell)
  CMIS_I2C_TELEMETRY: 679 as IconId, // .cmis-i2c-telemetry (0xF635 · internal-marvell)
  TIA_AMPLIFIER: 680 as IconId, // .tia-amplifier (0xF636 · internal-marvell)
  LASER_MODULATOR_DRIVER: 681 as IconId, // .laser-modulator-driver (0xF637 · internal-marvell)
  CW_LASER_SOURCE: 682 as IconId, // .cw-laser-source (0xF638 · internal-marvell)
  MZM_RING_MODULATOR: 683 as IconId, // .mzm-ring-modulator (0xF639 · internal-marvell)
  PD_PHOTODIODE_ARRAY: 684 as IconId, // .pd-photodiode-array (0xF63A · internal-marvell)
  WDM_8LAMBDA_MUX: 685 as IconId, // .wdm-8lambda-mux (0xF63B · internal-marvell)
  OSFP_1600G_MODULE: 686 as IconId, // .osfp-1600g-module (0xF63C · internal-marvell)
  QSFP_DD_MODULE: 687 as IconId, // .qsfp-dd-module (0xF63D · internal-marvell)
  LPO_LINEAR_OPTICS: 688 as IconId, // .lpo-linear-optics (0xF63E · internal-marvell)
  TRO_LRO_OPTICS: 689 as IconId, // .tro-lro-optics (0xF63F · internal-marvell)
  CPO_COPACKAGED_OPTICS: 690 as IconId, // .cpo-copackaged-optics (0xF640 · internal-marvell)
  NPO_NEAR_PACKAGED: 691 as IconId, // .npo-near-packaged (0xF641 · internal-marvell)
  AEC_ACTIVE_CABLE: 692 as IconId, // .aec-active-cable (0xF642 · internal-marvell)
  DAC_BACKPLANE_TRACE: 693 as IconId, // .dac-backplane-trace (0xF643 · internal-marvell)
  UALINK_SCALEUP_MESH: 694 as IconId, // .ualink-scaleup-mesh (0xF644 · internal-marvell)
  PCIE_RETIMER_LANE: 695 as IconId, // .pcie-retimer-lane (0xF645 · internal-marvell)
  CXL_MEMORY_POOL: 696 as IconId, // .cxl-memory-pool (0xF646 · internal-marvell)
  ROCE_IB_XDR_FABRIC: 697 as IconId, // .roce-ib-xdr-fabric (0xF647 · internal-marvell)
  DAG_PIPELINE: 698 as IconId, // .dag-pipeline (0xF10C · commercial-oss)
  SWIMLANE_BOARD: 699 as IconId, // .swimlane-board (0xF10D · commercial-oss)
  PETRI_TOKEN: 700 as IconId, // .petri-token (0xF10E · commercial-oss)
  BIPARTITE_BRIDGE: 701 as IconId, // .bipartite-bridge (0xF10F · commercial-oss)
  PEN_TOOL: 702 as IconId, // .pen-tool (0xF110 · commercial-oss)
  BEZIER_CURVE: 703 as IconId, // .bezier-curve (0xF111 · commercial-oss)
  PEN_TOOL_PLUS: 704 as IconId, // .pen-tool-plus (0xF112 · commercial-oss)
  PEN_TOOL_MINUS: 705 as IconId, // .pen-tool-minus (0xF113 · commercial-oss)
  LASSO: 706 as IconId, // .lasso (0xF114 · commercial-oss)
  POLYGON_LASSO: 707 as IconId, // .polygon-lasso (0xF115 · commercial-oss)
  MAGIC_WAND: 708 as IconId, // .magic-wand (0xF116 · commercial-oss)
  PIPETTE: 709 as IconId, // .pipette (0xF117 · commercial-oss)
  BRUSH: 710 as IconId, // .brush (0xF118 · commercial-oss)
  SPRAY_CAN: 711 as IconId, // .spray-can (0xF119 · commercial-oss)
  STAMP: 712 as IconId, // .stamp (0xF11A · commercial-oss)
  BANDAGE: 713 as IconId, // .bandage (0xF11B · commercial-oss)
  PAINT_BUCKET: 714 as IconId, // .paint-bucket (0xF11C · commercial-oss)
  GRADIENT: 715 as IconId, // .gradient (0xF11D · commercial-oss)
  CROP: 716 as IconId, // .crop (0xF11E · commercial-oss)
  SLICE: 717 as IconId, // .slice (0xF11F · commercial-oss)
  SCISSORS: 718 as IconId, // .scissors (0xF120 · commercial-oss)
  ARTBOARD: 719 as IconId, // .artboard (0xF121 · commercial-oss)
  GRID_DOTS: 720 as IconId, // .grid-dots (0xF122 · commercial-oss)
  CROSSHAIR: 721 as IconId, // .crosshair (0xF123 · commercial-oss)
  PERSPECTIVE: 722 as IconId, // .perspective (0xF124 · commercial-oss)
  BLEND: 723 as IconId, // .blend (0xF125 · commercial-oss)
  BORDER_RADIUS: 724 as IconId, // .border-radius (0xF126 · commercial-oss)
  LINE_WEIGHT: 725 as IconId, // .line-weight (0xF127 · commercial-oss)
  ALIGN_START_VERTICAL: 726 as IconId, // .align-start-vertical (0xF128 · commercial-oss)
  ALIGN_CENTER_VERTICAL: 727 as IconId, // .align-center-vertical (0xF129 · commercial-oss)
  ALIGN_END_VERTICAL: 728 as IconId, // .align-end-vertical (0xF12A · commercial-oss)
  ALIGN_START_HORIZONTAL: 729 as IconId, // .align-start-horizontal (0xF12B · commercial-oss)
  ALIGN_CENTER_HORIZONTAL: 730 as IconId, // .align-center-horizontal (0xF12C · commercial-oss)
  ALIGN_END_HORIZONTAL: 731 as IconId, // .align-end-horizontal (0xF12D · commercial-oss)
  ALIGN_HORIZONTAL_SPACE_AROUND: 732 as IconId, // .align-horizontal-space-around (0xF12E · commercial-oss)
  ALIGN_VERTICAL_SPACE_AROUND: 733 as IconId, // .align-vertical-space-around (0xF12F · commercial-oss)
  SQUARES_UNITE: 734 as IconId, // .squares-unite (0xF130 · commercial-oss)
  SQUARES_SUBTRACT: 735 as IconId, // .squares-subtract (0xF131 · commercial-oss)
  SQUARES_INTERSECT: 736 as IconId, // .squares-intersect (0xF132 · commercial-oss)
  SQUARES_EXCLUDE: 737 as IconId, // .squares-exclude (0xF133 · commercial-oss)
  SQUARES_DIVIDE: 738 as IconId, // .squares-divide (0xF134 · commercial-oss)
  FLIP_HORIZONTAL: 739 as IconId, // .flip-horizontal (0xF135 · commercial-oss)
  FLIP_VERTICAL: 740 as IconId, // .flip-vertical (0xF136 · commercial-oss)
  ROTATE_CW: 741 as IconId, // .rotate-cw (0xF137 · commercial-oss)
  ROTATE_CCW: 742 as IconId, // .rotate-ccw (0xF138 · commercial-oss)
  SCALING: 743 as IconId, // .scaling (0xF139 · commercial-oss)
  SKEW_X: 744 as IconId, // .skew-x (0xF13A · commercial-oss)
  LAYOUT_LIST: 745 as IconId, // .layout-list (0xF13B · commercial-oss)
  CUBE: 746 as IconId, // .cube (0xF13C · commercial-oss)
  AXIS_3D: 747 as IconId, // .axis-3d (0xF13D · commercial-oss)
  ORBIT: 748 as IconId, // .orbit (0xF13E · commercial-oss)
  ORTHOGRAPHIC: 749 as IconId, // .orthographic (0xF13F · commercial-oss)
  EXTRUDE_FACE: 750 as IconId, // .extrude-face (0xF140 · commercial-oss)
  FILLET: 751 as IconId, // .fillet (0xF141 · commercial-oss)
  REVOLVE: 752 as IconId, // .revolve (0xF142 · commercial-oss)
  BOOLEAN_3D: 753 as IconId, // .boolean-3d (0xF143 · commercial-oss)
  UV_UNWRAP: 754 as IconId, // .uv-unwrap (0xF144 · commercial-oss)
  BONE: 755 as IconId, // .bone (0xF145 · commercial-oss)
  VERTEX_SNAP: 756 as IconId, // .vertex-snap (0xF146 · commercial-oss)
  EDGE_LOOP: 757 as IconId, // .edge-loop (0xF147 · commercial-oss)
  FACE_NORMALS: 758 as IconId, // .face-normals (0xF148 · commercial-oss)
  VOXELS: 759 as IconId, // .voxels (0xF149 · commercial-oss)
  POINT_CLOUD: 760 as IconId, // .point-cloud (0xF14A · commercial-oss)
  SPHERE: 761 as IconId, // .sphere (0xF14B · commercial-oss)
  HEMISPHERE: 762 as IconId, // .hemisphere (0xF14C · commercial-oss)
  FRUSTUM: 763 as IconId, // .frustum (0xF14D · commercial-oss)
  SLIDERS_VERTICAL: 764 as IconId, // .sliders-vertical (0xF14E · commercial-oss)
  DIALPAD: 765 as IconId, // .dialpad (0xF14F · commercial-oss)
  AUDIO_WAVEFORM: 766 as IconId, // .audio-waveform (0xF150 · commercial-oss)
  KEYBOARD_MUSIC: 767 as IconId, // .keyboard-music (0xF151 · commercial-oss)
  METRONOME: 768 as IconId, // .metronome (0xF152 · commercial-oss)
  AUDIO_LINES: 769 as IconId, // .audio-lines (0xF153 · commercial-oss)
  WAVE_SINE: 770 as IconId, // .wave-sine (0xF154 · commercial-oss)
  LOGIC_EDGE_RISE: 771 as IconId, // .logic-edge-rise (0xF155 · commercial-oss)
  LOGIC_EDGE_FALL: 772 as IconId, // .logic-edge-fall (0xF156 · commercial-oss)
  BUS_BUNDLE: 773 as IconId, // .bus-bundle (0xF157 · commercial-oss)
  WAVE_SQUARE: 774 as IconId, // .wave-square (0xF158 · commercial-oss)
  TRIGGER_THRESHOLD: 775 as IconId, // .trigger-threshold (0xF159 · commercial-oss)
  PLAYHEAD: 776 as IconId, // .playhead (0xF15A · commercial-oss)
  KEYFRAME: 777 as IconId, // .keyframe (0xF15B · commercial-oss)
  EASE_IN_OUT: 778 as IconId, // .ease-in-out (0xF15C · commercial-oss)
  SCISSORS_LINE_DASHED: 779 as IconId, // .scissors-line-dashed (0xF15D · commercial-oss)
  RIPPLE_TRIM: 780 as IconId, // .ripple-trim (0xF15E · commercial-oss)
  TIMECODE: 781 as IconId, // .timecode (0xF15F · commercial-oss)
  LOOP_REGION: 782 as IconId, // .loop-region (0xF160 · commercial-oss)
  HEADPHONES: 783 as IconId, // .headphones (0xF161 · commercial-oss)
  HEADING_1: 784 as IconId, // .heading-1 (0xF162 · commercial-oss)
  HEADING_2: 785 as IconId, // .heading-2 (0xF163 · commercial-oss)
  HEADING_3: 786 as IconId, // .heading-3 (0xF164 · commercial-oss)
  UNDERLINE: 787 as IconId, // .underline (0xF165 · commercial-oss)
  SUBSCRIPT: 788 as IconId, // .subscript (0xF166 · commercial-oss)
  SUPERSCRIPT: 789 as IconId, // .superscript (0xF167 · commercial-oss)
  PILCROW: 790 as IconId, // .pilcrow (0xF168 · commercial-oss)
  ALIGN_LEFT: 791 as IconId, // .align-left (0xF169 · commercial-oss)
  ALIGN_CENTER: 792 as IconId, // .align-center (0xF16A · commercial-oss)
  ALIGN_RIGHT: 793 as IconId, // .align-right (0xF16B · commercial-oss)
  ALIGN_JUSTIFY: 794 as IconId, // .align-justify (0xF16C · commercial-oss)
  TEXT_QUOTE: 795 as IconId, // .text-quote (0xF16D · commercial-oss)
  CALLOUT: 796 as IconId, // .callout (0xF16E · commercial-oss)
  SLASH: 797 as IconId, // .slash (0xF16F · commercial-oss)
  LIST_COLLAPSE: 798 as IconId, // .list-collapse (0xF170 · commercial-oss)
  ROW_INSERT_BOTTOM: 799 as IconId, // .row-insert-bottom (0xF171 · commercial-oss)
  COLUMN_INSERT_RIGHT: 800 as IconId, // .column-insert-right (0xF172 · commercial-oss)
  MERGE_CELLS_HORIZONTAL: 801 as IconId, // .merge-cells-horizontal (0xF173 · commercial-oss)
  SIGMA: 802 as IconId, // .sigma (0xF174 · commercial-oss)
  ASTERISK: 803 as IconId, // .asterisk (0xF175 · commercial-oss)
  KEY_ROUND: 804 as IconId, // .key-round (0xF176 · commercial-oss)
  FINGERPRINT: 805 as IconId, // .fingerprint (0xF177 · commercial-oss)
  SHIELD_CHECK: 806 as IconId, // .shield-check (0xF178 · commercial-oss)
  API_GATEWAY: 807 as IconId, // .api-gateway (0xF179 · commercial-oss)
  WEBHOOK: 808 as IconId, // .webhook (0xF17A · commercial-oss)
  GPU: 809 as IconId, // .gpu (0xF17C · commercial-oss)
  MEMORY_STICK: 810 as IconId, // .memory-stick (0xF17D · commercial-oss)
  HARD_DRIVE: 811 as IconId, // .hard-drive (0xF17E · commercial-oss)
  CONTAINER: 812 as IconId, // .container (0xF17F · commercial-oss)
  BOXES: 813 as IconId, // .boxes (0xF180 · commercial-oss)
  NETWORK: 814 as IconId, // .network (0xF181 · commercial-oss)
  BRICK_WALL: 815 as IconId, // .brick-wall (0xF182 · commercial-oss)
  QR_CODE: 816 as IconId, // .qr-code (0xF183 · commercial-oss)
  BARCODE: 817 as IconId, // .barcode (0xF184 · commercial-oss)
  NFC: 818 as IconId, // .nfc (0xF185 · commercial-oss)
  WIFI: 819 as IconId, // .wifi (0xF186 · commercial-oss)
  BATTERY_CHARGING: 820 as IconId, // .battery-charging (0xF188 · commercial-oss)
  SUN: 821 as IconId, // .sun (0xF189 · commercial-oss)
  MOON: 822 as IconId, // .moon (0xF18A · commercial-oss)
  CHART_CANDLESTICK: 823 as IconId, // .chart-candlestick (0xF18B · commercial-oss)
  CHART_AREA: 824 as IconId, // .chart-area (0xF18C · commercial-oss)
  RADAR: 825 as IconId, // .radar (0xF18D · commercial-oss)
  GAUGE: 826 as IconId, // .gauge (0xF18F · commercial-oss)
  TOGGLE_RIGHT: 827 as IconId, // .toggle-right (0xF190 · commercial-oss)
  TOGGLE_LEFT: 828 as IconId, // .toggle-left (0xF191 · commercial-oss)
  SEGMENTED_CONTROL: 829 as IconId, // .segmented-control (0xF192 · commercial-oss)
  BREADCRUMBS: 830 as IconId, // .breadcrumbs (0xF193 · commercial-oss)
  KANBAN: 831 as IconId, // .kanban (0xF194 · commercial-oss)
  CHART_GANTT: 832 as IconId, // .chart-gantt (0xF195 · commercial-oss)
  MIND_MAP: 833 as IconId, // .mind-map (0xF196 · commercial-oss)
  COMMAND: 834 as IconId, // .command (0xF197 · commercial-oss)
  OPTION: 835 as IconId, // .option (0xF198 · commercial-oss)
  ARROW_BIG_UP: 836 as IconId, // .arrow-big-up (0xF199 · commercial-oss)
  MOUSE_POINTER_CLICK: 837 as IconId, // .mouse-pointer-click (0xF19A · commercial-oss)
  HAND: 838 as IconId, // .hand (0xF19B · commercial-oss)
  PUSHPIN: 839 as IconId, // .pushpin (0xF19C · commercial-oss)
  SPARKLES: 840 as IconId, // .sparkles (0xF19D · commercial-oss)
  RECEIPT: 841 as IconId, // .receipt (0xF19E · commercial-oss)
  WALLET: 842 as IconId, // .wallet (0xF19F · commercial-oss)
  WAND_SPARKLES: 843 as IconId, // .wand-sparkles (0xF1A0 · commercial-oss)
  PANEL_BOTTOM_OPEN: 844 as IconId, // .panel-bottom-open (0xF1A1 · commercial-oss)
  PANEL_BOTTOM_CLOSE: 845 as IconId, // .panel-bottom-close (0xF1A2 · commercial-oss)
  PICTURE_IN_PICTURE_2: 846 as IconId, // .picture-in-picture-2 (0xF1A3 · commercial-oss)
  UPLOAD: 847 as IconId, // .upload (0xF1A4 · commercial-oss)
  BOX_SELECT: 848 as IconId, // .box-select (0xF1A5 · commercial-oss)
  SQUARE_TERMINAL: 849 as IconId, // .square-terminal (0xF1A6 · commercial-oss)
  COMPONENT_1: 850 as IconId, // .component-1 (0xF400 · commercial-oss)
  COMPONENT_2: 851 as IconId, // .component-2 (0xF401 · commercial-oss)
  COMPONENT_INSTANCE: 852 as IconId, // .component-instance (0xF402 · commercial-oss)
  COMPONENT_BOOLEAN: 853 as IconId, // .component-boolean (0xF403 · commercial-oss)
  COMPONENT_PLACEHOLDER: 854 as IconId, // .component-placeholder (0xF404 · commercial-oss)
  TOKENS: 855 as IconId, // .tokens (0xF405 · commercial-oss)
  DIMENSIONS: 856 as IconId, // .dimensions (0xF406 · commercial-oss)
  ASPECT_RATIO: 857 as IconId, // .aspect-ratio (0xF407 · commercial-oss)
  MARGIN: 858 as IconId, // .margin (0xF408 · commercial-oss)
  PADDING: 859 as IconId, // .padding (0xF409 · commercial-oss)
  BORDER_ALL: 860 as IconId, // .border-all (0xF40A · commercial-oss)
  BORDER_SPLIT: 861 as IconId, // .border-split (0xF40B · commercial-oss)
  BORDER_DASHED: 862 as IconId, // .border-dashed (0xF40C · commercial-oss)
  BORDER_DOTTED: 863 as IconId, // .border-dotted (0xF40D · commercial-oss)
  CORNERS: 864 as IconId, // .corners (0xF40E · commercial-oss)
  SECTION: 865 as IconId, // .section (0xF40F · commercial-oss)
  VIEW_GRID: 866 as IconId, // .view-grid (0xF410 · commercial-oss)
  VIEW_VERTICAL: 867 as IconId, // .view-vertical (0xF411 · commercial-oss)
  VIEW_HORIZONTAL: 868 as IconId, // .view-horizontal (0xF412 · commercial-oss)
  MIXER_HORIZONTAL: 869 as IconId, // .mixer-horizontal (0xF413 · commercial-oss)
  MASK_ON: 870 as IconId, // .mask-on (0xF414 · commercial-oss)
  MASK_OFF: 871 as IconId, // .mask-off (0xF415 · commercial-oss)
  SHADOW: 872 as IconId, // .shadow (0xF416 · commercial-oss)
  SHADOW_INNER: 873 as IconId, // .shadow-inner (0xF417 · commercial-oss)
  OPACITY: 874 as IconId, // .opacity (0xF418 · commercial-oss)
  BLENDING_MODE: 875 as IconId, // .blending-mode (0xF419 · commercial-oss)
  LETTER_CASE_CAPITALIZE: 876 as IconId, // .letter-case-capitalize (0xF41A · commercial-oss)
  LINE_HEIGHT: 877 as IconId, // .line-height (0xF41B · commercial-oss)
  ADJUSTMENTS_HORIZONTAL: 878 as IconId, // .adjustments-horizontal (0xF41C · commercial-oss)
  ACADEMIC_CAP: 879 as IconId, // .academic-cap (0xF41D · commercial-oss)
  ARCHIVE_BOX_ARROW_DOWN: 880 as IconId, // .archive-box-arrow-down (0xF41E · commercial-oss)
  ARROWS_POINTING_OUT: 881 as IconId, // .arrows-pointing-out (0xF41F · commercial-oss)
  ARROWS_POINTING_IN: 882 as IconId, // .arrows-pointing-in (0xF420 · commercial-oss)
  ARROWS_RIGHT_LEFT: 883 as IconId, // .arrows-right-left (0xF421 · commercial-oss)
  ARROWS_UP_DOWN: 884 as IconId, // .arrows-up-down (0xF422 · commercial-oss)
  BACKSPACE: 885 as IconId, // .backspace (0xF423 · commercial-oss)
  BANKNOTES: 886 as IconId, // .banknotes (0xF424 · commercial-oss)
  BARS_ARROW_DOWN: 887 as IconId, // .bars-arrow-down (0xF425 · commercial-oss)
  BARS_ARROW_UP: 888 as IconId, // .bars-arrow-up (0xF426 · commercial-oss)
  BOLT_SLASH: 889 as IconId, // .bolt-slash (0xF427 · commercial-oss)
  BUILDING_LIBRARY: 890 as IconId, // .building-library (0xF428 · commercial-oss)
  BUILDING_OFFICE_2: 891 as IconId, // .building-office-2 (0xF429 · commercial-oss)
  CHART_BAR_SQUARE: 892 as IconId, // .chart-bar-square (0xF42A · commercial-oss)
  CLIPBOARD_DOCUMENT_CHECK: 893 as IconId, // .clipboard-document-check (0xF42B · commercial-oss)
  CLIPBOARD_DOCUMENT_LIST: 894 as IconId, // .clipboard-document-list (0xF42C · commercial-oss)
  COMMAND_LINE: 895 as IconId, // .command-line (0xF42D · commercial-oss)
  CPU_CHIP: 896 as IconId, // .cpu-chip (0xF42E · commercial-oss)
  CUBE_TRANSPARENT: 897 as IconId, // .cube-transparent (0xF42F · commercial-oss)
  CURRENCY_DOLLAR: 898 as IconId, // .currency-dollar (0xF430 · commercial-oss)
  DOCUMENT_MAGNIFYING_GLASS: 899 as IconId, // .document-magnifying-glass (0xF431 · commercial-oss)
  FUNNEL: 900 as IconId, // .funnel (0xF432 · commercial-oss)
  QUEUE_LIST: 901 as IconId, // .queue-list (0xF433 · commercial-oss)
  RECTANGLE_GROUP: 902 as IconId, // .rectangle-group (0xF434 · commercial-oss)
  SWATCH: 903 as IconId, // .swatch (0xF435 · commercial-oss)
  VIEWFINDER_CIRCLE: 904 as IconId, // .viewfinder-circle (0xF436 · commercial-oss)
  CLOUD_ARROW_UP: 905 as IconId, // .cloud-arrow-up (0xF437 · commercial-oss)
  BARE_METAL_SERVER: 906 as IconId, // .bare-metal-server (0xF438 · commercial-oss)
  BASTION_HOST: 907 as IconId, // .bastion-host (0xF439 · commercial-oss)
  BLOCK_STORAGE: 908 as IconId, // .block-storage (0xF43A · commercial-oss)
  OBJECT_STORAGE: 909 as IconId, // .object-storage (0xF43B · commercial-oss)
  CLOUD_SATELLITE: 910 as IconId, // .cloud-satellite (0xF43C · commercial-oss)
  DATA_VIS_1: 911 as IconId, // .data-vis-1 (0xF43D · commercial-oss)
  DATA_LINEAGE: 912 as IconId, // .data-lineage (0xF43E · commercial-oss)
  DATA_REFINERY: 913 as IconId, // .data-refinery (0xF43F · commercial-oss)
  DECISION_TREE: 914 as IconId, // .decision-tree (0xF440 · commercial-oss)
  EDGE_NODE: 915 as IconId, // .edge-node (0xF441 · commercial-oss)
  EDGE_CLUSTER: 916 as IconId, // .edge-cluster (0xF442 · commercial-oss)
  EVENT_SCHEDULE: 917 as IconId, // .event-schedule (0xF443 · commercial-oss)
  FLOW_STREAM: 918 as IconId, // .flow-stream (0xF444 · commercial-oss)
  HYBRID_NETWORKING: 919 as IconId, // .hybrid-networking (0xF445 · commercial-oss)
  IOT_PLATFORM: 920 as IconId, // .iot-platform (0xF446 · commercial-oss)
  MACHINE_LEARNING_MODEL: 921 as IconId, // .machine-learning-model (0xF447 · commercial-oss)
  MAINFRAME: 922 as IconId, // .mainframe (0xF448 · commercial-oss)
  MICROSERVICES_1: 923 as IconId, // .microservices-1 (0xF449 · commercial-oss)
  MODEL_ALT: 924 as IconId, // .model-alt (0xF44A · commercial-oss)
  NETWORK_4: 925 as IconId, // .network-4 (0xF44B · commercial-oss)
  NEURAL_NETWORK: 926 as IconId, // .neural-network (0xF44C · commercial-oss)
  PIPELINE: 927 as IconId, // .pipeline (0xF44D · commercial-oss)
  POLICY: 928 as IconId, // .policy (0xF44E · commercial-oss)
  RULE_DRAFT: 929 as IconId, // .rule-draft (0xF44F · commercial-oss)
  SECURITY_SERVICES: 930 as IconId, // .security-services (0xF450 · commercial-oss)
  TOPOLOGY_BUS: 931 as IconId, // .topology-bus (0xF451 · commercial-oss)
  VIRTUAL_PRIVATE_CLOUD: 932 as IconId, // .virtual-private-cloud (0xF452 · commercial-oss)
  N_3D_SELECT_FACE: 933 as IconId, // .3d-select-face (0xF454 · commercial-oss)
  N_3D_SELECT_EDGE: 934 as IconId, // .3d-select-edge (0xF455 · commercial-oss)
  N_3D_SELECT_POINT: 935 as IconId, // .3d-select-point (0xF456 · commercial-oss)
  N_3D_SELECT_SOLID: 936 as IconId, // .3d-select-solid (0xF457 · commercial-oss)
  N_3D_BRIDGE: 937 as IconId, // .3d-bridge (0xF458 · commercial-oss)
  N_3D_DRAFT_ARC: 938 as IconId, // .3d-draft-arc (0xF459 · commercial-oss)
  AR_TAG: 939 as IconId, // .ar-tag (0xF45A · commercial-oss)
  VR_TAG: 940 as IconId, // .vr-tag (0xF45B · commercial-oss)
  COLOR_WHEEL: 941 as IconId, // .color-wheel (0xF45C · commercial-oss)
  CYLINDER: 942 as IconId, // .cylinder (0xF45D · commercial-oss)
  DEPTH: 943 as IconId, // .depth (0xF45E · commercial-oss)
  DRONE: 944 as IconId, // .drone (0xF45F · commercial-oss)
  GIMBAL: 945 as IconId, // .gimbal (0xF460 · commercial-oss)
  KEYFRAME_ALIGN_CENTER: 946 as IconId, // .keyframe-align-center (0xF461 · commercial-oss)
  KEYFRAME_POSITION: 947 as IconId, // .keyframe-position (0xF462 · commercial-oss)
  LENS: 948 as IconId, // .lens (0xF463 · commercial-oss)
  EASE_CURVE_CONTROL_POINTS: 949 as IconId, // .ease-curve-control-points (0xF464 · commercial-oss)
  ORTHOGONAL_VIEW: 950 as IconId, // .orthogonal-view (0xF465 · commercial-oss)
  PANORAMA_ENLARGE: 951 as IconId, // .panorama-enlarge (0xF466 · commercial-oss)
  PCB: 952 as IconId, // .pcb (0xF467 · commercial-oss)
  PERSPECTIVE_VIEW: 953 as IconId, // .perspective-view (0xF468 · commercial-oss)
  PRISM: 954 as IconId, // .prism (0xF469 · commercial-oss)
  PROJECTOR: 955 as IconId, // .projector (0xF46A · commercial-oss)
  RINGS: 956 as IconId, // .rings (0xF46B · commercial-oss)
  SCANNING: 957 as IconId, // .scanning (0xF46C · commercial-oss)
  VOICE_SQUARE: 958 as IconId, // .voice-square (0xF46D · commercial-oss)
  SOUND_HIGH: 959 as IconId, // .sound-high (0xF46E · commercial-oss)
  MEDIA_VIDEO_LIST: 960 as IconId, // .media-video-list (0xF46F · commercial-oss)
  APERTURE: 961 as IconId, // .aperture (0xF471 · commercial-oss)
  AWARD: 962 as IconId, // .award (0xF472 · commercial-oss)
  CAST: 963 as IconId, // .cast (0xF473 · commercial-oss)
  CHEVRONS_DOWN: 964 as IconId, // .chevrons-down (0xF474 · commercial-oss)
  CHEVRONS_LEFT: 965 as IconId, // .chevrons-left (0xF475 · commercial-oss)
  CHEVRONS_RIGHT: 966 as IconId, // .chevrons-right (0xF476 · commercial-oss)
  CHEVRONS_UP: 967 as IconId, // .chevrons-up (0xF477 · commercial-oss)
  CLOUD_LIGHTNING: 968 as IconId, // .cloud-lightning (0xF478 · commercial-oss)
  CLOUD_RAIN: 969 as IconId, // .cloud-rain (0xF479 · commercial-oss)
  COLUMNS: 970 as IconId, // .columns (0xF47A · commercial-oss)
  CORNER_DOWN_RIGHT: 971 as IconId, // .corner-down-right (0xF47B · commercial-oss)
  CORNER_UP_LEFT: 972 as IconId, // .corner-up-left (0xF47C · commercial-oss)
  DROPLET: 973 as IconId, // .droplet (0xF47D · commercial-oss)
  FAST_FORWARD: 974 as IconId, // .fast-forward (0xF47E · commercial-oss)
  REWIND: 975 as IconId, // .rewind (0xF47F · commercial-oss)
  FEATHER: 976 as IconId, // .feather (0xF480 · commercial-oss)
  FILM: 977 as IconId, // .film (0xF481 · commercial-oss)
  LIFE_BUOY: 978 as IconId, // .life-buoy (0xF482 · commercial-oss)
  NAVIGATION_2: 979 as IconId, // .navigation-2 (0xF483 · commercial-oss)
  SUNRISE: 980 as IconId, // .sunrise (0xF484 · commercial-oss)
  THERMOMETER: 981 as IconId, // .thermometer (0xF485 · commercial-oss)
  TRENDING_UP: 982 as IconId, // .trending-up (0xF486 · commercial-oss)
  WIND: 983 as IconId, // .wind (0xF487 · commercial-oss)
  SETI_PACKAGE_JSON: 984 as IconId, // .seti-package-json (0xF4BF · commercial-oss)
  SETI_TOML: 985 as IconId, // .seti-toml (0xF4C2 · commercial-oss)
  SETI_YAML: 986 as IconId, // .seti-yaml (0xF4C3 · commercial-oss)
  SETI_LOCK: 987 as IconId, // .seti-lock (0xF4C4 · commercial-oss)
  SETI_MAKEFILE: 988 as IconId, // .seti-makefile (0xF4C5 · commercial-oss)
  SETI_ENV: 989 as IconId, // .seti-env (0xF4C6 · commercial-oss)
  SETI_SVG: 990 as IconId, // .seti-svg (0xF4C7 · commercial-oss)
  SETI_SHADER: 991 as IconId, // .seti-shader (0xF4C8 · commercial-oss)
  SETI_PROTO: 992 as IconId, // .seti-proto (0xF4C9 · commercial-oss)
  SETI_CSV: 993 as IconId, // .seti-csv (0xF4CA · commercial-oss)
  SETI_LICENSE: 994 as IconId, // .seti-license (0xF4D0 · commercial-oss)
  NF_PL_LEFT_HARD: 995 as IconId, // .nf-pl-left-hard (0xF4D2 · commercial-oss)
  NF_PL_RIGHT_HARD: 996 as IconId, // .nf-pl-right-hard (0xF4D3 · commercial-oss)
  NF_PL_BRANCH: 997 as IconId, // .nf-pl-branch (0xF4D4 · commercial-oss)
  NF_PL_LINENR: 998 as IconId, // .nf-pl-linenr (0xF4D5 · commercial-oss)
  NF_PL_READONLY: 999 as IconId, // .nf-pl-readonly (0xF4D6 · commercial-oss)
  NF_PL_HOSTNAME: 1000 as IconId, // .nf-pl-hostname (0xF4D7 · commercial-oss)
  NF_SHELL_LAMBDA: 1001 as IconId, // .nf-shell-lambda (0xF4D8 · commercial-oss)
  NF_SHELL_EXIT_OK: 1002 as IconId, // .nf-shell-exit-ok (0xF4D9 · commercial-oss)
  LANDMARK: 1003 as IconId, // .landmark (0xF4DA · commercial-oss)
  MOUNTAIN: 1004 as IconId, // .mountain (0xF4DB · commercial-oss)
  VOLCANO: 1005 as IconId, // .volcano (0xF4DC · commercial-oss)
  FERRY: 1006 as IconId, // .ferry (0xF4DD · commercial-oss)
  RAIL_METRO: 1007 as IconId, // .rail-metro (0xF4DE · commercial-oss)
  AIRPORT: 1008 as IconId, // .airport (0xF4DF · commercial-oss)
  HELIPORT: 1009 as IconId, // .heliport (0xF4E0 · commercial-oss)
  CHARGING_STATION: 1010 as IconId, // .charging-station (0xF4E1 · commercial-oss)
  HARBOR: 1011 as IconId, // .harbor (0xF4E2 · commercial-oss)
  LIGHTHOUSE: 1012 as IconId, // .lighthouse (0xF4E3 · commercial-oss)
  CAMPSITE: 1013 as IconId, // .campsite (0xF4E4 · commercial-oss)
  PARK: 1014 as IconId, // .park (0xF4E5 · commercial-oss)
  HOSPITAL: 1015 as IconId, // .hospital (0xF4E6 · commercial-oss)
  BRIDGE: 1016 as IconId, // .bridge (0xF4E7 · commercial-oss)
  WINDMILL: 1017 as IconId, // .windmill (0xF4E8 · commercial-oss)
  OBSERVATION_TOWER: 1018 as IconId, // .observation-tower (0xF4E9 · commercial-oss)
  AERIALWAY: 1019 as IconId, // .aerialway (0xF4EA · commercial-oss)
  PARKING: 1020 as IconId, // .parking (0xF4EB · commercial-oss)
  RECYCLING: 1021 as IconId, // .recycling (0xF4EC · commercial-oss)
  MONUMENT: 1022 as IconId, // .monument (0xF4ED · commercial-oss)
  CASTLE: 1023 as IconId, // .castle (0xF4EE · commercial-oss)
  FUEL: 1024 as IconId, // .fuel (0xF4EF · commercial-oss)
  DAM: 1025 as IconId, // .dam (0xF4F0 · commercial-oss)
  WATER: 1026 as IconId, // .water (0xF4F1 · commercial-oss)
  AB_TESTING: 1027 as IconId, // .ab-testing (0xF4F2 · commercial-oss)
  ADJUST_VERTICAL: 1028 as IconId, // .adjust-vertical (0xF4F3 · commercial-oss)
  BOARD_COLUMN: 1029 as IconId, // .board-column (0xF4F5 · commercial-oss)
  CERTIFICATE: 1030 as IconId, // .certificate (0xF4F6 · commercial-oss)
  CHART_FUNNEL: 1031 as IconId, // .chart-funnel (0xF4F7 · commercial-oss)
  CHAT_BUBBLE_DOTS: 1032 as IconId, // .chat-bubble-dots (0xF4F8 · commercial-oss)
  COMMAND_PALETTE: 1033 as IconId, // .command-palette (0xF4F9 · commercial-oss)
  COUPON: 1034 as IconId, // .coupon (0xF4FA · commercial-oss)
  CURSOR_TEXT: 1035 as IconId, // .cursor-text (0xF4FB · commercial-oss)
  DESK_LAMP: 1036 as IconId, // .desk-lamp (0xF4FC · commercial-oss)
  DIVIDER_LINE: 1037 as IconId, // .divider-line (0xF4FD · commercial-oss)
  DOUBLE_CHECK: 1038 as IconId, // .double-check (0xF4FE · commercial-oss)
  DRAWER: 1039 as IconId, // .drawer (0xF4FF · commercial-oss)
  DROPDOWN_MENU: 1040 as IconId, // .dropdown-menu (0xF500 · commercial-oss)
  GRID_MASONRY: 1041 as IconId, // .grid-masonry (0xF501 · commercial-oss)
  KANBAN_CARD: 1042 as IconId, // .kanban-card (0xF502 · commercial-oss)
  KEYBOARD_SHORTCUT: 1043 as IconId, // .keyboard-shortcut (0xF503 · commercial-oss)
  MINIPLAYER: 1044 as IconId, // .miniplayer (0xF504 · commercial-oss)
  NOTIFICATION_BADGE: 1045 as IconId, // .notification-badge (0xF505 · commercial-oss)
  SPLIT_CELLS: 1046 as IconId, // .split-cells (0xF506 · commercial-oss)
  STICKER: 1047 as IconId, // .sticker (0xF507 · commercial-oss)
  TIMELINE_VERTICAL: 1048 as IconId, // .timeline-vertical (0xF508 · commercial-oss)
  GAUGE_HIGH: 1049 as IconId, // .gauge-high (0xF509 · commercial-oss)
  ALIGN_TEXT_BOTH: 1050 as IconId, // .align-text-both (0xF50A · commercial-oss)
  BEZIER: 1051 as IconId, // .bezier (0xF50B · commercial-oss)
  ARXIV: 1052 as IconId, // .arxiv (0xF530 · commercial-oss)
  ORCID: 1053 as IconId, // .orcid (0xF531 · commercial-oss)
  DOI: 1054 as IconId, // .doi (0xF532 · commercial-oss)
  PUBMED: 1055 as IconId, // .pubmed (0xF535 · commercial-oss)
  OPEN_ACCESS: 1056 as IconId, // .open-access (0xF536 · commercial-oss)
  BIBTEX: 1057 as IconId, // .bibtex (0xF537 · commercial-oss)
  CV_ACADEMIC: 1058 as IconId, // .cv-academic (0xF53C · commercial-oss)
  PREPRINT: 1059 as IconId, // .preprint (0xF53D · commercial-oss)
  PEER_REVIEW: 1060 as IconId, // .peer-review (0xF53E · commercial-oss)
  CITATION_GRAPH: 1061 as IconId, // .citation-graph (0xF53F · commercial-oss)
  DATASET_OPEN: 1062 as IconId, // .dataset-open (0xF540 · commercial-oss)
  JUPYTER_BOOK: 1063 as IconId, // .jupyter-book (0xF541 · commercial-oss)
  DNA_HELIX: 1064 as IconId, // .dna-helix (0xF542 · commercial-oss)
  RNA_STRAND: 1065 as IconId, // .rna-strand (0xF543 · commercial-oss)
  MICROSCOPE_LAB: 1066 as IconId, // .microscope-lab (0xF544 · commercial-oss)
  PETRI_DISH: 1067 as IconId, // .petri-dish (0xF545 · commercial-oss)
  CENTRIFUGE_TUBE: 1068 as IconId, // .centrifuge-tube (0xF546 · commercial-oss)
  FLASK_CONICAL: 1069 as IconId, // .flask-conical (0xF547 · commercial-oss)
  PIPETTE_MICRO: 1070 as IconId, // .pipette-micro (0xF548 · commercial-oss)
  PCR_CYCLER: 1071 as IconId, // .pcr-cycler (0xF549 · commercial-oss)
  BENZENE_RING: 1072 as IconId, // .benzene-ring (0xF54A · commercial-oss)
  PROTEIN_FOLD: 1073 as IconId, // .protein-fold (0xF54B · commercial-oss)
  CELL_NUCLEUS: 1074 as IconId, // .cell-nucleus (0xF54C · commercial-oss)
  WELL_PLATE_96: 1075 as IconId, // .well-plate-96 (0xF54D · commercial-oss)
  CHROMATOGRAPHY: 1076 as IconId, // .chromatography (0xF54E · commercial-oss)
  SPECTROMETER: 1077 as IconId, // .spectrometer (0xF54F · commercial-oss)
  OSCILLOSCOPE: 1078 as IconId, // .oscilloscope (0xF550 · commercial-oss)
  LOGIC_ANALYZER: 1079 as IconId, // .logic-analyzer (0xF551 · commercial-oss)
  WAVEFORM_ECG: 1080 as IconId, // .waveform-ecg (0xF552 · commercial-oss)
  BIOREACTOR: 1081 as IconId, // .bioreactor (0xF553 · commercial-oss)
  IEC_POWER: 1082 as IconId, // .iec-power (0xF554 · commercial-oss)
  IEC_TOGGLE_POWER: 1083 as IconId, // .iec-toggle-power (0xF555 · commercial-oss)
  IEC_POWER_ON: 1084 as IconId, // .iec-power-on (0xF556 · commercial-oss)
  IEC_SLEEP_MODE: 1085 as IconId, // .iec-sleep-mode (0xF557 · commercial-oss)
  IEC_POWER_OFF: 1086 as IconId, // .iec-power-off (0xF558 · commercial-oss)
  NF_TMUX: 1087 as IconId, // .nf-tmux (0xF559 · commercial-oss)
  NF_NEOVIM: 1088 as IconId, // .nf-neovim (0xF55A · commercial-oss)
  NF_VIM: 1089 as IconId, // .nf-vim (0xF55B · commercial-oss)
  NF_MICROCHIP: 1090 as IconId, // .nf-microchip (0xF55C · commercial-oss)
  NF_SERIAL_PORT: 1091 as IconId, // .nf-serial-port (0xF55D · commercial-oss)
  NF_USB_PORT: 1092 as IconId, // .nf-usb-port (0xF55E · commercial-oss)
  NF_FPGA: 1093 as IconId, // .nf-fpga (0xF55F · commercial-oss)
  NF_POMODORO: 1094 as IconId, // .nf-pomodoro (0xF560 · commercial-oss)
  NF_LINUX_TUX: 1095 as IconId, // .nf-linux-tux (0xF561 · commercial-oss)
  NF_PL_LEFT_SOFT: 1096 as IconId, // .nf-pl-left-soft (0xF564 · commercial-oss)
  NF_PL_RIGHT_SOFT: 1097 as IconId, // .nf-pl-right-soft (0xF565 · commercial-oss)
  NF_GIT_AHEAD: 1098 as IconId, // .nf-git-ahead (0xF566 · commercial-oss)
  NF_SSH_TUNNEL: 1099 as IconId, // .nf-ssh-tunnel (0xF567 · commercial-oss)
  CARBON_DATA_STRUCTURED: 1100 as IconId, // .carbon-data-structured (0xF568 · commercial-oss)
  CARBON_TREE_VIEW_ALT: 1101 as IconId, // .carbon-tree-view-alt (0xF569 · commercial-oss)
  CARBON_FLOW_CONNECTION: 1102 as IconId, // .carbon-flow-connection (0xF56A · commercial-oss)
  CARBON_NODE_PLUS: 1103 as IconId, // .carbon-node-plus (0xF56B · commercial-oss)
  CARBON_CHART_SCATTER: 1104 as IconId, // .carbon-chart-scatter (0xF56C · commercial-oss)
  CARBON_CHART_CANDLESTICK: 1105 as IconId, // .carbon-chart-candlestick (0xF56D · commercial-oss)
  CARBON_CHART_RADAR: 1106 as IconId, // .carbon-chart-radar (0xF56E · commercial-oss)
  CARBON_CHART_BOX_PLOT: 1107 as IconId, // .carbon-chart-box-plot (0xF56F · commercial-oss)
  CARBON_CHART_SANKEY: 1108 as IconId, // .carbon-chart-sankey (0xF570 · commercial-oss)
  CARBON_CHART_TREEMAP: 1109 as IconId, // .carbon-chart-treemap (0xF571 · commercial-oss)
  CARBON_CHEMISTRY_LAB: 1110 as IconId, // .carbon-chemistry-lab (0xF572 · commercial-oss)
  CARBON_AI_GOVERNANCE: 1111 as IconId, // .carbon-ai-governance (0xF573 · commercial-oss)
  CARBON_PROMPT_TEMPLATE: 1112 as IconId, // .carbon-prompt-template (0xF574 · commercial-oss)
  CARBON_VECTOR_INDEX: 1113 as IconId, // .carbon-vector-index (0xF575 · commercial-oss)
  CARBON_KUBE_POD: 1114 as IconId, // .carbon-kube-pod (0xF576 · commercial-oss)
  CARBON_CONTAINER_REGISTRY: 1115 as IconId, // .carbon-container-registry (0xF577 · commercial-oss)
  CARBON_LOAD_BALANCER: 1116 as IconId, // .carbon-load-balancer (0xF578 · commercial-oss)
  CARBON_FIREWALL_SHIELD: 1117 as IconId, // .carbon-firewall-shield (0xF579 · commercial-oss)
  CARBON_TIMESERIES: 1118 as IconId, // .carbon-timeseries (0xF57A · commercial-oss)
  CARBON_FUNCTION_MATH: 1119 as IconId, // .carbon-function-math (0xF57B · commercial-oss)
  CARBON_SIGMA_SUM: 1120 as IconId, // .carbon-sigma-sum (0xF57C · commercial-oss)
  CARBON_TENSOR_GRID: 1121 as IconId, // .carbon-tensor-grid (0xF57D · commercial-oss)
  CARBON_CALIBRATE: 1122 as IconId, // .carbon-calibrate (0xF57E · commercial-oss)
  CARBON_OBSERVABILITY: 1123 as IconId, // .carbon-observability (0xF57F · commercial-oss)
  LAYOUT_DOCK: 1124 as IconId, // .layout-dock (0xF580 · commercial-oss)
  LAYOUT_BOARD_SPLIT: 1125 as IconId, // .layout-board-split (0xF581 · commercial-oss)
  LAYOUT_NAVBAR_COLLAPSE: 1126 as IconId, // .layout-navbar-collapse (0xF582 · commercial-oss)
  LAYOUT_BOTTOMBAR_EXPAND: 1127 as IconId, // .layout-bottombar-expand (0xF583 · commercial-oss)
  COLUMNS_THREE: 1128 as IconId, // .columns-three (0xF584 · commercial-oss)
  FREEZE_ROW: 1129 as IconId, // .freeze-row (0xF585 · commercial-oss)
  FREEZE_COLUMN: 1130 as IconId, // .freeze-column (0xF586 · commercial-oss)
  TABLE_IMPORT: 1131 as IconId, // .table-import (0xF587 · commercial-oss)
  TABLE_EXPORT: 1132 as IconId, // .table-export (0xF588 · commercial-oss)
  TABLE_OPTIONS: 1133 as IconId, // .table-options (0xF589 · commercial-oss)
  FILTER_COG: 1134 as IconId, // .filter-cog (0xF58A · commercial-oss)
  SORT_ASC_NUMBERS: 1135 as IconId, // .sort-asc-numbers (0xF58B · commercial-oss)
  SORT_DESC_LETTERS: 1136 as IconId, // .sort-desc-letters (0xF58C · commercial-oss)
  BINARY_TREE_2: 1137 as IconId, // .binary-tree-2 (0xF58D · commercial-oss)
  TOPOLOGY_RING: 1138 as IconId, // .topology-ring (0xF58E · commercial-oss)
  TOPOLOGY_STAR: 1139 as IconId, // .topology-star (0xF58F · commercial-oss)
  GIT_CHERRY_PICK: 1140 as IconId, // .git-cherry-pick (0xF590 · commercial-oss)
  GIT_SQUASH: 1141 as IconId, // .git-squash (0xF591 · commercial-oss)
  VARIABLE_PLUS: 1142 as IconId, // .variable-plus (0xF592 · commercial-oss)
  BRACKETS_CONTAIN: 1143 as IconId, // .brackets-contain (0xF593 · commercial-oss)
  MATH_INTEGRAL: 1144 as IconId, // .math-integral (0xF594 · commercial-oss)
  MATH_MATRIX: 1145 as IconId, // .math-matrix (0xF595 · commercial-oss)
  GIZMO_3D: 1146 as IconId, // .gizmo-3d (0xF596 · commercial-oss)
  UV_GRID: 1147 as IconId, // .uv-grid (0xF597 · commercial-oss)
  DOCK_SPLITVIEW: 1148 as IconId, // .dock-splitview (0xF598 · commercial-oss)
  DOCK_FLOAT_WINDOW: 1149 as IconId, // .dock-float-window (0xF599 · commercial-oss)
  DOCK_POPOUT_WINDOW: 1150 as IconId, // .dock-popout-window (0xF59A · commercial-oss)
  DOCK_EDGE_PIN: 1151 as IconId, // .dock-edge-pin (0xF59B · commercial-oss)
  PANEL_LEFT_DASHED: 1152 as IconId, // .panel-left-dashed (0xF59C · commercial-oss)
  PANEL_RIGHT_DASHED: 1153 as IconId, // .panel-right-dashed (0xF59D · commercial-oss)
  PANEL_BOTTOM_DASHED: 1154 as IconId, // .panel-bottom-dashed (0xF59E · commercial-oss)
  TAB_PINNED: 1155 as IconId, // .tab-pinned (0xF59F · commercial-oss)
  DIFF_INLINE: 1156 as IconId, // .diff-inline (0xF5A0 · commercial-oss)
  DIFF_SIDE_BY_SIDE: 1157 as IconId, // .diff-side-by-side (0xF5A1 · commercial-oss)
  COMPOSER_SPARKLE: 1158 as IconId, // .composer-sparkle (0xF5A2 · commercial-oss)
  CONTEXT_AT: 1159 as IconId, // .context-at (0xF5A3 · commercial-oss)
  CODEBASE_INDEX: 1160 as IconId, // .codebase-index (0xF5A4 · commercial-oss)
  APPLY_PATCH: 1161 as IconId, // .apply-patch (0xF5A5 · commercial-oss)
  REJECT_PATCH: 1162 as IconId, // .reject-patch (0xF5A6 · commercial-oss)
  ICON_JSON_SCHEMA: 1163 as IconId, // .icon-json-schema (0xF5A7 · commercial-oss)
  ICON_SUBSET_BAG: 1164 as IconId, // .icon-subset-bag (0xF5A8 · commercial-oss)
  ATOMIC_CSS_ICON: 1165 as IconId, // .atomic-css-icon (0xF5A9 · commercial-oss)
  SVG_LIBRARY_PACK: 1166 as IconId, // .svg-library-pack (0xF5AA · commercial-oss)
  SVG_DRAG_DROP: 1167 as IconId, // .svg-drag-drop (0xF5AB · commercial-oss)
  TAB_FOLDER_LINE: 1168 as IconId, // .tab-folder-line (0xF5AC · commercial-oss)
  TAB_FOLDER_FILL: 1169 as IconId, // .tab-folder-fill (0xF5AD · commercial-oss)
  TAB_TERMINAL_LINE: 1170 as IconId, // .tab-terminal-line (0xF5AE · commercial-oss)
  TAB_TERMINAL_FILL: 1171 as IconId, // .tab-terminal-fill (0xF5AF · commercial-oss)
  TAB_DATABASE_LINE: 1172 as IconId, // .tab-database-line (0xF5B0 · commercial-oss)
  TAB_DATABASE_FILL: 1173 as IconId, // .tab-database-fill (0xF5B1 · commercial-oss)
  TAB_CPU_LINE: 1174 as IconId, // .tab-cpu-line (0xF5B2 · commercial-oss)
  TAB_CPU_FILL: 1175 as IconId, // .tab-cpu-fill (0xF5B3 · commercial-oss)
  TAB_COMPASS_LINE: 1176 as IconId, // .tab-compass-line (0xF5B4 · commercial-oss)
  TAB_COMPASS_FILL: 1177 as IconId, // .tab-compass-fill (0xF5B5 · commercial-oss)
  TAB_STACK_LINE: 1178 as IconId, // .tab-stack-line (0xF5B6 · commercial-oss)
  TAB_STACK_FILL: 1179 as IconId, // .tab-stack-fill (0xF5B7 · commercial-oss)
  TAB_FLASK_LINE: 1180 as IconId, // .tab-flask-line (0xF5B8 · commercial-oss)
  TAB_FLASK_FILL: 1181 as IconId, // .tab-flask-fill (0xF5B9 · commercial-oss)
  TAB_BUG_LINE: 1182 as IconId, // .tab-bug-line (0xF5BA · commercial-oss)
  TAB_BUG_FILL: 1183 as IconId, // .tab-bug-fill (0xF5BB · commercial-oss)
  OSCILLATOR_SINE: 1184 as IconId, // .oscillator-sine (0xF5BC · commercial-oss)
  OSCILLATOR_SQUARE: 1185 as IconId, // .oscillator-square (0xF5BD · commercial-oss)
  OSCILLATOR_TRIANGLE: 1186 as IconId, // .oscillator-triangle (0xF5BE · commercial-oss)
  OSCILLATOR_SAWTOOTH: 1187 as IconId, // .oscillator-sawtooth (0xF5BF · commercial-oss)
  CSG_UNION: 1188 as IconId, // .csg-union (0xF5C0 · commercial-oss)
  CSG_DIFFERENCE: 1189 as IconId, // .csg-difference (0xF5C1 · commercial-oss)
  CSG_INTERSECTION: 1190 as IconId, // .csg-intersection (0xF5C2 · commercial-oss)
  CSG_XOR: 1191 as IconId, // .csg-xor (0xF5C3 · commercial-oss)
  ASIC_DIE: 1192 as IconId, // .asic-die (0xF673 · commercial-oss)
  SILICON_WAFER: 1193 as IconId, // .silicon-wafer (0xF674 · commercial-oss)
  CHIPLET_3D: 1194 as IconId, // .chiplet-3d (0xF675 · commercial-oss)
  SERDES_EYE: 1195 as IconId, // .serdes-eye (0xF676 · commercial-oss)
  DFE_EQUALIZER: 1196 as IconId, // .dfe-equalizer (0xF677 · commercial-oss)
  CDR_PLL_SYNTH: 1197 as IconId, // .cdr-pll-synth (0xF678 · commercial-oss)
  PCIE_BUS: 1198 as IconId, // .pcie-bus (0xF679 · commercial-oss)
  CXL_FABRIC: 1199 as IconId, // .cxl-fabric (0xF67A · commercial-oss)
  UCI_EXPRESS: 1200 as IconId, // .uci-express (0xF67B · commercial-oss)
  JTAG_TAP: 1201 as IconId, // .jtag-tap (0xF67C · commercial-oss)
  CLOCK_TREE: 1202 as IconId, // .clock-tree (0xF67D · commercial-oss)
  TIMING_SLACK: 1203 as IconId, // .timing-slack (0xF67E · commercial-oss)
  LOGIC_GATE_AND: 1204 as IconId, // .logic-gate-and (0xF67F · commercial-oss)
  LOGIC_GATE_OR: 1205 as IconId, // .logic-gate-or (0xF680 · commercial-oss)
  LOGIC_GATE_XOR: 1206 as IconId, // .logic-gate-xor (0xF681 · commercial-oss)
  FLIP_FLOP_DFF: 1207 as IconId, // .flip-flop-dff (0xF682 · commercial-oss)
  MUX_TRAPEZOID: 1208 as IconId, // .mux-trapezoid (0xF683 · commercial-oss)
  SCADA_SYNOPTIC: 1209 as IconId, // .scada-synoptic (0xF6A5 · commercial-oss)
  PLC_LADDER: 1210 as IconId, // .plc-ladder (0xF6A6 · commercial-oss)
  MODBUS_BUS: 1211 as IconId, // .modbus-bus (0xF6A7 · commercial-oss)
  VAULT_FACET: 1212 as IconId, // .vault-facet (0xF6B0 · commercial-oss)
  VAULT_SWITCHER: 1213 as IconId, // .vault-switcher (0xF6B1 · commercial-oss)
  WIKILINK_BRACKETS: 1214 as IconId, // .wikilink-brackets (0xF6B2 · commercial-oss)
  BACKLINKS_INCOMING: 1215 as IconId, // .backlinks-incoming (0xF6B3 · commercial-oss)
  LINKS_OUTGOING: 1216 as IconId, // .links-outgoing (0xF6B4 · commercial-oss)
  UNLINKED_MENTIONS: 1217 as IconId, // .unlinked-mentions (0xF6B5 · commercial-oss)
  GRAPH_LOCAL: 1218 as IconId, // .graph-local (0xF6B6 · commercial-oss)
  GRAPH_GLOBAL: 1219 as IconId, // .graph-global (0xF6B7 · commercial-oss)
  CANVAS_CARD_NODE: 1220 as IconId, // .canvas-card-node (0xF6B8 · commercial-oss)
  CANVAS_EDGE_LABEL: 1221 as IconId, // .canvas-edge-label (0xF6B9 · commercial-oss)
  CANVAS_GROUP_FRAME: 1222 as IconId, // .canvas-group-frame (0xF6BA · commercial-oss)
  STACKED_SPINE_TABS: 1223 as IconId, // .stacked-spine-tabs (0xF6BB · commercial-oss)
  RIBBON_RAIL_LEFT: 1224 as IconId, // .ribbon-rail-left (0xF6BC · commercial-oss)
  DAILY_CALENDAR_NOTE: 1225 as IconId, // .daily-calendar-note (0xF6BD · commercial-oss)
  YAML_FRONTMATTER_PROPS: 1226 as IconId, // .yaml-frontmatter-props (0xF6BE · commercial-oss)
  CALLOUT_ADMONITION: 1227 as IconId, // .callout-admonition (0xF6BF · commercial-oss)
  BLOCK_EMBED_TRANSCLUDE: 1228 as IconId, // .block-embed-transclude (0xF6C0 · commercial-oss)
  TAG_HIERARCHY_HASH: 1229 as IconId, // .tag-hierarchy-hash (0xF6C1 · commercial-oss)
  HEADING_FOLD_CREASE: 1230 as IconId, // .heading-fold-crease (0xF6C2 · commercial-oss)
  OUTLINE_TOC_TREE: 1231 as IconId, // .outline-toc-tree (0xF6C3 · commercial-oss)
  QUICK_SWITCHER_BOLT: 1232 as IconId, // .quick-switcher-bolt (0xF6C4 · commercial-oss)
  MARKDOWN_LIVE_PREVIEW: 1233 as IconId, // .markdown-live-preview (0xF6C5 · commercial-oss)
  KNOWLEDGE_BASE_TABLE: 1234 as IconId, // .knowledge-base-table (0xF6C6 · commercial-oss)
  VAULT_SYNC_VERIFIED: 1235 as IconId, // .vault-sync-verified (0xF6C7 · commercial-oss)
  REGISTER_DATABASE: 1236 as IconId, // .register-database (0xF6D0 · commercial-oss)
  REGISTER_BITFIELD: 1237 as IconId, // .register-bitfield (0xF6D1 · commercial-oss)
  ADDRESS_MAP_TABLE: 1238 as IconId, // .address-map-table (0xF6D2 · commercial-oss)
  SYSTEMRDL_SPEC: 1239 as IconId, // .systemrdl-spec (0xF6D3 · commercial-oss)
  IPXACT_COMPONENT: 1240 as IconId, // .ipxact-component (0xF6D4 · commercial-oss)
  CSR_ACCESS_RW: 1241 as IconId, // .csr-access-rw (0xF6D5 · commercial-oss)
  REGISTER_RESET_VAL: 1242 as IconId, // .register-reset-val (0xF6D6 · commercial-oss)
  HSI_HEADER_GEN: 1243 as IconId, // .hsi-header-gen (0xF6D7 · commercial-oss)
  NOC_MESH_ROUTER: 1244 as IconId, // .noc-mesh-router (0xF6D8 · commercial-oss)
  AXI_CROSSBAR: 1245 as IconId, // .axi-crossbar (0xF6D9 · commercial-oss)
  APB_AHB_BRIDGE: 1246 as IconId, // .apb-ahb-bridge (0xF6DA · commercial-oss)
  CACHE_COHERENCY: 1247 as IconId, // .cache-coherency (0xF6DB · commercial-oss)
  MMU_IOMMU_TLB: 1248 as IconId, // .mmu-iommu-tlb (0xF6DC · commercial-oss)
  DMA_DESCRIPTOR_RING: 1249 as IconId, // .dma-descriptor-ring (0xF6DD · commercial-oss)
  INTERRUPT_PLIC: 1250 as IconId, // .interrupt-plic (0xF6DE · commercial-oss)
  MAILBOX_SPINLOCK: 1251 as IconId, // .mailbox-spinlock (0xF6DF · commercial-oss)
  RTL_MODULE_PORT: 1252 as IconId, // .rtl-module-port (0xF6E0 · commercial-oss)
  FSM_STATE_BUBBLE: 1253 as IconId, // .fsm-state-bubble (0xF6E1 · commercial-oss)
  PIPELINE_STAGE_REG: 1254 as IconId, // .pipeline-stage-reg (0xF6E2 · commercial-oss)
  FIFO_ELASTIC_BUF: 1255 as IconId, // .fifo-elastic-buf (0xF6E3 · commercial-oss)
  ARBITER_ROUND_ROBIN: 1256 as IconId, // .arbiter-round-robin (0xF6E4 · commercial-oss)
  ALU_DATAPATH: 1257 as IconId, // .alu-datapath (0xF6E5 · commercial-oss)
  CDC_SYNCHRONIZER: 1258 as IconId, // .cdc-synchronizer (0xF6E6 · commercial-oss)
  CLOCK_GATING_ICG: 1259 as IconId, // .clock-gating-icg (0xF6E7 · commercial-oss)
  UVM_TESTBENCH: 1260 as IconId, // .uvm-testbench (0xF6E8 · commercial-oss)
  UVM_RAL_MIRROR: 1261 as IconId, // .uvm-ral-mirror (0xF6E9 · commercial-oss)
  SVA_ASSERTION_PROP: 1262 as IconId, // .sva-assertion-prop (0xF6EA · commercial-oss)
  FUNCTIONAL_COVERAGE: 1263 as IconId, // .functional-coverage (0xF6EB · commercial-oss)
  WAVEFORM_CURSOR_DELTA: 1264 as IconId, // .waveform-cursor-delta (0xF6EC · commercial-oss)
  FORMAL_CONE_PROOF: 1265 as IconId, // .formal-cone-proof (0xF6ED · commercial-oss)
  VIP_BFM_AGENT: 1266 as IconId, // .vip-bfm-agent (0xF6EE · commercial-oss)
  REGRESSION_SEED_PASS: 1267 as IconId, // .regression-seed-pass (0xF6EF · commercial-oss)
  RTL_SYNTHESIS_GATE: 1268 as IconId, // .rtl-synthesis-gate (0xF6F0 · commercial-oss)
  LEC_EQUIV_CONE: 1269 as IconId, // .lec-equiv-cone (0xF6F1 · commercial-oss)
  LINT_RULE_WAIVER: 1270 as IconId, // .lint-rule-waiver (0xF6F2 · commercial-oss)
  RDC_RESET_DOMAIN: 1271 as IconId, // .rdc-reset-domain (0xF6F3 · commercial-oss)
  NETLIST_HIERARCHY: 1272 as IconId, // .netlist-hierarchy (0xF6F4 · commercial-oss)
  ECO_PATCH_GATE: 1273 as IconId, // .eco-patch-gate (0xF6F5 · commercial-oss)
  SRAM_MACRO_COMPILER: 1274 as IconId, // .sram-macro-compiler (0xF6F6 · commercial-oss)
  EFUSE_OTP_ARRAY: 1275 as IconId, // .efuse-otp-array (0xF6F7 · commercial-oss)
  DFT_SCAN_CHAIN: 1276 as IconId, // .dft-scan-chain (0xF6F8 · commercial-oss)
  ATPG_FAULT_STUCK: 1277 as IconId, // .atpg-fault-stuck (0xF6F9 · commercial-oss)
  MBIST_COLLAR_MEM: 1278 as IconId, // .mbist-collar-mem (0xF6FA · commercial-oss)
  LBIST_MISR_PRPG: 1279 as IconId, // .lbist-misr-prpg (0xF6FB · commercial-oss)
  BOUNDARY_SCAN_BSDL: 1280 as IconId, // .boundary-scan-bsdl (0xF6FC · commercial-oss)
  IJTAG_1687_SIB: 1281 as IconId, // .ijtag-1687-sib (0xF6FD · commercial-oss)
  OCC_ONCHIP_CLOCK: 1282 as IconId, // .occ-onchip-clock (0xF6FE · commercial-oss)
  SILICON_TRACE_ELA: 1283 as IconId, // .silicon-trace-ela (0xF6FF · commercial-oss)
  FLOORPLAN_DIE_HALO: 1284 as IconId, // .floorplan-die-halo (0xF700 · commercial-oss)
  MACRO_KEEPOUT_GRID: 1285 as IconId, // .macro-keepout-grid (0xF701 · commercial-oss)
  STDCELL_ROW_LEGAL: 1286 as IconId, // .stdcell-row-legal (0xF702 · commercial-oss)
  CTS_HTREE_SKEW: 1287 as IconId, // .cts-htree-skew (0xF703 · commercial-oss)
  PDN_POWER_STRAPS: 1288 as IconId, // .pdn-power-straps (0xF704 · commercial-oss)
  ROUTING_VIA_STACK: 1289 as IconId, // .routing-via-stack (0xF705 · commercial-oss)
  DRC_SPACING_CHECK: 1290 as IconId, // .drc-spacing-check (0xF706 · commercial-oss)
  LVS_LAYOUT_SCHEM: 1291 as IconId, // .lvs-layout-schem (0xF707 · commercial-oss)
  STA_SETUP_HOLD: 1292 as IconId, // .sta-setup-hold (0xF708 · commercial-oss)
  SDC_CLOCK_CONSTRAINT: 1293 as IconId, // .sdc-clock-constraint (0xF709 · commercial-oss)
  SPEF_RC_PARASITIC: 1294 as IconId, // .spef-rc-parasitic (0xF70A · commercial-oss)
  UPF_POWER_DOMAIN: 1295 as IconId, // .upf-power-domain (0xF70B · commercial-oss)
  IR_DROP_HEATMAP: 1296 as IconId, // .ir-drop-heatmap (0xF70C · commercial-oss)
  WAFER_MAP_BIN: 1297 as IconId, // .wafer-map-bin (0xF70D · commercial-oss)
  SHMOO_PLOT_VDD_FREQ: 1298 as IconId, // .shmoo-plot-vdd-freq (0xF70E · commercial-oss)
  ATE_PROBE_CARD: 1299 as IconId, // .ate-probe-card (0xF70F · commercial-oss)
} as const;

export const SLUG_TO_ICON_ID: Readonly<Record<string, IconId>> = {
  "add": 0 as IconId,
  "plus": 0 as IconId,
  "gist-new": 0 as IconId,
  "repo-create": 0 as IconId,
  "lightbulb": 1 as IconId,
  "light-bulb": 1 as IconId,
  "repo": 2 as IconId,
  "repo-delete": 2 as IconId,
  "repo-forked": 3 as IconId,
  "gist-fork": 3 as IconId,
  "git-pull-request": 4 as IconId,
  "git-pull-request-abandoned": 4 as IconId,
  "record-keys": 5 as IconId,
  "keyboard": 5 as IconId,
  "tag": 6 as IconId,
  "git-pull-request-label": 6 as IconId,
  "tag-add": 6 as IconId,
  "tag-remove": 6 as IconId,
  "person": 7 as IconId,
  "person-follow": 7 as IconId,
  "person-outline": 7 as IconId,
  "person-filled": 7 as IconId,
  "source-control": 8 as IconId,
  "git-branch-create": 8 as IconId,
  "git-branch-delete": 8 as IconId,
  "mirror": 9 as IconId,
  "mirror-public": 9 as IconId,
  "star-empty": 10 as IconId,
  "star": 10 as IconId,
  "star-add": 10 as IconId,
  "star-delete": 10 as IconId,
  "comment": 11 as IconId,
  "comment-add": 11 as IconId,
  "warning": 12 as IconId,
  "alert": 12 as IconId,
  "search": 13 as IconId,
  "search-save": 13 as IconId,
  "sign-out": 14 as IconId,
  "log-out": 14 as IconId,
  "sign-in": 15 as IconId,
  "log-in": 15 as IconId,
  "eye": 16 as IconId,
  "eye-unwatch": 16 as IconId,
  "eye-watch": 16 as IconId,
  "circle-filled": 17 as IconId,
  "primitive-dot": 17 as IconId,
  "close-dirty": 17 as IconId,
  "debug-breakpoint": 17 as IconId,
  "debug-breakpoint-disabled": 17 as IconId,
  "debug-hint": 17 as IconId,
  "terminal-decoration-success": 17 as IconId,
  "primitive-square": 18 as IconId,
  "edit": 19 as IconId,
  "pencil": 19 as IconId,
  "info": 20 as IconId,
  "issue-opened": 20 as IconId,
  "lock": 21 as IconId,
  "gist-private": 21 as IconId,
  "git-fork-private": 21 as IconId,
  "mirror-private": 21 as IconId,
  "close": 22 as IconId,
  "remove-close": 22 as IconId,
  "x": 22 as IconId,
  "sync": 23 as IconId,
  "repo-sync": 23 as IconId,
  "desktop-download": 24 as IconId,
  "clone": 24 as IconId,
  "beaker": 25 as IconId,
  "microscope": 25 as IconId,
  "vm": 26 as IconId,
  "device-desktop": 26 as IconId,
  "file": 27 as IconId,
  "ellipsis": 28 as IconId,
  "more": 28 as IconId,
  "kebab-horizontal": 28 as IconId,
  "reply": 29 as IconId,
  "mail-reply": 29 as IconId,
  "organization": 30 as IconId,
  "organization-filled": 30 as IconId,
  "organization-outline": 30 as IconId,
  "new-file": 31 as IconId,
  "file-add": 31 as IconId,
  "new-folder": 32 as IconId,
  "file-directory-create": 32 as IconId,
  "trash": 33 as IconId,
  "trashcan": 33 as IconId,
  "history": 34 as IconId,
  "clock": 34 as IconId,
  "folder": 35 as IconId,
  "file-directory": 35 as IconId,
  "symbol-folder": 35 as IconId,
  "terminal": 36 as IconId,
  "console": 36 as IconId,
  "repl": 36 as IconId,
  "symbol-event": 37 as IconId,
  "zap": 37 as IconId,
  "error": 38 as IconId,
  "stop": 38 as IconId,
  "symbol-variable": 39 as IconId,
  "variable": 39 as IconId,
  "symbol-array": 40 as IconId,
  "array": 40 as IconId,
  "symbol-namespace": 41 as IconId,
  "symbol-module": 41 as IconId,
  "symbol-package": 41 as IconId,
  "symbol-object": 41 as IconId,
  "symbol-method": 42 as IconId,
  "symbol-function": 42 as IconId,
  "symbol-constructor": 42 as IconId,
  "symbol-boolean": 43 as IconId,
  "symbol-null": 43 as IconId,
  "symbol-numeric": 44 as IconId,
  "symbol-number": 44 as IconId,
  "symbol-structure": 45 as IconId,
  "symbol-struct": 45 as IconId,
  "symbol-parameter": 46 as IconId,
  "symbol-type-parameter": 46 as IconId,
  "symbol-key": 47 as IconId,
  "symbol-text": 47 as IconId,
  "go-to-file": 48 as IconId,
  "symbol-reference": 48 as IconId,
  "symbol-enum": 49 as IconId,
  "symbol-value": 49 as IconId,
  "symbol-ruler": 50 as IconId,
  "symbol-unit": 50 as IconId,
  "activate-breakpoints": 51 as IconId,
  "archive": 52 as IconId,
  "arrow-both": 53 as IconId,
  "arrow-down": 54 as IconId,
  "arrow-left": 55 as IconId,
  "arrow-right": 56 as IconId,
  "arrow-small-down": 57 as IconId,
  "arrow-small-left": 58 as IconId,
  "arrow-small-right": 59 as IconId,
  "arrow-small-up": 60 as IconId,
  "arrow-up": 61 as IconId,
  "bell": 62 as IconId,
  "bold": 63 as IconId,
  "book": 64 as IconId,
  "bookmark": 65 as IconId,
  "debug-breakpoint-conditional-unverified": 66 as IconId,
  "debug-breakpoint-conditional": 67 as IconId,
  "debug-breakpoint-conditional-disabled": 67 as IconId,
  "debug-breakpoint-data-unverified": 68 as IconId,
  "debug-breakpoint-data": 69 as IconId,
  "debug-breakpoint-data-disabled": 69 as IconId,
  "debug-breakpoint-log-unverified": 70 as IconId,
  "debug-breakpoint-log": 71 as IconId,
  "debug-breakpoint-log-disabled": 71 as IconId,
  "briefcase": 72 as IconId,
  "broadcast": 73 as IconId,
  "browser": 74 as IconId,
  "bug": 75 as IconId,
  "calendar": 76 as IconId,
  "case-sensitive": 77 as IconId,
  "check": 78 as IconId,
  "checklist": 79 as IconId,
  "chevron-down": 80 as IconId,
  "chevron-left": 81 as IconId,
  "chevron-right": 82 as IconId,
  "chevron-up": 83 as IconId,
  "chrome-close": 84 as IconId,
  "chrome-maximize": 85 as IconId,
  "chrome-minimize": 86 as IconId,
  "chrome-restore": 87 as IconId,
  "circle": 88 as IconId,
  "circle-outline": 88 as IconId,
  "debug-breakpoint-unverified": 88 as IconId,
  "terminal-decoration-incomplete": 88 as IconId,
  "circle-slash": 89 as IconId,
  "circuit-board": 90 as IconId,
  "clear-all": 91 as IconId,
  "clippy": 92 as IconId,
  "close-all": 93 as IconId,
  "cloud-download": 94 as IconId,
  "cloud-upload": 95 as IconId,
  "code": 96 as IconId,
  "collapse-all": 97 as IconId,
  "color-mode": 98 as IconId,
  "comment-discussion": 99 as IconId,
  "credit-card": 100 as IconId,
  "dash": 101 as IconId,
  "dashboard": 102 as IconId,
  "database": 103 as IconId,
  "debug-continue": 104 as IconId,
  "debug-disconnect": 105 as IconId,
  "debug-pause": 106 as IconId,
  "debug-restart": 107 as IconId,
  "debug-start": 108 as IconId,
  "debug-step-into": 109 as IconId,
  "debug-step-out": 110 as IconId,
  "debug-step-over": 111 as IconId,
  "debug-stop": 112 as IconId,
  "debug": 113 as IconId,
  "device-camera-video": 114 as IconId,
  "device-camera": 115 as IconId,
  "device-mobile": 116 as IconId,
  "diff-added": 117 as IconId,
  "diff-ignored": 118 as IconId,
  "diff-modified": 119 as IconId,
  "diff-removed": 120 as IconId,
  "diff-renamed": 121 as IconId,
  "diff": 122 as IconId,
  "diff-sidebyside": 122 as IconId,
  "discard": 123 as IconId,
  "editor-layout": 124 as IconId,
  "empty-window": 125 as IconId,
  "exclude": 126 as IconId,
  "extensions": 127 as IconId,
  "eye-closed": 128 as IconId,
  "file-binary": 129 as IconId,
  "file-code": 130 as IconId,
  "file-media": 131 as IconId,
  "file-pdf": 132 as IconId,
  "file-submodule": 133 as IconId,
  "file-symlink-directory": 134 as IconId,
  "file-symlink-file": 135 as IconId,
  "file-zip": 136 as IconId,
  "files": 137 as IconId,
  "filter": 138 as IconId,
  "flame": 139 as IconId,
  "fold-down": 140 as IconId,
  "fold-up": 141 as IconId,
  "fold": 142 as IconId,
  "folder-active": 143 as IconId,
  "folder-opened": 144 as IconId,
  "gear": 145 as IconId,
  "gift": 146 as IconId,
  "gist-secret": 147 as IconId,
  "git-commit": 148 as IconId,
  "git-compare": 149 as IconId,
  "compare-changes": 149 as IconId,
  "git-merge": 150 as IconId,
  "globe": 151 as IconId,
  "grabber": 152 as IconId,
  "graph": 153 as IconId,
  "gripper": 154 as IconId,
  "heart": 155 as IconId,
  "home": 156 as IconId,
  "horizontal-rule": 157 as IconId,
  "hubot": 158 as IconId,
  "inbox": 159 as IconId,
  "issue-reopened": 160 as IconId,
  "issues": 161 as IconId,
  "italic": 162 as IconId,
  "jersey": 163 as IconId,
  "json": 164 as IconId,
  "bracket": 164 as IconId,
  "kebab-vertical": 165 as IconId,
  "key": 166 as IconId,
  "law": 167 as IconId,
  "lightbulb-autofix": 168 as IconId,
  "link-external": 169 as IconId,
  "link": 170 as IconId,
  "list-ordered": 171 as IconId,
  "list-unordered": 172 as IconId,
  "live-share": 173 as IconId,
  "loading": 174 as IconId,
  "location": 175 as IconId,
  "mail-read": 176 as IconId,
  "mail": 177 as IconId,
  "markdown": 178 as IconId,
  "megaphone": 179 as IconId,
  "mention": 180 as IconId,
  "milestone": 181 as IconId,
  "git-pull-request-milestone": 181 as IconId,
  "mortar-board": 182 as IconId,
  "move": 183 as IconId,
  "multiple-windows": 184 as IconId,
  "mute": 185 as IconId,
  "no-newline": 186 as IconId,
  "note": 187 as IconId,
  "octoface": 188 as IconId,
  "open-preview": 189 as IconId,
  "package": 190 as IconId,
  "paintcan": 191 as IconId,
  "pin": 192 as IconId,
  "play": 193 as IconId,
  "run": 193 as IconId,
  "plug": 194 as IconId,
  "preserve-case": 195 as IconId,
  "preview": 196 as IconId,
  "project": 197 as IconId,
  "pulse": 198 as IconId,
  "question": 199 as IconId,
  "quote": 200 as IconId,
  "radio-tower": 201 as IconId,
  "reactions": 202 as IconId,
  "references": 203 as IconId,
  "refresh": 204 as IconId,
  "regex": 205 as IconId,
  "remote-explorer": 206 as IconId,
  "remote": 207 as IconId,
  "remove": 208 as IconId,
  "replace-all": 209 as IconId,
  "replace": 210 as IconId,
  "repo-clone": 211 as IconId,
  "repo-force-push": 212 as IconId,
  "repo-pull": 213 as IconId,
  "repo-push": 214 as IconId,
  "report": 215 as IconId,
  "request-changes": 216 as IconId,
  "rocket": 217 as IconId,
  "root-folder-opened": 218 as IconId,
  "root-folder": 219 as IconId,
  "rss": 220 as IconId,
  "save-all": 221 as IconId,
  "save-as": 222 as IconId,
  "save": 223 as IconId,
  "screen-full": 224 as IconId,
  "screen-normal": 225 as IconId,
  "search-stop": 226 as IconId,
  "server": 227 as IconId,
  "settings-gear": 228 as IconId,
  "settings": 229 as IconId,
  "shield": 230 as IconId,
  "smiley": 231 as IconId,
  "sort-precedence": 232 as IconId,
  "split-horizontal": 233 as IconId,
  "split-vertical": 234 as IconId,
  "squirrel": 235 as IconId,
  "star-full": 236 as IconId,
  "star-half": 237 as IconId,
  "symbol-class": 238 as IconId,
  "symbol-color": 239 as IconId,
  "symbol-constant": 240 as IconId,
  "symbol-enum-member": 241 as IconId,
  "symbol-field": 242 as IconId,
  "symbol-file": 243 as IconId,
  "symbol-interface": 244 as IconId,
  "symbol-keyword": 245 as IconId,
  "symbol-misc": 246 as IconId,
  "symbol-operator": 247 as IconId,
  "symbol-property": 248 as IconId,
  "wrench": 248 as IconId,
  "wrench-subaction": 248 as IconId,
  "symbol-snippet": 249 as IconId,
  "tasklist": 250 as IconId,
  "telescope": 251 as IconId,
  "text-size": 252 as IconId,
  "three-bars": 253 as IconId,
  "thumbsdown": 254 as IconId,
  "thumbsup": 255 as IconId,
  "tools": 256 as IconId,
  "triangle-down": 257 as IconId,
  "triangle-left": 258 as IconId,
  "triangle-right": 259 as IconId,
  "triangle-up": 260 as IconId,
  "unfold": 261 as IconId,
  "unlock": 262 as IconId,
  "unmute": 263 as IconId,
  "unverified": 264 as IconId,
  "verified": 265 as IconId,
  "versions": 266 as IconId,
  "vm-active": 267 as IconId,
  "vm-outline": 268 as IconId,
  "vm-running": 269 as IconId,
  "watch": 270 as IconId,
  "whitespace": 271 as IconId,
  "whole-word": 272 as IconId,
  "window": 273 as IconId,
  "word-wrap": 274 as IconId,
  "zoom-in": 275 as IconId,
  "zoom-out": 276 as IconId,
  "list-filter": 277 as IconId,
  "list-flat": 278 as IconId,
  "list-selection": 279 as IconId,
  "selection": 279 as IconId,
  "list-tree": 280 as IconId,
  "debug-breakpoint-function-unverified": 281 as IconId,
  "debug-breakpoint-function": 282 as IconId,
  "debug-breakpoint-function-disabled": 282 as IconId,
  "debug-stackframe-active": 283 as IconId,
  "circle-small-filled": 284 as IconId,
  "debug-stackframe-dot": 284 as IconId,
  "terminal-decoration-mark": 284 as IconId,
  "debug-stackframe": 285 as IconId,
  "debug-stackframe-focused": 285 as IconId,
  "debug-breakpoint-unsupported": 286 as IconId,
  "symbol-string": 287 as IconId,
  "debug-reverse-continue": 288 as IconId,
  "debug-step-back": 289 as IconId,
  "debug-restart-frame": 290 as IconId,
  "debug-alt": 291 as IconId,
  "call-incoming": 292 as IconId,
  "call-outgoing": 293 as IconId,
  "menu": 294 as IconId,
  "expand-all": 295 as IconId,
  "feedback": 296 as IconId,
  "git-pull-request-reviewer": 296 as IconId,
  "group-by-ref-type": 297 as IconId,
  "ungroup-by-ref-type": 298 as IconId,
  "account": 299 as IconId,
  "git-pull-request-assignee": 299 as IconId,
  "bell-dot": 300 as IconId,
  "debug-console": 301 as IconId,
  "library": 302 as IconId,
  "output": 303 as IconId,
  "run-all": 304 as IconId,
  "sync-ignored": 305 as IconId,
  "pinned": 306 as IconId,
  "server-process": 307 as IconId,
  "server-environment": 308 as IconId,
  "pass": 309 as IconId,
  "issue-closed": 309 as IconId,
  "stop-circle": 310 as IconId,
  "play-circle": 311 as IconId,
  "record": 312 as IconId,
  "debug-alt-small": 313 as IconId,
  "vm-connect": 314 as IconId,
  "cloud": 315 as IconId,
  "merge": 316 as IconId,
  "export": 317 as IconId,
  "graph-left": 318 as IconId,
  "magnet": 319 as IconId,
  "notebook": 320 as IconId,
  "redo": 321 as IconId,
  "check-all": 322 as IconId,
  "pinned-dirty": 323 as IconId,
  "pass-filled": 324 as IconId,
  "circle-large-filled": 325 as IconId,
  "circle-large": 326 as IconId,
  "circle-large-outline": 326 as IconId,
  "combine": 327 as IconId,
  "gather": 327 as IconId,
  "table": 328 as IconId,
  "variable-group": 329 as IconId,
  "type-hierarchy": 330 as IconId,
  "type-hierarchy-sub": 331 as IconId,
  "type-hierarchy-super": 332 as IconId,
  "git-pull-request-create": 333 as IconId,
  "run-above": 334 as IconId,
  "run-below": 335 as IconId,
  "notebook-template": 336 as IconId,
  "debug-rerun": 337 as IconId,
  "workspace-trusted": 338 as IconId,
  "workspace-untrusted": 339 as IconId,
  "workspace-unknown": 340 as IconId,
  "terminal-cmd": 341 as IconId,
  "terminal-debian": 342 as IconId,
  "terminal-linux": 343 as IconId,
  "terminal-powershell": 344 as IconId,
  "terminal-tmux": 345 as IconId,
  "terminal-ubuntu": 346 as IconId,
  "terminal-bash": 347 as IconId,
  "arrow-swap": 348 as IconId,
  "copy": 349 as IconId,
  "person-add": 350 as IconId,
  "filter-filled": 351 as IconId,
  "wand": 352 as IconId,
  "debug-line-by-line": 353 as IconId,
  "inspect": 354 as IconId,
  "layers": 355 as IconId,
  "layers-dot": 356 as IconId,
  "layers-active": 357 as IconId,
  "compass": 358 as IconId,
  "compass-dot": 359 as IconId,
  "compass-active": 360 as IconId,
  "issue-draft": 361 as IconId,
  "git-pull-request-closed": 362 as IconId,
  "git-pull-request-draft": 363 as IconId,
  "debug-all": 364 as IconId,
  "debug-coverage": 365 as IconId,
  "run-errors": 366 as IconId,
  "folder-library": 367 as IconId,
  "debug-continue-small": 368 as IconId,
  "beaker-stop": 369 as IconId,
  "graph-line": 370 as IconId,
  "graph-scatter": 371 as IconId,
  "pie-chart": 372 as IconId,
  "bracket-dot": 373 as IconId,
  "bracket-error": 374 as IconId,
  "lock-small": 375 as IconId,
  "verified-filled": 376 as IconId,
  "newline": 377 as IconId,
  "layout": 378 as IconId,
  "layout-activitybar-left": 379 as IconId,
  "layout-activitybar-right": 380 as IconId,
  "layout-panel-left": 381 as IconId,
  "layout-panel-center": 382 as IconId,
  "layout-panel-justify": 383 as IconId,
  "layout-panel-right": 384 as IconId,
  "layout-panel": 385 as IconId,
  "layout-sidebar-left": 386 as IconId,
  "layout-sidebar-right": 387 as IconId,
  "layout-statusbar": 388 as IconId,
  "layout-menubar": 389 as IconId,
  "layout-centered": 390 as IconId,
  "target": 391 as IconId,
  "indent": 392 as IconId,
  "record-small": 393 as IconId,
  "error-small": 394 as IconId,
  "terminal-decoration-error": 394 as IconId,
  "arrow-circle-down": 395 as IconId,
  "arrow-circle-left": 396 as IconId,
  "arrow-circle-right": 397 as IconId,
  "arrow-circle-up": 398 as IconId,
  "layout-sidebar-right-off": 399 as IconId,
  "layout-panel-off": 400 as IconId,
  "layout-sidebar-left-off": 401 as IconId,
  "blank": 402 as IconId,
  "heart-filled": 403 as IconId,
  "map": 404 as IconId,
  "map-horizontal": 404 as IconId,
  "fold-horizontal": 404 as IconId,
  "map-filled": 405 as IconId,
  "map-horizontal-filled": 405 as IconId,
  "fold-horizontal-filled": 405 as IconId,
  "circle-small": 406 as IconId,
  "bell-slash": 407 as IconId,
  "bell-slash-dot": 408 as IconId,
  "comment-unresolved": 409 as IconId,
  "git-pull-request-go-to-changes": 410 as IconId,
  "git-pull-request-new-changes": 411 as IconId,
  "search-fuzzy": 412 as IconId,
  "comment-draft": 413 as IconId,
  "send": 414 as IconId,
  "sparkle": 415 as IconId,
  "insert": 416 as IconId,
  "mic": 417 as IconId,
  "thumbsdown-filled": 418 as IconId,
  "thumbsup-filled": 419 as IconId,
  "coffee": 420 as IconId,
  "snake": 421 as IconId,
  "game": 422 as IconId,
  "vr": 423 as IconId,
  "chip": 424 as IconId,
  "piano": 425 as IconId,
  "music": 426 as IconId,
  "mic-filled": 427 as IconId,
  "repo-fetch": 428 as IconId,
  "lightbulb-sparkle": 429 as IconId,
  "robot": 430 as IconId,
  "sparkle-filled": 431 as IconId,
  "diff-multiple": 432 as IconId,
  "surround-with": 433 as IconId,
  "share": 434 as IconId,
  "git-stash": 435 as IconId,
  "git-stash-apply": 436 as IconId,
  "git-stash-pop": 437 as IconId,
  "code-oss": 438 as IconId,
  "run-coverage": 439 as IconId,
  "run-all-coverage": 440 as IconId,
  "coverage": 441 as IconId,
  "map-vertical": 442 as IconId,
  "fold-vertical": 442 as IconId,
  "map-vertical-filled": 443 as IconId,
  "fold-vertical-filled": 443 as IconId,
  "go-to-search": 444 as IconId,
  "percentage": 445 as IconId,
  "sort-percentage": 445 as IconId,
  "git-fetch": 446 as IconId,
  "add-small": 447 as IconId,
  "agent": 448 as IconId,
  "ai-agent": 448 as IconId,
  "arrow-circle-up-sparkle": 449 as IconId,
  "ask": 450 as IconId,
  "attach": 451 as IconId,
  "paperclip": 451 as IconId,
  "build": 452 as IconId,
  "chat-export": 453 as IconId,
  "chat-import": 454 as IconId,
  "chat-sparkle": 455 as IconId,
  "chat-sparkle-error": 456 as IconId,
  "chat-sparkle-warning": 457 as IconId,
  "clockface": 458 as IconId,
  "close-small": 459 as IconId,
  "cloud-small": 460 as IconId,
  "code-review": 461 as IconId,
  "collection": 462 as IconId,
  "collection-small": 463 as IconId,
  "comment-discussion-quote": 464 as IconId,
  "comment-discussion-sparkle": 465 as IconId,
  "compare": 466 as IconId,
  "cursor": 467 as IconId,
  "debug-connected": 468 as IconId,
  "developer-tools": 469 as IconId,
  "diff-single": 470 as IconId,
  "download": 471 as IconId,
  "edit-code": 472 as IconId,
  "edit-session": 473 as IconId,
  "edit-sparkle": 474 as IconId,
  "eraser": 475 as IconId,
  "extensions-large": 476 as IconId,
  "file-text": 477 as IconId,
  "fish1-happy": 478 as IconId,
  "fish1-neutral": 479 as IconId,
  "fish1-sad": 480 as IconId,
  "fish1-very-sad": 481 as IconId,
  "fish2-happy": 482 as IconId,
  "fish2-neutral": 483 as IconId,
  "fish2-sad": 484 as IconId,
  "fish2-very-sad": 485 as IconId,
  "fish3-happy": 486 as IconId,
  "fish3-neutral": 487 as IconId,
  "fish3-sad": 488 as IconId,
  "fish3-very-sad": 489 as IconId,
  "fish4-happy": 490 as IconId,
  "fish4-neutral": 491 as IconId,
  "fish4-sad": 492 as IconId,
  "fish4-very-sad": 493 as IconId,
  "flag": 494 as IconId,
  "forward": 495 as IconId,
  "gist": 496 as IconId,
  "git-branch": 497 as IconId,
  "git-branch-changes": 498 as IconId,
  "git-branch-checkout": 499 as IconId,
  "git-branch-conflicts": 500 as IconId,
  "git-branch-staged-changes": 501 as IconId,
  "git-pull-request-comment": 502 as IconId,
  "git-pull-request-done": 503 as IconId,
  "git-pull-request-error": 504 as IconId,
  "go-to-editing-session": 505 as IconId,
  "gripper-corner": 506 as IconId,
  "important": 507 as IconId,
  "index-zero": 508 as IconId,
  "keyboard-tab": 509 as IconId,
  "keyboard-tab-above": 510 as IconId,
  "keyboard-tab-below": 511 as IconId,
  "layout-density-compact": 512 as IconId,
  "layout-density-default": 513 as IconId,
  "layout-panel-dock": 514 as IconId,
  "layout-sidebar-left-dock": 515 as IconId,
  "layout-sidebar-right-dock": 516 as IconId,
  "lightbulb-empty": 517 as IconId,
  "mcp": 518 as IconId,
  "model-context-protocol": 518 as IconId,
  "merge-into": 519 as IconId,
  "metered-connection": 520 as IconId,
  "mic-download": 521 as IconId,
  "mic-off": 522 as IconId,
  "microsoft": 523 as IconId,
  "microsoft-logo": 523 as IconId,
  "new-collection": 524 as IconId,
  "new-session": 525 as IconId,
  "open-in-product": 526 as IconId,
  "open-in-window": 527 as IconId,
  "person-voice": 528 as IconId,
  "person-voice-filled": 529 as IconId,
  "quotes": 530 as IconId,
  "remove-small": 531 as IconId,
  "rename": 532 as IconId,
  "repo-pinned": 533 as IconId,
  "repo-selected": 534 as IconId,
  "report-question": 535 as IconId,
  "right-panel-hide": 536 as IconId,
  "right-panel-show": 537 as IconId,
  "run-with-deps": 538 as IconId,
  "screen-cut": 539 as IconId,
  "search-large": 540 as IconId,
  "search-sparkle": 541 as IconId,
  "send-to-remote-agent": 542 as IconId,
  "session-in-progress": 543 as IconId,
  "share-window": 544 as IconId,
  "skip": 545 as IconId,
  "strikethrough": 546 as IconId,
  "symbol-method-arrow": 547 as IconId,
  "terminal-git-bash": 548 as IconId,
  "terminal-secure": 549 as IconId,
  "thinking": 550 as IconId,
  "trophy": 551 as IconId,
  "unarchive": 552 as IconId,
  "unpin": 553 as IconId,
  "vm-pending": 554 as IconId,
  "vm-small": 555 as IconId,
  "voice-mode": 556 as IconId,
  "voice-mode-download": 557 as IconId,
  "window-active": 558 as IconId,
  "worktree": 559 as IconId,
  "worktree-small": 560 as IconId,
  "add-compact": 561 as IconId,
  "agent-compact": 562 as IconId,
  "arrow-up-compact": 563 as IconId,
  "ask-compact": 564 as IconId,
  "attach-compact": 565 as IconId,
  "beaker-compact": 566 as IconId,
  "book-compact": 567 as IconId,
  "check-compact": 568 as IconId,
  "checklist-compact": 569 as IconId,
  "chevron-down-compact": 570 as IconId,
  "chevron-left-compact": 571 as IconId,
  "chevron-right-compact": 572 as IconId,
  "chevron-up-compact": 573 as IconId,
  "circle-filled-compact": 574 as IconId,
  "circle-slash-compact": 575 as IconId,
  "circle-small-filled-compact": 576 as IconId,
  "close-compact": 577 as IconId,
  "cloud-compact": 578 as IconId,
  "cloud-download-compact": 579 as IconId,
  "cloud-upload-compact": 580 as IconId,
  "collapse-all-compact": 581 as IconId,
  "comment-compact": 582 as IconId,
  "comment-unresolved-compact": 583 as IconId,
  "debug-connected-compact": 584 as IconId,
  "debug-disconnect-compact": 585 as IconId,
  "edit-compact": 586 as IconId,
  "error-compact": 587 as IconId,
  "file-media-compact": 588 as IconId,
  "folder-compact": 589 as IconId,
  "folder-opened-compact": 590 as IconId,
  "gear-compact": 591 as IconId,
  "git-branch-compact": 592 as IconId,
  "important-compact": 593 as IconId,
  "library-compact": 594 as IconId,
  "lightbulb-compact": 595 as IconId,
  "loading-compact": 596 as IconId,
  "mic-compact": 597 as IconId,
  "mic-download-compact": 598 as IconId,
  "mic-off-compact": 599 as IconId,
  "pass-compact": 600 as IconId,
  "pass-filled-compact": 601 as IconId,
  "person-voice-compact": 602 as IconId,
  "person-voice-filled-compact": 603 as IconId,
  "project-compact": 604 as IconId,
  "record-keys-compact": 605 as IconId,
  "refresh-compact": 606 as IconId,
  "remote-compact": 607 as IconId,
  "repo-compact": 608 as IconId,
  "repo-forked-compact": 609 as IconId,
  "rocket-compact": 610 as IconId,
  "run-compact": 611 as IconId,
  "search-compact": 612 as IconId,
  "session-in-progress-compact": 613 as IconId,
  "settings-compact": 614 as IconId,
  "shield-compact": 615 as IconId,
  "sparkle-compact": 616 as IconId,
  "symbol-color-compact": 617 as IconId,
  "sync-compact": 618 as IconId,
  "terminal-compact": 619 as IconId,
  "vm-compact": 620 as IconId,
  "voice-mode-compact": 621 as IconId,
  "voice-mode-download-compact": 622 as IconId,
  "warning-compact": 623 as IconId,
  "window-compact": 624 as IconId,
  "worktree-compact": 625 as IconId,
  "marvell": 626 as IconId,
  "marvell-logo": 626 as IconId,
  "marvell-tech": 626 as IconId,
  "mrvl": 626 as IconId,
  "marvell-odsp": 627 as IconId,
  "odsp": 627 as IconId,
  "optical-dsp": 627 as IconId,
  "marvell-ara": 628 as IconId,
  "ara-dsp": 628 as IconId,
  "ara-1600g": 628 as IconId,
  "marvell-nova": 629 as IconId,
  "nova-dsp": 629 as IconId,
  "nova-2": 629 as IconId,
  "marvell-spica": 630 as IconId,
  "spica-dsp": 630 as IconId,
  "spica-gen2": 630 as IconId,
  "marvell-orion": 631 as IconId,
  "orion-dsp": 631 as IconId,
  "canopus-coherent": 631 as IconId,
  "marvell-aquila": 632 as IconId,
  "aquila-dsp": 632 as IconId,
  "coherent-lite": 632 as IconId,
  "marvell-colorz": 633 as IconId,
  "colorz-800": 633 as IconId,
  "colorz": 633 as IconId,
  "marvell-alaska-phy": 634 as IconId,
  "alaska-c": 634 as IconId,
  "alaska-phy": 634 as IconId,
  "marvell-alaska-aec": 635 as IconId,
  "alaska-a": 635 as IconId,
  "marvell-aec": 635 as IconId,
  "marvell-alaska-pcie": 636 as IconId,
  "alaska-p": 636 as IconId,
  "pcie-retimer": 636 as IconId,
  "marvell-teralynx": 637 as IconId,
  "teralynx": 637 as IconId,
  "teralynx-t100": 637 as IconId,
  "marvell-structera": 638 as IconId,
  "structera": 638 as IconId,
  "leo-cxl": 638 as IconId,
  "marvell-octeon": 639 as IconId,
  "octeon": 639 as IconId,
  "octeon-10": 639 as IconId,
  "marvell-sipho-3d": 640 as IconId,
  "sipho-3d": 640 as IconId,
  "light-engine": 640 as IconId,
  "marvell-custom-xpu": 641 as IconId,
  "custom-xpu": 641 as IconId,
  "xpu-asic": 641 as IconId,
  "marvell-cpc": 642 as IconId,
  "co-packaged-copper": 642 as IconId,
  "marvell-flyover": 642 as IconId,
  "inphi-heritage": 643 as IconId,
  "inphi": 643 as IconId,
  "polaris-dsp": 643 as IconId,
  "eye-nrz": 644 as IconId,
  "nrz-eye": 644 as IconId,
  "nrz": 644 as IconId,
  "eye-pam4": 645 as IconId,
  "pam4-eye": 645 as IconId,
  "pam4": 645 as IconId,
  "eye-pam6": 646 as IconId,
  "pam6-eye": 646 as IconId,
  "pam6": 646 as IconId,
  "eye-pam8": 647 as IconId,
  "pam8-eye": 647 as IconId,
  "pam8": 647 as IconId,
  "waveform-nrz": 648 as IconId,
  "nrz-wave": 648 as IconId,
  "pulse-nrz": 648 as IconId,
  "waveform-pam4": 649 as IconId,
  "pam4-wave": 649 as IconId,
  "pulse-pam4": 649 as IconId,
  "waveform-pam6": 650 as IconId,
  "pam6-wave": 650 as IconId,
  "pulse-pam6": 650 as IconId,
  "constellation-16qam": 651 as IconId,
  "16qam": 651 as IconId,
  "iq-constellation": 651 as IconId,
  "gearbox-nrz-pam4": 652 as IconId,
  "serdes-gearbox": 652 as IconId,
  "mux-gearbox": 652 as IconId,
  "gray-code-mapper": 653 as IconId,
  "precoder": 653 as IconId,
  "gray-mapper": 653 as IconId,
  "rlm-linearity": 654 as IconId,
  "rlm-slicer": 654 as IconId,
  "oma-levels": 654 as IconId,
  "tdecq-eye-mask": 655 as IconId,
  "tdecq": 655 as IconId,
  "eye-mask": 655 as IconId,
  "bathtub-ber": 656 as IconId,
  "bathtub-curve": 656 as IconId,
  "eye-margin": 656 as IconId,
  "ber-waterfall": 657 as IconId,
  "fec-waterfall": 657 as IconId,
  "coding-gain": 657 as IconId,
  "nyquist-insertion-loss": 658 as IconId,
  "sdd21-loss": 658 as IconId,
  "nyquist-il": 658 as IconId,
  "jitter-histogram": 659 as IconId,
  "rj-dj-jitter": 659 as IconId,
  "phase-jitter": 659 as IconId,
  "serdes-diff-pair": 660 as IconId,
  "diff-pair": 660 as IconId,
  "cei-224g": 660 as IconId,
  "snr-margin-gauge": 661 as IconId,
  "snr-meter": 661 as IconId,
  "feco-margin": 661 as IconId,
  "dsp-adc-sar": 662 as IconId,
  "rx-adc": 662 as IconId,
  "adc-dsp": 662 as IconId,
  "dsp-dac-tx": 663 as IconId,
  "tx-dac": 663 as IconId,
  "dac-dsp": 663 as IconId,
  "dsp-ctle": 664 as IconId,
  "ctle": 664 as IconId,
  "rx-ctle": 664 as IconId,
  "dsp-ffe-taps": 665 as IconId,
  "ffe-taps": 665 as IconId,
  "fir-equalizer": 665 as IconId,
  "dsp-dfe-loop": 666 as IconId,
  "dfe-loop": 666 as IconId,
  "rx-dfe": 666 as IconId,
  "dsp-mlsd-trellis": 667 as IconId,
  "mlsd": 667 as IconId,
  "viterbi-trellis": 667 as IconId,
  "dsp-cdr-pll": 668 as IconId,
  "cdr-pll": 668 as IconId,
  "clock-recovery": 668 as IconId,
  "fec-concatenated": 669 as IconId,
  "feco-feci": 669 as IconId,
  "kp4-fec": 669 as IconId,
  "fec-syndrome-bin": 670 as IconId,
  "fec-monitor": 670 as IconId,
  "fec-bins": 670 as IconId,
  "xbar-8x8": 671 as IconId,
  "serdes-xbar": 671 as IconId,
  "lane-crossbar": 671 as IconId,
  "prbs-generator": 672 as IconId,
  "prbs-31q": 672 as IconId,
  "lfsr-prbs": 672 as IconId,
  "loopback-host-line": 673 as IconId,
  "serdes-loopback": 673 as IconId,
  "line-loopback": 673 as IconId,
  "an-lt-handshake": 674 as IconId,
  "an-lt": 674 as IconId,
  "link-training": 674 as IconId,
  "retimer-clock-clean": 675 as IconId,
  "retimer": 675 as IconId,
  "clock-retimer": 675 as IconId,
  "ptp-1588-sync": 676 as IconId,
  "ieee-1588": 676 as IconId,
  "ptp-synce": 676 as IconId,
  "macsec-line-crypto": 677 as IconId,
  "macsec": 677 as IconId,
  "aes-256-phy": 677 as IconId,
  "reflection-canceller": 678 as IconId,
  "echo-canceller": 678 as IconId,
  "dsp-rc": 678 as IconId,
  "cmis-i2c-telemetry": 679 as IconId,
  "cmis-5": 679 as IconId,
  "mdio-regs": 679 as IconId,
  "tia-amplifier": 680 as IconId,
  "marvell-tia": 680 as IconId,
  "in11269-tia": 680 as IconId,
  "laser-modulator-driver": 681 as IconId,
  "eml-driver": 681 as IconId,
  "laser-driver": 681 as IconId,
  "cw-laser-source": 682 as IconId,
  "cw-laser": 682 as IconId,
  "dfb-laser": 682 as IconId,
  "mzm-ring-modulator": 683 as IconId,
  "mzm-modulator": 683 as IconId,
  "ring-modulator": 683 as IconId,
  "pd-photodiode-array": 684 as IconId,
  "pd-array": 684 as IconId,
  "photodiode": 684 as IconId,
  "wdm-8lambda-mux": 685 as IconId,
  "wdm-mux": 685 as IconId,
  "8-lambda": 685 as IconId,
  "osfp-1600g-module": 686 as IconId,
  "osfp-1600g": 686 as IconId,
  "osfp": 686 as IconId,
  "qsfp-dd-module": 687 as IconId,
  "qsfp-dd": 687 as IconId,
  "qsfpdd800": 687 as IconId,
  "lpo-linear-optics": 688 as IconId,
  "lpo-optics": 688 as IconId,
  "linear-pluggable": 688 as IconId,
  "tro-lro-optics": 689 as IconId,
  "tro-optics": 689 as IconId,
  "lro-optics": 689 as IconId,
  "cpo-copackaged-optics": 690 as IconId,
  "cpo": 690 as IconId,
  "copackaged-optics": 690 as IconId,
  "npo-near-packaged": 691 as IconId,
  "npo": 691 as IconId,
  "near-packaged-optics": 691 as IconId,
  "aec-active-cable": 692 as IconId,
  "aec-cable": 692 as IconId,
  "active-copper": 692 as IconId,
  "dac-backplane-trace": 693 as IconId,
  "cabled-backplane": 693 as IconId,
  "dac-copper": 693 as IconId,
  "ualink-scaleup-mesh": 694 as IconId,
  "ualink": 694 as IconId,
  "scaleup-fabric": 694 as IconId,
  "pcie-retimer-lane": 695 as IconId,
  "pcie-gen6": 695 as IconId,
  "pcie-gen7": 695 as IconId,
  "cxl-memory-pool": 696 as IconId,
  "cxl-pool": 696 as IconId,
  "cxl-3": 696 as IconId,
  "roce-ib-xdr-fabric": 697 as IconId,
  "ib-xdr": 697 as IconId,
  "roce-fabric": 697 as IconId,
  "dag-pipeline": 698 as IconId,
  "directed-acyclic-graph": 698 as IconId,
  "swimlane-board": 699 as IconId,
  "swimlanes": 699 as IconId,
  "petri-token": 700 as IconId,
  "state-initial": 700 as IconId,
  "bipartite-bridge": 701 as IconId,
  "pen-tool": 702 as IconId,
  "pen-bezier": 702 as IconId,
  "bezier-curve": 703 as IconId,
  "bezier-handle": 703 as IconId,
  "vector-curve": 703 as IconId,
  "pen-tool-plus": 704 as IconId,
  "anchor-add": 704 as IconId,
  "pen-tool-minus": 705 as IconId,
  "anchor-remove": 705 as IconId,
  "lasso": 706 as IconId,
  "lasso-select": 706 as IconId,
  "polygon-lasso": 707 as IconId,
  "magic-wand": 708 as IconId,
  "pipette": 709 as IconId,
  "eyedropper-pipette": 709 as IconId,
  "brush": 710 as IconId,
  "paint-brush": 710 as IconId,
  "spray-can": 711 as IconId,
  "airbrush-spray": 711 as IconId,
  "stamp": 712 as IconId,
  "clone-stamp": 712 as IconId,
  "bandage": 713 as IconId,
  "healing-bandaid": 713 as IconId,
  "bandaid": 713 as IconId,
  "paint-bucket": 714 as IconId,
  "gradient": 715 as IconId,
  "gradient-stop": 715 as IconId,
  "crop": 716 as IconId,
  "crop-marks": 716 as IconId,
  "slice": 717 as IconId,
  "slice-knife": 717 as IconId,
  "knife": 717 as IconId,
  "scissors": 718 as IconId,
  "scissors-cut": 718 as IconId,
  "artboard": 719 as IconId,
  "artboard-frame": 719 as IconId,
  "grid-dots": 720 as IconId,
  "crosshair": 721 as IconId,
  "guides-crosshair": 721 as IconId,
  "perspective": 722 as IconId,
  "perspective-grid": 722 as IconId,
  "blend": 723 as IconId,
  "blend-steps": 723 as IconId,
  "border-radius": 724 as IconId,
  "corner-radius": 724 as IconId,
  "line-weight": 725 as IconId,
  "stroke-width": 725 as IconId,
  "align-start-vertical": 726 as IconId,
  "align-edges-left": 726 as IconId,
  "align-center-vertical": 727 as IconId,
  "align-center-h": 727 as IconId,
  "align-end-vertical": 728 as IconId,
  "align-edges-right": 728 as IconId,
  "align-start-horizontal": 729 as IconId,
  "align-edges-top": 729 as IconId,
  "align-center-horizontal": 730 as IconId,
  "align-middle-v": 730 as IconId,
  "align-end-horizontal": 731 as IconId,
  "align-edges-bottom": 731 as IconId,
  "align-horizontal-space-around": 732 as IconId,
  "distribute-spacing-h": 732 as IconId,
  "align-vertical-space-around": 733 as IconId,
  "distribute-spacing-v": 733 as IconId,
  "squares-unite": 734 as IconId,
  "boolean-union": 734 as IconId,
  "pathfinder-unite": 734 as IconId,
  "squares-subtract": 735 as IconId,
  "boolean-subtract": 735 as IconId,
  "pathfinder-minus": 735 as IconId,
  "squares-intersect": 736 as IconId,
  "boolean-intersect": 736 as IconId,
  "squares-exclude": 737 as IconId,
  "boolean-exclude": 737 as IconId,
  "squares-divide": 738 as IconId,
  "boolean-divide": 738 as IconId,
  "flip-horizontal": 739 as IconId,
  "flip-vertical": 740 as IconId,
  "rotate-cw": 741 as IconId,
  "rotate-cw-90": 741 as IconId,
  "rotate-ccw": 742 as IconId,
  "rotate-ccw-90": 742 as IconId,
  "scaling": 743 as IconId,
  "scale-origin": 743 as IconId,
  "skew-x": 744 as IconId,
  "skew-shear": 744 as IconId,
  "layout-list": 745 as IconId,
  "auto-layout-hug": 745 as IconId,
  "auto-layout": 745 as IconId,
  "cube": 746 as IconId,
  "cube-wireframe": 746 as IconId,
  "box-3d": 746 as IconId,
  "axis-3d": 747 as IconId,
  "gizmo-axes-3d": 747 as IconId,
  "axes-3d": 747 as IconId,
  "orbit": 748 as IconId,
  "camera-orbit": 748 as IconId,
  "orthographic": 749 as IconId,
  "camera-ortho": 749 as IconId,
  "extrude-face": 750 as IconId,
  "fillet": 751 as IconId,
  "fillet-chamfer": 751 as IconId,
  "bevel-edge": 751 as IconId,
  "revolve": 752 as IconId,
  "revolve-lathe": 752 as IconId,
  "boolean-3d": 753 as IconId,
  "uv-unwrap": 754 as IconId,
  "bone": 755 as IconId,
  "bone-rig": 755 as IconId,
  "vertex-snap": 756 as IconId,
  "edge-loop": 757 as IconId,
  "face-normals": 758 as IconId,
  "voxels": 759 as IconId,
  "voxel-grid": 759 as IconId,
  "point-cloud": 760 as IconId,
  "lidar-points": 760 as IconId,
  "sphere": 761 as IconId,
  "shader-sphere": 761 as IconId,
  "hemisphere": 762 as IconId,
  "hdri-dome": 762 as IconId,
  "frustum": 763 as IconId,
  "frustum-bounds": 763 as IconId,
  "sliders-vertical": 764 as IconId,
  "fader-sliders": 764 as IconId,
  "sliders": 764 as IconId,
  "sliders-v": 764 as IconId,
  "dialpad": 765 as IconId,
  "rotary-knob": 765 as IconId,
  "dial-knob": 765 as IconId,
  "audio-waveform": 766 as IconId,
  "waveform-audio": 766 as IconId,
  "soundwave": 766 as IconId,
  "keyboard-music": 767 as IconId,
  "midi-piano": 767 as IconId,
  "metronome": 768 as IconId,
  "metronome-tick": 768 as IconId,
  "audio-lines": 769 as IconId,
  "spectrum-bars": 769 as IconId,
  "equalizer-bars": 769 as IconId,
  "wave-sine": 770 as IconId,
  "oscilloscope-sine": 770 as IconId,
  "sine-wave": 770 as IconId,
  "logic-edge-rise": 771 as IconId,
  "logic-edge-fall": 772 as IconId,
  "bus-bundle": 773 as IconId,
  "hex-bus": 773 as IconId,
  "wave-square": 774 as IconId,
  "clock-signal": 774 as IconId,
  "trigger-threshold": 775 as IconId,
  "playhead": 776 as IconId,
  "marker-flag-time": 776 as IconId,
  "keyframe": 777 as IconId,
  "keyframe-diamond": 777 as IconId,
  "ease-in-out": 778 as IconId,
  "keyframe-bezier": 778 as IconId,
  "easing-curve": 778 as IconId,
  "scissors-line-dashed": 779 as IconId,
  "razor-blade": 779 as IconId,
  "clip-split": 779 as IconId,
  "ripple-trim": 780 as IconId,
  "timecode": 781 as IconId,
  "timecode-smpte": 781 as IconId,
  "loop-region": 782 as IconId,
  "headphones": 783 as IconId,
  "solo-headphone": 783 as IconId,
  "heading-1": 784 as IconId,
  "heading-h1": 784 as IconId,
  "h1": 784 as IconId,
  "heading-2": 785 as IconId,
  "heading-h2": 785 as IconId,
  "h2": 785 as IconId,
  "heading-3": 786 as IconId,
  "heading-h3": 786 as IconId,
  "h3": 786 as IconId,
  "underline": 787 as IconId,
  "text-underline": 787 as IconId,
  "subscript": 788 as IconId,
  "text-subscript": 788 as IconId,
  "superscript": 789 as IconId,
  "text-superscript": 789 as IconId,
  "pilcrow": 790 as IconId,
  "pilcrow-paragraph": 790 as IconId,
  "align-left": 791 as IconId,
  "text-align-left": 791 as IconId,
  "align-center": 792 as IconId,
  "text-align-center": 792 as IconId,
  "align-right": 793 as IconId,
  "text-align-right": 793 as IconId,
  "align-justify": 794 as IconId,
  "text-align-justify": 794 as IconId,
  "text-quote": 795 as IconId,
  "blockquote-indent": 795 as IconId,
  "callout": 796 as IconId,
  "callout-panel": 796 as IconId,
  "slash": 797 as IconId,
  "slash-command": 797 as IconId,
  "list-collapse": 798 as IconId,
  "toggle-block": 798 as IconId,
  "row-insert-bottom": 799 as IconId,
  "table-add-row": 799 as IconId,
  "column-insert-right": 800 as IconId,
  "table-add-col": 800 as IconId,
  "merge-cells-horizontal": 801 as IconId,
  "table-merge-cells": 801 as IconId,
  "sigma": 802 as IconId,
  "math-sigma": 802 as IconId,
  "asterisk": 803 as IconId,
  "footnote-ref": 803 as IconId,
  "key-round": 804 as IconId,
  "passkey-biometric": 804 as IconId,
  "passkey": 804 as IconId,
  "fingerprint": 805 as IconId,
  "fingerprint-scan": 805 as IconId,
  "shield-check": 806 as IconId,
  "totp-shield": 806 as IconId,
  "two-factor": 806 as IconId,
  "api-gateway": 807 as IconId,
  "webhook": 808 as IconId,
  "webhook-hook": 808 as IconId,
  "gpu": 809 as IconId,
  "gpu-card": 809 as IconId,
  "memory-stick": 810 as IconId,
  "ram-dimm": 810 as IconId,
  "hard-drive": 811 as IconId,
  "nvme-ssd": 811 as IconId,
  "ssd-drive": 811 as IconId,
  "container": 812 as IconId,
  "docker-container-box": 812 as IconId,
  "container-crate": 812 as IconId,
  "boxes": 813 as IconId,
  "k8s-pod": 813 as IconId,
  "network": 814 as IconId,
  "load-balancer": 814 as IconId,
  "brick-wall": 815 as IconId,
  "firewall-brick": 815 as IconId,
  "firewall": 815 as IconId,
  "qr-code": 816 as IconId,
  "qr-matrix": 816 as IconId,
  "barcode": 817 as IconId,
  "barcode-scan": 817 as IconId,
  "nfc": 818 as IconId,
  "nfc-waves": 818 as IconId,
  "wifi": 819 as IconId,
  "wifi-bars": 819 as IconId,
  "battery-charging": 820 as IconId,
  "sun": 821 as IconId,
  "sun-light": 821 as IconId,
  "moon": 822 as IconId,
  "moon-dark": 822 as IconId,
  "chart-candlestick": 823 as IconId,
  "ohlc": 823 as IconId,
  "chart-area": 824 as IconId,
  "radar": 825 as IconId,
  "chart-radar": 825 as IconId,
  "gauge": 826 as IconId,
  "gauge-speedometer": 826 as IconId,
  "speedometer": 826 as IconId,
  "toggle-right": 827 as IconId,
  "toggle-switch-on": 827 as IconId,
  "toggle-left": 828 as IconId,
  "toggle-switch-off": 828 as IconId,
  "segmented-control": 829 as IconId,
  "segmented-tabs": 829 as IconId,
  "breadcrumbs": 830 as IconId,
  "breadcrumb-trail": 830 as IconId,
  "kanban": 831 as IconId,
  "kanban-columns": 831 as IconId,
  "chart-gantt": 832 as IconId,
  "gantt-bars": 832 as IconId,
  "gantt": 832 as IconId,
  "mind-map": 833 as IconId,
  "mindmap-branch": 833 as IconId,
  "mindmap": 833 as IconId,
  "command": 834 as IconId,
  "command-key": 834 as IconId,
  "cmd-key": 834 as IconId,
  "option": 835 as IconId,
  "option-alt-key": 835 as IconId,
  "alt-key": 835 as IconId,
  "arrow-big-up": 836 as IconId,
  "shift-cap-key": 836 as IconId,
  "shift-key": 836 as IconId,
  "mouse-pointer-click": 837 as IconId,
  "cursor-pointer": 837 as IconId,
  "mouse-pointer": 837 as IconId,
  "hand": 838 as IconId,
  "cursor-hand-grab": 838 as IconId,
  "hand-pan": 838 as IconId,
  "pushpin": 839 as IconId,
  "pin-diagonal": 839 as IconId,
  "sparkles": 840 as IconId,
  "sparkles-ai": 840 as IconId,
  "receipt": 841 as IconId,
  "receipt-invoice": 841 as IconId,
  "wallet": 842 as IconId,
  "wallet-card": 842 as IconId,
  "wand-sparkles": 843 as IconId,
  "wand-sparkle": 843 as IconId,
  "panel-bottom-open": 844 as IconId,
  "bottom-panel-show": 844 as IconId,
  "panel-bottom-close": 845 as IconId,
  "bottom-panel-hide": 845 as IconId,
  "picture-in-picture-2": 846 as IconId,
  "floating-window": 846 as IconId,
  "upload": 847 as IconId,
  "box-select": 848 as IconId,
  "marquee-selection": 848 as IconId,
  "square-terminal": 849 as IconId,
  "terminal-sparkle": 849 as IconId,
  "component-1": 850 as IconId,
  "radix-component-1": 850 as IconId,
  "component-2": 851 as IconId,
  "radix-component-2": 851 as IconId,
  "component-instance": 852 as IconId,
  "instance-diamond": 852 as IconId,
  "component-boolean": 853 as IconId,
  "boolean-prop": 853 as IconId,
  "component-placeholder": 854 as IconId,
  "slot-placeholder": 854 as IconId,
  "tokens": 855 as IconId,
  "design-tokens": 855 as IconId,
  "dimensions": 856 as IconId,
  "size-dimensions": 856 as IconId,
  "aspect-ratio": 857 as IconId,
  "ratio-box": 857 as IconId,
  "margin": 858 as IconId,
  "box-margin": 858 as IconId,
  "padding": 859 as IconId,
  "box-padding": 859 as IconId,
  "border-all": 860 as IconId,
  "border-grid": 860 as IconId,
  "border-split": 861 as IconId,
  "border-inner": 861 as IconId,
  "border-dashed": 862 as IconId,
  "line-dashed": 862 as IconId,
  "border-dotted": 863 as IconId,
  "line-dotted": 863 as IconId,
  "corners": 864 as IconId,
  "frame-corners": 864 as IconId,
  "section": 865 as IconId,
  "figma-section": 865 as IconId,
  "view-grid": 866 as IconId,
  "radix-grid": 866 as IconId,
  "view-vertical": 867 as IconId,
  "three-columns": 867 as IconId,
  "view-horizontal": 868 as IconId,
  "three-rows": 868 as IconId,
  "mixer-horizontal": 869 as IconId,
  "sliders-horizontal": 869 as IconId,
  "mask-on": 870 as IconId,
  "clipping-mask": 870 as IconId,
  "mask-off": 871 as IconId,
  "unmask": 871 as IconId,
  "shadow": 872 as IconId,
  "drop-shadow": 872 as IconId,
  "shadow-inner": 873 as IconId,
  "inner-shadow": 873 as IconId,
  "opacity": 874 as IconId,
  "alpha-opacity": 874 as IconId,
  "blending-mode": 875 as IconId,
  "blend-circles": 875 as IconId,
  "letter-case-capitalize": 876 as IconId,
  "letter-case": 876 as IconId,
  "line-height": 877 as IconId,
  "leading-height": 877 as IconId,
  "adjustments-horizontal": 878 as IconId,
  "hero-adjustments": 878 as IconId,
  "academic-cap": 879 as IconId,
  "graduation-cap": 879 as IconId,
  "archive-box-arrow-down": 880 as IconId,
  "archive-down": 880 as IconId,
  "arrows-pointing-out": 881 as IconId,
  "expand-corners": 881 as IconId,
  "arrows-pointing-in": 882 as IconId,
  "collapse-corners": 882 as IconId,
  "arrows-right-left": 883 as IconId,
  "swap-horizontal": 883 as IconId,
  "arrows-up-down": 884 as IconId,
  "sort-vertical": 884 as IconId,
  "backspace": 885 as IconId,
  "key-backspace": 885 as IconId,
  "banknotes": 886 as IconId,
  "cash-bills": 886 as IconId,
  "bars-arrow-down": 887 as IconId,
  "sort-desc": 887 as IconId,
  "bars-arrow-up": 888 as IconId,
  "sort-asc": 888 as IconId,
  "bolt-slash": 889 as IconId,
  "zap-off": 889 as IconId,
  "building-library": 890 as IconId,
  "bank-columns": 890 as IconId,
  "building-office-2": 891 as IconId,
  "office-building": 891 as IconId,
  "chart-bar-square": 892 as IconId,
  "analytics-square": 892 as IconId,
  "clipboard-document-check": 893 as IconId,
  "clipboard-check": 893 as IconId,
  "clipboard-document-list": 894 as IconId,
  "clipboard-list": 894 as IconId,
  "command-line": 895 as IconId,
  "cli-window": 895 as IconId,
  "cpu-chip": 896 as IconId,
  "processor-chip": 896 as IconId,
  "cube-transparent": 897 as IconId,
  "isometric-cube": 897 as IconId,
  "currency-dollar": 898 as IconId,
  "dollar-circle": 898 as IconId,
  "document-magnifying-glass": 899 as IconId,
  "file-search": 899 as IconId,
  "funnel": 900 as IconId,
  "hero-funnel": 900 as IconId,
  "queue-list": 901 as IconId,
  "job-queue": 901 as IconId,
  "rectangle-group": 902 as IconId,
  "widget-group": 902 as IconId,
  "swatch": 903 as IconId,
  "palette-swatch": 903 as IconId,
  "viewfinder-circle": 904 as IconId,
  "reticle-focus": 904 as IconId,
  "cloud-arrow-up": 905 as IconId,
  "deploy-cloud": 905 as IconId,
  "bare-metal-server": 906 as IconId,
  "rack-server": 906 as IconId,
  "bastion-host": 907 as IconId,
  "jump-host": 907 as IconId,
  "block-storage": 908 as IconId,
  "san-blocks": 908 as IconId,
  "object-storage": 909 as IconId,
  "s3-bucket": 909 as IconId,
  "cloud-satellite": 910 as IconId,
  "edge-satellite": 910 as IconId,
  "data-vis-1": 911 as IconId,
  "chord-diagram": 911 as IconId,
  "data-lineage": 912 as IconId,
  "lineage-graph": 912 as IconId,
  "data-refinery": 913 as IconId,
  "etl-refinery": 913 as IconId,
  "decision-tree": 914 as IconId,
  "carbon-tree": 914 as IconId,
  "edge-node": 915 as IconId,
  "iot-edge-node": 915 as IconId,
  "edge-cluster": 916 as IconId,
  "cluster-mesh": 916 as IconId,
  "event-schedule": 917 as IconId,
  "calendar-clock": 917 as IconId,
  "flow-stream": 918 as IconId,
  "kafka-stream": 918 as IconId,
  "hybrid-networking": 919 as IconId,
  "hybrid-link": 919 as IconId,
  "iot-platform": 920 as IconId,
  "sensor-hub": 920 as IconId,
  "machine-learning-model": 921 as IconId,
  "ml-model": 921 as IconId,
  "mainframe": 922 as IconId,
  "ibm-z": 922 as IconId,
  "microservices-1": 923 as IconId,
  "service-mesh": 923 as IconId,
  "model-alt": 924 as IconId,
  "entity-model": 924 as IconId,
  "network-4": 925 as IconId,
  "mesh-topology": 925 as IconId,
  "neural-network": 926 as IconId,
  "mlp-layers": 926 as IconId,
  "pipeline": 927 as IconId,
  "stage-pipeline": 927 as IconId,
  "policy": 928 as IconId,
  "compliance-policy": 928 as IconId,
  "rule-draft": 929 as IconId,
  "policy-draft": 929 as IconId,
  "security-services": 930 as IconId,
  "secops": 930 as IconId,
  "topology-bus": 931 as IconId,
  "system-bus": 931 as IconId,
  "virtual-private-cloud": 932 as IconId,
  "vpc-cloud": 932 as IconId,
  "3d-select-face": 933 as IconId,
  "select-face": 933 as IconId,
  "3d-select-edge": 934 as IconId,
  "select-edge": 934 as IconId,
  "3d-select-point": 935 as IconId,
  "select-vertex": 935 as IconId,
  "3d-select-solid": 936 as IconId,
  "select-solid": 936 as IconId,
  "3d-bridge": 937 as IconId,
  "mesh-bridge": 937 as IconId,
  "3d-draft-arc": 938 as IconId,
  "cad-arc": 938 as IconId,
  "ar-tag": 939 as IconId,
  "ar-badge": 939 as IconId,
  "vr-tag": 940 as IconId,
  "vr-badge": 940 as IconId,
  "color-wheel": 941 as IconId,
  "hue-wheel": 941 as IconId,
  "cylinder": 942 as IconId,
  "primitive-cylinder": 942 as IconId,
  "depth": 943 as IconId,
  "z-depth": 943 as IconId,
  "drone": 944 as IconId,
  "uav-drone": 944 as IconId,
  "gimbal": 945 as IconId,
  "stabilizer-gimbal": 945 as IconId,
  "keyframe-align-center": 946 as IconId,
  "keyframe-center": 946 as IconId,
  "keyframe-position": 947 as IconId,
  "motion-keyframe": 947 as IconId,
  "lens": 948 as IconId,
  "camera-lens": 948 as IconId,
  "ease-curve-control-points": 949 as IconId,
  "cubic-bezier": 949 as IconId,
  "orthogonal-view": 950 as IconId,
  "ortho-grid": 950 as IconId,
  "panorama-enlarge": 951 as IconId,
  "wide-viewport": 951 as IconId,
  "pcb": 952 as IconId,
  "pcb-traces": 952 as IconId,
  "perspective-view": 953 as IconId,
  "vanishing-grid": 953 as IconId,
  "prism": 954 as IconId,
  "optical-prism": 954 as IconId,
  "projector": 955 as IconId,
  "beamer": 955 as IconId,
  "rings": 956 as IconId,
  "linked-rings": 956 as IconId,
  "scanning": 957 as IconId,
  "ocr-scan": 957 as IconId,
  "voice-square": 958 as IconId,
  "harmonic-wave": 958 as IconId,
  "sound-high": 959 as IconId,
  "volume-max": 959 as IconId,
  "media-video-list": 960 as IconId,
  "video-playlist": 960 as IconId,
  "aperture": 961 as IconId,
  "camera-iris": 961 as IconId,
  "award": 962 as IconId,
  "medal-ribbon": 962 as IconId,
  "cast": 963 as IconId,
  "wireless-cast": 963 as IconId,
  "chevrons-down": 964 as IconId,
  "double-chevron-down": 964 as IconId,
  "chevrons-left": 965 as IconId,
  "double-chevron-left": 965 as IconId,
  "chevrons-right": 966 as IconId,
  "double-chevron-right": 966 as IconId,
  "chevrons-up": 967 as IconId,
  "double-chevron-up": 967 as IconId,
  "cloud-lightning": 968 as IconId,
  "storm-bolt": 968 as IconId,
  "cloud-rain": 969 as IconId,
  "weather-rain": 969 as IconId,
  "columns": 970 as IconId,
  "two-columns": 970 as IconId,
  "corner-down-right": 971 as IconId,
  "indent-arrow": 971 as IconId,
  "corner-up-left": 972 as IconId,
  "return-up-left": 972 as IconId,
  "droplet": 973 as IconId,
  "water-droplet": 973 as IconId,
  "fast-forward": 974 as IconId,
  "ff-media": 974 as IconId,
  "rewind": 975 as IconId,
  "rw-media": 975 as IconId,
  "feather": 976 as IconId,
  "feather-quill": 976 as IconId,
  "film": 977 as IconId,
  "film-strip": 977 as IconId,
  "life-buoy": 978 as IconId,
  "help-buoy": 978 as IconId,
  "navigation-2": 979 as IconId,
  "gps-heading": 979 as IconId,
  "sunrise": 980 as IconId,
  "dawn-sun": 980 as IconId,
  "thermometer": 981 as IconId,
  "temp-sensor": 981 as IconId,
  "trending-up": 982 as IconId,
  "trend-up": 982 as IconId,
  "wind": 983 as IconId,
  "wind-flow": 983 as IconId,
  "seti-package-json": 984 as IconId,
  "file-npm": 984 as IconId,
  "seti-toml": 985 as IconId,
  "file-toml": 985 as IconId,
  "seti-yaml": 986 as IconId,
  "file-yaml": 986 as IconId,
  "yml": 986 as IconId,
  "seti-lock": 987 as IconId,
  "file-lock": 987 as IconId,
  "seti-makefile": 988 as IconId,
  "file-makefile": 988 as IconId,
  "seti-env": 989 as IconId,
  "dotenv": 989 as IconId,
  "seti-svg": 990 as IconId,
  "file-svg": 990 as IconId,
  "seti-shader": 991 as IconId,
  "file-shader": 991 as IconId,
  "seti-proto": 992 as IconId,
  "protobuf": 992 as IconId,
  "seti-csv": 993 as IconId,
  "file-csv": 993 as IconId,
  "seti-license": 994 as IconId,
  "file-license": 994 as IconId,
  "nf-pl-left-hard": 995 as IconId,
  "powerline-right-arrow": 995 as IconId,
  "nf-pl-right-hard": 996 as IconId,
  "powerline-left-arrow": 996 as IconId,
  "nf-pl-branch": 997 as IconId,
  "pl-git-branch": 997 as IconId,
  "nf-pl-linenr": 998 as IconId,
  "pl-line-number": 998 as IconId,
  "nf-pl-readonly": 999 as IconId,
  "pl-readonly": 999 as IconId,
  "nf-pl-hostname": 1000 as IconId,
  "pl-ssh-host": 1000 as IconId,
  "nf-shell-lambda": 1001 as IconId,
  "lambda-prompt": 1001 as IconId,
  "nf-shell-exit-ok": 1002 as IconId,
  "exit-zero": 1002 as IconId,
  "landmark": 1003 as IconId,
  "poi-landmark": 1003 as IconId,
  "mountain": 1004 as IconId,
  "terrain-peak": 1004 as IconId,
  "volcano": 1005 as IconId,
  "terrain-volcano": 1005 as IconId,
  "ferry": 1006 as IconId,
  "poi-ferry": 1006 as IconId,
  "rail-metro": 1007 as IconId,
  "subway-train": 1007 as IconId,
  "airport": 1008 as IconId,
  "poi-airplane": 1008 as IconId,
  "heliport": 1009 as IconId,
  "helipad": 1009 as IconId,
  "charging-station": 1010 as IconId,
  "ev-charger": 1010 as IconId,
  "harbor": 1011 as IconId,
  "marine-anchor": 1011 as IconId,
  "lighthouse": 1012 as IconId,
  "beacon-tower": 1012 as IconId,
  "campsite": 1013 as IconId,
  "poi-tent": 1013 as IconId,
  "park": 1014 as IconId,
  "forest-tree": 1014 as IconId,
  "hospital": 1015 as IconId,
  "poi-hospital": 1015 as IconId,
  "bridge": 1016 as IconId,
  "civil-bridge": 1016 as IconId,
  "windmill": 1017 as IconId,
  "wind-turbine": 1017 as IconId,
  "observation-tower": 1018 as IconId,
  "cell-tower": 1018 as IconId,
  "aerialway": 1019 as IconId,
  "gondola": 1019 as IconId,
  "parking": 1020 as IconId,
  "poi-parking": 1020 as IconId,
  "recycling": 1021 as IconId,
  "circular-economy": 1021 as IconId,
  "monument": 1022 as IconId,
  "triumphal-arch": 1022 as IconId,
  "castle": 1023 as IconId,
  "fortress": 1023 as IconId,
  "fuel": 1024 as IconId,
  "gas-pump": 1024 as IconId,
  "dam": 1025 as IconId,
  "hydro-dam": 1025 as IconId,
  "water": 1026 as IconId,
  "hydrology": 1026 as IconId,
  "ab-testing": 1027 as IconId,
  "split-experiment": 1027 as IconId,
  "adjust-vertical": 1028 as IconId,
  "teeny-sliders": 1028 as IconId,
  "board-column": 1029 as IconId,
  "column-plus": 1029 as IconId,
  "certificate": 1030 as IconId,
  "ssl-cert": 1030 as IconId,
  "chart-funnel": 1031 as IconId,
  "funnel-stages": 1031 as IconId,
  "chat-bubble-dots": 1032 as IconId,
  "typing-dots": 1032 as IconId,
  "command-palette": 1033 as IconId,
  "quick-open": 1033 as IconId,
  "coupon": 1034 as IconId,
  "ticket-stub": 1034 as IconId,
  "cursor-text": 1035 as IconId,
  "ibeam-cursor": 1035 as IconId,
  "desk-lamp": 1036 as IconId,
  "focus-lamp": 1036 as IconId,
  "divider-line": 1037 as IconId,
  "page-break": 1037 as IconId,
  "double-check": 1038 as IconId,
  "checks-double": 1038 as IconId,
  "drawer": 1039 as IconId,
  "tray-drawer": 1039 as IconId,
  "dropdown-menu": 1040 as IconId,
  "combobox": 1040 as IconId,
  "grid-masonry": 1041 as IconId,
  "bento-grid": 1041 as IconId,
  "kanban-card": 1042 as IconId,
  "issue-card": 1042 as IconId,
  "keyboard-shortcut": 1043 as IconId,
  "keybinding": 1043 as IconId,
  "miniplayer": 1044 as IconId,
  "pip-corner": 1044 as IconId,
  "notification-badge": 1045 as IconId,
  "app-badge": 1045 as IconId,
  "split-cells": 1046 as IconId,
  "table-split": 1046 as IconId,
  "sticker": 1047 as IconId,
  "sticky-note": 1047 as IconId,
  "timeline-vertical": 1048 as IconId,
  "activity-stream": 1048 as IconId,
  "gauge-high": 1049 as IconId,
  "perf-meter": 1049 as IconId,
  "align-text-both": 1050 as IconId,
  "text-columns": 1050 as IconId,
  "bezier": 1051 as IconId,
  "teeny-bezier": 1051 as IconId,
  "arxiv": 1052 as IconId,
  "ai-arxiv": 1052 as IconId,
  "academicons-arxiv": 1052 as IconId,
  "orcid": 1053 as IconId,
  "ai-orcid": 1053 as IconId,
  "orcid-id": 1053 as IconId,
  "doi": 1054 as IconId,
  "ai-doi": 1054 as IconId,
  "doi-org": 1054 as IconId,
  "pubmed": 1055 as IconId,
  "ai-pubmed": 1055 as IconId,
  "ncbi-pubmed": 1055 as IconId,
  "open-access": 1056 as IconId,
  "ai-open-access": 1056 as IconId,
  "oa-lock": 1056 as IconId,
  "bibtex": 1057 as IconId,
  "ai-bibtex": 1057 as IconId,
  "cite-bibtex": 1057 as IconId,
  "cv-academic": 1058 as IconId,
  "ai-cv": 1058 as IconId,
  "academic-cv": 1058 as IconId,
  "preprint": 1059 as IconId,
  "ai-preprint": 1059 as IconId,
  "biorxiv": 1059 as IconId,
  "peer-review": 1060 as IconId,
  "ai-peer-review": 1060 as IconId,
  "citation-graph": 1061 as IconId,
  "ai-citations": 1061 as IconId,
  "cite-graph": 1061 as IconId,
  "ai-citation-graph": 1061 as IconId,
  "dataset-open": 1062 as IconId,
  "ai-open-data": 1062 as IconId,
  "zenodo": 1062 as IconId,
  "ai-dataset": 1062 as IconId,
  "jupyter-book": 1063 as IconId,
  "ai-jupyter": 1063 as IconId,
  "quarto-doc": 1063 as IconId,
  "ai-notebook": 1063 as IconId,
  "dna-helix": 1064 as IconId,
  "bio-dna": 1064 as IconId,
  "genetics": 1064 as IconId,
  "rna-strand": 1065 as IconId,
  "bio-rna": 1065 as IconId,
  "transcript": 1065 as IconId,
  "microscope-lab": 1066 as IconId,
  "bio-microscope": 1066 as IconId,
  "petri-dish": 1067 as IconId,
  "bio-petri": 1067 as IconId,
  "cell-culture": 1067 as IconId,
  "centrifuge-tube": 1068 as IconId,
  "bio-eppendorf": 1068 as IconId,
  "centrifuge": 1068 as IconId,
  "flask-conical": 1069 as IconId,
  "bio-erlenmeyer": 1069 as IconId,
  "chemistry-flask": 1069 as IconId,
  "pipette-micro": 1070 as IconId,
  "bio-pipette": 1070 as IconId,
  "pcr-cycler": 1071 as IconId,
  "bio-pcr": 1071 as IconId,
  "qpcr": 1071 as IconId,
  "benzene-ring": 1072 as IconId,
  "bio-benzene": 1072 as IconId,
  "organic-chem": 1072 as IconId,
  "protein-fold": 1073 as IconId,
  "bio-protein": 1073 as IconId,
  "alphafold": 1073 as IconId,
  "cell-nucleus": 1074 as IconId,
  "bio-cell": 1074 as IconId,
  "well-plate-96": 1075 as IconId,
  "bio-well-plate": 1075 as IconId,
  "assay-plate": 1075 as IconId,
  "chromatography": 1076 as IconId,
  "bio-hplc": 1076 as IconId,
  "mass-spec": 1076 as IconId,
  "spectrometer": 1077 as IconId,
  "bio-spectrum": 1077 as IconId,
  "spectroscopy": 1077 as IconId,
  "oscilloscope": 1078 as IconId,
  "scope-trace": 1078 as IconId,
  "dso-scope": 1078 as IconId,
  "logic-analyzer": 1079 as IconId,
  "la-timing": 1079 as IconId,
  "digital-bus": 1079 as IconId,
  "waveform-ecg": 1080 as IconId,
  "bio-ecg": 1080 as IconId,
  "vital-pulse": 1080 as IconId,
  "bioreactor": 1081 as IconId,
  "bio-fermentor": 1081 as IconId,
  "iec-power": 1082 as IconId,
  "nf-iec-power": 1082 as IconId,
  "power-standby": 1082 as IconId,
  "iec-toggle-power": 1083 as IconId,
  "nf-iec-toggle-power": 1083 as IconId,
  "iec-power-on": 1084 as IconId,
  "nf-iec-power-on": 1084 as IconId,
  "iec-sleep-mode": 1085 as IconId,
  "nf-iec-sleep-mode": 1085 as IconId,
  "hibernate-crescent": 1085 as IconId,
  "iec-power-off": 1086 as IconId,
  "nf-iec-power-off": 1086 as IconId,
  "nf-tmux": 1087 as IconId,
  "nf-dev-tmux": 1087 as IconId,
  "tmux-panes": 1087 as IconId,
  "nf-neovim": 1088 as IconId,
  "nf-linux-neovim": 1088 as IconId,
  "nvim": 1088 as IconId,
  "nf-vim": 1089 as IconId,
  "nf-dev-vim": 1089 as IconId,
  "vim-editor": 1089 as IconId,
  "nf-microchip": 1090 as IconId,
  "nf-fa-microchip": 1090 as IconId,
  "ic-dip": 1090 as IconId,
  "nf-serial-port": 1091 as IconId,
  "nf-md-serial-port": 1091 as IconId,
  "uart-port": 1091 as IconId,
  "nf-usb-port": 1092 as IconId,
  "nf-fa-usb": 1092 as IconId,
  "usb-trident": 1092 as IconId,
  "nf-fpga": 1093 as IconId,
  "nf-md-fpga": 1093 as IconId,
  "verilog-lut": 1093 as IconId,
  "nf-pomodoro": 1094 as IconId,
  "nf-pom-clean-code": 1094 as IconId,
  "pomodoro-timer": 1094 as IconId,
  "nf-linux-tux": 1095 as IconId,
  "nf-linux-tux-mark": 1095 as IconId,
  "kernel-tux": 1095 as IconId,
  "nf-pl-left-soft": 1096 as IconId,
  "nf-pl-left-soft-divider": 1096 as IconId,
  "nf-pl-right-soft": 1097 as IconId,
  "nf-pl-right-soft-divider": 1097 as IconId,
  "nf-git-ahead": 1098 as IconId,
  "nf-oct-git-compare-arrows": 1098 as IconId,
  "nf-ssh-tunnel": 1099 as IconId,
  "ssh-forward": 1099 as IconId,
  "nf-md-ssh": 1099 as IconId,
  "carbon-data-structured": 1100 as IconId,
  "carbon-schema": 1100 as IconId,
  "carbon-tree-view-alt": 1101 as IconId,
  "carbon-flow-connection": 1102 as IconId,
  "carbon-edge-wire": 1102 as IconId,
  "carbon-node-plus": 1103 as IconId,
  "add-graph-node": 1103 as IconId,
  "carbon-chart-scatter": 1104 as IconId,
  "scatter-plot": 1104 as IconId,
  "carbon-chart-candlestick": 1105 as IconId,
  "ohlc-candles": 1105 as IconId,
  "carbon-chart-radar": 1106 as IconId,
  "radar-polygon": 1106 as IconId,
  "carbon-chart-box-plot": 1107 as IconId,
  "boxplot-iqr": 1107 as IconId,
  "carbon-chart-sankey": 1108 as IconId,
  "sankey-diagram": 1108 as IconId,
  "carbon-chart-treemap": 1109 as IconId,
  "treemap-tiles": 1109 as IconId,
  "carbon-chemistry-lab": 1110 as IconId,
  "carbon-chemistry": 1110 as IconId,
  "carbon-ai-governance": 1111 as IconId,
  "ai-safety-shield": 1111 as IconId,
  "carbon-prompt-template": 1112 as IconId,
  "prompt-vars": 1112 as IconId,
  "carbon-vector-index": 1113 as IconId,
  "vector-db": 1113 as IconId,
  "embedding-space": 1113 as IconId,
  "carbon-kube-pod": 1114 as IconId,
  "carbon-container-registry": 1115 as IconId,
  "oci-registry": 1115 as IconId,
  "carbon-load-balancer": 1116 as IconId,
  "l7-ingress": 1116 as IconId,
  "carbon-firewall-shield": 1117 as IconId,
  "network-firewall": 1117 as IconId,
  "carbon-timeseries": 1118 as IconId,
  "tsdb-stream": 1118 as IconId,
  "carbon-function-math": 1119 as IconId,
  "math-fx": 1119 as IconId,
  "pure-fn": 1119 as IconId,
  "carbon-sigma-sum": 1120 as IconId,
  "aggregate-sum": 1120 as IconId,
  "carbon-tensor-grid": 1121 as IconId,
  "nd-tensor": 1121 as IconId,
  "carbon-calibrate": 1122 as IconId,
  "sensor-calibrate": 1122 as IconId,
  "carbon-observability": 1123 as IconId,
  "otel-eye": 1123 as IconId,
  "layout-dock": 1124 as IconId,
  "tabler-dock": 1124 as IconId,
  "tabler-chunk-woff2": 1124 as IconId,
  "layout-board-split": 1125 as IconId,
  "quad-split": 1125 as IconId,
  "layout-navbar-collapse": 1126 as IconId,
  "collapse-header": 1126 as IconId,
  "layout-bottombar-expand": 1127 as IconId,
  "open-bottom-dock": 1127 as IconId,
  "columns-three": 1128 as IconId,
  "three-pane": 1128 as IconId,
  "freeze-row": 1129 as IconId,
  "sticky-thead": 1129 as IconId,
  "freeze-column": 1130 as IconId,
  "sticky-col": 1130 as IconId,
  "table-import": 1131 as IconId,
  "grid-import": 1131 as IconId,
  "table-export": 1132 as IconId,
  "grid-export": 1132 as IconId,
  "table-options": 1133 as IconId,
  "grid-settings": 1133 as IconId,
  "filter-cog": 1134 as IconId,
  "faceted-filter": 1134 as IconId,
  "sort-asc-numbers": 1135 as IconId,
  "numeric-asc": 1135 as IconId,
  "sort-desc-letters": 1136 as IconId,
  "alpha-desc": 1136 as IconId,
  "binary-tree-2": 1137 as IconId,
  "ast-tree": 1137 as IconId,
  "topology-ring": 1138 as IconId,
  "ring-mesh": 1138 as IconId,
  "topology-star": 1139 as IconId,
  "star-hub": 1139 as IconId,
  "git-cherry-pick": 1140 as IconId,
  "cherry-pick": 1140 as IconId,
  "git-squash": 1141 as IconId,
  "squash-merge": 1141 as IconId,
  "variable-plus": 1142 as IconId,
  "create-signal": 1142 as IconId,
  "brackets-contain": 1143 as IconId,
  "in-array": 1143 as IconId,
  "math-integral": 1144 as IconId,
  "integral-dx": 1144 as IconId,
  "math-matrix": 1145 as IconId,
  "eigen-matrix": 1145 as IconId,
  "gizmo-3d": 1146 as IconId,
  "axis-gizmo": 1146 as IconId,
  "uv-grid": 1147 as IconId,
  "dock-splitview": 1148 as IconId,
  "dockview-split": 1148 as IconId,
  "dock-float-window": 1149 as IconId,
  "dockview-float": 1149 as IconId,
  "floating-group": 1149 as IconId,
  "dock-popout-window": 1150 as IconId,
  "dockview-popout": 1150 as IconId,
  "popout-panel": 1150 as IconId,
  "dock-edge-pin": 1151 as IconId,
  "dockview-edge-pin": 1151 as IconId,
  "edge-group": 1151 as IconId,
  "panel-left-dashed": 1152 as IconId,
  "lucide-panel-left-dashed": 1152 as IconId,
  "panel-right-dashed": 1153 as IconId,
  "lucide-panel-right-dashed": 1153 as IconId,
  "panel-bottom-dashed": 1154 as IconId,
  "lucide-panel-bottom-dashed": 1154 as IconId,
  "tab-pinned": 1155 as IconId,
  "pinned-tab": 1155 as IconId,
  "diff-inline": 1156 as IconId,
  "unified-diff": 1156 as IconId,
  "diff-side-by-side": 1157 as IconId,
  "split-diff": 1157 as IconId,
  "composer-sparkle": 1158 as IconId,
  "cursor-composer": 1158 as IconId,
  "context-at": 1159 as IconId,
  "at-context": 1159 as IconId,
  "codebase-index": 1160 as IconId,
  "repo-index": 1160 as IconId,
  "apply-patch": 1161 as IconId,
  "accept-hunk": 1161 as IconId,
  "reject-patch": 1162 as IconId,
  "discard-hunk": 1162 as IconId,
  "icon-json-schema": 1163 as IconId,
  "iconify-json": 1163 as IconId,
  "iconify-mark": 1163 as IconId,
  "icon-schema": 1163 as IconId,
  "icon-subset-bag": 1164 as IconId,
  "icones-bag": 1164 as IconId,
  "subset-bag": 1164 as IconId,
  "atomic-css-icon": 1165 as IconId,
  "unocss-icon": 1165 as IconId,
  "unocss-mark": 1165 as IconId,
  "preset-icons": 1165 as IconId,
  "svg-library-pack": 1166 as IconId,
  "nucleo-library": 1166 as IconId,
  "svg-drag-drop": 1167 as IconId,
  "pichon-drop": 1167 as IconId,
  "tab-folder-line": 1168 as IconId,
  "ri-folder-line": 1168 as IconId,
  "tab-folder-fill": 1169 as IconId,
  "ri-folder-fill": 1169 as IconId,
  "tab-terminal-line": 1170 as IconId,
  "ri-terminal-box-line": 1170 as IconId,
  "tab-terminal-fill": 1171 as IconId,
  "ri-terminal-box-fill": 1171 as IconId,
  "tab-database-line": 1172 as IconId,
  "ri-database-2-line": 1172 as IconId,
  "tab-database-fill": 1173 as IconId,
  "ri-database-2-fill": 1173 as IconId,
  "tab-cpu-line": 1174 as IconId,
  "ri-cpu-line": 1174 as IconId,
  "tab-cpu-fill": 1175 as IconId,
  "ri-cpu-fill": 1175 as IconId,
  "tab-compass-line": 1176 as IconId,
  "ri-compass-3-line": 1176 as IconId,
  "tab-compass-fill": 1177 as IconId,
  "ri-compass-3-fill": 1177 as IconId,
  "tab-stack-line": 1178 as IconId,
  "ph-stack": 1178 as IconId,
  "tab-stack-fill": 1179 as IconId,
  "ph-stack-fill": 1179 as IconId,
  "tab-flask-line": 1180 as IconId,
  "ph-flask": 1180 as IconId,
  "tab-beaker-line": 1180 as IconId,
  "tab-flask-fill": 1181 as IconId,
  "ph-flask-fill": 1181 as IconId,
  "tab-beaker-fill": 1181 as IconId,
  "tab-bug-line": 1182 as IconId,
  "ri-bug-2-line": 1182 as IconId,
  "tab-bug-fill": 1183 as IconId,
  "ri-bug-2-fill": 1183 as IconId,
  "oscillator-sine": 1184 as IconId,
  "ph-wave-sine": 1184 as IconId,
  "oscillator-square": 1185 as IconId,
  "ph-wave-square": 1185 as IconId,
  "oscillator-triangle": 1186 as IconId,
  "ph-wave-triangle": 1186 as IconId,
  "oscillator-sawtooth": 1187 as IconId,
  "ph-wave-sawtooth": 1187 as IconId,
  "csg-union": 1188 as IconId,
  "ph-unite-square": 1188 as IconId,
  "csg-difference": 1189 as IconId,
  "ph-subtract-square": 1189 as IconId,
  "csg-intersection": 1190 as IconId,
  "ph-intersect-square": 1190 as IconId,
  "csg-xor": 1191 as IconId,
  "ph-exclude-square": 1191 as IconId,
  "asic-die": 1192 as IconId,
  "ic-die": 1192 as IconId,
  "soc-floorplan": 1192 as IconId,
  "silicon-wafer": 1193 as IconId,
  "wafer-map": 1193 as IconId,
  "fab-wafer": 1193 as IconId,
  "chiplet-3d": 1194 as IconId,
  "cowos": 1194 as IconId,
  "3d-ic": 1194 as IconId,
  "interposer": 1194 as IconId,
  "serdes-eye": 1195 as IconId,
  "eye-diagram": 1195 as IconId,
  "dfe-equalizer": 1196 as IconId,
  "dfe-taps": 1196 as IconId,
  "ctle-fir": 1196 as IconId,
  "cdr-pll-synth": 1197 as IconId,
  "pll-synth": 1197 as IconId,
  "cdr-loop": 1197 as IconId,
  "pcie-bus": 1198 as IconId,
  "pcie": 1198 as IconId,
  "cxl-fabric": 1199 as IconId,
  "cxl-mem": 1199 as IconId,
  "cxl-switch": 1199 as IconId,
  "uci-express": 1200 as IconId,
  "ucie": 1200 as IconId,
  "d2d-phy": 1200 as IconId,
  "jtag-tap": 1201 as IconId,
  "jtag": 1201 as IconId,
  "swd-debug": 1201 as IconId,
  "clock-tree": 1202 as IconId,
  "cts-htree": 1202 as IconId,
  "clk-tree": 1202 as IconId,
  "timing-slack": 1203 as IconId,
  "sta-slack": 1203 as IconId,
  "wns-tns": 1203 as IconId,
  "logic-gate-and": 1204 as IconId,
  "and-gate": 1204 as IconId,
  "logic-gate-or": 1205 as IconId,
  "or-gate": 1205 as IconId,
  "logic-gate-xor": 1206 as IconId,
  "xor-gate": 1206 as IconId,
  "flip-flop-dff": 1207 as IconId,
  "dff-reg": 1207 as IconId,
  "rtl-register": 1207 as IconId,
  "mux-trapezoid": 1208 as IconId,
  "mux-2to1": 1208 as IconId,
  "demux": 1208 as IconId,
  "scada-synoptic": 1209 as IconId,
  "scada-hmi": 1209 as IconId,
  "plc-ladder": 1210 as IconId,
  "ladder-logic": 1210 as IconId,
  "modbus-bus": 1211 as IconId,
  "rs485": 1211 as IconId,
  "fieldbus": 1211 as IconId,
  "vault-facet": 1212 as IconId,
  "knowledge-vault": 1212 as IconId,
  "vault-cube": 1212 as IconId,
  "vault-switcher": 1213 as IconId,
  "workspace-vault-switch": 1213 as IconId,
  "wikilink-brackets": 1214 as IconId,
  "wikilink": 1214 as IconId,
  "double-brackets": 1214 as IconId,
  "backlinks-incoming": 1215 as IconId,
  "backlinks": 1215 as IconId,
  "incoming-links": 1215 as IconId,
  "links-outgoing": 1216 as IconId,
  "outgoing-links": 1216 as IconId,
  "forward-links": 1216 as IconId,
  "unlinked-mentions": 1217 as IconId,
  "implicit-mentions": 1217 as IconId,
  "graph-local": 1218 as IconId,
  "local-graph": 1218 as IconId,
  "ego-graph": 1218 as IconId,
  "graph-global": 1219 as IconId,
  "knowledge-graph": 1219 as IconId,
  "vault-graph": 1219 as IconId,
  "canvas-card-node": 1220 as IconId,
  "json-canvas-card": 1220 as IconId,
  "spatial-card": 1220 as IconId,
  "canvas-edge-label": 1221 as IconId,
  "canvas-connector": 1221 as IconId,
  "labeled-edge": 1221 as IconId,
  "canvas-group-frame": 1222 as IconId,
  "canvas-cluster": 1222 as IconId,
  "stacked-spine-tabs": 1223 as IconId,
  "sliding-panes": 1223 as IconId,
  "spine-deck": 1223 as IconId,
  "ribbon-rail-left": 1224 as IconId,
  "workspace-ribbon": 1224 as IconId,
  "daily-calendar-note": 1225 as IconId,
  "daily-note": 1225 as IconId,
  "periodic-note": 1225 as IconId,
  "yaml-frontmatter-props": 1226 as IconId,
  "note-properties": 1226 as IconId,
  "frontmatter": 1226 as IconId,
  "callout-admonition": 1227 as IconId,
  "markdown-callout": 1227 as IconId,
  "admonition-box": 1227 as IconId,
  "block-embed-transclude": 1228 as IconId,
  "transclude": 1228 as IconId,
  "note-embed": 1228 as IconId,
  "tag-hierarchy-hash": 1229 as IconId,
  "nested-tags": 1229 as IconId,
  "heading-fold-crease": 1230 as IconId,
  "fold-heading": 1230 as IconId,
  "outline-toc-tree": 1231 as IconId,
  "toc-outline": 1231 as IconId,
  "quick-switcher-bolt": 1232 as IconId,
  "quick-switcher": 1232 as IconId,
  "markdown-live-preview": 1233 as IconId,
  "live-preview-mode": 1233 as IconId,
  "knowledge-base-table": 1234 as IconId,
  "vault-bases": 1234 as IconId,
  "property-grid": 1234 as IconId,
  "vault-sync-verified": 1235 as IconId,
  "vault-ready": 1235 as IconId,
  "register-database": 1236 as IconId,
  "csr-database": 1236 as IconId,
  "reg-db": 1236 as IconId,
  "rdl-database": 1236 as IconId,
  "register-bitfield": 1237 as IconId,
  "csr-bitfield": 1237 as IconId,
  "bit-slice": 1237 as IconId,
  "address-map-table": 1238 as IconId,
  "memory-map": 1238 as IconId,
  "csr-offset-map": 1238 as IconId,
  "systemrdl-spec": 1239 as IconId,
  "rdl-file": 1239 as IconId,
  "peakrdl-spec": 1239 as IconId,
  "ipxact-component": 1240 as IconId,
  "ip-xact-block": 1240 as IconId,
  "bus-interface-ip": 1240 as IconId,
  "csr-access-rw": 1241 as IconId,
  "rw-w1c-policy": 1241 as IconId,
  "register-access": 1241 as IconId,
  "register-reset-val": 1242 as IconId,
  "por-reset-reg": 1242 as IconId,
  "rst-n-value": 1242 as IconId,
  "hsi-header-gen": 1243 as IconId,
  "c-header-codegen": 1243 as IconId,
  "svd-hal-gen": 1243 as IconId,
  "noc-mesh-router": 1244 as IconId,
  "network-on-chip": 1244 as IconId,
  "noc-tile": 1244 as IconId,
  "axi-crossbar": 1245 as IconId,
  "amba-interconnect": 1245 as IconId,
  "bus-matrix": 1245 as IconId,
  "apb-ahb-bridge": 1246 as IconId,
  "fabric-bridge": 1246 as IconId,
  "protocol-downsizer": 1246 as IconId,
  "cache-coherency": 1247 as IconId,
  "mesi-snoop": 1247 as IconId,
  "l2-l3-cache": 1247 as IconId,
  "mmu-iommu-tlb": 1248 as IconId,
  "tlb-page-walk": 1248 as IconId,
  "smmu-translate": 1248 as IconId,
  "dma-descriptor-ring": 1249 as IconId,
  "dma-engine": 1249 as IconId,
  "ring-buffer-dma": 1249 as IconId,
  "interrupt-plic": 1250 as IconId,
  "irq-arbiter": 1250 as IconId,
  "gic-vectored": 1250 as IconId,
  "mailbox-spinlock": 1251 as IconId,
  "hw-mutex": 1251 as IconId,
  "ipc-mailbox": 1251 as IconId,
  "rtl-module-port": 1252 as IconId,
  "sv-module": 1252 as IconId,
  "hdl-entity": 1252 as IconId,
  "fsm-state-bubble": 1253 as IconId,
  "state-machine-rtl": 1253 as IconId,
  "mealy-moore-fsm": 1253 as IconId,
  "pipeline-stage-reg": 1254 as IconId,
  "pipe-reg-slice": 1254 as IconId,
  "retimed-stage": 1254 as IconId,
  "fifo-elastic-buf": 1255 as IconId,
  "cdc-fifo-queue": 1255 as IconId,
  "skid-buffer": 1255 as IconId,
  "arbiter-round-robin": 1256 as IconId,
  "rr-arbiter": 1256 as IconId,
  "qos-grant": 1256 as IconId,
  "alu-datapath": 1257 as IconId,
  "simd-mac-alu": 1257 as IconId,
  "execution-unit": 1257 as IconId,
  "cdc-synchronizer": 1258 as IconId,
  "metastability-2ff": 1258 as IconId,
  "cdc-crossing": 1258 as IconId,
  "clock-gating-icg": 1259 as IconId,
  "icg-latch-and": 1259 as IconId,
  "clk-gate-cell": 1259 as IconId,
  "uvm-testbench": 1260 as IconId,
  "uvm-env-dut": 1260 as IconId,
  "dv-harness": 1260 as IconId,
  "uvm-ral-mirror": 1261 as IconId,
  "ral-predictor": 1261 as IconId,
  "shadow-register": 1261 as IconId,
  "sva-assertion-prop": 1262 as IconId,
  "sva-implication": 1262 as IconId,
  "property-assert": 1262 as IconId,
  "functional-coverage": 1263 as IconId,
  "covergroup-bins": 1263 as IconId,
  "code-toggle-cov": 1263 as IconId,
  "waveform-cursor-delta": 1264 as IconId,
  "fsdb-vcd-wave": 1264 as IconId,
  "timing-diagram-dv": 1264 as IconId,
  "formal-cone-proof": 1265 as IconId,
  "bounded-model-check": 1265 as IconId,
  "jg-formal-cone": 1265 as IconId,
  "vip-bfm-agent": 1266 as IconId,
  "sequencer-driver": 1266 as IconId,
  "uvc-agent": 1266 as IconId,
  "regression-seed-pass": 1267 as IconId,
  "sim-seed-matrix": 1267 as IconId,
  "ci-dv-triage": 1267 as IconId,
  "rtl-synthesis-gate": 1268 as IconId,
  "yosys-synth": 1268 as IconId,
  "tech-mapping": 1268 as IconId,
  "lec-equiv-cone": 1269 as IconId,
  "formal-equiv-lec": 1269 as IconId,
  "golden-revised": 1269 as IconId,
  "lint-rule-waiver": 1270 as IconId,
  "spyglass-lint": 1270 as IconId,
  "rule-check-hdl": 1270 as IconId,
  "rdc-reset-domain": 1271 as IconId,
  "async-reset-rdc": 1271 as IconId,
  "reset-tree": 1271 as IconId,
  "netlist-hierarchy": 1272 as IconId,
  "verilog-netlist": 1272 as IconId,
  "instance-tree": 1272 as IconId,
  "eco-patch-gate": 1273 as IconId,
  "spare-cell-eco": 1273 as IconId,
  "netlist-patch": 1273 as IconId,
  "sram-macro-compiler": 1274 as IconId,
  "1rw-2p-sram": 1274 as IconId,
  "memory-compiler": 1274 as IconId,
  "efuse-otp-array": 1275 as IconId,
  "otp-fuse-bank": 1275 as IconId,
  "anti-fuse-key": 1275 as IconId,
  "dft-scan-chain": 1276 as IconId,
  "scan-shift-chain": 1276 as IconId,
  "edt-scan": 1276 as IconId,
  "atpg-fault-stuck": 1277 as IconId,
  "stuck-at-0-1": 1277 as IconId,
  "fault-coverage": 1277 as IconId,
  "mbist-collar-mem": 1278 as IconId,
  "bist-sram-repair": 1278 as IconId,
  "bira-bisr": 1278 as IconId,
  "lbist-misr-prpg": 1279 as IconId,
  "lfsr-signature": 1279 as IconId,
  "in-field-bist": 1279 as IconId,
  "boundary-scan-bsdl": 1280 as IconId,
  "jtag-bsr-ring": 1280 as IconId,
  "extest-pads": 1280 as IconId,
  "ijtag-1687-sib": 1281 as IconId,
  "tdr-sib-network": 1281 as IconId,
  "reconfig-scan": 1281 as IconId,
  "occ-onchip-clock": 1282 as IconId,
  "at-speed-launch-capture": 1282 as IconId,
  "dft-occ": 1282 as IconId,
  "silicon-trace-ela": 1283 as IconId,
  "coresight-ela-trace": 1283 as IconId,
  "dfd-trigger": 1283 as IconId,
  "floorplan-die-halo": 1284 as IconId,
  "def-floorplan": 1284 as IconId,
  "io-core-partition": 1284 as IconId,
  "macro-keepout-grid": 1285 as IconId,
  "placement-blockage": 1285 as IconId,
  "halo-margin": 1285 as IconId,
  "stdcell-row-legal": 1286 as IconId,
  "detailed-placement": 1286 as IconId,
  "cell-abutment": 1286 as IconId,
  "cts-htree-skew": 1287 as IconId,
  "clock-htree": 1287 as IconId,
  "zero-skew-cts": 1287 as IconId,
  "pdn-power-straps": 1288 as IconId,
  "power-grid-stripes": 1288 as IconId,
  "m8-m9-pdn": 1288 as IconId,
  "routing-via-stack": 1289 as IconId,
  "detailed-routing": 1289 as IconId,
  "via-array-cut": 1289 as IconId,
  "drc-spacing-check": 1290 as IconId,
  "klayout-drc": 1290 as IconId,
  "min-space-rule": 1290 as IconId,
  "lvs-layout-schem": 1291 as IconId,
  "netlist-vs-gds": 1291 as IconId,
  "lvs-clean": 1291 as IconId,
  "sta-setup-hold": 1292 as IconId,
  "opensta-slack": 1292 as IconId,
  "setup-hold-window": 1292 as IconId,
  "sdc-clock-constraint": 1293 as IconId,
  "create-clock-sdc": 1293 as IconId,
  "io-delay-spec": 1293 as IconId,
  "spef-rc-parasitic": 1294 as IconId,
  "pex-rc-network": 1294 as IconId,
  "coupling-cap": 1294 as IconId,
  "upf-power-domain": 1295 as IconId,
  "power-switch-iso": 1295 as IconId,
  "retention-els": 1295 as IconId,
  "ir-drop-heatmap": 1296 as IconId,
  "em-ir-hotspot": 1296 as IconId,
  "rail-droop": 1296 as IconId,
  "wafer-map-bin": 1297 as IconId,
  "wafer-notch-die": 1297 as IconId,
  "cp-wafer-sort": 1297 as IconId,
  "shmoo-plot-vdd-freq": 1298 as IconId,
  "silicon-shmoo": 1298 as IconId,
  "margin-characterization": 1298 as IconId,
  "ate-probe-card": 1299 as IconId,
  "wafer-prober-ate": 1299 as IconId,
  "slt-socket-bringup": 1299 as IconId
};

export function resolveIconId(slugOrName: string): IconId {
  const clean = slugOrName.replace(/^(codicon-|icon-|ci-|i-atlas-)/, '');
  return SLUG_TO_ICON_ID[clean] ?? (0 as IconId);
}

export function isCommercialSafeIcon(icon: IconId): boolean {
  return ICON_IS_COMMERCIAL_SAFE[icon] ?? false;
}
