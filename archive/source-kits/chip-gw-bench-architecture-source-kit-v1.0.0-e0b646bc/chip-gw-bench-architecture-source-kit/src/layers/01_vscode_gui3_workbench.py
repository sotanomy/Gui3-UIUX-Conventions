#!/usr/bin/env python3
"""
Apply a strict vscode.dev Workbench Container layout using official gui3-icons
(@gui3/ux-core commercial-paths.js) and GUI3 Latest Standard tokens to
chip_gw_mesh_architecture.html while preserving 100% of existing L0-L16
diagrams, simulators, tables, and 22 code tabs.
"""
import json
import os
import re

PREV = "src/base/chip_gw_mesh_base.html"
OUT = "dist/chip_gw_mesh_architecture.html"
ICON_SRC = "src/icons/gui3_icons.json"

# 1. Extract exact official gui3-icons SVG paths from @gui3/ux-core
NEEDED_ICONS = [
    "files", "search", "layers", "beaker", "type-hierarchy", "file-code",
    "color-mode", "settings-gear", "circuit-board", "layout-sidebar-left",
    "layout-panel", "layout-sidebar-right", "chevron-right", "chevron-down",
    "close", "remote", "git-branch", "check", "shield", "warning", "bell",
    "cloud-download", "export", "book", "refresh", "table", "code", "inspect",
    "terminal", "play", "list-tree", "info", "server", "plug", "references"
]

with open(ICON_SRC, "r", encoding="utf-8") as f:
    icon_js = f.read()

GUI3_ICONS = {}
for name in NEEDED_ICONS:
    m = re.search(r'"' + re.escape(name) + r'"\s*:\s*"([^"]+)"', icon_js)
    assert m, f"Missing official gui3-icon path for: {name}"
    GUI3_ICONS[name] = m.group(1)

def gicon(name, size=16, cls=""):
    d = GUI3_ICONS[name]
    c = f' class="{cls}"' if cls else ""
    return f'<svg viewBox="0 0 1200 1200" width="{size}" height="{size}" data-gui3-icon="{name}"{c} focusable="false" aria-hidden="true"><path d="{d}" fill="currentColor"/></svg>'

with open(PREV, "r", encoding="utf-8") as f:
    html = f.read()

assert '<header class="topbar">' in html, "Expected <header class=\"topbar\"> in .prev"
assert '<main class="container">' in html, "Expected <main class=\"container\"> in .prev"

