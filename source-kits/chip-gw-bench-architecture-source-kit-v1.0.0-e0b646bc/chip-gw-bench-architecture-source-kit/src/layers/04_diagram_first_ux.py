#!/usr/bin/env python3
"""
Apply Diagram-First Progressive Disclosure UX:
1. Diagram renders FIRST at 100% full width right below breadcrumbs.
2. Compact single-row Sequence Studio header (no bulky 5-row pill wall).
3. Walkthrough Player, Unified Invariants, Stage Controls & Inspector Card
   sit cleanly below the diagram inside a collapsed-by-default drawer.
4. Every SVG node & sequence actor gets an interactive (i) info badge:
   hovering shows a floating context card; clicking pins it with actions.
"""
import shutil

SRC = "dist/chip_gw_mesh_architecture.html"
PREV = "dist/.chip_gw_mesh_architecture.html.tmp"

shutil.copy2(SRC, PREV)

with open(SRC, "r", encoding="utf-8") as f:
    html = f.read()

# 1. Make Sequence Studio header ultra-compact (single sleek row: Category pills + <select> + Step buttons)
old_seq_bar_start = "      // Selector toolbar rendered right above the SVG inside #svg-stage-container"
old_seq_bar_end = "      var out = [bar.join('')];"
i0 = html.find(old_seq_bar_start)
i1 = html.find(old_seq_bar_end, i0)
assert i0 != -1 and i1 != -1, "Could not locate sequence bar block"

COMPACT_SEQ_BAR = r"""      // Compact single-row Sequence Studio bar so the SVG diagram starts immediately at top
      var catFilter = state.seqFilter || 'all';
      var bar = [];
      bar.push('<div style="display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap;padding:6px 10px;border-bottom:1px solid ' + borderCol + ';background:' + (dark ? '#111827' : '#faf9f5') + '">');
      bar.push('<div style="display:flex;align-items:center;gap:6px;flex-wrap:wrap;min-width:0;flex:1">');
      bar.push('<span class="pill-tag mono" style="font-size:10px;padding:2px 6px">' + esc(seq.category === 'setup' ? 'SETUP' : (seq.category === 'query' ? 'QUERY' : 'RUNTIME')) + '</span>');
      bar.push('<select aria-label="Select Sequence Diagram" onchange="selectSeqCase(this.value)" style="height:26px;max-width:340px;padding:0 8px;font-size:12px;font-weight:600;border:1px solid ' + borderCol + ';border-radius:4px;background:' + cardBg + ';color:' + ink + ';cursor:pointer">');
      catalog.forEach(function(item) {
        if (catFilter !== 'all' && item.category !== catFilter) return;
        bar.push('<option value="' + esc(item.id) + '"' + (item.id === seq.id ? ' selected' : '') + '>' + esc(item.shortTitle) + '</option>');
      });
      bar.push('</select>');
      bar.push('<span style="font-size:11px;color:' + muted + '">Hover or click <strong>(i)</strong> on any actor for context</span>');
      bar.push('</div>');
      bar.push('<div style="display:flex;align-items:center;gap:4px;flex-wrap:wrap">');
      [['all', 'All (16)'], ['query', 'Queries (6)'], ['setup', 'Setup (5)'], ['runtime', 'Runtime (5)']].forEach(function(pair) {
        var active = (catFilter === pair[0]);
        bar.push('<button type="button" class="btn mono" style="padding:2px 7px;font-size:10.5px;' + (active ? 'background:#005fb8;color:#fff;border-color:#005fb8' : '') + '" onclick="setSeqFilter(\'' + pair[0] + '\')">' + pair[1] + '</button>');
      });
      bar.push('<button type="button" class="btn mono" style="padding:2px 7px;font-size:10.5px" onclick="stepSeqArrow(-1)">◀ Step</button>');
      bar.push('<button type="button" class="btn mono" style="padding:2px 7px;font-size:10.5px" onclick="stepSeqArrow(1)">Step ▶</button>');
      bar.push('</div></div>');
"""

html = html[:i0] + COMPACT_SEQ_BAR + "\n" + html[i1:]

