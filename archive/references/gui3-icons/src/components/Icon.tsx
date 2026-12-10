import React from "react";
import "./icon.css";

export type CustomIconName =
  | "add" | "lightbulb" | "repo" | "repo-forked" | "git-pull-request" | "record-keys"
  | "tag" | "person" | "source-control" | "mirror" | "star-empty" | "comment"
  | "warning" | "search" | "sign-out" | "sign-in" | "eye" | "circle-filled"
  | "primitive-square" | "edit" | "info" | "lock" | "close" | "sync"
  | "desktop-download" | "beaker" | "vm" | "file" | "ellipsis" | "reply"
  | "organization" | "new-file" | "new-folder" | "trash" | "history" | "folder"
  | "terminal" | "symbol-event" | "error" | "symbol-variable" | "symbol-array" | "symbol-namespace"
  | "symbol-method" | "symbol-boolean" | "symbol-numeric" | "symbol-structure" | "symbol-parameter" | "symbol-key"
  | "go-to-file" | "symbol-enum" | "symbol-ruler" | "activate-breakpoints" | "archive" | "arrow-both"
  | "arrow-down" | "arrow-left" | "arrow-right" | "arrow-small-down" | "arrow-small-left" | "arrow-small-right"
  | "arrow-small-up" | "arrow-up" | "bell" | "bold" | "book" | "bookmark"
  | "debug-breakpoint-conditional-unverified" | "debug-breakpoint-conditional" | "debug-breakpoint-data-unverified" | "debug-breakpoint-data" | "debug-breakpoint-log-unverified" | "debug-breakpoint-log"
  | "briefcase" | "broadcast" | "browser" | "bug" | "calendar" | "case-sensitive"
  | "check" | "checklist" | "chevron-down" | "chevron-left" | "chevron-right" | "chevron-up"
  | "chrome-close" | "chrome-maximize" | "chrome-minimize" | "chrome-restore" | "circle" | "circle-slash"
  | "circuit-board" | "clear-all" | "clippy" | "close-all" | "cloud-download" | "cloud-upload"
  | "code" | "collapse-all" | "color-mode" | "comment-discussion" | "credit-card" | "dash"
  | "dashboard" | "database" | "debug-continue" | "debug-disconnect" | "debug-pause" | "debug-restart"
  | "debug-start" | "debug-step-into" | "debug-step-out" | "debug-step-over" | "debug-stop" | "debug"
  | "device-camera-video" | "device-camera" | "device-mobile" | "diff-added" | "diff-ignored" | "diff-modified"
  | "diff-removed" | "diff-renamed" | "diff" | "discard" | "editor-layout" | "empty-window"
  | "exclude" | "extensions" | "eye-closed" | "file-binary" | "file-code" | "file-media"
  | "file-pdf" | "file-submodule" | "file-symlink-directory" | "file-symlink-file" | "file-zip" | "files"
  | "filter" | "flame" | "fold-down" | "fold-up" | "fold" | "folder-active"
  | "folder-opened" | "gear" | "gift" | "gist-secret" | "git-commit" | "git-compare"
  | "git-merge" | "globe" | "grabber" | "graph" | "gripper" | "heart"
  | "home" | "horizontal-rule" | "hubot" | "inbox" | "issue-reopened" | "issues"
  | "italic" | "jersey" | "json" | "kebab-vertical" | "key" | "law"
  | "lightbulb-autofix" | "link-external" | "link" | "list-ordered" | "list-unordered" | "live-share"
  | "loading" | "location" | "mail-read" | "mail" | "markdown" | "megaphone"
  | "mention" | "milestone" | "mortar-board" | "move" | "multiple-windows" | "mute"
  | "no-newline" | "note" | "octoface" | "open-preview" | "package" | "paintcan"
  | "pin" | "play" | "plug" | "preserve-case" | "preview" | "project"
  | "pulse" | "question" | "quote" | "radio-tower" | "reactions" | "references"
  | "refresh" | "regex" | "remote-explorer" | "remote" | "remove" | "replace-all"
  | "replace" | "repo-clone" | "repo-force-push" | "repo-pull" | "repo-push" | "report"
  | "request-changes" | "rocket" | "root-folder-opened" | "root-folder" | "rss" | "save-all"
  | "save-as" | "save" | "screen-full" | "screen-normal" | "search-stop" | "server"
  | "settings-gear" | "settings" | "shield" | "smiley" | "sort-precedence" | "split-horizontal"
  | "split-vertical" | "squirrel" | "star-full" | "star-half" | "symbol-class" | "symbol-color"
  | "symbol-constant" | "symbol-enum-member" | "symbol-field" | "symbol-file" | "symbol-interface" | "symbol-keyword"
  | "symbol-misc" | "symbol-operator" | "symbol-property" | "symbol-snippet" | "tasklist" | "telescope"
  | "text-size" | "three-bars" | "thumbsdown" | "thumbsup" | "tools" | "triangle-down"
  | "triangle-left" | "triangle-right" | "triangle-up" | "unfold" | "unlock" | "unmute"
  | "unverified" | "verified" | "versions" | "vm-active" | "vm-outline" | "vm-running"
  | "watch" | "whitespace" | "whole-word" | "window" | "word-wrap" | "zoom-in"
  | "zoom-out" | "list-filter" | "list-flat" | "list-selection" | "list-tree" | "debug-breakpoint-function-unverified"
  | "debug-breakpoint-function" | "debug-stackframe-active" | "circle-small-filled" | "debug-stackframe" | "debug-breakpoint-unsupported" | "symbol-string"
  | "debug-reverse-continue" | "debug-step-back" | "debug-restart-frame" | "debug-alt" | "call-incoming" | "call-outgoing"
  | "menu" | "expand-all" | "feedback" | "group-by-ref-type" | "ungroup-by-ref-type" | "account"
  | "bell-dot" | "debug-console" | "library" | "output" | "run-all" | "sync-ignored"
  | "pinned" | "server-process" | "server-environment" | "pass" | "stop-circle" | "play-circle"
  | "record" | "debug-alt-small" | "vm-connect" | "cloud" | "merge" | "export"
  | "graph-left" | "magnet" | "notebook" | "redo" | "check-all" | "pinned-dirty"
  | "pass-filled" | "circle-large-filled" | "circle-large" | "combine" | "table" | "variable-group"
  | "type-hierarchy" | "type-hierarchy-sub" | "type-hierarchy-super" | "git-pull-request-create" | "run-above" | "run-below"
  | "notebook-template" | "debug-rerun" | "workspace-trusted" | "workspace-untrusted" | "workspace-unknown" | "terminal-cmd"
  | "terminal-debian" | "terminal-linux" | "terminal-powershell" | "terminal-tmux" | "terminal-ubuntu" | "terminal-bash"
  | "arrow-swap" | "copy" | "person-add" | "filter-filled" | "wand" | "debug-line-by-line"
  | "inspect" | "layers" | "layers-dot" | "layers-active" | "compass" | "compass-dot"
  | "compass-active" | "issue-draft" | "git-pull-request-closed" | "git-pull-request-draft" | "debug-all" | "debug-coverage"
  | "run-errors" | "folder-library" | "debug-continue-small" | "beaker-stop" | "graph-line" | "graph-scatter"
  | "pie-chart" | "bracket-dot" | "bracket-error" | "lock-small" | "verified-filled" | "newline"
  | "layout" | "layout-activitybar-left" | "layout-activitybar-right" | "layout-panel-left" | "layout-panel-center" | "layout-panel-justify"
  | "layout-panel-right" | "layout-panel" | "layout-sidebar-left" | "layout-sidebar-right" | "layout-statusbar" | "layout-menubar"
  | "layout-centered" | "target" | "indent" | "record-small" | "error-small" | "arrow-circle-down"
  | "arrow-circle-left" | "arrow-circle-right" | "arrow-circle-up" | "layout-sidebar-right-off" | "layout-panel-off" | "layout-sidebar-left-off"
  | "blank" | "heart-filled" | "map" | "map-filled" | "circle-small" | "bell-slash"
  | "bell-slash-dot" | "comment-unresolved" | "git-pull-request-go-to-changes" | "git-pull-request-new-changes" | "search-fuzzy" | "comment-draft"
  | "send" | "sparkle" | "insert" | "mic" | "thumbsdown-filled" | "thumbsup-filled"
  | "coffee" | "snake" | "game" | "vr" | "chip" | "piano"
  | "music" | "mic-filled" | "repo-fetch" | "lightbulb-sparkle" | "robot" | "sparkle-filled"
  | "diff-multiple" | "surround-with" | "share" | "git-stash" | "git-stash-apply" | "git-stash-pop"
  | "code-oss" | "run-coverage" | "run-all-coverage" | "coverage" | "map-vertical" | "map-vertical-filled"
  | "go-to-search" | "percentage" | "git-fetch" | "add-small" | "agent" | "arrow-circle-up-sparkle"
  | "ask" | "attach" | "build" | "chat-export" | "chat-import" | "chat-sparkle"
  | "chat-sparkle-error" | "chat-sparkle-warning" | "clockface" | "close-small" | "cloud-small" | "code-review"
  | "collection" | "collection-small" | "comment-discussion-quote" | "comment-discussion-sparkle" | "compare" | "cursor"
  | "debug-connected" | "developer-tools" | "diff-single" | "download" | "edit-code" | "edit-session"
  | "edit-sparkle" | "eraser" | "extensions-large" | "file-text" | "fish1-happy" | "fish1-neutral"
  | "fish1-sad" | "fish1-very-sad" | "fish2-happy" | "fish2-neutral" | "fish2-sad" | "fish2-very-sad"
  | "fish3-happy" | "fish3-neutral" | "fish3-sad" | "fish3-very-sad" | "fish4-happy" | "fish4-neutral"
  | "fish4-sad" | "fish4-very-sad" | "flag" | "forward" | "gist" | "git-branch"
  | "git-branch-changes" | "git-branch-checkout" | "git-branch-conflicts" | "git-branch-staged-changes" | "git-pull-request-comment" | "git-pull-request-done"
  | "git-pull-request-error" | "go-to-editing-session" | "gripper-corner" | "important" | "index-zero" | "keyboard-tab"
  | "keyboard-tab-above" | "keyboard-tab-below" | "layout-density-compact" | "layout-density-default" | "layout-panel-dock" | "layout-sidebar-left-dock"
  | "layout-sidebar-right-dock" | "lightbulb-empty" | "mcp" | "merge-into" | "metered-connection" | "mic-download"
  | "mic-off" | "microsoft" | "new-collection" | "new-session" | "open-in-product" | "open-in-window"
  | "person-voice" | "person-voice-filled" | "quotes" | "remove-small" | "rename" | "repo-pinned"
  | "repo-selected" | "report-question" | "right-panel-hide" | "right-panel-show" | "run-with-deps" | "screen-cut"
  | "search-large" | "search-sparkle" | "send-to-remote-agent" | "session-in-progress" | "share-window" | "skip"
  | "strikethrough" | "symbol-method-arrow" | "terminal-git-bash" | "terminal-secure" | "thinking" | "trophy"
  | "unarchive" | "unpin" | "vm-pending" | "vm-small" | "voice-mode" | "voice-mode-download"
  | "window-active" | "worktree" | "worktree-small" | "add-compact" | "agent-compact" | "arrow-up-compact"
  | "ask-compact" | "attach-compact" | "beaker-compact" | "book-compact" | "check-compact" | "checklist-compact"
  | "chevron-down-compact" | "chevron-left-compact" | "chevron-right-compact" | "chevron-up-compact" | "circle-filled-compact" | "circle-slash-compact"
  | "circle-small-filled-compact" | "close-compact" | "cloud-compact" | "cloud-download-compact" | "cloud-upload-compact" | "collapse-all-compact"
  | "comment-compact" | "comment-unresolved-compact" | "debug-connected-compact" | "debug-disconnect-compact" | "edit-compact" | "error-compact"
  | "file-media-compact" | "folder-compact" | "folder-opened-compact" | "gear-compact" | "git-branch-compact" | "important-compact"
  | "library-compact" | "lightbulb-compact" | "loading-compact" | "mic-compact" | "mic-download-compact" | "mic-off-compact"
  | "pass-compact" | "pass-filled-compact" | "person-voice-compact" | "person-voice-filled-compact" | "project-compact" | "record-keys-compact"
  | "refresh-compact" | "remote-compact" | "repo-compact" | "repo-forked-compact" | "rocket-compact" | "run-compact"
  | "search-compact" | "session-in-progress-compact" | "settings-compact" | "shield-compact" | "sparkle-compact" | "symbol-color-compact"
  | "sync-compact" | "terminal-compact" | "vm-compact" | "voice-mode-compact" | "voice-mode-download-compact" | "warning-compact"
  | "window-compact" | "worktree-compact" | "marvell" | "marvell-odsp" | "marvell-ara" | "marvell-nova"
  | "marvell-spica" | "marvell-orion" | "marvell-aquila" | "marvell-colorz" | "marvell-alaska-phy" | "marvell-alaska-aec"
  | "marvell-alaska-pcie" | "marvell-teralynx" | "marvell-structera" | "marvell-octeon" | "marvell-sipho-3d" | "marvell-custom-xpu"
  | "marvell-cpc" | "inphi-heritage" | "eye-nrz" | "eye-pam4" | "eye-pam6" | "eye-pam8"
  | "waveform-nrz" | "waveform-pam4" | "waveform-pam6" | "constellation-16qam" | "gearbox-nrz-pam4" | "gray-code-mapper"
  | "rlm-linearity" | "tdecq-eye-mask" | "bathtub-ber" | "ber-waterfall" | "nyquist-insertion-loss" | "jitter-histogram"
  | "serdes-diff-pair" | "snr-margin-gauge" | "dsp-adc-sar" | "dsp-dac-tx" | "dsp-ctle" | "dsp-ffe-taps"
  | "dsp-dfe-loop" | "dsp-mlsd-trellis" | "dsp-cdr-pll" | "fec-concatenated" | "fec-syndrome-bin" | "xbar-8x8"
  | "prbs-generator" | "loopback-host-line" | "an-lt-handshake" | "retimer-clock-clean" | "ptp-1588-sync" | "macsec-line-crypto"
  | "reflection-canceller" | "cmis-i2c-telemetry" | "tia-amplifier" | "laser-modulator-driver" | "cw-laser-source" | "mzm-ring-modulator"
  | "pd-photodiode-array" | "wdm-8lambda-mux" | "osfp-1600g-module" | "qsfp-dd-module" | "lpo-linear-optics" | "tro-lro-optics"
  | "cpo-copackaged-optics" | "npo-near-packaged" | "aec-active-cable" | "dac-backplane-trace" | "ualink-scaleup-mesh" | "pcie-retimer-lane"
  | "cxl-memory-pool" | "roce-ib-xdr-fabric" | "dag-pipeline" | "swimlane-board" | "petri-token" | "bipartite-bridge"
  | "pen-tool" | "bezier-curve" | "pen-tool-plus" | "pen-tool-minus" | "lasso" | "polygon-lasso"
  | "magic-wand" | "pipette" | "brush" | "spray-can" | "stamp" | "bandage"
  | "paint-bucket" | "gradient" | "crop" | "slice" | "scissors" | "artboard"
  | "grid-dots" | "crosshair" | "perspective" | "blend" | "border-radius" | "line-weight"
  | "align-start-vertical" | "align-center-vertical" | "align-end-vertical" | "align-start-horizontal" | "align-center-horizontal" | "align-end-horizontal"
  | "align-horizontal-space-around" | "align-vertical-space-around" | "squares-unite" | "squares-subtract" | "squares-intersect" | "squares-exclude"
  | "squares-divide" | "flip-horizontal" | "flip-vertical" | "rotate-cw" | "rotate-ccw" | "scaling"
  | "skew-x" | "layout-list" | "cube" | "axis-3d" | "orbit" | "orthographic"
  | "extrude-face" | "fillet" | "revolve" | "boolean-3d" | "uv-unwrap" | "bone"
  | "vertex-snap" | "edge-loop" | "face-normals" | "voxels" | "point-cloud" | "sphere"
  | "hemisphere" | "frustum" | "sliders-vertical" | "dialpad" | "audio-waveform" | "keyboard-music"
  | "metronome" | "audio-lines" | "wave-sine" | "logic-edge-rise" | "logic-edge-fall" | "bus-bundle"
  | "wave-square" | "trigger-threshold" | "playhead" | "keyframe" | "ease-in-out" | "scissors-line-dashed"
  | "ripple-trim" | "timecode" | "loop-region" | "headphones" | "heading-1" | "heading-2"
  | "heading-3" | "underline" | "subscript" | "superscript" | "pilcrow" | "align-left"
  | "align-center" | "align-right" | "align-justify" | "text-quote" | "callout" | "slash"
  | "list-collapse" | "row-insert-bottom" | "column-insert-right" | "merge-cells-horizontal" | "sigma" | "asterisk"
  | "key-round" | "fingerprint" | "shield-check" | "api-gateway" | "webhook" | "gpu"
  | "memory-stick" | "hard-drive" | "container" | "boxes" | "network" | "brick-wall"
  | "qr-code" | "barcode" | "nfc" | "wifi" | "battery-charging" | "sun"
  | "moon" | "chart-candlestick" | "chart-area" | "radar" | "gauge" | "toggle-right"
  | "toggle-left" | "segmented-control" | "breadcrumbs" | "kanban" | "chart-gantt" | "mind-map"
  | "command" | "option" | "arrow-big-up" | "mouse-pointer-click" | "hand" | "pushpin"
  | "sparkles" | "receipt" | "wallet" | "wand-sparkles" | "panel-bottom-open" | "panel-bottom-close"
  | "picture-in-picture-2" | "upload" | "box-select" | "square-terminal" | "component-1" | "component-2"
  | "component-instance" | "component-boolean" | "component-placeholder" | "tokens" | "dimensions" | "aspect-ratio"
  | "margin" | "padding" | "border-all" | "border-split" | "border-dashed" | "border-dotted"
  | "corners" | "section" | "view-grid" | "view-vertical" | "view-horizontal" | "mixer-horizontal"
  | "mask-on" | "mask-off" | "shadow" | "shadow-inner" | "opacity" | "blending-mode"
  | "letter-case-capitalize" | "line-height" | "adjustments-horizontal" | "academic-cap" | "archive-box-arrow-down" | "arrows-pointing-out"
  | "arrows-pointing-in" | "arrows-right-left" | "arrows-up-down" | "backspace" | "banknotes" | "bars-arrow-down"
  | "bars-arrow-up" | "bolt-slash" | "building-library" | "building-office-2" | "chart-bar-square" | "clipboard-document-check"
  | "clipboard-document-list" | "command-line" | "cpu-chip" | "cube-transparent" | "currency-dollar" | "document-magnifying-glass"
  | "funnel" | "queue-list" | "rectangle-group" | "swatch" | "viewfinder-circle" | "cloud-arrow-up"
  | "bare-metal-server" | "bastion-host" | "block-storage" | "object-storage" | "cloud-satellite" | "data-vis-1"
  | "data-lineage" | "data-refinery" | "decision-tree" | "edge-node" | "edge-cluster" | "event-schedule"
  | "flow-stream" | "hybrid-networking" | "iot-platform" | "machine-learning-model" | "mainframe" | "microservices-1"
  | "model-alt" | "network-4" | "neural-network" | "pipeline" | "policy" | "rule-draft"
  | "security-services" | "topology-bus" | "virtual-private-cloud" | "3d-select-face" | "3d-select-edge" | "3d-select-point"
  | "3d-select-solid" | "3d-bridge" | "3d-draft-arc" | "ar-tag" | "vr-tag" | "color-wheel"
  | "cylinder" | "depth" | "drone" | "gimbal" | "keyframe-align-center" | "keyframe-position"
  | "lens" | "ease-curve-control-points" | "orthogonal-view" | "panorama-enlarge" | "pcb" | "perspective-view"
  | "prism" | "projector" | "rings" | "scanning" | "voice-square" | "sound-high"
  | "media-video-list" | "aperture" | "award" | "cast" | "chevrons-down" | "chevrons-left"
  | "chevrons-right" | "chevrons-up" | "cloud-lightning" | "cloud-rain" | "columns" | "corner-down-right"
  | "corner-up-left" | "droplet" | "fast-forward" | "rewind" | "feather" | "film"
  | "life-buoy" | "navigation-2" | "sunrise" | "thermometer" | "trending-up" | "wind"
  | "seti-package-json" | "seti-toml" | "seti-yaml" | "seti-lock" | "seti-makefile" | "seti-env"
  | "seti-svg" | "seti-shader" | "seti-proto" | "seti-csv" | "seti-license" | "nf-pl-left-hard"
  | "nf-pl-right-hard" | "nf-pl-branch" | "nf-pl-linenr" | "nf-pl-readonly" | "nf-pl-hostname" | "nf-shell-lambda"
  | "nf-shell-exit-ok" | "landmark" | "mountain" | "volcano" | "ferry" | "rail-metro"
  | "airport" | "heliport" | "charging-station" | "harbor" | "lighthouse" | "campsite"
  | "park" | "hospital" | "bridge" | "windmill" | "observation-tower" | "aerialway"
  | "parking" | "recycling" | "monument" | "castle" | "fuel" | "dam"
  | "water" | "ab-testing" | "adjust-vertical" | "board-column" | "certificate" | "chart-funnel"
  | "chat-bubble-dots" | "command-palette" | "coupon" | "cursor-text" | "desk-lamp" | "divider-line"
  | "double-check" | "drawer" | "dropdown-menu" | "grid-masonry" | "kanban-card" | "keyboard-shortcut"
  | "miniplayer" | "notification-badge" | "split-cells" | "sticker" | "timeline-vertical" | "gauge-high"
  | "align-text-both" | "bezier" | "arxiv" | "orcid" | "doi" | "pubmed"
  | "open-access" | "bibtex" | "cv-academic" | "preprint" | "peer-review" | "citation-graph"
  | "dataset-open" | "jupyter-book" | "dna-helix" | "rna-strand" | "microscope-lab" | "petri-dish"
  | "centrifuge-tube" | "flask-conical" | "pipette-micro" | "pcr-cycler" | "benzene-ring" | "protein-fold"
  | "cell-nucleus" | "well-plate-96" | "chromatography" | "spectrometer" | "oscilloscope" | "logic-analyzer"
  | "waveform-ecg" | "bioreactor" | "iec-power" | "iec-toggle-power" | "iec-power-on" | "iec-sleep-mode"
  | "iec-power-off" | "nf-tmux" | "nf-neovim" | "nf-vim" | "nf-microchip" | "nf-serial-port"
  | "nf-usb-port" | "nf-fpga" | "nf-pomodoro" | "nf-linux-tux" | "nf-pl-left-soft" | "nf-pl-right-soft"
  | "nf-git-ahead" | "nf-ssh-tunnel" | "carbon-data-structured" | "carbon-tree-view-alt" | "carbon-flow-connection" | "carbon-node-plus"
  | "carbon-chart-scatter" | "carbon-chart-candlestick" | "carbon-chart-radar" | "carbon-chart-box-plot" | "carbon-chart-sankey" | "carbon-chart-treemap"
  | "carbon-chemistry-lab" | "carbon-ai-governance" | "carbon-prompt-template" | "carbon-vector-index" | "carbon-kube-pod" | "carbon-container-registry"
  | "carbon-load-balancer" | "carbon-firewall-shield" | "carbon-timeseries" | "carbon-function-math" | "carbon-sigma-sum" | "carbon-tensor-grid"
  | "carbon-calibrate" | "carbon-observability" | "layout-dock" | "layout-board-split" | "layout-navbar-collapse" | "layout-bottombar-expand"
  | "columns-three" | "freeze-row" | "freeze-column" | "table-import" | "table-export" | "table-options"
  | "filter-cog" | "sort-asc-numbers" | "sort-desc-letters" | "binary-tree-2" | "topology-ring" | "topology-star"
  | "git-cherry-pick" | "git-squash" | "variable-plus" | "brackets-contain" | "math-integral" | "math-matrix"
  | "gizmo-3d" | "uv-grid" | "dock-splitview" | "dock-float-window" | "dock-popout-window" | "dock-edge-pin"
  | "panel-left-dashed" | "panel-right-dashed" | "panel-bottom-dashed" | "tab-pinned" | "diff-inline" | "diff-side-by-side"
  | "composer-sparkle" | "context-at" | "codebase-index" | "apply-patch" | "reject-patch" | "icon-json-schema"
  | "icon-subset-bag" | "atomic-css-icon" | "svg-library-pack" | "svg-drag-drop" | "tab-folder-line" | "tab-folder-fill"
  | "tab-terminal-line" | "tab-terminal-fill" | "tab-database-line" | "tab-database-fill" | "tab-cpu-line" | "tab-cpu-fill"
  | "tab-compass-line" | "tab-compass-fill" | "tab-stack-line" | "tab-stack-fill" | "tab-flask-line" | "tab-flask-fill"
  | "tab-bug-line" | "tab-bug-fill" | "oscillator-sine" | "oscillator-square" | "oscillator-triangle" | "oscillator-sawtooth"
  | "csg-union" | "csg-difference" | "csg-intersection" | "csg-xor" | "asic-die" | "silicon-wafer"
  | "chiplet-3d" | "serdes-eye" | "dfe-equalizer" | "cdr-pll-synth" | "pcie-bus" | "cxl-fabric"
  | "uci-express" | "jtag-tap" | "clock-tree" | "timing-slack" | "logic-gate-and" | "logic-gate-or"
  | "logic-gate-xor" | "flip-flop-dff" | "mux-trapezoid" | "scada-synoptic" | "plc-ladder" | "modbus-bus"
  | "vault-facet" | "vault-switcher" | "wikilink-brackets" | "backlinks-incoming" | "links-outgoing" | "unlinked-mentions"
  | "graph-local" | "graph-global" | "canvas-card-node" | "canvas-edge-label" | "canvas-group-frame" | "stacked-spine-tabs"
  | "ribbon-rail-left" | "daily-calendar-note" | "yaml-frontmatter-props" | "callout-admonition" | "block-embed-transclude" | "tag-hierarchy-hash"
  | "heading-fold-crease" | "outline-toc-tree" | "quick-switcher-bolt" | "markdown-live-preview" | "knowledge-base-table" | "vault-sync-verified"
  | "register-database" | "register-bitfield" | "address-map-table" | "systemrdl-spec" | "ipxact-component" | "csr-access-rw"
  | "register-reset-val" | "hsi-header-gen" | "noc-mesh-router" | "axi-crossbar" | "apb-ahb-bridge" | "cache-coherency"
  | "mmu-iommu-tlb" | "dma-descriptor-ring" | "interrupt-plic" | "mailbox-spinlock" | "rtl-module-port" | "fsm-state-bubble"
  | "pipeline-stage-reg" | "fifo-elastic-buf" | "arbiter-round-robin" | "alu-datapath" | "cdc-synchronizer" | "clock-gating-icg"
  | "uvm-testbench" | "uvm-ral-mirror" | "sva-assertion-prop" | "functional-coverage" | "waveform-cursor-delta" | "formal-cone-proof"
  | "vip-bfm-agent" | "regression-seed-pass" | "rtl-synthesis-gate" | "lec-equiv-cone" | "lint-rule-waiver" | "rdc-reset-domain"
  | "netlist-hierarchy" | "eco-patch-gate" | "sram-macro-compiler" | "efuse-otp-array" | "dft-scan-chain" | "atpg-fault-stuck"
  | "mbist-collar-mem" | "lbist-misr-prpg" | "boundary-scan-bsdl" | "ijtag-1687-sib" | "occ-onchip-clock" | "silicon-trace-ela"
  | "floorplan-die-halo" | "macro-keepout-grid" | "stdcell-row-legal" | "cts-htree-skew" | "pdn-power-straps" | "routing-via-stack"
  | "drc-spacing-check" | "lvs-layout-schem" | "sta-setup-hold" | "sdc-clock-constraint" | "spef-rc-parasitic" | "upf-power-domain"
  | "ir-drop-heatmap" | "wafer-map-bin" | "shmoo-plot-vdd-freq" | "ate-probe-card";

