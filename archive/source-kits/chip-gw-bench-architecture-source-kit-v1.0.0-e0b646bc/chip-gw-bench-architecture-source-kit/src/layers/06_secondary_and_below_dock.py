#!/usr/bin/env python3
"""
Unify all pages around a consistent 3-zone vscode.dev architecture:
  Zone 1 (Center-Near-Top): Clean visualization / SVG diagram first.
  Zone 2 (Directly Below Diagram): Structured 3-card Context & Quick-Jump Dock
         rendered consistently beneath EVERY active page (L0-L16, Q1-Q6, S1-S5,
         R1-R5, 11 Labs, Overview, Code, Tables, Provenance).
  Zone 3 (Secondary Side Bar — open by default on >=1200px): Synchronized Live
         Node/Actor Inspector + Active Page Contract + Related Views + Invariants.
"""
import shutil

SRC = "dist/chip_gw_mesh_architecture.html"
PREV = "dist/.chip_gw_mesh_architecture.html.tmp"

shutil.copy2(SRC, PREV)

with open(SRC, "r", encoding="utf-8") as f:
    html = f.read()

# 1. Add CSS for the consistent Below-Diagram 3-Card Context Dock & Live Node Card in Secondary Sidebar
ZONE2_ZONE3_CSS = r"""
    /* =====================================================================
       UNIFIED 3-ZONE CONSISTENCY: BELOW-DIAGRAM CONTEXT DOCK + LIVE SECONDARY SIDEBAR
       ===================================================================== */
    .vsc-sidebar { width: 256px; }
    .vsc-secondary { width: 276px; }

    /* Consistent Below-Diagram Context Dock (rendered under EVERY active page) */
    .vsc-below-dock {
      max-width: 1220px;
      margin: 12px auto 0;
      display: grid;
      grid-template-columns: repeat(3, minmax(0, 1fr));
      gap: 10px;
    }
    @media (max-width: 1080px) {
      .vsc-below-dock { grid-template-columns: 1fr; }
    }
    .vsc-below-card {
      background: var(--vsc-editor-bg);
      border: 1px solid var(--vsc-border);
      border-top: 2px solid var(--vsc-focus);
      border-radius: 6px;
      padding: 10px 12px;
      font-size: 12px;
      line-height: 1.48;
      color: var(--vsc-editor-fg);
    }
    .vsc-below-card.accent-green { border-top-color: #16825d; }
    .vsc-below-card.accent-purple { border-top-color: #7c3aed; }
    .vsc-below-head {
      display: flex;
      align-items: center;
      gap: 6px;
      font-size: 11px;
      font-weight: 700;
      text-transform: uppercase;
      letter-spacing: 0.05em;
      color: var(--vsc-muted);
      margin-bottom: 6px;
    }
    .vsc-below-head svg { color: var(--vsc-focus); flex-shrink: 0; }
    .vsc-below-links {
      display: flex;
      flex-wrap: wrap;
      gap: 5px;
      margin-top: 6px;
    }
    .vsc-below-chip {
      display: inline-flex;
      align-items: center;
      gap: 4px;
      padding: 3px 8px;
      font-size: 11px;
      font-family: var(--vsc-font-mono);
      border: 1px solid var(--vsc-border);
      border-radius: 4px;
      background: var(--vsc-sidebar-bg);
      color: var(--vsc-editor-fg);
      cursor: pointer;
    }
    .vsc-below-chip:hover {
      border-color: var(--vsc-focus);
      background: var(--vsc-hover-bg);
      color: var(--vsc-link);
    }

    /* Live Selected Node / Actor Card inside Secondary Side Bar */
    .vsc-sec-node-card {
      background: var(--vsc-editor-bg);
      border: 1px solid var(--vsc-border);
      border-left: 3px solid var(--vsc-focus);
      border-radius: 5px;
      padding: 9px 10px;
      margin-bottom: 10px;
      font-size: 11.8px;
    }
    .vsc-sec-kv {
      margin-top: 6px;
      padding-top: 6px;
      border-top: 1px solid var(--vsc-border);
    }
    .vsc-sec-k {
      font-size: 10px;
      font-weight: 700;
      text-transform: uppercase;
      letter-spacing: 0.04em;
      color: var(--vsc-muted);
    }
    .vsc-sec-v {
      margin-top: 2px;
      font-size: 11.5px;
      line-height: 1.4;
      color: var(--vsc-editor-fg);
      overflow-wrap: anywhere;
    }
"""

