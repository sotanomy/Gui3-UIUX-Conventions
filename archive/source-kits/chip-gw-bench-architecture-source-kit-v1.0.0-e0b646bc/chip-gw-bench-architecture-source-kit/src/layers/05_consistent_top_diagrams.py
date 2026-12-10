#!/usr/bin/env python3
"""
Enforce consistent Diagram-First, Center-Near-Top visual hierarchy across ALL pages
(L0-L16, Q1-Q6, S1-S5, R1-R5, 11 Simulator/Lab panels, Overview & Code/Matrices).
"""
import shutil

SRC = "dist/chip_gw_mesh_architecture.html"
PREV = "dist/.chip_gw_mesh_architecture.html.tmp"

shutil.copy2(SRC, PREV)

with open(SRC, "r", encoding="utf-8") as f:
    html = f.read()

# 1. Tag the 1-row Sequence Studio topbar with class="vsc-seq-topbar" so it stays compact above the sequence SVG
old_seq_div = """bar.push('<div style="display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap;padding:6px 10px;border-bottom:1px solid ' + borderCol + ';background:' + (dark ? '#111827' : '#faf9f5') + '">');"""
new_seq_div = """bar.push('<div class="vsc-seq-topbar" style="display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap;padding:5px 10px;width:100%;border-bottom:1px solid ' + borderCol + ';background:' + (dark ? '#111827' : '#faf9f5') + '">');"""
assert old_seq_div in html, "old_seq_div not found"
html = html.replace(old_seq_div, new_seq_div, 1)

# 2. Fix L16's "Run Deterministic Engine" button so it opens the Decision Engine tab in Focused Mode too
old_l16_btn = 'onclick="document.getElementById(&quot;deterministic-decision-engine-section&quot;).scrollIntoView({behavior:&quot;smooth&quot;})"'
new_l16_btn = 'onclick="selectAtlasCase(&quot;sim-decision&quot;)"'
if old_l16_btn in html:
    html = html.replace(old_l16_btn, new_l16_btn)

# 3. Append unified Center-Near-Top CSS rules across ALL pages (fixing stage flex specificity + centering all SVGs)
CONSISTENT_TOP_CSS = r"""
    /* =====================================================================
       UNIFIED CENTER-NEAR-TOP VISUALIZATION HIERARCHY (ALL PAGES)
       ===================================================================== */
    .vsc-editor-scroll {
      padding: 8px 14px 20px !important;
    }

    /* Fix specificity so [data-atlas-panel="stage"] is ALWAYS flex-column in Focused Mode:
       SVG workspace (order: 1) renders FIRST at pixel 0; tip/walkthrough bar (order: 2) sits BELOW */
    .vsc-workbench[data-vsc-mode="focused"] [data-atlas-panel="stage"][data-atlas-active="true"] {
      display: flex !important;
      flex-direction: column !important;
      gap: 8px !important;
    }

    /* Center-Near-Top inside #svg-stage-container for ALL L0-L16 & Sequence Diagrams */
    .vsc-workbench[data-vsc-mode="focused"] #svg-stage-container {
      display: flex !important;
      flex-direction: column !important;
      align-items: center !important;
      padding: 6px 10px 10px !important;
    }
    .vsc-workbench[data-vsc-mode="focused"] #svg-stage-container > .vsc-seq-topbar {
      order: 0 !important;
      margin-bottom: 6px !important;
    }
    .vsc-workbench[data-vsc-mode="focused"] #svg-stage-container > svg {
      order: 1 !important;
      display: block !important;
      margin: 0 auto !important;
      width: 100% !important;
      max-width: 1180px !important;
      max-height: 76vh !important;
      height: auto !important;
    }
    /* Move any L16/L14/L13/L10/L8/L7 info banner strips cleanly BELOW the centered SVG */
    .vsc-workbench[data-vsc-mode="focused"] #svg-stage-container > div:not(.vsc-seq-topbar) {
      order: 2 !important;
      width: 100% !important;
      max-width: 1180px !important;
      margin-top: 8px !important;
      margin-bottom: 0 !important;
    }

    /* Consistent compact header & centered visualizations across ALL Simulator/Lab/Ref panels */
    .vsc-workbench[data-vsc-mode="focused"] section[data-atlas-panel] {
      padding: 12px 16px !important;
      max-width: 1220px;
      margin-inline: auto !important;
    }
    .vsc-workbench[data-vsc-mode="focused"] section[data-atlas-panel] .hero-eyebrow {
      display: none !important;
    }
    .vsc-workbench[data-vsc-mode="focused"] section[data-atlas-panel] > div:first-child {
      padding-bottom: 8px !important;
      margin-bottom: 10px !important;
    }
    .vsc-workbench[data-vsc-mode="focused"] section[data-atlas-panel] h2 {
      font-size: 16.5px !important;
      line-height: 1.25 !important;
      margin: 0 !important;
    }
    .vsc-workbench[data-vsc-mode="focused"] section[data-atlas-panel] svg {
      display: block;
      margin-inline: auto;
      max-width: 100%;
    }
"""

style_end = html.find("</style>")
assert style_end != -1
html = html[:style_end] + CONSISTENT_TOP_CSS + "\n  " + html[style_end:]

# 4. Also extend attachDiagramInfoBadges() so SVGs inside simulator panels get (i) badges too when visible
old_stage_query = "      var stage = document.getElementById('svg-stage-container');\n      if (!stage) return;\n      var svg = stage.querySelector('svg');\n      if (!svg) return;"
new_stage_query = """      var svgs = document.querySelectorAll('[data-atlas-panel][data-atlas-active="true"] svg');
      if (!svgs.length) return;
      svgs.forEach(function(svg) { _attachBadgesToSvg(svg); });
    }
    function _attachBadgesToSvg(svg) {"""
assert old_stage_query in html, "old_stage_query not found"
html = html.replace(old_stage_query, new_stage_query, 1)

# Make sure selectAtlasCase also triggers attachDiagramInfoBadges() for non-stage panels
old_log_nav = "logVsc('Navigated -> ' + item.badge + ' · ' + item.title);"
new_log_nav = "logVsc('Navigated -> ' + item.badge + ' · ' + item.title);\n      if (typeof attachDiagramInfoBadges === 'function') setTimeout(attachDiagramInfoBadges, 30);"
assert old_log_nav in html, "old_log_nav not found"
html = html.replace(old_log_nav, new_log_nav, 1)

with open(SRC, "w", encoding="utf-8") as f:
    f.write(html)

print("SUCCESS: Applied consistent Center-Near-Top diagram hierarchy to ALL pages ->", SRC, f"({len(html)} bytes)")