# 2. Strict vscode.dev Workbench Container CSS + GUI3 Tokens
VSCODE_WORKBENCH_CSS = r"""
    /* =====================================================================
       STRICT VSCODE.DEV WORKBENCH CONTAINER + GUI3 TOKENS & GUI3-ICONS
       ===================================================================== */
    .gui3-root {
      color-scheme: light;
      --vsc-title-bg: #f8f8f8;
      --vsc-title-fg: #3b3b3b;
      --vsc-title-border: #e5e5e5;
      --vsc-activity-bg: #f8f8f8;
      --vsc-activity-fg: #1f1f1f;
      --vsc-activity-inactive-fg: #616161;
      --vsc-activity-active-border: #005fb8;
      --vsc-sidebar-bg: #f8f8f8;
      --vsc-sidebar-fg: #3b3b3b;
      --vsc-sidebar-header-fg: #3b3b3b;
      --vsc-editor-bg: #ffffff;
      --vsc-editor-fg: #1f2328;
      --vsc-tab-bar-bg: #f8f8f8;
      --vsc-tab-active-bg: #ffffff;
      --vsc-tab-active-fg: #1f1f1f;
      --vsc-tab-inactive-bg: #f8f8f8;
      --vsc-tab-inactive-fg: #616161;
      --vsc-tab-border: #e5e5e5;
      --vsc-panel-bg: #f8f8f8;
      --vsc-status-bg: #005fb8;
      --vsc-status-fg: #ffffff;
      --vsc-status-remote-bg: #16825d;
      --vsc-status-remote-fg: #ffffff;
      --vsc-border: #e5e5e5;
      --vsc-hover-bg: #e8e8e8;
      --vsc-selection-bg: #e4e6f1;
      --vsc-selection-fg: #1f1f1f;
      --vsc-cmd-bg: #ededed;
      --vsc-cmd-border: #d4d4d4;
      --vsc-input-bg: #ffffff;
      --vsc-input-fg: #1f1f1f;
      --vsc-input-border: #cecece;
      --vsc-focus: #005fb8;
      --vsc-muted: #6e7681;
      --vsc-link: #005fb8;
      --vsc-shadow: 0 6px 24px rgba(0, 0, 0, 0.16);

      --vsc-title-h: 35px;
      --vsc-activity-w: 48px;
      --vsc-sidebar-w: 276px;
      --vsc-inspector-w: 288px;
      --vsc-panel-h: 196px;
      --vsc-status-h: 22px;
      --vsc-row-h: 22px;
      --vsc-font-ui: "Segoe UI", Inter, -apple-system, BlinkMacSystemFont, sans-serif;
      --vsc-font-mono: "JetBrains Mono", "Cascadia Code", Consolas, monospace;
    }

    .gui3-root[data-gui3-theme="dark"] {
      color-scheme: dark;
      --vsc-title-bg: #181818;
      --vsc-title-fg: #cccccc;
      --vsc-title-border: #2b2b2b;
      --vsc-activity-bg: #181818;
      --vsc-activity-fg: #ffffff;
      --vsc-activity-inactive-fg: #868686;
      --vsc-activity-active-border: #0078d4;
      --vsc-sidebar-bg: #181818;
      --vsc-sidebar-fg: #cccccc;
      --vsc-sidebar-header-fg: #cccccc;
      --vsc-editor-bg: #1f1f1f;
      --vsc-editor-fg: #cccccc;
      --vsc-tab-bar-bg: #181818;
      --vsc-tab-active-bg: #1f1f1f;
      --vsc-tab-active-fg: #ffffff;
      --vsc-tab-inactive-bg: #181818;
      --vsc-tab-inactive-fg: #9d9d9d;
      --vsc-tab-border: #2b2b2b;
      --vsc-panel-bg: #181818;
      --vsc-status-bg: #181818;
      --vsc-status-fg: #cccccc;
      --vsc-status-remote-bg: #0078d4;
      --vsc-status-remote-fg: #ffffff;
      --vsc-border: #2b2b2b;
      --vsc-hover-bg: #2a2d2e;
      --vsc-selection-bg: #04395e;
      --vsc-selection-fg: #ffffff;
      --vsc-cmd-bg: #222222;
      --vsc-cmd-border: #3c3c3c;
      --vsc-input-bg: #313131;
      --vsc-input-fg: #cccccc;
      --vsc-input-border: #3c3c3c;
      --vsc-focus: #0078d4;
      --vsc-muted: #9d9d9d;
      --vsc-link: #4daafc;
      --vsc-shadow: 0 8px 30px rgba(0, 0, 0, 0.52);
    }

    .gui3-root[data-gui3-theme="hc-light"] {
      color-scheme: light;
      --vsc-title-bg: #ffffff;
      --vsc-title-fg: #000000;
      --vsc-title-border: #0f4a85;
      --vsc-activity-bg: #ffffff;
      --vsc-activity-fg: #000000;
      --vsc-activity-inactive-fg: #292929;
      --vsc-activity-active-border: #0f4a85;
      --vsc-sidebar-bg: #ffffff;
      --vsc-sidebar-fg: #000000;
      --vsc-editor-bg: #ffffff;
      --vsc-editor-fg: #000000;
      --vsc-tab-bar-bg: #ffffff;
      --vsc-tab-active-bg: #ffffff;
      --vsc-tab-active-fg: #000000;
      --vsc-tab-inactive-bg: #f3f3f3;
      --vsc-tab-inactive-fg: #000000;
      --vsc-tab-border: #0f4a85;
      --vsc-panel-bg: #ffffff;
      --vsc-status-bg: #0f4a85;
      --vsc-status-fg: #ffffff;
      --vsc-status-remote-bg: #000000;
      --vsc-border: #0f4a85;
      --vsc-hover-bg: #dce8f8;
      --vsc-selection-bg: #cfe2fa;
      --vsc-selection-fg: #000000;
      --vsc-cmd-bg: #ffffff;
      --vsc-cmd-border: #0f4a85;
      --vsc-input-bg: #ffffff;
      --vsc-input-fg: #000000;
      --vsc-input-border: #0f4a85;
      --vsc-focus: #0f4a85;
      --vsc-link: #0f4a85;
    }

    .gui3-root[data-gui3-theme="hc-dark"] {
      color-scheme: dark;
      --vsc-title-bg: #000000;
      --vsc-title-fg: #ffffff;
      --vsc-title-border: #6fc3df;
      --vsc-activity-bg: #000000;
      --vsc-activity-fg: #ffffff;
      --vsc-activity-inactive-fg: #e0e0e0;
      --vsc-activity-active-border: #f38518;
      --vsc-sidebar-bg: #000000;
      --vsc-sidebar-fg: #ffffff;
      --vsc-editor-bg: #000000;
      --vsc-editor-fg: #ffffff;
      --vsc-tab-bar-bg: #000000;
      --vsc-tab-active-bg: #000000;
      --vsc-tab-active-fg: #ffffff;
      --vsc-tab-inactive-bg: #0a0a0a;
      --vsc-tab-inactive-fg: #ffffff;
      --vsc-tab-border: #6fc3df;
      --vsc-panel-bg: #000000;
      --vsc-status-bg: #000000;
      --vsc-status-fg: #ffffff;
      --vsc-status-remote-bg: #f38518;
      --vsc-status-remote-fg: #000000;
      --vsc-border: #6fc3df;
      --vsc-hover-bg: #1e1e1e;
      --vsc-selection-bg: #242400;
      --vsc-selection-fg: #ffffff;
      --vsc-cmd-bg: #000000;
      --vsc-cmd-border: #6fc3df;
      --vsc-input-bg: #000000;
      --vsc-input-fg: #ffffff;
      --vsc-input-border: #6fc3df;
      --vsc-focus: #f38518;
      --vsc-link: #fce100;
    }

    .gui3-root[data-gui3-density="comfortable"] { --vsc-row-h: 28px; }
    .gui3-root[data-gui3-density="touch"] { --vsc-row-h: 36px; }

    html, body {
      height: 100%;
      margin: 0;
      padding: 0;
      overflow: hidden;
    }

    /* Outer Workbench Shell: Titlebar (35px) | Body (1fr) | Statusbar (22px) */
    .vsc-workbench {
      display: grid;
      grid-template-rows: var(--vsc-title-h) minmax(0, 1fr) var(--vsc-status-h);
      height: 100vh;
      height: 100dvh;
      width: 100%;
      overflow: hidden;
      background: var(--vsc-editor-bg);
      color: var(--vsc-editor-fg);
      font-family: var(--vsc-font-ui);
    }
    .vsc-workbench [hidden] { display: none !important; }
    .vsc-workbench :focus-visible {
      outline: 1.5px solid var(--vsc-focus);
      outline-offset: -1.5px;
    }

    /* 1. VSCODE.DEV TITLE BAR */
    .vsc-titlebar {
      display: grid;
      grid-template-columns: minmax(0, 1fr) minmax(200px, 440px) minmax(0, 1fr);
      align-items: center;
      gap: 8px;
      padding: 0 8px;
      background: var(--vsc-title-bg);
      color: var(--vsc-title-fg);
      border-bottom: 1px solid var(--vsc-title-border);
      user-select: none;
      font-size: 12px;
      z-index: 40;
    }
    .vsc-title-left {
      display: flex;
      align-items: center;
      gap: 2px;
      min-width: 0;
    }
    .vsc-app-badge {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      width: 26px;
      height: 26px;
      color: var(--vsc-focus);
      flex-shrink: 0;
    }
    .vsc-menu-btn {
      position: relative;
      height: 24px;
      padding: 0 7px;
      border: none;
      border-radius: 4px;
      background: transparent;
      color: var(--vsc-title-fg);
      font-size: 12px;
      cursor: pointer;
      white-space: nowrap;
    }
    .vsc-menu-btn:hover,
    .vsc-menu-btn[aria-expanded="true"] {
      background: var(--vsc-hover-bg);
    }

    /* Center Command Center Pill (Signature vscode.dev!) */
    .vsc-cmd-center {
      display: flex;
      align-items: center;
      justify-content: center;
      gap: 6px;
      width: 100%;
      height: 22px;
      padding: 0 10px;
      border: 1px solid var(--vsc-cmd-border);
      border-radius: 6px;
      background: var(--vsc-cmd-bg);
      color: var(--vsc-title-fg);
      font-size: 12px;
      cursor: pointer;
      overflow: hidden;
      transition: border-color 0.12s, background 0.12s;
    }
    .vsc-cmd-center:hover {
      border-color: var(--vsc-focus);
      background: var(--vsc-hover-bg);
    }
    .vsc-cmd-center span.vsc-cmd-label {
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
    }
    .vsc-cmd-center kbd {
      font-family: var(--vsc-font-mono);
      font-size: 10px;
      padding: 0 4px;
      border-radius: 3px;
      border: 1px solid var(--vsc-cmd-border);
      opacity: 0.75;
      flex-shrink: 0;
    }

    /* Right Layout Controls + Theme/Register */
    .vsc-title-right {
      display: flex;
      align-items: center;
      justify-content: flex-end;
      gap: 4px;
      min-width: 0;
    }
    .vsc-layout-group {
      display: flex;
      align-items: center;
      gap: 2px;
      padding-right: 6px;
      margin-right: 2px;
      border-right: 1px solid var(--vsc-border);
    }
    .vsc-icon-btn {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      width: 24px;
      height: 24px;
      padding: 0;
      border: none;
      border-radius: 4px;
      background: transparent;
      color: var(--vsc-activity-inactive-fg);
      cursor: pointer;
    }
    .vsc-icon-btn:hover {
      background: var(--vsc-hover-bg);
      color: var(--vsc-activity-fg);
    }
    .vsc-icon-btn[aria-pressed="true"],
    .vsc-icon-btn[aria-expanded="true"] {
      color: var(--vsc-focus);
      background: color-mix(in srgb, var(--vsc-focus) 12%, transparent);
    }
    .vsc-title-select {
      height: 22px;
      padding: 0 5px;
      font-size: 11px;
      border: 1px solid var(--vsc-cmd-border);
      border-radius: 4px;
      background: var(--vsc-input-bg);
      color: var(--vsc-input-fg);
      cursor: pointer;
      max-width: 128px;
    }

    /* 2. WORKBENCH BODY: ActivityBar | PrimarySideBar | Sash | CenterStack | Sash | SecondarySideBar */
    .vsc-body {
      position: relative;
      display: flex;
      min-width: 0;
      min-height: 0;
      overflow: hidden;
    }

    /* Activity Bar (48px strict VS Code spec) */
    .vsc-activitybar {
      width: var(--vsc-activity-w);
      min-width: var(--vsc-activity-w);
      display: flex;
      flex-direction: column;
      background: var(--vsc-activity-bg);
      border-right: 1px solid var(--vsc-border);
      user-select: none;
      z-index: 20;
    }
    .vsc-act-btn {
      position: relative;
      width: 48px;
      height: 48px;
      padding: 0;
      border: none;
      background: transparent;
      color: var(--vsc-activity-inactive-fg);
      display: grid;
      place-items: center;
      cursor: pointer;
    }
    .vsc-act-btn:hover { color: var(--vsc-activity-fg); }
    .vsc-act-btn[aria-selected="true"] {
      color: var(--vsc-activity-fg);
    }
    .vsc-act-btn[aria-selected="true"]::before {
      content: "";
      position: absolute;
      left: 0;
      top: 0;
      bottom: 0;
      width: 2px;
      background: var(--vsc-activity-active-border);
    }
    .vsc-act-badge {
      position: absolute;
      right: 7px;
      bottom: 8px;
      min-width: 15px;
      height: 15px;
      padding: 0 4px;
      border-radius: 999px;
      background: var(--vsc-focus);
      color: #ffffff;
      font-size: 9.5px;
      font-weight: 700;
      line-height: 15px;
      text-align: center;
      pointer-events: none;
    }
    .vsc-act-spacer { flex: 1; }

    /* Primary Side Bar */
    .vsc-sidebar {
      width: var(--vsc-sidebar-w);
      min-width: 170px;
      max-width: 520px;
      display: flex;
      flex-direction: column;
      background: var(--vsc-sidebar-bg);
      color: var(--vsc-sidebar-fg);
      overflow: hidden;
      flex-shrink: 0;
    }
    .vsc-sidebar-header {
      height: 35px;
      min-height: 35px;
      padding: 0 10px 0 16px;
      display: flex;
      align-items: center;
      justify-content: space-between;
      font-size: 11px;
      font-weight: 600;
      letter-spacing: 0.06em;
      text-transform: uppercase;
      color: var(--vsc-sidebar-header-fg);
      user-select: none;
    }
    .vsc-sidebar-body {
      flex: 1;
      min-height: 0;
      overflow-y: auto;
      overflow-x: hidden;
      padding-bottom: 14px;
    }

    /* VS Code Collapsible Pane Section (22px header) */
    .vsc-pane-section {
      border-top: 1px solid var(--vsc-border);
    }
    .vsc-pane-section:first-child { border-top: none; }
    .vsc-pane-section > summary {
      height: 22px;
      padding: 0 8px 0 4px;
      display: flex;
      align-items: center;
      gap: 4px;
      font-size: 11px;
      font-weight: 700;
      letter-spacing: 0.04em;
      text-transform: uppercase;
      color: var(--vsc-sidebar-fg);
      cursor: pointer;
      list-style: none;
      user-select: none;
    }
    .vsc-pane-section > summary::-webkit-details-marker { display: none; }
    .vsc-pane-section > summary:hover { background: var(--vsc-hover-bg); }
    .vsc-pane-section > summary .vsc-chev {
      transition: transform 0.1s ease;
      flex-shrink: 0;
    }
    .vsc-pane-section[open] > summary .vsc-chev { transform: rotate(90deg); }
    .vsc-pane-count {
      margin-left: auto;
      font-family: var(--vsc-font-mono);
      font-size: 10px;
      opacity: 0.7;
    }

    /* Tree Item Row */
    .vsc-tree-row {
      min-height: var(--vsc-row-h);
      padding: 2px 10px 2px 18px;
      display: flex;
      align-items: center;
      gap: 6px;
      font-size: 12.5px;
      color: var(--vsc-sidebar-fg);
      text-decoration: none;
      cursor: pointer;
      user-select: none;
    }
    .vsc-tree-row:hover { background: var(--vsc-hover-bg); }
    .vsc-tree-row[aria-current="page"] {
      background: var(--vsc-selection-bg);
      color: var(--vsc-selection-fg);
      font-weight: 600;
    }
    .vsc-tree-row svg { flex-shrink: 0; opacity: 0.85; }
    .vsc-tree-badge {
      font-family: var(--vsc-font-mono);
      font-size: 10px;
      font-weight: 700;
      padding: 0 4px;
      border-radius: 3px;
      background: color-mix(in srgb, var(--vsc-focus) 14%, transparent);
      color: var(--vsc-link);
      flex-shrink: 0;
    }
    .vsc-tree-text {
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
      flex: 1;
      min-width: 0;
    }

    /* Search input inside Sidebar */
    .vsc-search-box {
      display: flex;
      align-items: center;
      gap: 6px;
      margin: 4px 10px 8px;
      padding: 0 7px;
      height: 26px;
      border: 1px solid var(--vsc-input-border);
      border-radius: 2px;
      background: var(--vsc-input-bg);
      color: var(--vsc-input-fg);
    }
    .vsc-search-box:focus-within { border-color: var(--vsc-focus); }
    .vsc-search-box input {
      border: none;
      outline: none;
      background: transparent;
      color: inherit;
      width: 100%;
      font-size: 12px;
    }

    /* Resizable Drag Sashes (SplitPane) */
    .vsc-sash-v {
      width: 4px;
      min-width: 4px;
      background: transparent;
      border-left: 1px solid var(--vsc-border);
      cursor: col-resize;
      flex-shrink: 0;
      transition: background 0.12s;
      z-index: 15;
    }
    .vsc-sash-v:hover, .vsc-sash-v.dragging {
      background: var(--vsc-focus);
      border-color: var(--vsc-focus);
    }
    .vsc-sash-h {
      height: 4px;
      min-height: 4px;
      background: transparent;
      border-top: 1px solid var(--vsc-border);
      cursor: row-resize;
      flex-shrink: 0;
      transition: background 0.12s;
      z-index: 15;
    }
    .vsc-sash-h:hover, .vsc-sash-h.dragging {
      background: var(--vsc-focus);
      border-color: var(--vsc-focus);
    }

    /* Center Column: Editor Group + Optional Bottom Panel */
    .vsc-center {
      flex: 1;
      min-width: 0;
      min-height: 0;
      display: flex;
      flex-direction: column;
      overflow: hidden;
    }

    /* Editor Group */
    .vsc-editor-group {
      flex: 1;
      min-height: 140px;
      display: flex;
      flex-direction: column;
      overflow: hidden;
      background: var(--vsc-editor-bg);
    }

    /* Editor Tab Strip (35px) */
    .vsc-tabstrip {
      height: 35px;
      min-height: 35px;
      display: flex;
      align-items: stretch;
      background: var(--vsc-tab-bar-bg);
      border-bottom: 1px solid var(--vsc-tab-border);
      overflow: hidden;
    }
    .vsc-tabs-scroll {
      flex: 1;
      display: flex;
      align-items: stretch;
      overflow-x: auto;
      scrollbar-width: none;
    }
    .vsc-tabs-scroll::-webkit-scrollbar { display: none; }
    .vsc-tab {
      display: inline-flex;
      align-items: center;
      gap: 6px;
      height: 100%;
      padding: 0 10px;
      border: none;
      border-right: 1px solid var(--vsc-tab-border);
      background: var(--vsc-tab-inactive-bg);
      color: var(--vsc-tab-inactive-fg);
      font-size: 12px;
      cursor: pointer;
      white-space: nowrap;
      flex-shrink: 0;
      position: relative;
    }
    .vsc-tab:hover { background: var(--vsc-hover-bg); color: var(--vsc-tab-active-fg); }
    .vsc-tab[aria-selected="true"] {
      background: var(--vsc-tab-active-bg);
      color: var(--vsc-tab-active-fg);
      font-weight: 500;
      box-shadow: inset 0 2px 0 var(--vsc-activity-active-border);
    }
    .vsc-tab-close {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      width: 16px;
      height: 16px;
      border-radius: 3px;
      opacity: 0.55;
    }
    .vsc-tab-close:hover { background: var(--vsc-hover-bg); opacity: 1; }
    .vsc-editor-actions {
      display: flex;
      align-items: center;
      gap: 2px;
      padding: 0 6px;
      border-left: 1px solid var(--vsc-tab-border);
      background: var(--vsc-tab-bar-bg);
      flex-shrink: 0;
    }

    /* Breadcrumb Bar (22px strict VS Code spec) */
    .vsc-breadcrumbs {
      height: 24px;
      min-height: 24px;
      padding: 0 12px;
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 8px;
      background: var(--vsc-editor-bg);
      border-bottom: 1px solid var(--vsc-border);
      font-size: 12px;
      color: var(--vsc-muted);
    }
    .vsc-crumb-path {
      display: flex;
      align-items: center;
      gap: 4px;
      min-width: 0;
      overflow: hidden;
      white-space: nowrap;
    }
    .vsc-crumb-path strong {
      color: var(--vsc-editor-fg);
      font-weight: 500;
      overflow: hidden;
      text-overflow: ellipsis;
    }
    .vsc-crumb-nav {
      display: flex;
      align-items: center;
      gap: 4px;
      flex-shrink: 0;
    }
    .vsc-mini-btn {
      height: 18px;
      padding: 0 6px;
      border: 1px solid var(--vsc-border);
      border-radius: 3px;
      background: var(--vsc-sidebar-bg);
      color: var(--vsc-editor-fg);
      font-size: 11px;
      cursor: pointer;
    }
    .vsc-mini-btn:hover { background: var(--vsc-hover-bg); }

    /* Editor Viewport Scroll */
    .vsc-editor-scroll {
      flex: 1;
      min-height: 0;
      overflow-y: auto;
      overflow-x: hidden;
      background: var(--bg-canvas);
      padding: 12px 16px 26px;
    }
    .vsc-editor-scroll .container {
      max-width: 100%;
      margin: 0 auto;
      padding: 0;
    }

    /* Focused View Panel Switching */
    .vsc-workbench[data-vsc-mode="focused"] [data-atlas-panel] { display: none !important; }
    .vsc-workbench[data-vsc-mode="focused"] [data-atlas-panel][data-atlas-active="true"] { display: block !important; }
    .vsc-workbench[data-vsc-mode="focused"] [data-atlas-panel][data-atlas-active="true"] > .card,
    .vsc-workbench[data-vsc-mode="focused"] section[data-atlas-panel][data-atlas-active="true"] { margin-top: 0; }

    /* Keep Stage SVG immediately above the fold in Focused mode & prevent .story-bar squishing */
    .vsc-workbench .story-bar {
      display: flex !important;
      flex-wrap: wrap !important;
      align-items: center !important;
      gap: 8px 14px !important;
      padding: 8px 12px !important;
      margin-top: 8px !important;
    }
    .vsc-workbench .story-bar > div:nth-child(2) {
      flex: 1 1 320px;
      min-width: 220px;
    }
    .vsc-workbench .story-steps-dots {
      display: flex;
      flex-wrap: wrap;
      gap: 4px;
      max-width: 100%;
    }
    .vsc-workbench[data-vsc-mode="focused"] .view-bar {
      padding: 6px 12px !important;
      margin-top: 0 !important;
      display: flex !important;
      align-items: center !important;
      justify-content: space-between !important;
      gap: 8px !important;
    }
    .vsc-workbench[data-vsc-mode="focused"] .view-bar .crumb-trail { display: none !important; }
    .vsc-workbench[data-vsc-mode="focused"] .view-bar::before {
      content: "Interactive Topology Stage · Switch L0–L16 via Explorer or Ctrl+P";
      font-size: 11.5px;
      font-family: var(--vsc-font-mono);
      color: var(--vsc-muted);
    }

    /* Bottom Panel (Terminal / Invariants / Output — strict vscode.dev!) */
    .vsc-panel {
      height: var(--vsc-panel-h);
      min-height: 110px;
      max-height: 55vh;
      display: flex;
      flex-direction: column;
      background: var(--vsc-panel-bg);
      color: var(--vsc-sidebar-fg);
      overflow: hidden;
      flex-shrink: 0;
    }
    .vsc-panel-header {
      height: 30px;
      min-height: 30px;
      padding: 0 10px 0 12px;
      display: flex;
      align-items: center;
      gap: 16px;
      border-bottom: 1px solid var(--vsc-border);
      user-select: none;
    }
    .vsc-panel-tab {
      height: 30px;
      padding: 0 2px;
      border: none;
      background: transparent;
      color: var(--vsc-muted);
      font-size: 11px;
      font-weight: 600;
      letter-spacing: 0.04em;
      text-transform: uppercase;
      cursor: pointer;
      display: inline-flex;
      align-items: center;
      gap: 5px;
      border-bottom: 1.5px solid transparent;
    }
    .vsc-panel-tab:hover { color: var(--vsc-editor-fg); }
    .vsc-panel-tab[aria-selected="true"] {
      color: var(--vsc-editor-fg);
      border-bottom-color: var(--vsc-focus);
    }
    .vsc-panel-badge {
      font-family: var(--vsc-font-mono);
      font-size: 10px;
      padding: 0 5px;
      border-radius: 999px;
      background: color-mix(in srgb, var(--vsc-focus) 18%, transparent);
      color: var(--vsc-link);
    }
    .vsc-panel-body {
      flex: 1;
      overflow-y: auto;
      padding: 8px 14px;
      font-size: 12px;
    }
    .vsc-inv-grid {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(260px, 1fr));
      gap: 6px;
    }
    .vsc-inv-row {
      display: flex;
      align-items: center;
      gap: 7px;
      padding: 5px 8px;
      border: 1px solid var(--vsc-border);
      border-radius: 4px;
      background: var(--vsc-editor-bg);
      color: var(--vsc-editor-fg);
      font-size: 11.5px;
      cursor: pointer;
      text-align: left;
    }
    .vsc-inv-row:hover { border-color: var(--vsc-focus); background: var(--vsc-hover-bg); }
    .vsc-inv-ok { color: #16825d; flex-shrink: 0; }

    /* Secondary Side Bar (Right Inspector) */
    .vsc-secondary {
      width: var(--vsc-inspector-w);
      min-width: 210px;
      max-width: 440px;
      display: flex;
      flex-direction: column;
      background: var(--vsc-sidebar-bg);
      color: var(--vsc-sidebar-fg);
      overflow: hidden;
      flex-shrink: 0;
    }
    .vsc-insp-body {
      flex: 1;
      overflow-y: auto;
      padding: 8px 14px 16px;
      font-size: 12.2px;
      line-height: 1.48;
    }
    .vsc-insp-body h3 {
      margin: 12px 0 4px;
      font-size: 10.5px;
      font-weight: 700;
      letter-spacing: 0.05em;
      text-transform: uppercase;
      color: var(--vsc-muted);
    }
    .vsc-insp-body h3:first-child { margin-top: 2px; }
    .vsc-insp-body p { margin: 0; }
    .vsc-insp-body a { color: var(--vsc-link); text-decoration: none; }
    .vsc-insp-body a:hover { text-decoration: underline; }

    /* 3. VSCODE.DEV STATUS BAR (22px) */
    .vsc-statusbar {
      display: flex;
      align-items: stretch;
      background: var(--vsc-status-bg);
      color: var(--vsc-status-fg);
      font-size: 11.5px;
      user-select: none;
      overflow: hidden;
      white-space: nowrap;
      border-top: 1px solid var(--vsc-border);
    }
    .vsc-status-remote {
      display: inline-flex;
      align-items: center;
      gap: 5px;
      padding: 0 10px;
      background: var(--vsc-status-remote-bg);
      color: var(--vsc-status-remote-fg);
      font-weight: 600;
      border: none;
      cursor: pointer;
    }
    .vsc-status-item {
      display: inline-flex;
      align-items: center;
      gap: 4px;
      padding: 0 8px;
      background: transparent;
      color: inherit;
      border: none;
      font-size: 11.5px;
      cursor: pointer;
    }
    .vsc-status-item:hover { background: rgba(255, 255, 255, 0.14); }
    .vsc-status-spacer { flex: 1; }

    /* FLOATING COMMAND PALETTE (Ctrl+P / Ctrl+Shift+P) */
    .vsc-palette-backdrop {
      position: fixed;
      inset: 0;
      z-index: 90;
      background: rgba(0, 0, 0, 0.18);
      display: flex;
      justify-content: center;
      align-items: flex-start;
      padding-top: 38px;
    }
    .vsc-palette {
      width: min(580px, 92vw);
      max-height: 68vh;
      display: flex;
      flex-direction: column;
      background: var(--vsc-sidebar-bg);
      color: var(--vsc-editor-fg);
      border: 1px solid var(--vsc-border);
      border-radius: 6px;
      box-shadow: var(--vsc-shadow);
      overflow: hidden;
    }
    .vsc-palette-input-wrap {
      display: flex;
      align-items: center;
      gap: 8px;
      padding: 8px 10px;
      border-bottom: 1px solid var(--vsc-border);
      background: var(--vsc-input-bg);
    }
    .vsc-palette-input-wrap input {
      flex: 1;
      border: none;
      outline: none;
      background: transparent;
      color: var(--vsc-input-fg);
      font-size: 13px;
    }
    .vsc-palette-list {
      overflow-y: auto;
      padding: 4px 0;
    }
    .vsc-palette-item {
      display: flex;
      align-items: center;
      gap: 8px;
      width: 100%;
      padding: 6px 12px;
      border: none;
      background: transparent;
      color: var(--vsc-editor-fg);
      font-size: 12.5px;
      text-align: left;
      cursor: pointer;
    }
    .vsc-palette-item:hover,
    .vsc-palette-item[aria-selected="true"] {
      background: var(--vsc-selection-bg);
      color: var(--vsc-selection-fg);
    }
    .vsc-palette-meta {
      margin-left: auto;
      font-size: 11px;
      color: var(--vsc-muted);
      font-family: var(--vsc-font-mono);
    }

    /* Dropdown Menu / Settings Popover */
    .vsc-popover {
      position: fixed;
      z-index: 85;
      min-width: 210px;
      padding: 4px 0;
      background: var(--vsc-sidebar-bg);
      color: var(--vsc-editor-fg);
      border: 1px solid var(--vsc-border);
      border-radius: 6px;
      box-shadow: var(--vsc-shadow);
      font-size: 12px;
    }
    .vsc-pop-item {
      display: flex;
      align-items: center;
      gap: 8px;
      width: 100%;
      padding: 6px 12px;
      border: none;
      background: transparent;
      color: inherit;
      font-size: 12px;
      text-align: left;
      cursor: pointer;
    }
    .vsc-pop-item:hover { background: var(--vsc-selection-bg); color: var(--vsc-selection-fg); }
    .vsc-pop-sep { height: 1px; background: var(--vsc-border); margin: 4px 0; }
    .vsc-pop-kbd { margin-left: auto; font-family: var(--vsc-font-mono); font-size: 10.5px; opacity: 0.7; }

    /* Responsive narrow viewport (<= 900px) */
    @media (max-width: 900px) {
      .vsc-titlebar { grid-template-columns: auto minmax(0, 1fr) auto; }
      .vsc-menu-btn, .vsc-title-select { display: none; }
      .vsc-sidebar, .vsc-secondary {
        position: absolute;
        top: 0;
        bottom: 0;
        left: var(--vsc-activity-w);
        z-index: 30;
        box-shadow: var(--vsc-shadow);
      }
      .vsc-sash-v { display: none; }
    }
    @media print {
      html, body, .vsc-workbench, .vsc-body, .vsc-center, .vsc-editor-group, .vsc-editor-scroll {
        height: auto !important;
        overflow: visible !important;
        display: block !important;
      }
      .vsc-titlebar, .vsc-activitybar, .vsc-sidebar, .vsc-secondary, .vsc-panel, .vsc-sash-v, .vsc-sash-h, .vsc-tabstrip, .vsc-breadcrumbs, .vsc-statusbar, .vsc-palette-backdrop, .vsc-popover {
        display: none !important;
      }
      [data-atlas-panel] { display: block !important; }
    }
"""