style_end = html.find("</style>")
assert style_end != -1
html = html[:style_end] + ZONE2_ZONE3_CSS + "\n  " + html[style_end:]

# 2. Inject the Consistent Below-Diagram Context Dock right after </main> inside .vsc-editor-scroll
below_anchor = "</main>\n          </div><!-- /.vsc-editor-scroll -->"
assert below_anchor in html, "Could not find </main> inside .vsc-editor-scroll"
BELOW_DOCK_HTML = """</main>
            <!-- Consistent Below-Diagram Context & Quick-Jump Dock (All Pages) -->
            <section class="vsc-below-dock" id="vsc-below-dock" aria-label="Active View Context and Related Links"></section>
          </div><!-- /.vsc-editor-scroll -->"""
html = html.replace(below_anchor, BELOW_DOCK_HTML, 1)

# 3. Enhance Secondary Side Bar HTML to include the live Selected Node / Actor Inspector section at top + Related Views
old_insp_body = '<div class="vsc-insp-body">\n          <h3>Active View</h3>'
new_insp_body = """<div class="vsc-insp-body">
          <h3>Selected Node / Actor</h3>
          <div class="vsc-sec-node-card" id="vsc-sec-node-card">
            <div style="display:flex;align-items:center;justify-content:space-between;gap:6px">
              <strong id="vsc-sec-node-title">Chip-GW (gRPC + NATS Bridge)</strong>
              <span class="pill-tag mono" id="vsc-sec-node-badge" style="font-size:9.5px;padding:1px 5px">GATEWAY</span>
            </div>
            <div id="vsc-sec-node-sub" class="mono" style="font-size:10.5px;color:var(--vsc-muted);margin-top:2px">grpc.aio :19001+ · ACC_CHIP_01</div>
            <div class="vsc-sec-kv"><div class="vsc-sec-k">Endpoint Contract</div><div class="vsc-sec-v mono" id="vsc-sec-node-ports">HTTP/2 gRPC :19001–19064 &lt;-&gt; NATS :4222</div></div>
            <div class="vsc-sec-kv"><div class="vsc-sec-k">Subjects &amp; RPC</div><div class="vsc-sec-v mono" id="vsc-sec-node-subjects">Frozen 4-shape envelope + $SRV.INFO discovery</div></div>
            <div class="vsc-sec-kv"><div class="vsc-sec-k">Reliability Guardrail</div><div class="vsc-sec-v" id="vsc-sec-node-guard">Per-service Semaphore(16) bulkheads + instant NATS 503 + drop-oldest deque(256).</div></div>
            <div style="display:flex;gap:6px;margin-top:8px;flex-wrap:wrap" id="vsc-sec-node-actions"></div>
          </div>

          <h3>Active View</h3>"""
assert old_insp_body in html, "Could not find .vsc-insp-body"
html = html.replace(old_insp_body, new_insp_body, 1)

# 4. Open Secondary Side Bar by default on desktop (>= 1200px) so the 3-zone layout is immediately visible
old_sec_init = "vscState.secondaryOpen = false;"
new_sec_init = "vscState.secondaryOpen = window.matchMedia('(min-width: 1200px)').matches;"
assert old_sec_init in html, "Could not find vscState.secondaryOpen = false;"
html = html.replace(old_sec_init, new_sec_init, 1)

