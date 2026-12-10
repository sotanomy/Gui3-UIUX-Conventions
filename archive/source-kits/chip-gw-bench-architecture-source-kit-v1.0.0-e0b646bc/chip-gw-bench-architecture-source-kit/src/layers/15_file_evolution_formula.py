#!/usr/bin/env python3
"""
Add an interactive Progressive Source File-Structure Evolution & Placement Formula
Simulator ('ref-evolution') to chip_gw_mesh_architecture.html so developers can:
  1. Step from Stage 0 (Minimal: 1 service, 1 status.get API) -> Stage 7 (Full 64-chip
     bench with Sync, Async, Telemetry, api-runner, FW/Console, New .proto & VISA)
  2. Toggle individual capabilities freely and see live +NEW / ~MOD file diffs
  3. Verify the Deterministic File-Placement Formula (0 Bench-GW edits, 0 VS Code
     edits, 1 external port :19000 at every stage).
"""
import json
import shutil

SRC = "dist/chip_gw_mesh_architecture.html"
PREV = "dist/.chip_gw_mesh_architecture.html.tmp"

shutil.copy2(SRC, PREV)

with open(SRC, "r", encoding="utf-8") as f:
    html = f.read()

# 1. Add CSS for the Progressive File Structure Evolution & Formula Simulator
EVO_CSS = r"""
    /* =====================================================================
       PROGRESSIVE FILE STRUCTURE EVOLUTION & PLACEMENT FORMULA (ref-evolution)
       ===================================================================== */
    .vsc-evo-kpis {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(150px, 1fr));
      gap: 8px;
      margin-bottom: 10px;
    }
    .vsc-evo-kpi {
      padding: 8px 10px;
      border: 1px solid var(--vsc-border);
      border-radius: 6px;
      background: var(--vsc-sidebar-bg);
    }
    .vsc-evo-kpi-lbl {
      font-size: 10px;
      font-weight: 700;
      text-transform: uppercase;
      letter-spacing: 0.04em;
      color: var(--vsc-muted);
    }
    .vsc-evo-kpi-val {
      font-family: var(--vsc-font-mono);
      font-size: 15px;
      font-weight: 800;
      margin-top: 2px;
      color: var(--vsc-editor-fg);
    }
    .vsc-evo-kpi-val.ok { color: #16825d; }
    .vsc-evo-stages {
      display: flex;
      gap: 5px;
      flex-wrap: wrap;
      margin-bottom: 10px;
    }
    .vsc-evo-grid {
      display: grid;
      grid-template-columns: minmax(290px, 1.15fr) minmax(0, 1fr);
      gap: 12px;
      align-items: start;
    }
    @media (max-width: 980px) {
      .vsc-evo-grid { grid-template-columns: 1fr; }
    }
    .vsc-diff-tree {
      font-family: var(--vsc-font-mono);
      font-size: 11.3px;
      line-height: 1.55;
      padding: 10px 12px;
      max-height: 490px;
      overflow: auto;
      background: var(--vsc-editor-bg);
    }
    .vsc-diff-line {
      display: flex;
      align-items: center;
      gap: 6px;
      padding: 1px 6px;
      border-radius: 3px;
      white-space: pre;
    }
    .vsc-diff-line.is-new {
      background: rgba(22, 130, 93, 0.13);
      color: #0f6b4a;
      font-weight: 600;
    }
    .gui3-root[data-gui3-theme="dark"] .vsc-diff-line.is-new { color: #4ade80; }
    .vsc-diff-line.is-mod {
      background: rgba(217, 119, 6, 0.14);
      color: #b45309;
      font-weight: 600;
    }
    .gui3-root[data-gui3-theme="dark"] .vsc-diff-line.is-mod { color: #fbbf24; }
    .vsc-diff-tag {
      font-size: 9.5px;
      font-weight: 800;
      padding: 0 4px;
      border-radius: 3px;
      margin-left: auto;
      flex-shrink: 0;
    }
    .vsc-diff-tag.new { background: #16825d; color: #fff; }
    .vsc-diff-tag.mod { background: #d97706; color: #fff; }
    .vsc-formula-tbl {
      width: 100%;
      border-collapse: collapse;
      font-size: 11.5px;
    }
    .vsc-formula-tbl th, .vsc-formula-tbl td {
      padding: 6px 8px;
      border-bottom: 1px solid var(--vsc-border);
      text-align: left;
      vertical-align: top;
    }
    .vsc-formula-tbl th {
      font-size: 10px;
      text-transform: uppercase;
      letter-spacing: 0.04em;
      color: var(--vsc-muted);
      background: var(--vsc-sidebar-bg);
    }
    .vsc-toggle-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(195px, 1fr));
      gap: 6px;
      padding: 10px;
      border-bottom: 1px solid var(--vsc-border);
      background: var(--vsc-sidebar-bg);
    }
    .vsc-toggle-lbl {
      display: flex;
      align-items: center;
      gap: 6px;
      padding: 5px 8px;
      border: 1px solid var(--vsc-border);
      border-radius: 4px;
      background: var(--vsc-editor-bg);
      font-size: 11.5px;
      cursor: pointer;
    }
    .vsc-toggle-lbl:hover { border-color: var(--vsc-focus); }
"""