export interface IconProps {
  readonly name: CustomIconName | (string & {});
  readonly slot?: "standard" | "compact" | "status" | "activity";
  readonly size?: number | string;
  readonly spin?: boolean;
  readonly showName?: boolean;
  readonly label?: string;
  readonly className?: string;
  readonly title?: string;
  readonly id?: string;
  readonly style?: React.CSSProperties;
  readonly onClick?: () => void;
  readonly disabled?: boolean;
}

export function Icon({
  name, slot = "standard", size, spin = false, showName = false, label,
  className = "", title, id, style, onClick, disabled = false,
}: IconProps): React.ReactElement {
  const slug = name.replace(/^(icon-|ci-|codicon-|i-atlas-)/, "");
  const spinClass = spin ? " icon-spin codicon-modifier-spin" : "";
  const standalone = !showName && onClick === undefined;
  const glyphClass = `gui3-icon codicon codicon-${slug} icon icon-${slug}${spinClass}${standalone && className ? " " + className : ""}`;
  const glyphStyle = size === undefined ? (standalone ? style : undefined)
    : Object.assign({}, standalone ? style : undefined, { fontSize: size });
  const text = label ?? slug;
  const glyph = (
    <i id={standalone ? id : undefined} title={standalone ? title : undefined}
       className={glyphClass} data-gui3-icon-slot={slot} style={glyphStyle}
       role={standalone && label ? "img" : undefined}
       aria-label={standalone ? label : undefined} aria-hidden={standalone && label ? undefined : true} />
  );

  if (onClick !== undefined) {
    return (
      <button type="button" id={id} title={title} className={`gui3-icon-btn ${className}`}
              style={style} disabled={disabled} aria-label={label?.trim() || title?.trim() || slug} onClick={onClick}>
        {glyph}{showName && <span>{text}</span>}
      </button>
    );
  }
  if (showName) {
    return <span id={id} title={title} style={style} className={`gui3-icon-labeled ${className}`}>{glyph}<span>{text}</span></span>;
  }
  return glyph;
}

export default Icon;