# 5. Add dynamic renderBelowDock(item) & syncSecondaryNodeCard(nodeId, fallbackTitle, fallbackSub) JS
DOCK_AND_SYNC_JS = r"""
    /* =====================================================================
       UNIFIED BELOW-DIAGRAM CONTEXT DOCK + LIVE SECONDARY SIDEBAR SYNC
       ===================================================================== */
    function getRelatedForCase(item) {
      if (!item) return [];
      var id = item.id;
      if (id.indexOf('seq-q-') === 0) {
        return [
          { label: 'L5 · 6 Archetypes', id: 'l5-archetypes' },
          { label: 'L13 · Zero-Hang GW', id: 'l13-invariants' },
          { label: 'LAB · Decision Engine', id: 'sim-decision' },
          { label: 'CODE · 22 Files', id: 'ref-code' }
        ];
      }
      if (id.indexOf('seq-setup') === 0 || id === 'seq-boot-dag') {
        return [
          { label: 'L0 · Host Topology', id: 'l0-host' },
          { label: 'L9 · Port Band 19001+', id: 'l9-ports' },
          { label: 'LAB · Port Inspector', id: 'sim-ports' },
          { label: 'CODE · 22 Files', id: 'ref-code' }
        ];
      }
      if (id.indexOf('sim-') === 0) {
        return [
          { label: 'Q1 · Status Poll Seq', id: 'seq-q-status' },
          { label: 'Q3 · Async Task Seq', id: 'seq-q-async-task' },
          { label: 'S1 · Boot DAG Seq', id: 'seq-boot-dag' },
          { label: 'L16 · 4 Perspectives', id: 'l16-engine' }
        ];
      }
      return [
        { label: 'Q1 · Query Status Seq', id: 'seq-q-status' },
        { label: 'S1 · Cold Boot DAG', id: 'seq-boot-dag' },
        { label: 'LAB · Decision Engine', id: 'sim-decision' },
        { label: 'CODE · 22 Files', id: 'ref-code' }
      ];
    }

    function renderBelowDock(item) {
      var dock = document.getElementById('vsc-below-dock');
      if (!dock || !item) return;
      var related = getRelatedForCase(item);
      var relHtml = related.map(function(r) {
        return '<button type="button" class="vsc-below-chip" onclick="selectAtlasCase(\'' + r.id + '\')">' +
          gui3Icon('references', 12) + '<span>' + esc(r.label) + '</span></button>';
      }).join('');

      var extraMid = '';
      if (item.seqCase && window.SEQUENCE_CATALOG) {
        var seqObj = window.SEQUENCE_CATALOG.find(function(s) { return s.id === item.seqCase; });
        if (seqObj && seqObj.steps) {
          extraMid = '<div style="margin-top:6px;display:flex;flex-wrap:wrap;gap:4px">' +
            seqObj.steps.map(function(st, idx) {
              return '<button type="button" class="vsc-below-chip" onclick="selectSeqStep(' + idx + ')">Step ' + st.n + '</button>';
            }).join('') + '</div>';
        }
      }

      dock.innerHTML =
        '<div class="vsc-below-card">' +
          '<div class="vsc-below-head">' + gui3Icon('shield', 13) + '<span>Governing Contract · ' + esc(item.badge) + '</span></div>' +
          '<div>' + esc(item.convention) + '</div>' +
        '</div>' +
        '<div class="vsc-below-card accent-green">' +
          '<div class="vsc-below-head">' + gui3Icon('play', 13) + '<span>Interactive Guide &amp; Expected Outcome</span></div>' +
          '<div><strong>Try:</strong> ' + esc(item.action) + '</div>' +
          '<div style="margin-top:4px;color:var(--vsc-muted)">' + esc(item.expected) + '</div>' +
          extraMid +
        '</div>' +
        '<div class="vsc-below-card accent-purple">' +
          '<div class="vsc-below-head">' + gui3Icon('list-tree', 13) + '<span>Cross-Page Navigation &amp; Verification</span></div>' +
          '<div style="color:var(--vsc-muted)">Jump cleanly between diagrams, sequence flows, labs, and verified code:</div>' +
          '<div class="vsc-below-links">' + relHtml + '</div>' +
        '</div>';
    }

    function syncSecondaryNodeCard(nodeId, fallbackTitle, fallbackSub) {
      var c = (nodeId && typeof COMPONENTS === 'object' && COMPONENTS[nodeId]) ? COMPONENTS[nodeId] : null;
      var t = document.getElementById('vsc-sec-node-title');
      var b = document.getElementById('vsc-sec-node-badge');
      var sub = document.getElementById('vsc-sec-node-sub');
      var p = document.getElementById('vsc-sec-node-ports');
      var s = document.getElementById('vsc-sec-node-subjects');
      var g = document.getElementById('vsc-sec-node-guard');
      var acts = document.getElementById('vsc-sec-node-actions');
      if (!t) return;

      t.textContent = c ? c.label : (fallbackTitle || 'Chip-GW (gRPC + NATS Bridge)');
      if (b) b.textContent = c ? (c.roleBadge || c.role || 'NODE') : 'ACTOR';
      if (sub) sub.textContent = c ? c.sub : (fallbackSub || 'Hover or click (i) on any diagram node');
      if (p) p.textContent = c ? c.ports : 'Host NATS :4222 / Safe Registered gRPC :19001–19064';
      if (s) s.textContent = c ? c.subjects : 'Click any step arrow or (i) badge for exact subjects & payloads.';
      if (g) g.textContent = c ? c.guard : 'Zero-hang bulkheads, zero GW recompiles, zero-lock DuckDB Parquet.';
      if (acts) {
        var ah = '';
        if (c && c.codeKey) {
          ah += '<button type="button" class="vsc-mini-btn mono" onclick="openCodeFile(\'' + c.codeKey + '\')">Code: ' + esc(c.codeKey) + '</button>';
        }
        if (c && c.docUrl) {
          ah += '<a href="' + esc(c.docUrl) + '" target="_blank" rel="noopener noreferrer" class="mono" style="font-size:11px">Spec ↗</a>';
        }
        acts.innerHTML = ah;
      }
    }

    // Hook updateMetadata, focusNode, and showNodeInfoPopover so Zone 2 & Zone 3 stay 100% synced everywhere!
    (function hookZone2AndZone3() {
      var origMeta = window.updateMetadata;
      if (typeof origMeta === 'function') {
        window.updateMetadata = function(item) {
          origMeta.apply(this, arguments);
          renderBelowDock(item);
        };
      }
      var origFocus = window.focusNode;
      if (typeof origFocus === 'function') {
        window.focusNode = function(id) {
          origFocus.apply(this, arguments);
          syncSecondaryNodeCard(id);
        };
      }
      var origPop = window.showNodeInfoPopover;
      if (typeof origPop === 'function') {
        window.showNodeInfoPopover = function(ev, nodeId, fallbackTitle, fallbackSub, pin) {
          syncSecondaryNodeCard(nodeId, fallbackTitle, fallbackSub);
          return origPop.apply(this, arguments);
        };
      }
      // Initial sync on load
      var curItem = (typeof ATLAS_CASES !== 'undefined')
        ? ATLAS_CASES.find(function(c) { return c.id === vscState.activeCaseId; }) || ATLAS_CASES[0]
        : null;
      if (curItem) renderBelowDock(curItem);
      syncSecondaryNodeCard('chip_gw');
    })();
"""

last_script_end = html.rfind("</script>")
assert last_script_end != -1
html = html[:last_script_end] + DOCK_AND_SYNC_JS + "\n  " + html[last_script_end:]

with open(SRC, "w", encoding="utf-8") as f:
    f.write(html)

print("SUCCESS: Unified 3-Zone Consistency (Top Diagram + Below Context Dock + Live Secondary Sidebar) ->", SRC, f"({len(html)} bytes)")