style_end = html.find("</style>")
assert style_end != -1
html = html[:style_end] + EVO_CSS + "\n  " + html[style_end:]

# 2. Inject <section id="file-evolution-section" data-atlas-panel="ref-evolution"> right before #six-perspectives-section
EVO_SECTION_HTML = r"""
    <section class="card" id="file-evolution-section" data-atlas-panel="ref-evolution" data-atlas-active="false">
      <div style="display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap;border-bottom:1px solid var(--vsc-border);padding-bottom:8px;margin-bottom:10px">
        <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap">
          <span class="pill-tag pill-ok mono">DETERMINISTIC GROWTH FORMULA</span>
          <h2 style="font-size:16.5px;margin:0">Progressive Source File Structure: Minimal (1 Status API) → Full Multi-Service Bench</h2>
        </div>
        <div style="display:flex;gap:5px;flex-wrap:wrap">
          <button type="button" class="vsc-mini-btn mono" onclick="stepEvoStage(-1)">◀ Prev Stage</button>
          <button type="button" class="vsc-mini-btn mono" onclick="stepEvoStage(1)">Next Stage ▶</button>
          <button type="button" class="vsc-mini-btn mono" id="vsc-copy-evo-tree" onclick="copyEvoDiffTree()">Copy Tree</button>
        </div>
      </div>

      <!-- Stage Preset Stepper (0 -> 7) -->
      <div class="vsc-evo-stages" id="vsc-evo-stage-btns"></div>

      <!-- Live Invariant KPIs (Proving 0 GW Recompiles & 1 Port at Every Stage!) -->
      <div class="vsc-evo-kpis" id="vsc-evo-kpis"></div>

      <!-- Main Split: Left Live +NEW / ~MOD Diff Tree | Right Toggles + Deterministic Formula -->
      <div class="vsc-evo-grid">
        <div class="vsc-ft-box">
          <div class="vsc-ft-head">
            <span id="vsc-evo-tree-title">Stage 0 · Minimal Bench (1 Service, 1 status.get API)</span>
            <span class="mono" style="font-size:10.5px;color:#16825d">+NEW / ~MOD Live Diff</span>
          </div>
          <div class="vsc-diff-tree" id="vsc-evo-diff-tree"></div>
        </div>

        <div class="vsc-ft-box">
          <div class="vsc-ft-head">
            <span>Mix-and-Match Capabilities (Toggle to See Exact File Changes)</span>
          </div>
          <div class="vsc-toggle-grid" id="vsc-evo-toggles"></div>

          <div class="vsc-ft-head" style="border-top:1px solid var(--vsc-border)">
            <span>Deterministic File-Placement Formula (Where Every New File Goes)</span>
          </div>
          <div style="overflow-x:auto">
            <table class="vsc-formula-tbl">
              <thead>
                <tr>
                  <th>New Capability / Dev Case</th>
                  <th>Exact File Path Formula</th>
                  <th>GW / VS Code Rebuild?</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td><strong>Minimal / Sync / Async / Stream / Console</strong><br><span style="color:var(--vsc-muted)">Pure Python business logic</span></td>
                  <td><code>state/workspaces/&lt;chip&gt;/plugins/&lt;svc&gt;.py</code></td>
                  <td><span class="mono" style="color:#16825d;font-weight:700">0 GW · 0 VS Code</span></td>
                </tr>
                <tr>
                  <td><strong>User Ad-Hoc Validation Script</strong><br><span style="color:var(--vsc-muted)">Remote workspace run</span></td>
                  <td><code>state/workspaces/&lt;chip&gt;/scripts/&lt;name&gt;.py</code></td>
                  <td><span class="mono" style="color:#16825d;font-weight:700">0 GW · 0 VS Code</span></td>
                </tr>
                <tr>
                  <td><strong>New Typed <code>.proto</code> / C++ / Rust</strong><br><span style="color:var(--vsc-muted)">Opt Proc 3A isolation</span></td>
                  <td><code>services/&lt;svc&gt;/{proto/&lt;svc&gt;_v1.proto, main.py}</code><br>+ 1 entry in <code>process-compose.override.yaml</code></td>
                  <td><span class="mono" style="color:#16825d;font-weight:700">0 GW · 0 VS Code</span></td>
                </tr>
                <tr>
                  <td><strong>Shared Host Instrument (VISA)</strong><br><span style="color:var(--vsc-muted)">Opt Proc 3B SCPI pool</span></td>
                  <td><code>services/visa_inst/{main.py, instruments.yaml}</code><br>+ 1 entry in <code>process-compose.override.yaml</code></td>
                  <td><span class="mono" style="color:#16825d;font-weight:700">0 GW · 0 VS Code</span></td>
                </tr>
                <tr>
                  <td><strong>Scale to N Chips (chip02..64)</strong><br><span style="color:var(--vsc-muted)">Add physical probes</span></td>
                  <td><code>state/creds/chipXX.creds</code> + <code>hal_chipXX</code><br>(routes over SAME <code>:19000</code> via <code>x-chip-id</code>)</td>
                  <td><span class="mono" style="color:#16825d;font-weight:700">0 New Ports · 0 GW</span></td>
                </tr>
              </tbody>
            </table>
          </div>
          <div id="vsc-evo-formula-box" style="padding:9px 12px;border-top:1px solid var(--vsc-border);background:var(--vsc-sidebar-bg);font-size:11.5px"></div>
        </div>
      </div>
    </section>
"""