# 2. Wrap the secondary stage chrome (.view-bar + .story-bar + Invariant Strip) in a collapsed <details> BELOW the SVG diagram
#    by using CSS flex ordering + a crisp toggle drawer so 0 DOM elements or IDs are removed!
DIAGRAM_FIRST_CSS = r"""
    /* =====================================================================
       DIAGRAM-FIRST PROGRESSIVE DISCLOSURE + FLOATING (i) NODE CONTEXT CARD
       ===================================================================== */
    .vsc-workbench[data-vsc-mode="focused"] [data-atlas-panel="stage"] {
      display: flex !important;
      flex-direction: column;
      gap: 10px;
    }
    .vsc-workbench[data-vsc-mode="focused"] [data-atlas-panel="stage"][data-atlas-active="false"] {
      display: none !important;
    }
    /* Diagram Workspace renders FIRST at 100% full width */
    .vsc-workbench[data-vsc-mode="focused"] [data-atlas-panel="stage"] > .stage-workspace {
      order: 1;
      grid-template-columns: minmax(0, 1fr) !important;
      margin-top: 0 !important;
    }
    /* Hide permanent side-by-side inspector in Diagram-First mode (replaced by hover/click (i) popover) */
    .vsc-workbench[data-vsc-mode="focused"] [data-atlas-panel="stage"] > .stage-workspace > .inspector-card {
      display: none !important;
    }
    /* Secondary stage chrome sits cleanly BELOW the diagram and is collapsed unless user clicks Details toggle */
    .vsc-workbench[data-vsc-mode="focused"] [data-atlas-panel="stage"] > .vsc-stage-drawer-bar {
      order: 2;
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 8px;
      padding: 6px 12px;
      border: 1px solid var(--vsc-border);
      border-radius: 6px;
      background: var(--vsc-sidebar-bg);
      font-size: 12px;
      color: var(--vsc-muted);
    }
    .vsc-workbench[data-vsc-mode="focused"] [data-atlas-panel="stage"] > .view-bar,
    .vsc-workbench[data-vsc-mode="focused"] [data-atlas-panel="stage"] > .story-bar,
    .vsc-workbench[data-vsc-mode="focused"] [data-atlas-panel="stage"] > .card {
      order: 3;
    }
    .vsc-workbench[data-vsc-mode="focused"][data-stage-extras="false"] [data-atlas-panel="stage"] > .view-bar,
    .vsc-workbench[data-vsc-mode="focused"][data-stage-extras="false"] [data-atlas-panel="stage"] > .story-bar,
    .vsc-workbench[data-vsc-mode="focused"][data-stage-extras="false"] [data-atlas-panel="stage"] > .card {
      display: none !important;
    }

    /* Interactive (i) SVG Node Badge */
    .vsc-node-info-badge {
      cursor: pointer;
      transition: transform 0.12s ease;
    }
    .vsc-node-info-badge:hover circle {
      fill: #005fb8 !important;
      stroke: #ffffff !important;
    }
    .vsc-node-info-badge:hover text {
      fill: #ffffff !important;
    }

    /* Floating (i) Context Popover Card */
    .vsc-info-popover {
      position: fixed;
      z-index: 95;
      width: min(370px, 92vw);
      max-height: 72vh;
      overflow-y: auto;
      background: var(--vsc-editor-bg);
      color: var(--vsc-editor-fg);
      border: 1px solid var(--vsc-border);
      border-top: 3px solid var(--vsc-focus);
      border-radius: 8px;
      box-shadow: var(--vsc-shadow);
      padding: 12px 14px;
      font-size: 12px;
      line-height: 1.48;
    }
    .vsc-info-pop-head {
      display: flex;
      align-items: flex-start;
      justify-content: space-between;
      gap: 8px;
      margin-bottom: 8px;
    }
    .vsc-info-pop-title {
      font-size: 14px;
      font-weight: 700;
      color: var(--vsc-editor-fg);
      margin: 2px 0 0;
    }
    .vsc-info-pop-sub {
      font-family: var(--vsc-font-mono);
      font-size: 11px;
      color: var(--vsc-muted);
    }
    .vsc-info-pop-row {
      margin-top: 7px;
      padding-top: 7px;
      border-top: 1px solid var(--vsc-border);
    }
    .vsc-info-pop-key {
      font-size: 10px;
      font-weight: 700;
      text-transform: uppercase;
      letter-spacing: 0.05em;
      color: var(--vsc-muted);
      margin-bottom: 2px;
    }
    .vsc-info-pop-foot {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 8px;
      margin-top: 10px;
      padding-top: 8px;
      border-top: 1px solid var(--vsc-border);
      flex-wrap: wrap;
    }
"""