style_end = html.find("</style>")
assert style_end != -1
html = html[:style_end] + VSCODE_WORKBENCH_CSS + "\n  " + html[style_end:]

# 3. Replace <header class="topbar"> ... </header> and <main class="container">
header_start = html.find('<header class="topbar">')
main_start = html.find('<main class="container">')
assert header_start != -1 and main_start != -1

VSCODE_SHELL_OPEN = f"""<div class="gui3-root vsc-workbench" id="vsc-root" data-gui3-theme="light" data-gui3-density="compact" data-vsc-mode="focused">

    <!-- 1. STRICT VSCODE.DEV TITLE BAR (35px) -->
    <header class="vsc-titlebar" role="banner">
      <div class="vsc-title-left">
        <span class="vsc-app-badge" title="Chip-GW Bench Architecture · GUI3 Workbench">{gicon("circuit-board", 18)}</span>
        <button type="button" class="vsc-menu-btn" onclick="openVscMenu(event, 'file')">File</button>
        <button type="button" class="vsc-menu-btn" onclick="openVscMenu(event, 'view')">View</button>
        <button type="button" class="vsc-menu-btn" onclick="openVscMenu(event, 'layers')">Layers</button>
        <button type="button" class="vsc-menu-btn" onclick="openVscMenu(event, 'labs')">Labs</button>
      </div>

      <!-- Center Command Center Pill -->
      <button type="button" class="vsc-cmd-center" id="vsc-cmd-trigger" onclick="openCommandPalette()" title="Search layers, labs, code files, and commands (Ctrl+P)">
        {gicon("search", 14)}
        <span class="vsc-cmd-label">Chip-GW Bench Architecture</span>
        <kbd>Ctrl+P</kbd>
      </button>

      <!-- Right Layout Controls + Theme / Register -->
      <div class="vsc-title-right">
        <div class="vsc-layout-group" role="group" aria-label="Workbench Layout Controls">
          <button type="button" class="vsc-icon-btn" id="vsc-toggle-left" aria-pressed="true" title="Toggle Primary Side Bar (Ctrl+B)" onclick="togglePrimarySidebar()">{gicon("layout-sidebar-left", 16)}</button>
          <button type="button" class="vsc-icon-btn" id="vsc-toggle-panel" aria-pressed="false" title="Toggle Bottom Panel (Ctrl+J)" onclick="toggleBottomPanel()">{gicon("layout-panel", 16)}</button>
          <button type="button" class="vsc-icon-btn" id="vsc-toggle-right" aria-pressed="false" title="Toggle Secondary Side Bar (Ctrl+Alt+B)" onclick="toggleSecondarySidebar()">{gicon("layout-sidebar-right", 16)}</button>
        </div>

        <select class="vsc-title-select" id="vsc-register-select" aria-label="Visual Register" title="Visual Register" onchange="setRegister(this.value)">
          <option value="editorial">Editorial</option>
          <option value="blueprint">Blueprint</option>
          <option value="academic">Academic</option>
          <option value="instrument">Instrument</option>
        </select>

        <select class="vsc-title-select" id="atlas-theme-select" aria-label="Theme" title="GUI3 Theme" onchange="setAtlasTheme(this.value)">
          <option value="light">Light Default</option>
          <option value="dark">One Dark Pro</option>
          <option value="hc-light">HC Light</option>
          <option value="hc-dark">HC Dark</option>
        </select>

        <!-- Preserve legacy register/theme buttons hidden-accessible for zero-regression compatibility -->
        <div style="display:none" aria-hidden="true">
          <button type="button" id="reg-editorial" onclick="setRegister('editorial')">Editorial</button>
          <button type="button" id="reg-blueprint" onclick="setRegister('blueprint')">Blueprint</button>
          <button type="button" id="reg-academic" onclick="setRegister('academic')">Academic</button>
          <button type="button" id="reg-instrument" onclick="setRegister('instrument')">Instrument</button>
          <button type="button" id="theme-toggle-btn" onclick="toggleTheme()">☾ Dark</button>
          <button type="button" onclick="downloadActiveSvg()">⬇ SVG</button>
          <button type="button" onclick="downloadActivePng()">⬇ PNG</button>
          <button type="button" onclick="window.print()">🖨 PDF</button>
        </div>
      </div>
    </header>

    <!-- 2. WORKBENCH BODY -->
    <div class="vsc-body" id="vsc-body">

      <!-- 2A. VSCODE.DEV ACTIVITY BAR (48px, Official gui3-icons @ 24px) -->
      <nav class="vsc-activitybar" role="tablist" aria-label="Activity Bar" aria-orientation="vertical">
        <button type="button" class="vsc-act-btn" id="act-explorer" role="tab" aria-selected="true" title="Explorer (Ctrl+Shift+E)" onclick="selectActivityView('explorer')">
          {gicon("files", 24)}
        </button>
        <button type="button" class="vsc-act-btn" id="act-search" role="tab" aria-selected="false" title="Search Architecture (Ctrl+Shift+F)" onclick="selectActivityView('search')">
          {gicon("search", 24)}
        </button>
        <button type="button" class="vsc-act-btn" id="act-layers" role="tab" aria-selected="false" title="Topology Layers L0–L16" onclick="selectActivityView('layers')">
          {gicon("layers", 24)}
          <span class="vsc-act-badge">17</span>
        </button>
        <button type="button" class="vsc-act-btn" id="act-labs" role="tab" aria-selected="false" title="Interactive Simulators & Labs" onclick="selectActivityView('labs')">
          {gicon("beaker", 24)}
          <span class="vsc-act-badge">11</span>
        </button>
        <button type="button" class="vsc-act-btn" id="act-decision" role="tab" aria-selected="false" title="Deterministic Decision Engine & Stories" onclick="selectActivityView('decision')">
          {gicon("type-hierarchy", 24)}
        </button>
        <button type="button" class="vsc-act-btn" id="act-code" role="tab" aria-selected="false" title="Code Workbench (22 Files)" onclick="selectActivityView('code')">
          {gicon("file-code", 24)}
          <span class="vsc-act-badge">22</span>
        </button>

        <div class="vsc-act-spacer"></div>

        <button type="button" class="vsc-act-btn" title="Toggle Light / Dark Theme" onclick="toggleTheme()">
          {gicon("color-mode", 22)}
        </button>
        <button type="button" class="vsc-act-btn" title="Workbench Settings & Exports" onclick="openVscMenu(event, 'settings')">
          {gicon("settings-gear", 22)}
        </button>
      </nav>

      <!-- 2B. PRIMARY SIDE BAR (Resizable) -->
      <aside class="vsc-sidebar" id="vsc-sidebar" aria-label="Primary Side Bar">
        <div class="vsc-sidebar-header">
          <span id="vsc-sidebar-title">EXPLORER: CHIP-GW-BENCH</span>
          <button type="button" class="vsc-icon-btn" title="Collapse Primary Side Bar" onclick="togglePrimarySidebar()">{gicon("close", 14)}</button>
        </div>
        <div class="vsc-sidebar-body" id="vsc-sidebar-body">
          <!-- Dynamically rendered per Activity Bar view -->
        </div>
      </aside>

      <!-- Drag Sash: Primary Side Bar <-> Center -->
      <div class="vsc-sash-v" id="vsc-sash-left" title="Drag to resize Side Bar" role="separator" aria-orientation="vertical"></div>

      <!-- 2C. CENTER STACK: EDITOR GROUP + COLLAPSIBLE BOTTOM PANEL -->
      <div class="vsc-center">
        <section class="vsc-editor-group" aria-label="Editor Group">
          <!-- Multi-Tab Strip -->
          <div class="vsc-tabstrip">
            <div class="vsc-tabs-scroll" id="vsc-tabs-scroll" role="tablist" aria-label="Open Architecture Tabs">
              <!-- Populated dynamically -->
            </div>
            <div class="vsc-editor-actions">
              <button type="button" class="vsc-icon-btn" title="Export Active SVG" onclick="downloadActiveSvg()">{gicon("cloud-download", 15)}</button>
              <button type="button" class="vsc-icon-btn" title="Export Active PNG" onclick="downloadActivePng()">{gicon("export", 15)}</button>
              <button type="button" class="vsc-icon-btn" title="Print / Save PDF" onclick="window.print()">{gicon("book", 15)}</button>
              <button type="button" class="vsc-icon-btn" title="Toggle Full Blueprint (All 16 Sections)" id="vsc-btn-fullmode" aria-pressed="false" onclick="toggleFullBlueprintMode()">{gicon("list-tree", 15)}</button>
            </div>
          </div>

          <!-- Breadcrumb Bar (24px) -->
          <div class="vsc-breadcrumbs">
            <div class="vsc-crumb-path" id="vsc-breadcrumbs">
              <span>chip-gw-bench</span>
              {gicon("chevron-right", 12)}
              <span>2. Architecture Layers (L0–L16)</span>
              {gicon("chevron-right", 12)}
              <strong>L16 · 4 Perspective Diagrams &amp; Decision Engine</strong>
            </div>
            <div class="vsc-crumb-nav">
              <button type="button" class="vsc-mini-btn mono" onclick="stepAtlasCase(-1)" title="Previous View (Alt+Left)">‹ Prev</button>
              <button type="button" class="vsc-mini-btn mono" onclick="stepAtlasCase(1)" title="Next View (Alt+Right)">Next ›</button>
            </div>
          </div>

          <!-- Scrollable Editor Viewport -->
          <div class="vsc-editor-scroll" id="vsc-editor-scroll">
            <main class="container">
"""