six_persp_anchor = '<section class="card" id="six-perspectives-section"'
assert six_persp_anchor in html, "Could not find six-perspectives-section"
html = html.replace(six_persp_anchor, EVO_SECTION_HTML + "\n    " + six_persp_anchor, 1)

# 3. Register 'ref-evolution' in ATLAS_CASES under 1. Executive Overview & open it as active default tab!
arch_atlas_anchor = "      { id: 'ref-perspectives',"
assert arch_atlas_anchor in html, "Could not find ref-perspectives in ATLAS_CASES"
EVO_ATLAS_ENTRY = """      { id: 'ref-evolution', badge: 'EVO', icon: 'git-branch', title: 'File Structure Evolution & Formula (S0→S7)', group: '1. Executive Overview', panel: 'ref-evolution',
        convention: 'Deterministic File-Placement Formula: Pure Python services drop into state/workspaces/<chip>/plugins/<svc>.py; new .proto/native services add services/<svc>/ + 1 override entry — 0 Bench-GW or VS Code rebuilds at every stage.',
        action: 'Step from Stage 0 (Minimal: 1 status.get API) through Stage 7 (64-chip full bench) or toggle individual features to inspect live +NEW / ~MOD file diffs.',
        expected: 'External ports stay at 1 (:19000), Bench-GW edits stay at 0, and every new file lands in one deterministic, conflict-free location.' },
"""
html = html.replace(arch_atlas_anchor, EVO_ATLAS_ENTRY + arch_atlas_anchor, 1)

html = html.replace("activeCaseId: 'l18-optimal',", "activeCaseId: 'ref-evolution',", 1)
html = html.replace(
    "openTabs: ['l18-optimal', 'l17-dualmode', 'ref-perspectives', 'seq-setup-new-proto', 'ref-filetree'],",
    "openTabs: ['ref-evolution', 'l18-optimal', 'l17-dualmode', 'ref-perspectives', 'ref-filetree'],",
    1
)