style_end = html.find("</style>")
assert style_end != -1
html = html[:style_end] + DIAGRAM_FIRST_CSS + "\n  " + html[style_end:]

# 3. Add data-stage-extras="false" on #vsc-root and inject the 1-line Stage Details toggle bar inside [data-atlas-panel="stage"]
html = html.replace('data-vsc-mode="focused">', 'data-vsc-mode="focused" data-stage-extras="false">', 1)

stage_panel_tag = '<div data-atlas-panel="stage" data-atlas-active="true">\n'
assert stage_panel_tag in html, "stage_panel_tag not found"
STAGE_DRAWER_BAR = """<div data-atlas-panel="stage" data-atlas-active="true">
    <div class="vsc-stage-drawer-bar">
      <span style="display:inline-flex;align-items:center;gap:6px">
        <strong style="color:var(--vsc-editor-fg)">Tip:</strong> Hover or click any <strong>(i)</strong> badge on a diagram node to inspect ports, subjects, traces &amp; guardrails.
      </span>
      <button type="button" class="vsc-mini-btn mono" id="vsc-stage-extras-btn" onclick="toggleStageExtras()">▸ Show Walkthrough, Invariants &amp; Stage Controls</button>
    </div>
"""
html = html.replace(stage_panel_tag, STAGE_DRAWER_BAR, 1)

# 4. Add floating #vsc-info-popover container right before </div><!-- /#vsc-root -->
POPOVER_HTML = """
    <!-- Floating (i) Node Context Popover (Hover to peek, Click to pin) -->
    <div class="vsc-info-popover" id="vsc-info-popover" hidden role="dialog" aria-label="Node Context Inspector"
         onmouseenter="cancelInfoHide()" onmouseleave="scheduleInfoHide()"></div>
"""
root_close = '  </div><!-- /#vsc-root -->'
assert root_close in html, "root_close not found"
html = html.replace(root_close, POPOVER_HTML + "\n" + root_close, 1)