html = html[:header_start] + VSCODE_SHELL_OPEN + html[main_start + len('<main class="container">'):]

# 4. Tag all 16 panels inside <main class="container">
m_start = html.find('<main class="container">')
m_end = html.find('</main>', m_start)
assert m_start != -1 and m_end != -1
main_inner = html[m_start:m_end]

stage_anchor = '    <!-- 2. L0 -> L1 -> L2 Drill-Down Bar & Guided Story Walkthrough -->'
idx_stage_start = main_inner.find(stage_anchor)
idx_stage_ws = main_inner.find('<section class="stage-workspace">', idx_stage_start)
depth = 0
idx_stage_end = -1
for m in re.finditer(r'<(/?)section\b[^>]*>', main_inner[idx_stage_ws:]):
    if m.group(1) == '':
        depth += 1
    else:
        depth -= 1
        if depth == 0:
            idx_stage_end = idx_stage_ws + m.end()
            break
assert idx_stage_end != -1

hero_tag = '<section class="card">'
prefix_part = main_inner[:idx_stage_start].replace(hero_tag, '<section class="card" data-atlas-panel="overview" data-atlas-active="false">', 1) + \
    '<div data-atlas-panel="stage" data-atlas-active="true">\n' + \
    main_inner[idx_stage_start:idx_stage_end] + \
    '\n    </div>'
stage_div_end = len(prefix_part)
after_stage = main_inner[idx_stage_end:]

AFTER_PANEL_IDS = [
    "sim-interactions",
    "sim-workspace",
    "sim-archetypes",
    "sim-scenarios",
    "sim-framework",
    "sim-ports",
    "sim-hal",
    "sim-invariants",
    "sim-coverage",
    "sim-decision",
    "sim-isolation",
    "ref-code",
    "ref-tables",
    "ref-provenance",
]

top_starts = []
depth = 0
for m in re.finditer(r'<(/?)section\b[^>]*>', after_stage):
    if m.group(1) == '':
        if depth == 0:
            top_starts.append((m.start(), m.end(), m.group(0)))
        depth += 1
    else:
        depth -= 1

assert len(top_starts) == len(AFTER_PANEL_IDS), f"Expected {len(AFTER_PANEL_IDS)} sections, got {len(top_starts)}"
for (s0, s1, tag_str), pid in reversed(list(zip(top_starts, AFTER_PANEL_IDS))):
    new_tag = tag_str[:-1] + f' data-atlas-panel="{pid}" data-atlas-active="false">'
    after_stage = after_stage[:s0] + new_tag + after_stage[s1:]

html = html[:m_start] + prefix_part + after_stage + html[m_end:]

# 5. Close Editor, add Resizable Bottom Panel, Secondary Side Bar, Status Bar & Command Palette
new_m_end = html.find('</main>', m_start)
assert new_m_end != -1

VSCODE_SHELL_CLOSE = f"""</main>
          </div><!-- /.vsc-editor-scroll -->
        </section><!-- /.vsc-editor-group -->

        <!-- Horizontal Drag Sash + Collapsible Bottom Panel -->
        <div class="vsc-sash-h" id="vsc-sash-bottom" hidden title="Drag to resize Bottom Panel" role="separator" aria-orientation="horizontal"></div>
        <section class="vsc-panel" id="vsc-panel" hidden aria-label="Bottom Panel">
          <div class="vsc-panel-header">
            <button type="button" class="vsc-panel-tab" id="ptab-invariants" aria-selected="true" onclick="setBottomPanelTab('invariants')">Invariants <span class="vsc-panel-badge">9</span></button>
            <button type="button" class="vsc-panel-tab" id="ptab-runtime" aria-selected="false" onclick="setBottomPanelTab('runtime')">Ports &amp; Processes</button>
            <button type="button" class="vsc-panel-tab" id="ptab-output" aria-selected="false" onclick="setBottomPanelTab('output')">Output</button>
            <div style="flex:1"></div>
            <button type="button" class="vsc-icon-btn" title="Close Panel (Ctrl+J)" onclick="toggleBottomPanel()">{gicon("close", 14)}</button>
          </div>
          <div class="vsc-panel-body" id="vsc-panel-body">
            <!-- Populated dynamically -->
          </div>
        </section>
      </div><!-- /.vsc-center -->

      <!-- Vertical Drag Sash + Secondary Side Bar (Right Inspector) -->
      <div class="vsc-sash-v" id="vsc-sash-right" hidden title="Drag to resize Secondary Side Bar" role="separator" aria-orientation="vertical"></div>
      <aside class="vsc-secondary" id="vsc-secondary" hidden aria-label="Secondary Side Bar — Architecture Inspector">
        <div class="vsc-sidebar-header">
          <span>INSPECTOR · <span id="vsc-insp-badge" class="mono">L16</span></span>
          <button type="button" class="vsc-icon-btn" title="Close Secondary Side Bar" onclick="toggleSecondarySidebar()">{gicon("close", 14)}</button>
        </div>
        <div class="vsc-insp-body">
          <h3>Active View</h3>
          <p><strong id="vsc-insp-title">L16 · 4 Perspective Diagrams &amp; Decision Engine</strong></p>

          <h3>Governing Invariant</h3>
          <p id="vsc-insp-convention">Pure function decide_placement(FeatureSpec) maps 5 objective inputs to 1 unique placement across all 336 combinations (0 conflicts).</p>

          <h3>Try This</h3>
          <p id="vsc-insp-action">Switch the 4 synchronized perspective views in L16 or open the interactive Decision Engine.</p>

          <h3>Expected Behavior</h3>
          <p id="vsc-insp-expected">Deterministic, conflict-free placement verified across every possible service profile.</p>

          <h3>Keyboard Shortcuts</h3>
          <p><code>Ctrl+P</code> Command Palette · <code>Ctrl+B</code> Primary Side Bar · <code>Ctrl+J</code> Bottom Panel · <code>Ctrl+Alt+B</code> Inspector · <code>Alt+←/→</code> Prev / Next View.</p>

          <h3>Standards &amp; References</h3>
          <p style="display:flex;flex-direction:column;gap:4px;margin-top:4px">
            <a href="https://drive.google.com/drive/folders/1s97RD0pDoPURMr7JSxC_NrBhMBsBHNbK" target="_blank" rel="noopener noreferrer">GUI3 Latest Standard (Containers &amp; Icons)</a>
            <a href="https://github.com/nats-io/nats-server" target="_blank" rel="noopener noreferrer">nats-io/nats-server (Apache-2.0)</a>
            <a href="https://github.com/F1bonacc1/process-compose" target="_blank" rel="noopener noreferrer">F1bonacc1/process-compose (Apache-2.0)</a>
            <a href="https://github.com/jaegertracing/jaeger" target="_blank" rel="noopener noreferrer">jaegertracing/jaeger v2 (Apache-2.0)</a>
            <a href="https://github.com/duckdb/duckdb" target="_blank" rel="noopener noreferrer">duckdb/duckdb 1.4.4 LTS (MIT)</a>
          </p>
        </div>
      </aside>

    </div><!-- /.vsc-body -->

    <!-- 3. STRICT VSCODE.DEV STATUS BAR (22px) -->
    <footer class="vsc-statusbar" role="contentinfo">
      <button type="button" class="vsc-status-remote" onclick="selectAtlasCase('l9-ports')" title="Bench Host Safe Port Band :19001–19064">
        {gicon("remote", 13)}
        <span>Bench Host :19001+</span>
      </button>
      <button type="button" class="vsc-status-item" onclick="selectActivityView('layers')" title="Architecture Layers L0–L16">
        {gicon("git-branch", 13)}
        <span>L0–L16</span>
      </button>
      <button type="button" class="vsc-status-item" onclick="toggleBottomPanel('invariants')" title="View Unified Invariants in Bottom Panel">
        {gicon("check", 13)}
        <span>0 Conflicts</span>
      </button>
      <button type="button" class="vsc-status-item" onclick="toggleBottomPanel('runtime')" title="Zero Chip-GW Recompile Guarantee">
        {gicon("shield", 13)}
        <span>0 GW Recompiles</span>
      </button>
      <span class="vsc-status-spacer"></span>
      <span class="vsc-status-item" id="vsc-status-active" onclick="openCommandPalette()">L16 · 4 Perspective Diagrams &amp; Decision Engine</span>
      <button type="button" class="vsc-status-item" onclick="openVscMenu(event, 'settings')" title="GUI3 Icons & Workbench Density">
        <span>GUI3 Icons</span>
      </button>
      <button type="button" class="vsc-status-item" onclick="toggleBottomPanel('output')" title="Workbench Activity Log">
        {gicon("bell", 13)}
      </button>
    </footer>

    <!-- Floating Command Palette (Ctrl+P / Ctrl+Shift+P) -->
    <div class="vsc-palette-backdrop" id="vsc-palette-backdrop" hidden onclick="if(event.target===this)closeCommandPalette()">
      <div class="vsc-palette" role="dialog" aria-modal="true" aria-label="Command Palette">
        <div class="vsc-palette-input-wrap">
          {gicon("search", 15)}
          <input id="vsc-palette-input" type="search" placeholder="Type a layer (L0–L16), lab, code file, or > command…" oninput="renderCommandPalette(this.value)" onkeydown="handlePaletteKey(event)">
          <kbd style="font-size:10px;opacity:0.7;font-family:var(--vsc-font-mono)">ESC</kbd>
        </div>
        <div class="vsc-palette-list" id="vsc-palette-list" role="listbox"></div>
      </div>
    </div>

    <!-- Context / Titlebar Dropdown Popover -->
    <div class="vsc-popover" id="vsc-popover" hidden role="menu"></div>

  </div><!-- /#vsc-root -->
"""