# 4. Inject Interactive File-Evolution Engine JS right before last </script>
EVO_JS = r"""
    /* =====================================================================
       INTERACTIVE SOURCE FILE-STRUCTURE EVOLUTION & FORMULA SIMULATOR
       ===================================================================== */
    var EVO_FEATURES = [
      { key: 'sync',      label: '+ Sync RPC (reg_map)',           stage: 1 },
      { key: 'async',     label: '+ Async Task (bert + Parquet)',  stage: 2 },
      { key: 'telemetry', label: '+ 100 Hz Telemetry (power_seq)', stage: 3 },
      { key: 'runner',    label: '+ Remote Scripts (api_runner)',  stage: 4 },
      { key: 'fw_bidi',   label: '+ FW Flash & UART Bidi',         stage: 5 },
      { key: 'new_proto', label: '+ New .proto Native (Opt 3A)',   stage: 6 },
      { key: 'visa_64',   label: '+ VISA SCPI & 64 Chips (Opt 3B)',stage: 7 }
    ];

    var EVO_STAGES = [
      { id: 0, short: 'Stage 0 · Minimal (1 Status API)', flags: [] },
      { id: 1, short: 'Stage 1 · + Sync RPC',             flags: ['sync'] },
      { id: 2, short: 'Stage 2 · + Async Task',           flags: ['sync', 'async'] },
      { id: 3, short: 'Stage 3 · + Live Telemetry',       flags: ['sync', 'async', 'telemetry'] },
      { id: 4, short: 'Stage 4 · + Workspace Runner',     flags: ['sync', 'async', 'telemetry', 'runner'] },
      { id: 5, short: 'Stage 5 · + FW & Bidi Console',    flags: ['sync', 'async', 'telemetry', 'runner', 'fw_bidi'] },
      { id: 6, short: 'Stage 6 · + New .proto (Opt 3A)',  flags: ['sync', 'async', 'telemetry', 'runner', 'fw_bidi', 'new_proto'] },
      { id: 7, short: 'Stage 7 · Full 64-Chip + VISA',    flags: ['sync', 'async', 'telemetry', 'runner', 'fw_bidi', 'new_proto', 'visa_64'] }
    ];

    var evoState = {
      stageIdx: 0,
      flags: {},
      lastAddedKeys: []
    };

    function setEvoStage(idx) {
      var prevFlags = Object.assign({}, evoState.flags);
      evoState.stageIdx = Math.max(0, Math.min(EVO_STAGES.length - 1, idx));
      var st = EVO_STAGES[evoState.stageIdx];
      var nextFlags = {};
      st.flags.forEach(function(k) { nextFlags[k] = true; });
      evoState.lastAddedKeys = st.flags.filter(function(k) { return !prevFlags[k]; });
      evoState.flags = nextFlags;
      renderEvoSimulator();
    }

    function stepEvoStage(delta) {
      setEvoStage((evoState.stageIdx + delta + EVO_STAGES.length) % EVO_STAGES.length);
    }

    function toggleEvoFlag(key) {
      var wasOn = !!evoState.flags[key];
      evoState.flags[key] = !wasOn;
      evoState.lastAddedKeys = !wasOn ? [key] : [];
      renderEvoSimulator();
    }

    function buildEvoLines() {
      var f = evoState.flags;
      var justAdded = function(k) { return evoState.lastAddedKeys.indexOf(k) !== -1; };
      var hasOpt3 = !!(f.new_proto || f.visa_64);
      var lines = [];

      function add(text, tag, ownerKey) {
        var cls = '';
        if (tag === 'NEW' && (!ownerKey || justAdded(ownerKey))) cls = 'is-new';
        else if (tag === 'MOD' && (!ownerKey || justAdded(ownerKey))) cls = 'is-mod';
        lines.push({ text: text, cls: cls, tag: cls ? tag : '' });
      }

      add('bench-host/', '');
      add('├── bundle/                            # Immutable release (0 edits for plugins!)', '');
      add('│   ├── bin/                           # 3 Apache-2.0 static binaries', '');
      add('│   │   ├── process-compose            # Boot DAG', '');
      add('│   │   ├── nats-server                # :4222 (<20 MB)', '');
      add('│   │   └── jaeger                     # :4317 / :16686', '');
      add('│   ├── config/', '');
      add('│   │   ├── process-compose.yaml       # Core: nats + jaeger + bench_gw + hal_chip01', '');
      add('│   │   ├── nats.conf                  # ACC_CHIP_01' + (f.visa_64 ? '..64' : ''), f.visa_64 ? 'MOD' : '', 'visa_64');
      if (hasOpt3) {
        add('│   │   └── process-compose.override.yaml  # Opt Proc 3 / multi-chip HAL entries', 'MOD', f.visa_64 ? 'visa_64' : 'new_proto');
      }
      add('│   ├── proto/chip_gw_v1.proto         # Frozen 4-shape envelope (NEVER recompiled)', '');
      add('│   └── services/', '');
      add('│       ├── bench_gw.py                # 1 stateless Dual-Mode GW (:19000)', '');
      add('│       └── hal_arbiter.py             # Proc 2: Single-Probe P0..P3 + ThreadPool(1)', '');
      if (f.runner) {
        add('│       └── api_runner.py              # Runs synced workspace scripts via HalClient', 'NEW', 'runner');
      }
      if (hasOpt3) {
        add('├── services/                          # Opt Proc 3 isolated services (0 ports)', '');
        if (f.new_proto) {
          add('│   ├── serdes_native/                 # Team-owned .proto + Rust/C++ crash wall', 'NEW', 'new_proto');
          add('│   │   ├── proto/serdes_v1.proto      # Compiled ONLY here -> FileDescriptorSet (.pb)', 'NEW', 'new_proto');
          add('│   │   ├── Cargo.toml                 # PyO3 / native DSP', 'NEW', 'new_proto');
          add('│   │   └── main.py                    # Serves .pb via $SRV.INFO + sub chip01.grpc.*', 'NEW', 'new_proto');
        }
        if (f.visa_64) {
          add('│   └── visa_inst/                     # Opt Proc 3B shared host SCPI pool', 'NEW', 'visa_64');
          add('│       ├── main.py                    # Serializes scopes/PSUs across 64 chips', 'NEW', 'visa_64');
          add('│       └── instruments.yaml           # Static VISA addresses & safety caps', 'NEW', 'visa_64');
        }
      }
      add('└── state/                             # External mutable runtime dir', '');
      add('    ├── creds/chip01.creds' + (f.visa_64 ? ' .. chip64.creds' : ''), f.visa_64 ? 'MOD' : '', 'visa_64');
      add('    ├── workspaces/chip01/', '');
      add('    │   └── plugins/                   # Hot-loaded <150ms (0 GW recompile!)', '');
      add('    │       ├── status.py              # [Stage 0 Minimal] 1 API: status.get (10ms TTL)', evoState.stageIdx === 0 && !evoState.lastAddedKeys.length ? 'NEW' : '', '');
      if (f.sync)      add('    │       ├── reg_map.py             # Unary reg.write_verify + SVD map', 'NEW', 'sync');
      if (f.async)     add('    │       ├── bert_sweep.py          # 202 job_id + <=2ms P3 chunks + cancel', 'NEW', 'async');
      if (f.telemetry) add('    │       ├── power_seq.py           # P1 rail ramp + 100Hz SubscribeEvents pub', 'NEW', 'telemetry');
      if (f.fw_bidi) {
        add('    │       ├── fw_flash.py            # Chunked UploadFirmware -> 4KB HAL pages', 'NEW', 'fw_bidi');
        add('    │       └── console_bidi.py        # Full-duplex OpenBidiStream UART/GDB', 'NEW', 'fw_bidi');
      }
      if (f.runner) {
        add('    │   └── scripts/sweep_vdd.py       # Synced via :19000 SHA-256 delta (<40ms)', 'NEW', 'runner');
      }
      if (f.fw_bidi) {
        add('    ├── artifacts/fw_a1.bin            # SHA-256 verified binary drop', 'NEW', 'fw_bidi');
      }
      add('    ├── hot_logs/chip=01/svc=*/current.jsonl', '');
      if (f.async || f.telemetry || f.visa_64) {
        add('    └── lake/chip=*/svc=*/dt=*/*.parquet  # Zero-lock DuckDB :memory: lake', 'NEW', f.async ? 'async' : (f.telemetry ? 'telemetry' : 'visa_64'));
      }
      return lines;
    }

    function renderEvoSimulator() {
      var btns = document.getElementById('vsc-evo-stage-btns');
      var kpis = document.getElementById('vsc-evo-kpis');
      var treeEl = document.getElementById('vsc-evo-diff-tree');
      var toggles = document.getElementById('vsc-evo-toggles');
      var titleEl = document.getElementById('vsc-evo-tree-title');
      var fbox = document.getElementById('vsc-evo-formula-box');
      if (!btns || !kpis || !treeEl || !toggles) return;

      btns.innerHTML = EVO_STAGES.map(function(st, i) {
        return '<button type="button" class="vsc-code-pill" aria-selected="' + (i === evoState.stageIdx) + '" onclick="setEvoStage(' + i + ')">' + esc(st.short) + '</button>';
      }).join('');

      toggles.innerHTML = EVO_FEATURES.map(function(ft) {
        var chk = evoState.flags[ft.key] ? ' checked' : '';
        return '<label class="vsc-toggle-lbl"><input type="checkbox"' + chk + ' onchange="toggleEvoFlag(\'' + ft.key + '\')"><span>' + esc(ft.label) + '</span></label>';
      }).join('');

      var lines = buildEvoLines();
      var pluginCount = 1 + (evoState.flags.sync ? 1 : 0) + (evoState.flags.async ? 1 : 0) +
                        (evoState.flags.telemetry ? 1 : 0) + (evoState.flags.fw_bidi ? 2 : 0);
      var opt3Count = (evoState.flags.new_proto ? 1 : 0) + (evoState.flags.visa_64 ? 1 : 0);
      var chips = evoState.flags.visa_64 ? 64 : 1;
      var newCount = lines.filter(function(l) { return l.tag === 'NEW'; }).length;

      kpis.innerHTML =
        '<div class="vsc-evo-kpi"><div class="vsc-evo-kpi-lbl">Active Plugins / Svcs</div><div class="vsc-evo-kpi-val">' + (pluginCount + opt3Count + (evoState.flags.runner ? 1 : 0)) + '</div></div>' +
        '<div class="vsc-evo-kpi"><div class="vsc-evo-kpi-lbl">Bench-GW Files Edited</div><div class="vsc-evo-kpi-val ok">0 (NEVER)</div></div>' +
        '<div class="vsc-evo-kpi"><div class="vsc-evo-kpi-lbl">VS Code Files Edited</div><div class="vsc-evo-kpi-val ok">0 (REFLECTION)</div></div>' +
        '<div class="vsc-evo-kpi"><div class="vsc-evo-kpi-lbl">External Firewall Ports</div><div class="vsc-evo-kpi-val ok">1 (:19000)</div></div>' +
        '<div class="vsc-evo-kpi"><div class="vsc-evo-kpi-lbl">Chips Supported</div><div class="vsc-evo-kpi-val">' + chips + '</div></div>';

      if (titleEl) {
        titleEl.textContent = EVO_STAGES[evoState.stageIdx].short + (newCount ? (' · +' + newCount + ' highlighted') : '');
      }

      treeEl.innerHTML = lines.map(function(l) {
        var badge = l.tag ? '<span class="vsc-diff-tag ' + l.tag.toLowerCase() + '">' + (l.tag === 'NEW' ? '+ NEW' : '~ MOD') + '</span>' : '';
        return '<div class="vsc-diff-line ' + l.cls + '"><span>' + esc(l.text) + '</span>' + badge + '</div>';
      }).join('');

      if (fbox) {
        fbox.innerHTML = '<strong>Growth Formula Proof:</strong> <code>Total_External_Ports = 1 (:19000)</code> · ' +
          '<code>Bench_GW_Recompiles = 0</code> · <code>OS_Processes = 3_Binaries + 1_BenchGW + ' + chips + '_HAL + ' + opt3Count + '_OptProc3</code>';
      }
    }

    function copyEvoDiffTree() {
      var txt = buildEvoLines().map(function(l) { return l.text; }).join('\n');
      var btn = document.getElementById('vsc-copy-evo-tree');
      function done() { if (btn) { btn.textContent = 'Copied!'; setTimeout(function() { btn.textContent = 'Copy Tree'; }, 1400); } }
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(txt).then(done).catch(function() { fallbackCopy(txt); done(); });
      } else { fallbackCopy(txt); done(); }
    }

    (function initEvoSimulator() {
      var origResolve = window.resolveCodeKeyForCase;
      if (typeof origResolve === 'function') {
        window.resolveCodeKeyForCase = function(item) {
          if (item && item.id === 'ref-evolution') return 'seq-q-status';
          return origResolve.apply(this, arguments);
        };
      }
      renderEvoSimulator();
    })();
"""

last_script_end = html.rfind("</script>")
assert last_script_end != -1
html = html[:last_script_end] + EVO_JS + "\n  " + html[last_script_end:]

with open(SRC, "w", encoding="utf-8") as f:
    f.write(html)

print(f"SUCCESS: Added Interactive Source File-Structure Evolution & Formula Simulator (Stage 0 -> Stage 7) -> {SRC} ({len(html)} bytes)")