# 5. Add JS controller for toggleStageExtras(), automatic SVG (i) badge injection, and hover/click popover
INFO_BADGE_JS = r"""
    /* =====================================================================
       DIAGRAM-FIRST DRAWER & AUTOMATIC (i) NODE CONTEXT POPOVER
       ===================================================================== */
    var _infoPopState = { pinned: false, hideTimer: null, nodeId: null };

    function toggleStageExtras() {
      var root = document.getElementById('vsc-root');
      var btn = document.getElementById('vsc-stage-extras-btn');
      if (!root) return;
      var cur = root.getAttribute('data-stage-extras') === 'true';
      var next = !cur;
      root.setAttribute('data-stage-extras', String(next));
      if (btn) {
        btn.textContent = next
          ? '▾ Hide Walkthrough, Invariants & Stage Controls'
          : '▸ Show Walkthrough, Invariants & Stage Controls';
      }
    }

    function cancelInfoHide() {
      if (_infoPopState.hideTimer) {
        clearTimeout(_infoPopState.hideTimer);
        _infoPopState.hideTimer = null;
      }
    }

    function scheduleInfoHide() {
      if (_infoPopState.pinned) return;
      cancelInfoHide();
      _infoPopState.hideTimer = setTimeout(function() {
        var pop = document.getElementById('vsc-info-popover');
        if (pop && !_infoPopState.pinned) pop.hidden = true;
      }, 220);
    }

    function closeInfoPopover() {
      cancelInfoHide();
      _infoPopState.pinned = false;
      var pop = document.getElementById('vsc-info-popover');
      if (pop) pop.hidden = true;
    }

    function showNodeInfoPopover(ev, nodeId, fallbackTitle, fallbackSub, pin) {
      cancelInfoHide();
      var pop = document.getElementById('vsc-info-popover');
      if (!pop) return;
      if (pin) _infoPopState.pinned = true;
      _infoPopState.nodeId = nodeId || fallbackTitle;

      var c = (nodeId && typeof COMPONENTS === 'object' && COMPONENTS[nodeId]) ? COMPONENTS[nodeId] : null;
      var title = c ? c.label : (fallbackTitle || 'Architecture Component');
      var sub = c ? c.sub : (fallbackSub || 'Active Sequence Actor');
      var badge = c ? (c.roleBadge || c.role || 'NODE') : 'ACTOR';
      var ports = c ? c.ports : 'Interacts over host NATS (:4222) and/or safe gRPC (:19001–19064) per Ponytail 2+1 boundaries.';
      var subjects = c ? c.subjects : 'Click any arrow connected to this actor to inspect exact message payloads and invariants.';
      var trace = c ? c.trace : 'Propagates W3C traceparent into Jaeger v2 (:4317) and isolated per-service JSONL / Parquet logs.';
      var guard = c ? c.guard : 'Enforces zero-hang bulkheads, zero GW recompiles, and zero-lock DuckDB storage.';

      var h = '<div class="vsc-info-pop-head">' +
        '<div>' +
          '<span class="pill-tag mono" style="font-size:9.5px;padding:1px 6px">' + esc(badge) + '</span>' +
          (_infoPopState.pinned ? ' <span class="mono" style="font-size:9.5px;color:var(--vsc-link)">PINNED</span>' : ' <span class="mono" style="font-size:9.5px;opacity:0.65">CLICK (i) TO PIN</span>') +
          '<div class="vsc-info-pop-title">' + esc(title) + '</div>' +
          '<div class="vsc-info-pop-sub">' + esc(sub) + '</div>' +
        '</div>' +
        '<button type="button" class="vsc-icon-btn" title="Close" onclick="closeInfoPopover()">' + gui3Icon('close', 14) + '</button>' +
      '</div>';

      h += '<div class="vsc-info-pop-row"><div class="vsc-info-pop-key">Listen / Endpoint Contract</div><div class="mono" style="font-size:11px">' + esc(ports) + '</div></div>';
      h += '<div class="vsc-info-pop-row"><div class="vsc-info-pop-key">Subjects &amp; RPC Surface</div><div class="mono" style="font-size:11px">' + esc(subjects) + '</div></div>';
      h += '<div class="vsc-info-pop-row"><div class="vsc-info-pop-key">Trace &amp; Telemetry</div><div>' + esc(trace) + '</div></div>';
      h += '<div class="vsc-info-pop-row"><div class="vsc-info-pop-key">Reliability Guardrail</div><div>' + esc(guard) + '</div></div>';

      h += '<div class="vsc-info-pop-foot">';
      if (c && c.codeKey) {
        h += '<button type="button" class="vsc-mini-btn mono" onclick="closeInfoPopover();openCodeFile(\'' + c.codeKey + '\')">Open Code (' + esc(c.codeKey) + ')</button>';
      }
      if (c && c.docUrl) {
        h += '<a href="' + esc(c.docUrl) + '" target="_blank" rel="noopener noreferrer" class="mono" style="font-size:11px;color:var(--vsc-link)">Spec / Repo ↗</a>';
      }
      if (!c) {
        h += '<button type="button" class="vsc-mini-btn mono" onclick="closeInfoPopover();toggleSecondarySidebar()">Open Full Inspector</button>';
      }
      h += '</div>';

      pop.innerHTML = h;
      pop.hidden = false;

      // Smart viewport-clamped positioning near the (i) icon
      var cx = (ev && ev.clientX) ? ev.clientX : Math.round(window.innerWidth / 2);
      var cy = (ev && ev.clientY) ? ev.clientY : 160;
      var pw = 370;
      var ph = Math.min(pop.offsetHeight || 310, window.innerHeight * 0.72);
      var left = (cx + 18 + pw > window.innerWidth - 12) ? Math.max(12, cx - pw - 14) : (cx + 16);
      var top = (cy + 14 + ph > window.innerHeight - 28) ? Math.max(42, window.innerHeight - ph - 30) : Math.max(42, cy - 12);
      pop.style.left = left + 'px';
      pop.style.top = top + 'px';
    }

    function attachDiagramInfoBadges() {
      var stage = document.getElementById('svg-stage-container');
      if (!stage) return;
      var svg = stage.querySelector('svg');
      if (!svg) return;
      var ns = 'http://www.w3.org/2000/svg';

      // Remove any stale badges before attaching fresh ones
      svg.querySelectorAll('.vsc-node-info-badge').forEach(function(el) { el.remove(); });

      var groups = svg.querySelectorAll('g[onclick*="focusNode"], g[data-node-id], g');
      var seenRects = new Set();
      groups.forEach(function(g) {
        var onclickStr = g.getAttribute('onclick') || '';
        var nodeId = g.getAttribute('data-node-id') || '';
        if (!nodeId && onclickStr.indexOf('focusNode(') !== -1) {
          var m = onclickStr.match(/focusNode\(['"]([^'"]+)['"]\)/);
          if (m) nodeId = m[1];
        }
        // Only attach (i) to primary component/actor boxes (rect width >= 95 and height between 34 and 130)
        var rect = g.querySelector(':scope > rect');
        if (!rect || seenRects.has(rect)) return;
        var rw = parseFloat(rect.getAttribute('width') || '0');
        var rh = parseFloat(rect.getAttribute('height') || '0');
        var rx = parseFloat(rect.getAttribute('x') || '0');
        var ry = parseFloat(rect.getAttribute('y') || '0');
        if (rw < 95 || rw > 420 || rh < 34 || rh > 135) return;
        if (!nodeId && ry > 80) return; // non-node rects lower in canvas (like sequence footers) skipped
        seenRects.add(rect);

        var texts = g.querySelectorAll('text');
        var fallbackTitle = texts[0] ? texts[0].textContent.trim() : '';
        var fallbackSub = texts[1] ? texts[1].textContent.trim() : '';

        var badgeG = document.createElementNS(ns, 'g');
        badgeG.setAttribute('class', 'vsc-node-info-badge');
        var bx = rx + rw - 11;
        var by = ry + 11;

        var circ = document.createElementNS(ns, 'circle');
        circ.setAttribute('cx', String(bx));
        circ.setAttribute('cy', String(by));
        circ.setAttribute('r', '8.5');
        circ.setAttribute('fill', '#ffffff');
        circ.setAttribute('stroke', '#005fb8');
        circ.setAttribute('stroke-width', '1.4');

        var txt = document.createElementNS(ns, 'text');
        txt.setAttribute('x', String(bx));
        txt.setAttribute('y', String(by + 3.4));
        txt.setAttribute('text-anchor', 'middle');
        txt.setAttribute('font-family', 'Inter, sans-serif');
        txt.setAttribute('font-size', '10.5');
        txt.setAttribute('font-weight', '800');
        txt.setAttribute('fill', '#005fb8');
        txt.textContent = 'i';

        badgeG.appendChild(circ);
        badgeG.appendChild(txt);

        badgeG.addEventListener('mouseenter', function(ev) {
          if (!_infoPopState.pinned) {
            showNodeInfoPopover(ev, nodeId, fallbackTitle, fallbackSub, false);
          }
        });
        badgeG.addEventListener('mouseleave', function() {
          scheduleInfoHide();
        });
        badgeG.addEventListener('click', function(ev) {
          ev.stopPropagation();
          showNodeInfoPopover(ev, nodeId, fallbackTitle, fallbackSub, true);
          if (nodeId && typeof window.focusNode === 'function') {
            try { window.focusNode(nodeId); } catch (e) {}
          }
        });
        g.appendChild(badgeG);
      });
    }

    // Hook renderActiveStage so every rendered SVG diagram automatically gets (i) badges!
    (function hookDiagramInfoBadges() {
      var origRender = window.renderActiveStage;
      if (typeof origRender === 'function') {
        window.renderActiveStage = function() {
          var res = origRender.apply(this, arguments);
          setTimeout(attachDiagramInfoBadges, 0);
          return res;
        };
      }
      document.addEventListener('keydown', function(e) {
        if (e.key === 'Escape') closeInfoPopover();
      });
      document.addEventListener('click', function(e) {
        var pop = document.getElementById('vsc-info-popover');
        if (pop && !pop.hidden && !pop.contains(e.target) && !(e.target.closest && e.target.closest('.vsc-node-info-badge'))) {
          closeInfoPopover();
        }
      });
      setTimeout(attachDiagramInfoBadges, 40);
    })();
"""

# Insert INFO_BADGE_JS right before closing </script> at the end of the file
last_script_end = html.rfind("</script>")
assert last_script_end != -1
html = html[:last_script_end] + INFO_BADGE_JS + "\n  " + html[last_script_end:]

with open(SRC, "w", encoding="utf-8") as f:
    f.write(html)

print("SUCCESS: Applied Diagram-First UX + interactive (i) node context badges ->", SRC, f"({len(html)} bytes)")