html = html[:new_m_end] + VSCODE_SHELL_CLOSE + html[new_m_end + len('</main>'):]

# 6. Inject Workbench JS Controller (with embedded official gui3-icons dictionary)
ICONS_JSON = json.dumps(GUI3_ICONS)

VSCODE_JS = r"""
  <script>
    /* =====================================================================
       STRICT VSCODE.DEV WORKBENCH CONTROLLER + OFFICIAL GUI3-ICONS
       ===================================================================== */
    var GUI3_ICON_PATHS = """ + ICONS_JSON + r""";

    function gui3Icon(name, size) {
      var d = GUI3_ICON_PATHS[name] || GUI3_ICON_PATHS['files'];
      var sz = size || 16;
      return '<svg viewBox="0 0 1200 1200" width="' + sz + '" height="' + sz + '" data-gui3-icon="' + name + '" focusable="false" aria-hidden="true"><path d="' + d + '" fill="currentColor"/></svg>';
    }

    var ATLAS_CASES = [
      { id: 'overview', badge: 'OVW', icon: 'book', title: 'Conclusion-First Proof & KPIs', group: '1. Executive Overview', panel: 'overview',
        convention: 'One per-host nats-server (:4222) handles $SRV.INFO discovery + per-chip Account isolation; clients open direct HTTP/2 gRPC (:19001+) to Chip-GW.',
        action: 'Click any #entity highlight in the executive summary or press Ctrl+P to jump to any layer.',
        expected: 'Establishes the Control Plane vs. Data Plane split and 100% Apache-2.0 / MIT portable license posture.' },

      { id: 'l0-host', badge: 'L0', icon: 'layers', title: 'Host & Remote Client Topology', group: '2. Architecture Layers (L0–L16)', panel: 'stage', layer: 'l0-host',
        convention: 'External clients discover chip endpoints via host NATS $SRV.INFO and stream directly over HTTP/2 gRPC (:19001–19064).',
        action: 'Click nodes in the SVG diagram or toggle 1-Hop Blast Radius to inspect remote-to-bench dependencies.',
        expected: 'Inspector updates with exact ports, protocols, and blast-radius connections for each component.' },
      { id: 'l1-mesh', badge: 'L1', icon: 'layers', title: 'Intra-Chip Multi-Service Mesh', group: '2. Architecture Layers (L0–L16)', panel: 'stage', layer: 'l1-mesh',
        convention: 'Zero listening ports per internal service; all intra-chip RPC and pub/sub flows over 1 NATS TCP connection per process.',
        action: 'Select Chip-GW, Power, Reg, or BERT nodes to inspect NATS subject routing and queue groups.',
        expected: 'Shows strict per-chip NATS Account isolation and W3C traceparent propagation.' },
      { id: 'l2-sequence', badge: 'L2', icon: 'layers', title: '10-Step Protocol Sequence', group: '2. Architecture Layers (L0–L16)', panel: 'stage', layer: 'l2-sequence',
        convention: 'End-to-end request lifecycle from VS Code discovery through Chip-GW bulkhead, NATS _INBOX, and DuckDB/Jaeger telemetry.',
        action: 'Use the Walkthrough player (Prev / Play / Next) to step through the 10-step request sequence.',
        expected: 'Highlights exact latency budgets and deadline clamping across every hop.' },
      { id: 'l3-diff', badge: 'L3', icon: 'layers', title: 'Architecture Delta Diff', group: '2. Architecture Layers (L0–L16)', panel: 'stage', layer: 'l3-diff',
        convention: 'Replaces AGPL-3.0 / Enterprise log servers and ephemeral port collisions with 3 Apache-2.0 static binaries + MIT DuckDB.',
        action: 'Compare legacy anti-patterns against the hardened portable bench architecture.',
        expected: 'Shows exact deltas eliminating port clashes, DB write locks, and license friction.' },
      { id: 'l4-workspace', badge: 'L4', icon: 'layers', title: 'Remote Workspace & VS Code Trigger', group: '2. Architecture Layers (L0–L16)', panel: 'stage', layer: 'l4-workspace',
        convention: 'Syncthing (MPL-2.0) syncs user scripts with .stignore; api-runner executes inside the bench workspace and calls Proc 2 HAL over NATS.',
        action: 'Inspect how VS Code edits trigger remote execution without exposing raw USB/FTDI probes.',
        expected: 'Clean separation between file sync, script runner, and serialized HAL hardware access.' },
      { id: 'l5-archetypes', badge: 'L5', icon: 'layers', title: '6 Service Archetypes (Sync/Async)', group: '2. Architecture Layers (L0–L16)', panel: 'stage', layer: 'l5-archetypes',
        convention: 'Every bench workload maps cleanly to 1 of 6 archetypes: Sync RPC, Async Stream, Pub/Sub Telemetry, Batch Artifact, Hardware Arbiter, or Plugin.',
        action: 'Click any archetype node to view its NATS subject pattern, timeout policy, and scaling unit.',
        expected: 'Zero ad-hoc protocols; every new service reuses the frozen 4-shape gRPC envelope.' },
      { id: 'l6-matrix', badge: 'L6', icon: 'layers', title: 'Features & Protocol Matrix', group: '2. Architecture Layers (L0–L16)', panel: 'stage', layer: 'l6-matrix',
        convention: 'Maps gRPC, NATS Core, NATS Services, Syncthing, Jaeger v2, and DuckDB 1.4.4 to exact reliability guarantees.',
        action: 'Review protocol boundaries and failure containment across each row.',
        expected: 'Confirms no single protocol is overloaded beyond its deterministic sweet spot.' },
      { id: 'l7-framework', badge: 'L7', icon: 'layers', title: 'Unified ChipServiceApp SDK', group: '2. Architecture Layers (L0–L16)', panel: 'stage', layer: 'l7-framework',
        convention: 'Developers write pure Python/Pydantic handlers; ChipServiceApp auto-wires NATS $SRV.INFO, JSON Schema export, OTel tracing, and JSONL logs.',
        action: 'Inspect the auto-wired lifecycle hooks and zero-boilerplate plugin registration.',
        expected: 'Adding a new service or endpoint never requires editing Chip-GW or recompiling .proto files.' },
      { id: 'l8-scenarios', badge: 'L8', icon: 'layers', title: 'Top Arch & 10 Real-World Scenarios', group: '2. Architecture Layers (L0–L16)', panel: 'stage', layer: 'l8-scenarios',
        convention: 'Validates the Ponytail 2+1 process model across 10 concrete silicon validation and lab automation workflows.',
        action: 'Inspect how each scenario routes through Proc 1 (Chip-GW), Proc 2 (HAL), and Optional Proc 3.',
        expected: 'Every scenario runs with deterministic port allocation and zero cross-chip interference.' },
      { id: 'l9-ports', badge: 'L9', icon: 'layers', title: 'Safe Port Band (19001–19064)', group: '2. Architecture Layers (L0–L16)', panel: 'stage', layer: 'l9-ports',
        convention: 'Replaces legacy 50051+ with IANA registered band 19001–19064, avoiding Windows (49152–65535) and Linux (32768–60999) ephemeral collisions.',
        action: 'Inspect the 1-port-per-chip budget and optional :19000 single-port firewall mux.',
        expected: 'Supports up to 64 concurrent chips per host with zero ephemeral port conflicts.' },
      { id: 'l10-hal', badge: 'L10', icon: 'layers', title: 'Single-Connector HAL Arbiter', group: '2. Architecture Layers (L0–L16)', panel: 'stage', layer: 'l10-hal',
        convention: 'Proc 2 serializes power, reg, bert, api-runner, and Watchdog over 1 FTDI/J-Link probe using P0>P1>P2>P3 priority lanes + ThreadPoolExecutor(1).',
        action: 'Inspect 10 ms Singleflight poll coalescing, <=2 ms BERT micro-chunks, and 50 ms Circuit Breaker.',
        expected: 'Watchdog stays <1.5 ms even under heavy BERT traffic; zero USB/MPSSE lockups.' },
      { id: 'l11-repos', badge: 'L11', icon: 'layers', title: 'Process × GitHub Repo Matrix', group: '2. Architecture Layers (L0–L16)', panel: 'stage', layer: 'l11-repos',
        convention: 'Pins every runtime process to verified permissive OSS repositories (Apache-2.0 / MIT / BSD-3 / MPL-2.0).',
        action: 'Click through each process block to verify its exact GitHub repository and license.',
        expected: '100% enterprise-safe portable stack with zero AGPL-3.0 or EULA friction.' },
      { id: 'l12-stories', badge: 'L12', icon: 'layers', title: 'Decision & 18 Dev User Stories', group: '2. Architecture Layers (L0–L16)', panel: 'stage', layer: 'l12-stories',
        convention: 'Maps all 18 developer manipulation stories (US-01 through US-18) to exact zero-conflict architectural actions.',
        action: 'Trace how adding a node, plugin, C++ binary, or VISA instrument resolves deterministically.',
        expected: 'Zero ambiguity when extending the backend architecture.' },
      { id: 'l13-invariants', badge: 'L13', icon: 'layers', title: 'Zero-Hang GW & Zero-Lock DuckDB', group: '2. Architecture Layers (L0–L16)', panel: 'stage', layer: 'l13-invariants',
        convention: 'Three hard production invariants: (1) pure grpc.aio + Semaphore(16) bulkheads, (2) frozen 4-shape envelope, (3) stateless :memory: DuckDB over atomic Parquet.',
        action: 'Inspect the invariant diagram or jump to the Long-Run Stress Simulator lab.',
        expected: 'No writer ever opens a shared .duckdb file; slow clients never hang Chip-GW.' },
      { id: 'l14-complete', badge: 'L14', icon: 'layers', title: '100% Coverage & Hot-Plugins', group: '2. Architecture Layers (L0–L16)', panel: 'stage', layer: 'l14-complete',
        convention: 'Drop-in plugins/*.py + Pydantic JSON Schema + offline --sim VirtualSiliconHal cover 100% of dev and service lifecycles.',
        action: 'Review hot-reload plugin loading and offline digital-twin simulation.',
        expected: 'Zero Chip-GW or .proto recompiles across all 18 Dev Stories.' },
      { id: 'l15-pcr', badge: 'L15', icon: 'layers', title: 'Perspectives × Consistency × Reliability', group: '2. Architecture Layers (L0–L16)', panel: 'stage', layer: 'l15-pcr',
        convention: 'Aligns 5 stakeholder perspectives (Silicon, Firmware, Bench Ops, Tooling, Data Analyst) onto one single source of truth.',
        action: 'Inspect how each role consumes the same contracts without conflicting copies.',
        expected: 'Consistent reliability guarantees from hardware probe to Parquet analytics.' },
      { id: 'l16-engine', badge: 'L16', icon: 'layers', title: '4 Perspective Diagrams & Decision Engine', group: '2. Architecture Layers (L0–L16)', panel: 'stage', layer: 'l16-engine',
        convention: 'Pure function decide_placement(FeatureSpec) maps 5 objective inputs to 1 unique placement across all 336 combinations (0 conflicts).',
        action: 'Switch the 4 synchronized perspective views in L16 or open the interactive Decision Engine.',
        expected: 'Deterministic, conflict-free placement verified across every possible service profile.' },

      { id: 'sim-interactions', badge: 'LAB', icon: 'beaker', title: 'Service Interaction Walkthrough', group: '3. Interactive Simulators & Labs', panel: 'sim-interactions',
        convention: 'Interactive deep-dive showing how multiple internal services and external gRPC clients coordinate over NATS.',
        action: 'Trigger multi-service interaction scenarios and inspect message envelopes.',
        expected: 'Visualizes request-reply, pub/sub fanout, and traceparent correlation.' },
      { id: 'sim-workspace', badge: 'LAB', icon: 'beaker', title: 'Remote Workspace Sync & Trigger', group: '3. Interactive Simulators & Labs', panel: 'sim-workspace',
        convention: 'Simulates Syncthing delta sync from developer laptop to bench host and VS Code gRPC trigger to api-runner.',
        action: 'Step through file edits, .stignore filtering, and remote API execution.',
        expected: 'Demonstrates safe remote workspace execution using Proc 2 HAL over NATS.' },
      { id: 'sim-archetypes', badge: 'LAB', icon: 'beaker', title: 'Service Archetypes Explorer', group: '3. Interactive Simulators & Labs', panel: 'sim-archetypes',
        convention: 'Interactive comparison of example-sync-service, example-async-service, and 4 companion archetypes.',
        action: 'Select any archetype tab to inspect its contract, payload shape, and failure mode.',
        expected: 'Shows how all 6 archetypes share the frozen 4-shape Chip-GW envelope.' },
      { id: 'sim-scenarios', badge: 'LAB', icon: 'beaker', title: '10 Real-World Scenarios Mapper', group: '3. Interactive Simulators & Labs', panel: 'sim-scenarios',
        convention: 'Maps 10 bench automation scenarios directly into process boundaries and NATS subjects.',
        action: 'Click any scenario card to inspect its exact execution path and SLA.',
        expected: 'Confirms zero architectural drift across diverse silicon validation tasks.' },
      { id: 'sim-framework', badge: 'LAB', icon: 'beaker', title: 'Unified ChipServiceApp SDK', group: '3. Interactive Simulators & Labs', panel: 'sim-framework',
        convention: 'Shows how developers write only domain logic while the framework auto-wires discovery, validation, and observability.',
        action: 'Inspect the SDK layers and Pydantic schema auto-generation flow.',
        expected: 'Eliminates boilerplate and guarantees uniform telemetry across services.' },
      { id: 'sim-ports', badge: 'LAB', icon: 'beaker', title: 'Host Port Budget Inspector', group: '3. Interactive Simulators & Labs', panel: 'sim-ports',
        convention: 'Calculates exact TCP/UDS port consumption for N chips in the safe 19001–19064 registered port band.',
        action: 'Adjust chip count and host OS / UDS toggles to verify zero ephemeral port overlap.',
        expected: 'Displays live port allocation and confirms 0 listening ports per internal service.' },
      { id: 'sim-hal', badge: 'LAB', icon: 'beaker', title: 'Single-Connector HAL Arbiter Sim', group: '3. Interactive Simulators & Labs', panel: 'sim-hal',
        convention: 'Simulates concurrent power, reg, bert, and Watchdog contention on 1 physical FTDI/J-Link probe.',
        action: 'Run contention scenarios and toggle Singleflight coalescing and BERT micro-chunking.',
        expected: 'Proves Watchdog stays <1.5 ms with zero starvation and 50 ms Circuit Breaker protection.' },
      { id: 'sim-invariants', badge: 'LAB', icon: 'beaker', title: 'Long-Run Stress Simulator', group: '3. Interactive Simulators & Labs', panel: 'sim-invariants',
        convention: 'Stress-tests the 3 Hard Invariants: Zero-Hang Chip-GW, Zero-Recompile Services, and Multi-Chip DuckDB Lake.',
        action: 'Switch between the 3 invariant modes and simulate slow consumers, new plugins, and 64-chip Parquet writes.',
        expected: 'Zero event-loop stalls, zero GW restarts, and zero DuckDB file-lock errors.' },
      { id: 'sim-coverage', badge: 'LAB', icon: 'beaker', title: '100% Dev Coverage Sandbox', group: '3. Interactive Simulators & Labs', panel: 'sim-coverage',
        convention: 'Demonstrates why you never recompile Chip-GW when adding RPCs, streams, firmware uploads, or offline twins.',
        action: 'Test adding new capabilities across the 4-shape envelope and hot-plugin loader.',
        expected: 'Instant discovery via $SRV.INFO with automatic client UI form generation.' },
      { id: 'sim-decision', badge: 'LAB', icon: 'type-hierarchy', title: 'Deterministic Decision Engine', group: '3. Interactive Simulators & Labs', panel: 'sim-decision',
        convention: 'Pure function decide_placement(FeatureSpec) tested across all 336 input combinations with 0 conflicts.',
        action: 'Select runtime, hardware access, latency class, payload pattern, and isolation inputs.',
        expected: 'Computes the exact Process, RPC Envelope, HAL Lane, and Storage path deterministically.' },
      { id: 'sim-isolation', badge: 'LAB', icon: 'beaker', title: 'NATS Isolation & 503 Guard Tester', group: '3. Interactive Simulators & Labs', panel: 'sim-isolation',
        convention: 'Verifies per-chip NATS Account boundaries, max_connections limits, and instant NATS/1.0 503 no-responder errors.',
        action: 'Test cross-chip subject access and missing-service failure modes.',
        expected: 'Cross-chip leaks are impossible; missing services fail fast with 503 instead of hanging.' },

      { id: 'ref-code', badge: 'CODE', icon: 'file-code', title: 'Code Workbench (22 Source Files)', group: '4. Code, Matrices & Specs', panel: 'ref-code',
        convention: 'Production-ready host configs, Chip-GW bridge, HAL arbiter, service workers, DuckDB queries, and deterministic engine.',
        action: 'Select any of the 22 source tabs or pick a file directly from the Code Workbench Activity Bar view.',
        expected: 'All 13 Python modules pass ast.parse() and align 100% with L0–L16 diagrams.' },
      { id: 'ref-tables', badge: 'TBL', icon: 'table', title: 'Routing Matrix & Tables A–D', group: '4. Code, Matrices & Specs', panel: 'ref-tables',
        convention: 'Complete NATS/gRPC routing matrix, Process × GitHub Repo matrix, Decision table, and Observability comparison.',
        action: 'Filter and cross-check subject names, ports, and permissive OSS licenses.',
        expected: 'Single authoritative reference table with zero cross-layer drift.' },
      { id: 'ref-provenance', badge: 'DSL', icon: 'code', title: 'Multi-DSL & Visual Provenance', group: '4. Code, Matrices & Specs', panel: 'ref-provenance',
        convention: 'Multi-DSL architecture definitions (Mermaid, C4, D2) and 7-repository visual design provenance.',
        action: 'Inspect or copy portable architecture-as-code definitions.',
        expected: 'Keeps diagrams reproducible across docs, repos, and review decks.' }
    ];

    var vscState = {
      activity: 'explorer', // explorer | search | layers | labs | decision | code
      primaryOpen: true,
      secondaryOpen: false,
      panelOpen: false,
      panelTab: 'invariants',
      mode: 'focused', // focused | all
      activeCaseId: 'l16-engine',
      openTabs: ['l16-engine', 'sim-decision', 'ref-code'],
      searchQuery: '',
      paletteIndex: 0,
      outputLog: ['[workbench] Initialized GUI3 vscode.dev container with 31 architecture views and 22 code files.']
    };

    function logVsc(msg) {
      var ts = new Date().toTimeString().slice(0, 8);
      vscState.outputLog.unshift('[' + ts + '] ' + msg);
      if (vscState.outputLog.length > 40) vscState.outputLog.pop();
      if (vscState.panelOpen && vscState.panelTab === 'output') renderBottomPanel();
    }

    function isNarrow() { return !window.matchMedia('(min-width: 901px)').matches; }

    function applyWorkbenchChrome() {
      var root = document.getElementById('vsc-root');
      var sb = document.getElementById('vsc-sidebar');
      var sashL = document.getElementById('vsc-sash-left');
      var sec = document.getElementById('vsc-secondary');
      var sashR = document.getElementById('vsc-sash-right');
      var pnl = document.getElementById('vsc-panel');
      var sashB = document.getElementById('vsc-sash-bottom');
      if (!root) return;

      root.setAttribute('data-vsc-mode', vscState.mode);
      if (sb) sb.hidden = !vscState.primaryOpen;
      if (sashL) sashL.hidden = !vscState.primaryOpen;
      if (sec) sec.hidden = !vscState.secondaryOpen;
      if (sashR) sashR.hidden = !vscState.secondaryOpen;
      if (pnl) pnl.hidden = !vscState.panelOpen;
      if (sashB) sashB.hidden = !vscState.panelOpen;

      var bL = document.getElementById('vsc-toggle-left');
      var bP = document.getElementById('vsc-toggle-panel');
      var bR = document.getElementById('vsc-toggle-right');
      var bFull = document.getElementById('vsc-btn-fullmode');
      if (bL) bL.setAttribute('aria-pressed', String(vscState.primaryOpen));
      if (bP) bP.setAttribute('aria-pressed', String(vscState.panelOpen));
      if (bR) bR.setAttribute('aria-pressed', String(vscState.secondaryOpen));
      if (bFull) bFull.setAttribute('aria-pressed', String(vscState.mode === 'all'));

      ['explorer', 'search', 'layers', 'labs', 'decision', 'code'].forEach(function(k) {
        var el = document.getElementById('act-' + k);
        if (el) el.setAttribute('aria-selected', String(vscState.primaryOpen && vscState.activity === k));
      });
    }

    function togglePrimarySidebar() {
      vscState.primaryOpen = !vscState.primaryOpen;
      if (isNarrow() && vscState.primaryOpen) vscState.secondaryOpen = false;
      applyWorkbenchChrome();
    }

    function toggleSecondarySidebar() {
      vscState.secondaryOpen = !vscState.secondaryOpen;
      if (isNarrow() && vscState.secondaryOpen) vscState.primaryOpen = false;
      applyWorkbenchChrome();
    }

    function toggleBottomPanel(tabName) {
      if (tabName && vscState.panelOpen && vscState.panelTab !== tabName) {
        vscState.panelTab = tabName;
      } else if (tabName && !vscState.panelOpen) {
        vscState.panelOpen = true;
        vscState.panelTab = tabName;
      } else {
        vscState.panelOpen = !vscState.panelOpen;
      }
      applyWorkbenchChrome();
      if (vscState.panelOpen) renderBottomPanel();
    }

    function setBottomPanelTab(tabName) {
      vscState.panelTab = tabName;
      ['invariants', 'runtime', 'output'].forEach(function(k) {
        var b = document.getElementById('ptab-' + k);
        if (b) b.setAttribute('aria-selected', String(k === tabName));
      });
      renderBottomPanel();
    }

    function renderBottomPanel() {
      var host = document.getElementById('vsc-panel-body');
      if (!host) return;
      ['invariants', 'runtime', 'output'].forEach(function(k) {
        var b = document.getElementById('ptab-' + k);
        if (b) b.setAttribute('aria-selected', String(k === vscState.panelTab));
      });
      if (vscState.panelTab === 'invariants') {
        var invs = [
          ['Safe Registered Port Band (:19001–19064)', 'l9-ports'],
          ['Zero-Hang Chip-GW Bulkheads (Semaphore 16)', 'l13-invariants'],
          ['Zero-Recompile $SRV.INFO + Frozen 4-Shape Envelope', 'l14-complete'],
          ['4-Lane P0–P3 Single-Connector HAL Arbiter', 'l10-hal'],
          ['Zero-Lock :memory: DuckDB over Atomic Parquet', 'sim-invariants'],
          ['100% Permissive Stack (Apache-2.0 / MIT / BSD-3)', 'l11-repos'],
          ['Drop-In plugins/*.py + Offline --sim Twin', 'sim-coverage'],
          ['5 Stakeholder Perspectives Single Source of Truth', 'l15-pcr'],
          ['Deterministic Decision Engine (336/336, 0 Conflicts)', 'sim-decision']
        ];
        var h = '<div class="vsc-inv-grid">';
        invs.forEach(function(pair) {
          h += '<button type="button" class="vsc-inv-row" onclick="selectAtlasCase(\'' + pair[1] + '\')">' +
               '<span class="vsc-inv-ok">' + gui3Icon('check', 14) + '</span>' +
               '<span>' + pair[0] + '</span></button>';
        });
        h += '</div>';
        host.innerHTML = h;
      } else if (vscState.panelTab === 'runtime') {
        host.innerHTML = '<div class="vsc-inv-grid">' +
          '<div class="vsc-inv-row">' + gui3Icon('server', 14) + '<span><strong>Proc 1 (Chip-GW)</strong> · grpc.aio :19001+ + hot plugins/*.py</span></div>' +
          '<div class="vsc-inv-row">' + gui3Icon('circuit-board', 14) + '<span><strong>Proc 2 (HAL Arbiter)</strong> · P0–P3 queue + ThreadPoolExecutor(1)</span></div>' +
          '<div class="vsc-inv-row">' + gui3Icon('plug', 14) + '<span><strong>Host NATS</strong> · :4222 · per-chip Account + $SRV.INFO</span></div>' +
          '<div class="vsc-inv-row">' + gui3Icon('table', 14) + '<span><strong>DuckDB 1.4.4</strong> · stateless :memory: over Hive Parquet</span></div>' +
          '</div>';
      } else {
        host.innerHTML = '<pre class="mono" style="margin:0;font-size:11.5px;line-height:1.5;white-space:pre-wrap">' +
          vscState.outputLog.join('\n') + '</pre>';
      }
    }

    function selectActivityView(viewKey) {
      if (vscState.primaryOpen && vscState.activity === viewKey) {
        vscState.primaryOpen = false;
      } else {
        vscState.activity = viewKey;
        vscState.primaryOpen = true;
        if (isNarrow()) vscState.secondaryOpen = false;
      }
      applyWorkbenchChrome();
      renderSidebar();
      if (vscState.primaryOpen && viewKey === 'search') {
        setTimeout(function() {
          var inp = document.getElementById('vsc-side-search');
          if (inp) { inp.focus(); inp.select(); }
        }, 20);
      }
    }

    function getCodeFileKeys() {
      try {
        if (typeof CODE_FILES === 'object' && CODE_FILES) return Object.keys(CODE_FILES);
      } catch (e) {}
      return [];
    }

    function openCodeFile(fileKey) {
      selectAtlasCase('ref-code');
      if (typeof window.setCodeFile === 'function') {
        window.setCodeFile(fileKey);
      }
      logVsc('Opened source file: ' + fileKey);
    }

    function renderSidebar() {
      var titleEl = document.getElementById('vsc-sidebar-title');
      var body = document.getElementById('vsc-sidebar-body');
      if (!body || !titleEl) return;

      var act = vscState.activity;
      if (act === 'explorer') {
        titleEl.textContent = 'EXPLORER: CHIP-GW-BENCH';
        var groups = [];
        ATLAS_CASES.forEach(function(c) { if (groups.indexOf(c.group) === -1) groups.push(c.group); });
        var htmlOut = '';
        groups.forEach(function(grp) {
          var items = ATLAS_CASES.filter(function(c) { return c.group === grp; });
          htmlOut += '<details class="vsc-pane-section" open><summary>' +
            gui3Icon('chevron-right', 13) .replace('<svg ', '<svg class="vsc-chev" ') +
            '<span>' + grp + '</span><span class="vsc-pane-count">' + items.length + '</span></summary>';
          items.forEach(function(item) {
            var cur = item.id === vscState.activeCaseId ? ' aria-current="page"' : '';
            htmlOut += '<a href="#case=' + encodeURIComponent(item.id) + '" class="vsc-tree-row" data-case-id="' + item.id + '"' + cur +
              ' onclick="event.preventDefault();selectAtlasCase(\'' + item.id + '\')">' +
              gui3Icon(item.icon, 14) +
              '<span class="vsc-tree-badge">' + item.badge + '</span>' +
              '<span class="vsc-tree-text">' + item.title + '</span></a>';
          });
          htmlOut += '</details>';
        });
        body.innerHTML = htmlOut;
      } else if (act === 'search') {
        titleEl.textContent = 'SEARCH ARCHITECTURE';
        var q = (vscState.searchQuery || '').trim().toLowerCase();
        var matches = ATLAS_CASES.filter(function(c) {
          return !q || (c.badge + ' ' + c.title + ' ' + c.group + ' ' + c.convention).toLowerCase().indexOf(q) !== -1;
        });
        var codeMatches = getCodeFileKeys().filter(function(k) {
          return !q || k.toLowerCase().indexOf(q) !== -1;
        });
        var out = '<div class="vsc-search-box">' + gui3Icon('search', 13) +
          '<input id="vsc-side-search" type="search" value="' + (vscState.searchQuery || '').replace(/"/g, '&quot;') + '" placeholder="Search layers, labs, code…" oninput="vscState.searchQuery=this.value;renderSidebar()"></div>';
        out += '<details class="vsc-pane-section" open><summary>' +
          gui3Icon('chevron-right', 13).replace('<svg ', '<svg class="vsc-chev" ') +
          '<span>Views &amp; Labs</span><span class="vsc-pane-count">' + matches.length + '</span></summary>';
        matches.forEach(function(item) {
          var cur = item.id === vscState.activeCaseId ? ' aria-current="page"' : '';
          out += '<a href="#case=' + encodeURIComponent(item.id) + '" class="vsc-tree-row"' + cur +
            ' onclick="event.preventDefault();selectAtlasCase(\'' + item.id + '\')">' +
            gui3Icon(item.icon, 14) + '<span class="vsc-tree-badge">' + item.badge + '</span><span class="vsc-tree-text">' + item.title + '</span></a>';
        });
        out += '</details>';
        if (codeMatches.length) {
          out += '<details class="vsc-pane-section" open><summary>' +
            gui3Icon('chevron-right', 13).replace('<svg ', '<svg class="vsc-chev" ') +
            '<span>Code Files</span><span class="vsc-pane-count">' + codeMatches.length + '</span></summary>';
          codeMatches.forEach(function(fk) {
            out += '<a href="#code=' + encodeURIComponent(fk) + '" class="vsc-tree-row" onclick="event.preventDefault();openCodeFile(\'' + fk + '\')">' +
              gui3Icon('file-code', 14) + '<span class="vsc-tree-text">' + fk + '</span></a>';
          });
          out += '</details>';
        }
        body.innerHTML = out;
      } else if (act === 'layers') {
        titleEl.textContent = 'TOPOLOGY LAYERS (L0–L16)';
        var layers = ATLAS_CASES.filter(function(c) { return !!c.layer; });
        var lh = '';
        layers.forEach(function(item) {
          var cur = item.id === vscState.activeCaseId ? ' aria-current="page"' : '';
          lh += '<a href="#case=' + encodeURIComponent(item.id) + '" class="vsc-tree-row"' + cur +
            ' onclick="event.preventDefault();selectAtlasCase(\'' + item.id + '\')">' +
            gui3Icon('layers', 14) + '<span class="vsc-tree-badge">' + item.badge + '</span><span class="vsc-tree-text">' + item.title + '</span></a>';
        });
        body.innerHTML = lh;
      } else if (act === 'labs') {
        titleEl.textContent = 'SIMULATORS & LABS (11)';
        var labs = ATLAS_CASES.filter(function(c) { return c.badge === 'LAB'; });
        var bh = '';
        labs.forEach(function(item) {
          var cur = item.id === vscState.activeCaseId ? ' aria-current="page"' : '';
          bh += '<a href="#case=' + encodeURIComponent(item.id) + '" class="vsc-tree-row"' + cur +
            ' onclick="event.preventDefault();selectAtlasCase(\'' + item.id + '\')">' +
            gui3Icon(item.icon, 14) + '<span class="vsc-tree-text">' + item.title + '</span></a>';
        });
        body.innerHTML = bh;
      } else if (act === 'decision') {
        titleEl.textContent = 'DECISION ENGINE & STORIES';
        var decIds = ['sim-decision', 'l16-engine', 'l12-stories', 'l15-pcr', 'l14-complete', 'sim-coverage', 'ref-tables'];
        var dh = '';
        decIds.forEach(function(id) {
          var item = ATLAS_CASES.find(function(c) { return c.id === id; });
          if (!item) return;
          var cur = item.id === vscState.activeCaseId ? ' aria-current="page"' : '';
          dh += '<a href="#case=' + encodeURIComponent(item.id) + '" class="vsc-tree-row"' + cur +
            ' onclick="event.preventDefault();selectAtlasCase(\'' + item.id + '\')">' +
            gui3Icon(item.icon, 14) + '<span class="vsc-tree-badge">' + item.badge + '</span><span class="vsc-tree-text">' + item.title + '</span></a>';
        });
        body.innerHTML = dh;
      } else if (act === 'code') {
        titleEl.textContent = 'CODE WORKBENCH (22 FILES)';
        var keys = getCodeFileKeys();
        var ch = '<a href="#case=ref-code" class="vsc-tree-row" onclick="event.preventDefault();selectAtlasCase(\'ref-code\')">' +
          gui3Icon('code', 14) + '<span class="vsc-tree-text"><strong>Open Full Code Workbench</strong></span></a>';
        keys.forEach(function(fk) {
          ch += '<a href="#code=' + encodeURIComponent(fk) + '" class="vsc-tree-row" onclick="event.preventDefault();openCodeFile(\'' + fk + '\')">' +
            gui3Icon('file-code', 14) + '<span class="vsc-tree-text">' + fk + '</span></a>';
        });
        body.innerHTML = ch;
      }
    }

    function renderEditorTabs() {
      var host = document.getElementById('vsc-tabs-scroll');
      if (!host) return;
      var out = '';
      vscState.openTabs.forEach(function(tid) {
        var item = ATLAS_CASES.find(function(c) { return c.id === tid; });
        if (!item) return;
        var selected = (vscState.mode === 'focused' && vscState.activeCaseId === tid);
        out += '<button type="button" class="vsc-tab" role="tab" aria-selected="' + selected + '" onclick="selectAtlasCase(\'' + tid + '\')">' +
          gui3Icon(item.icon, 14) +
          '<span>' + item.badge + ' · ' + item.title + '</span>' +
          (vscState.openTabs.length > 1 ? '<span class="vsc-tab-close" title="Close Tab" onclick="event.stopPropagation();closeEditorTab(\'' + tid + '\')">' + gui3Icon('close', 12) + '</span>' : '') +
          '</button>';
      });
      var allSelected = (vscState.mode === 'all');
      out += '<button type="button" class="vsc-tab" role="tab" aria-selected="' + allSelected + '" onclick="toggleFullBlueprintMode(true)">' +
        gui3Icon('list-tree', 14) + '<span>Full Blueprint (All 16)</span></button>';
      host.innerHTML = out;
    }

    function closeEditorTab(tid) {
      var idx = vscState.openTabs.indexOf(tid);
      if (idx === -1 || vscState.openTabs.length <= 1) return;
      vscState.openTabs.splice(idx, 1);
      if (vscState.activeCaseId === tid) {
        var nextId = vscState.openTabs[Math.max(0, idx - 1)];
        selectAtlasCase(nextId);
      } else {
        renderEditorTabs();
      }
    }

    function toggleFullBlueprintMode(forceAll) {
      vscState.mode = (forceAll === true) ? 'all' : (vscState.mode === 'all' ? 'focused' : 'all');
      applyWorkbenchChrome();
      renderEditorTabs();
      if (vscState.mode === 'focused') applyActivePanel(vscState.activeCaseId);
      logVsc('Switched mode: ' + (vscState.mode === 'all' ? 'Full Blueprint (All 16)' : 'Focused Editor'));
    }

    function applyActivePanel(caseId) {
      var item = ATLAS_CASES.find(function(c) { return c.id === caseId; }) || ATLAS_CASES[0];
      if (!item) return;
      document.querySelectorAll('[data-atlas-panel]').forEach(function(el) {
        el.setAttribute('data-atlas-active', String(el.getAttribute('data-atlas-panel') === item.panel));
      });
      var scroller = document.getElementById('vsc-editor-scroll');
      if (scroller && vscState.mode === 'focused') scroller.scrollTop = 0;
    }

    function updateMetadata(item) {
      if (!item) return;
      var bc = document.getElementById('vsc-breadcrumbs');
      if (bc) {
        bc.innerHTML = '<span>chip-gw-bench</span>' + gui3Icon('chevron-right', 12) +
          '<span>' + item.group + '</span>' + gui3Icon('chevron-right', 12) +
          '<strong>' + item.badge + ' · ' + item.title + '</strong>';
      }
      var st = document.getElementById('vsc-status-active');
      if (st) st.textContent = item.badge + ' · ' + item.title;

      var ib = document.getElementById('vsc-insp-badge');
      var it = document.getElementById('vsc-insp-title');
      var ic = document.getElementById('vsc-insp-convention');
      var ia = document.getElementById('vsc-insp-action');
      var ie = document.getElementById('vsc-insp-expected');
      if (ib) ib.textContent = item.badge;
      if (it) it.textContent = item.badge + ' · ' + item.title;
      if (ic) ic.textContent = item.convention;
      if (ia) ia.textContent = item.action;
      if (ie) ie.textContent = item.expected;
    }

    var _syncingView = false;
    function selectAtlasCase(caseId) {
      var item = ATLAS_CASES.find(function(c) { return c.id === caseId; });
      if (!item) return;
      vscState.activeCaseId = item.id;
      vscState.mode = 'focused';
      if (vscState.openTabs.indexOf(item.id) === -1) {
        vscState.openTabs.push(item.id);
        if (vscState.openTabs.length > 7) vscState.openTabs.shift();
      }
      applyWorkbenchChrome();
      applyActivePanel(item.id);
      updateMetadata(item);
      renderEditorTabs();
      renderSidebar();

      if (item.layer && typeof window.setView === 'function' && !_syncingView) {
        _syncingView = true;
        try { window.setView(item.layer); } finally { _syncingView = false; }
      }
      if (isNarrow()) {
        vscState.primaryOpen = false;
        applyWorkbenchChrome();
      }
      logVsc('Navigated -> ' + item.badge + ' · ' + item.title);
      try {
        if (window.history && window.history.replaceState) {
          window.history.replaceState(null, '', '#case=' + encodeURIComponent(item.id));
        }
      } catch (e) {}
    }

    function stepAtlasCase(delta) {
      var idx = ATLAS_CASES.findIndex(function(c) { return c.id === vscState.activeCaseId; });
      if (idx < 0) idx = 0;
      selectAtlasCase(ATLAS_CASES[(idx + delta + ATLAS_CASES.length) % ATLAS_CASES.length].id);
    }

    function setAtlasTheme(themeVal) {
      var root = document.getElementById('vsc-root');
      var sel = document.getElementById('atlas-theme-select');
      if (root) root.setAttribute('data-gui3-theme', themeVal);
      if (sel && sel.value !== themeVal) sel.value = themeVal;
      var isDark = (themeVal === 'dark' || themeVal === 'hc-dark');
      if (typeof window.setThemeExplicit === 'function') {
        window.setThemeExplicit(isDark ? 'dark' : 'light');
      }
    }

    function setAtlasDensity(densityVal) {
      var root = document.getElementById('vsc-root');
      if (root) root.setAttribute('data-gui3-density', densityVal);
    }

    /* Command Palette (Ctrl+P / Ctrl+Shift+P) */
    var _paletteEntries = [];
    function openCommandPalette() {
      var bd = document.getElementById('vsc-palette-backdrop');
      var inp = document.getElementById('vsc-palette-input');
      if (!bd || !inp) return;
      bd.hidden = false;
      inp.value = '';
      vscState.paletteIndex = 0;
      renderCommandPalette('');
      inp.focus();
    }
    function closeCommandPalette() {
      var bd = document.getElementById('vsc-palette-backdrop');
      if (bd) bd.hidden = true;
    }
    function renderCommandPalette(qRaw) {
      var list = document.getElementById('vsc-palette-list');
      if (!list) return;
      var q = (qRaw || '').trim().toLowerCase();
      var items = [];
      ATLAS_CASES.forEach(function(c) {
        if (!q || (c.badge + ' ' + c.title + ' ' + c.group).toLowerCase().indexOf(q) !== -1) {
          items.push({ icon: c.icon, label: c.badge + ' · ' + c.title, meta: c.group, run: function() { selectAtlasCase(c.id); } });
        }
      });
      getCodeFileKeys().forEach(function(fk) {
        if (!q || fk.toLowerCase().indexOf(q) !== -1) {
          items.push({ icon: 'file-code', label: fk, meta: 'Code Workbench', run: function() { openCodeFile(fk); } });
        }
      });
      var cmds = [
        { icon: 'layout-sidebar-left', label: '> View: Toggle Primary Side Bar', meta: 'Ctrl+B', run: togglePrimarySidebar },
        { icon: 'layout-panel', label: '> View: Toggle Bottom Panel', meta: 'Ctrl+J', run: function() { toggleBottomPanel(); } },
        { icon: 'layout-sidebar-right', label: '> View: Toggle Secondary Side Bar (Inspector)', meta: 'Ctrl+Alt+B', run: toggleSecondarySidebar },
        { icon: 'list-tree', label: '> View: Toggle Full Blueprint (All 16 Sections)', meta: 'Mode', run: function() { toggleFullBlueprintMode(); } },
        { icon: 'color-mode', label: '> Preferences: Toggle Dark / Light Theme', meta: 'Theme', run: function() { if (window.toggleTheme) window.toggleTheme(); } }
      ];
      cmds.forEach(function(cmd) {
        if (!q || cmd.label.toLowerCase().indexOf(q) !== -1) items.push(cmd);
      });
      _paletteEntries = items.slice(0, 40);
      if (vscState.paletteIndex >= _paletteEntries.length) vscState.paletteIndex = 0;

      var h = '';
      _paletteEntries.forEach(function(it, idx) {
        h += '<button type="button" class="vsc-palette-item" role="option" aria-selected="' + (idx === vscState.paletteIndex) + '" onclick="execPaletteItem(' + idx + ')">' +
          gui3Icon(it.icon, 14) + '<span>' + it.label + '</span><span class="vsc-palette-meta">' + it.meta + '</span></button>';
      });
      list.innerHTML = h || '<div style="padding:10px 14px;opacity:0.7;font-size:12px">No matching views or commands.</div>';
    }
    function execPaletteItem(idx) {
      var it = _paletteEntries[idx];
      closeCommandPalette();
      if (it && it.run) it.run();
    }
    function handlePaletteKey(e) {
      if (e.key === 'Escape') { e.preventDefault(); closeCommandPalette(); }
      else if (e.key === 'ArrowDown') { e.preventDefault(); if (_paletteEntries.length) { vscState.paletteIndex = (vscState.paletteIndex + 1) % _paletteEntries.length; renderCommandPalette(e.target.value); } }
      else if (e.key === 'ArrowUp') { e.preventDefault(); if (_paletteEntries.length) { vscState.paletteIndex = (vscState.paletteIndex - 1 + _paletteEntries.length) % _paletteEntries.length; renderCommandPalette(e.target.value); } }
      else if (e.key === 'Enter') { e.preventDefault(); execPaletteItem(vscState.paletteIndex); }
    }

    /* Titlebar Dropdown Menus & Settings Popover */
    function closeVscPopover() {
      var pop = document.getElementById('vsc-popover');
      if (pop) pop.hidden = true;
    }
    function openVscMenu(ev, kind) {
      ev.stopPropagation();
      var pop = document.getElementById('vsc-popover');
      if (!pop) return;
      var rect = ev.currentTarget.getBoundingClientRect();
      var rows = [];
      if (kind === 'file') {
        rows = [
          ['cloud-download', 'Export Active SVG', '', "downloadActiveSvg()"],
          ['export', 'Export Active PNG', '', "downloadActivePng()"],
          ['book', 'Print / Save PDF', 'Ctrl+P', "window.print()"],
          ['sep'],
          ['refresh', 'Reset Diagram Layout', '', "resetCustomOffsets()"]
        ];
      } else if (kind === 'view') {
        rows = [
          ['search', 'Command Palette…', 'Ctrl+P', "openCommandPalette()"],
          ['sep'],
          ['layout-sidebar-left', 'Toggle Primary Side Bar', 'Ctrl+B', "togglePrimarySidebar()"],
          ['layout-panel', 'Toggle Bottom Panel', 'Ctrl+J', "toggleBottomPanel()"],
          ['layout-sidebar-right', 'Toggle Secondary Side Bar', 'Ctrl+Alt+B', "toggleSecondarySidebar()"],
          ['sep'],
          ['list-tree', 'Toggle Full Blueprint (All 16)', '', "toggleFullBlueprintMode()"]
        ];
      } else if (kind === 'layers') {
        rows = [
          ['layers', 'L0 · Host & Remote Topology', '', "selectAtlasCase('l0-host')"],
          ['layers', 'L4 · Remote Workspace & VS Code', '', "selectAtlasCase('l4-workspace')"],
          ['layers', 'L9 · Safe Port Band (19001+)', '', "selectAtlasCase('l9-ports')"],
          ['layers', 'L10 · Single-Connector HAL Arbiter', '', "selectAtlasCase('l10-hal')"],
          ['layers', 'L13 · Zero-Hang GW & DuckDB Lake', '', "selectAtlasCase('l13-invariants')"],
          ['layers', 'L16 · 4 Perspectives & Engine', '', "selectAtlasCase('l16-engine')"]
        ];
      } else if (kind === 'labs') {
        rows = [
          ['type-hierarchy', 'Deterministic Decision Engine', '', "selectAtlasCase('sim-decision')"],
          ['beaker', 'Host Port Budget Inspector', '', "selectAtlasCase('sim-ports')"],
          ['beaker', 'Single-Connector HAL Arbiter Sim', '', "selectAtlasCase('sim-hal')"],
          ['beaker', 'Long-Run Stress Simulator', '', "selectAtlasCase('sim-invariants')"],
          ['beaker', 'Remote Workspace Sync & Trigger', '', "selectAtlasCase('sim-workspace')"],
          ['file-code', 'Code Workbench (22 Files)', '', "selectAtlasCase('ref-code')"]
        ];
      } else {
        rows = [
          ['color-mode', 'Theme: GitHub Light Default', '', "setAtlasTheme('light')"],
          ['color-mode', 'Theme: One Dark Pro', '', "setAtlasTheme('dark')"],
          ['color-mode', 'Theme: High Contrast Light', '', "setAtlasTheme('hc-light')"],
          ['color-mode', 'Theme: High Contrast Dark', '', "setAtlasTheme('hc-dark')"],
          ['sep'],
          ['settings-gear', 'Density: Compact', '', "setAtlasDensity('compact')"],
          ['settings-gear', 'Density: Comfortable', '', "setAtlasDensity('comfortable')"],
          ['settings-gear', 'Density: Touch', '', "setAtlasDensity('touch')"]
        ];
      }
      var h = '';
      rows.forEach(function(r) {
        if (r[0] === 'sep') { h += '<div class="vsc-pop-sep"></div>'; return; }
        h += '<button type="button" class="vsc-pop-item" role="menuitem" onclick="closeVscPopover();' + r[3] + '">' +
          gui3Icon(r[0], 14) + '<span>' + r[1] + '</span>' +
          (r[2] ? '<span class="vsc-pop-kbd">' + r[2] + '</span>' : '') + '</button>';
      });
      pop.innerHTML = h;
      pop.hidden = false;
      var left = Math.min(rect.left, window.innerWidth - 230);
      var top = (rect.bottom + 4 + 240 > window.innerHeight) ? Math.max(8, rect.top - 220) : (rect.bottom + 2);
      pop.style.left = Math.max(6, left) + 'px';
      pop.style.top = top + 'px';
    }

    /* Resizable Drag Sashes (Primary Side Bar, Secondary Side Bar, Bottom Panel) */
    function initSashes() {
      function bindSash(id, onMove) {
        var el = document.getElementById(id);
        if (!el) return;
        el.addEventListener('mousedown', function(e) {
          e.preventDefault();
          el.classList.add('dragging');
          function move(ev) { onMove(ev); }
          function up() {
            el.classList.remove('dragging');
            window.removeEventListener('mousemove', move);
            window.removeEventListener('mouseup', up);
          }
          window.addEventListener('mousemove', move);
          window.addEventListener('mouseup', up);
        });
      }
      bindSash('vsc-sash-left', function(ev) {
        var w = Math.max(170, Math.min(500, ev.clientX - 48));
        var sb = document.getElementById('vsc-sidebar');
        if (sb) sb.style.width = w + 'px';
      });
      bindSash('vsc-sash-right', function(ev) {
        var w = Math.max(210, Math.min(440, window.innerWidth - ev.clientX));
        var sec = document.getElementById('vsc-secondary');
        if (sec) sec.style.width = w + 'px';
      });
      bindSash('vsc-sash-bottom', function(ev) {
        var h = Math.max(110, Math.min(window.innerHeight * 0.55, window.innerHeight - ev.clientY - 22));
        var pnl = document.getElementById('vsc-panel');
        if (pnl) pnl.style.height = h + 'px';
      });
    }

    /* Bootstrap & Sync with Existing Architecture Functions */
    (function initVscodeWorkbench() {
      var origSetView = window.setView;
      if (typeof origSetView === 'function') {
        window.setView = function(v) {
          origSetView.apply(this, arguments);
          if (!_syncingView) {
            var matched = ATLAS_CASES.find(function(c) { return c.layer === v; });
            if (matched) {
              _syncingView = true;
              try {
                vscState.activeCaseId = matched.id;
                if (vscState.openTabs.indexOf(matched.id) === -1) {
                  vscState.openTabs.push(matched.id);
                  if (vscState.openTabs.length > 7) vscState.openTabs.shift();
                }
                if (vscState.mode === 'focused') applyActivePanel(matched.id);
                updateMetadata(matched);
                renderEditorTabs();
                renderSidebar();
              } finally { _syncingView = false; }
            }
          }
        };
      }

      var origToggleTheme = window.toggleTheme;
      if (typeof origToggleTheme === 'function') {
        window.toggleTheme = function() {
          origToggleTheme.apply(this, arguments);
          var root = document.getElementById('vsc-root');
          var sel = document.getElementById('atlas-theme-select');
          var nextTheme = (typeof state !== 'undefined' && state.theme === 'dark') ? 'dark' : 'light';
          if (root) root.setAttribute('data-gui3-theme', nextTheme);
          if (sel) sel.value = nextTheme;
        };
      }

      document.addEventListener('click', closeVscPopover);
      document.addEventListener('keydown', function(e) {
        var mod = e.ctrlKey || e.metaKey;
        if (mod && e.key.toLowerCase() === 'p') { e.preventDefault(); openCommandPalette(); return; }
        if (mod && e.altKey && e.key.toLowerCase() === 'b') { e.preventDefault(); toggleSecondarySidebar(); return; }
        if (mod && e.key.toLowerCase() === 'b') { e.preventDefault(); togglePrimarySidebar(); return; }
        if (mod && e.key.toLowerCase() === 'j') { e.preventDefault(); toggleBottomPanel(); return; }
        if (e.key === 'Escape') { closeCommandPalette(); closeVscPopover(); return; }
        var tag = (e.target && e.target.tagName) ? e.target.tagName.toLowerCase() : '';
        if (tag === 'input' || tag === 'textarea' || tag === 'select') return;
        if (e.altKey && e.key === 'ArrowLeft') { e.preventDefault(); stepAtlasCase(-1); }
        else if (e.altKey && e.key === 'ArrowRight') { e.preventDefault(); stepAtlasCase(1); }
      });

      initSashes();
      vscState.primaryOpen = !isNarrow();
      vscState.secondaryOpen = false;
      vscState.panelOpen = false;

      var hash = (window.location.hash || '').replace(/^#/, '');
      if (hash.indexOf('case=') === 0) {
        var cid = decodeURIComponent(hash.slice(5).split('&')[0]);
        if (ATLAS_CASES.some(function(c) { return c.id === cid; })) vscState.activeCaseId = cid;
      }

      selectAtlasCase(vscState.activeCaseId);
    })();
  </script>
"""

body_end = html.rfind("</body>")
assert body_end != -1
html = html[:body_end] + VSCODE_JS + "\n" + html[body_end:]

with open(OUT, "w", encoding="utf-8") as f:
    f.write(html)

print(f"SUCCESS: Built strict vscode.dev Workbench Container with {len(GUI3_ICONS)} official gui3-icons -> {OUT} ({len(html)} bytes)")
