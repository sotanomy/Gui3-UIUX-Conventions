#!/usr/bin/env python3
"""
Enhance EVO · File Structure Evolution & Formula from S0->S7 to S0->S10
with 3 Architecture Modes (Optimal 1-Port Bench-GW, Per-Chip Chip-GW, Offline --sim CI),
10 mix-and-match toggles, and strict Modular Directory-Per-Service conventions
(splitting schema.py / handlers.py / hal_ops.py / tests instead of long single files).
"""
import shutil

SRC = "dist/chip_gw_mesh_architecture.html"
PREV = "dist/.chip_gw_mesh_architecture.html.tmp"

shutil.copy2(SRC, PREV)

with open(SRC, "r", encoding="utf-8") as f:
    html = f.read()

# 1. Update section title & add Architecture Mode Selector pills inside #file-evolution-section
old_evo_head = '<h2 style="font-size:16.5px;margin:0">Progressive Source File Structure: Minimal (1 Status API) → Full Multi-Service Bench</h2>'
new_evo_head = '<h2 style="font-size:16.5px;margin:0">Modular Directory Evolution (S0→S10): Minimal 1-API → Full 64-Chip Multi-Proto Bench</h2>'
assert old_evo_head in html, "old_evo_head not found"
html = html.replace(old_evo_head, new_evo_head, 1)

# Insert Architecture Mode switcher right before <!-- Stage Preset Stepper (0 -> 7) -->
stage_anchor = '      <!-- Stage Preset Stepper (0 -> 7) -->'
assert stage_anchor in html, "stage_anchor not found"
MODE_BAR_HTML = """      <!-- Architecture Deployment Mode Selector (100% aligned with L0-L18) -->
      <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap;padding:7px 10px;margin-bottom:8px;border:1px solid var(--vsc-border);border-radius:6px;background:var(--vsc-sidebar-bg)">
        <div style="display:flex;align-items:center;gap:6px;flex-wrap:wrap" id="vsc-evo-mode-btns">
          <span class="mono" style="font-size:10.5px;font-weight:700;color:var(--vsc-muted)">ARCH MODE:</span>
          <button type="button" class="vsc-code-pill" aria-selected="true" onclick="setEvoArchMode('optimal')">Optimal 1-Port Bench-GW (:19000 · L18)</button>
          <button type="button" class="vsc-code-pill" aria-selected="false" onclick="setEvoArchMode('perchip')">Per-Chip Chip-GW (:19001–19064 · L0–L17)</button>
          <button type="button" class="vsc-code-pill" aria-selected="false" onclick="setEvoArchMode('sim')">Offline --sim CI Twin (0 Hardware)</button>
        </div>
        <span class="mono" style="font-size:10.5px;color:#16825d">Rule: New directory per service (&lt;200 LOC/file), never giant monoliths</span>
      </div>
"""
html = html.replace(stage_anchor, MODE_BAR_HTML + "\n" + stage_anchor, 1)

# Update Formula Table rows to reflect Modular Directory-Per-Service convention
old_tbl_row1 = "<code>state/workspaces/&lt;chip&gt;/plugins/&lt;svc&gt;.py</code>"
new_tbl_row1 = "<code>state/workspaces/&lt;chip&gt;/plugins/&lt;svc&gt;/</code><br><span style=\"color:var(--vsc-muted)\">├── schema.py · handlers.py · hal_ops.py · test_&lt;svc&gt;.py</span>"
assert old_tbl_row1 in html, "old_tbl_row1 not found"
html = html.replace(old_tbl_row1, new_tbl_row1, 1)

old_tbl_row2 = "<code>state/workspaces/&lt;chip&gt;/scripts/&lt;name&gt;.py</code>"
new_tbl_row2 = "<code>state/workspaces/&lt;chip&gt;/scripts/&lt;task&gt;/</code><br><span style=\"color:var(--vsc-muted)\">├── run.py · params.yaml</span>"
assert old_tbl_row2 in html, "old_tbl_row2 not found"
html = html.replace(old_tbl_row2, new_tbl_row2, 1)

old_tbl_row3 = "<code>services/&lt;svc&gt;/{proto/&lt;svc&gt;_v1.proto, main.py}</code>"
new_tbl_row3 = "<code>services/&lt;svc&gt;_v{1,2}/</code><br><span style=\"color:var(--vsc-muted)\">├── proto/ · descriptor/.pb · src/ · app/ · tests/</span>"
assert old_tbl_row3 in html, "old_tbl_row3 not found"
html = html.replace(old_tbl_row3, new_tbl_row3, 1)

# Update Explorer title from (S0->S7) to (S0->S10)
html = html.replace("title: 'File Structure Evolution & Formula (S0→S7)'", "title: 'Modular Directory Evolution & Formula (S0→S10)'")

# 2. Override EVO_FEATURES, EVO_STAGES, evoState, buildEvoLines(), renderEvoSimulator() with S0->S10 modular directory engine
ENHANCED_EVO_JS = r"""
    /* =====================================================================
       ENHANCED S0->S10 MODULAR DIRECTORY EVOLUTION & 3-MODE FORMULA ENGINE
       ===================================================================== */
    EVO_FEATURES = [
      { key: 'sync',      label: '+ S1 · Sync RPC (plugins/reg_map/)',           stage: 1 },
      { key: 'async',     label: '+ S2 · Async Task (plugins/bert_sweep/)',      stage: 2 },
      { key: 'telemetry', label: '+ S3 · 100 Hz Telemetry (plugins/power_seq/)', stage: 3 },
      { key: 'runner',    label: '+ S4 · Remote Scripts (services/api_runner/)', stage: 4 },
      { key: 'fw_bidi',   label: '+ S5 · FW Flash & UART Bidi (2 dirs)',         stage: 5 },
      { key: 'new_proto', label: '+ S6 · New .proto v1 (services/serdes_v1/)',   stage: 6 },
      { key: 'proto_v2',  label: '+ S7 · Canary .proto v2 (services/serdes_v2/)',stage: 7 },
      { key: 'visa',      label: '+ S8 · Shared VISA SCPI (services/visa_inst/)',stage: 8 },
      { key: 'scale_64',  label: '+ S9 · 64 Chips + Alerts & DuckDB Views',      stage: 9 },
      { key: 'ci_chaos',  label: '+ S10 · E2E Chaos Tests + buf breaking CI',    stage: 10 }
    ];

    EVO_STAGES = [
      { id: 0,  short: 'S0 · Minimal (1 Status Dir)',   flags: [] },
      { id: 1,  short: 'S1 · + reg_map/',               flags: ['sync'] },
      { id: 2,  short: 'S2 · + bert_sweep/',            flags: ['sync', 'async'] },
      { id: 3,  short: 'S3 · + power_seq/',             flags: ['sync', 'async', 'telemetry'] },
      { id: 4,  short: 'S4 · + api_runner/',            flags: ['sync', 'async', 'telemetry', 'runner'] },
      { id: 5,  short: 'S5 · + fw_flash & console/',    flags: ['sync', 'async', 'telemetry', 'runner', 'fw_bidi'] },
      { id: 6,  short: 'S6 · + serdes_v1/ (.proto)',    flags: ['sync', 'async', 'telemetry', 'runner', 'fw_bidi', 'new_proto'] },
      { id: 7,  short: 'S7 · + serdes_v2/ (Canary)',    flags: ['sync', 'async', 'telemetry', 'runner', 'fw_bidi', 'new_proto', 'proto_v2'] },
      { id: 8,  short: 'S8 · + visa_inst/ (Opt 3B)',    flags: ['sync', 'async', 'telemetry', 'runner', 'fw_bidi', 'new_proto', 'proto_v2', 'visa'] },
      { id: 9,  short: 'S9 · + 64 Chips & Alerts',      flags: ['sync', 'async', 'telemetry', 'runner', 'fw_bidi', 'new_proto', 'proto_v2', 'visa', 'scale_64'] },
      { id: 10, short: 'S10 · Full + CI & Chaos',       flags: ['sync', 'async', 'telemetry', 'runner', 'fw_bidi', 'new_proto', 'proto_v2', 'visa', 'scale_64', 'ci_chaos'] }
    ];

    evoState.archMode = 'optimal'; // 'optimal' | 'perchip' | 'sim'

    function setEvoArchMode(mode) {
      evoState.archMode = mode;
      var btns = document.querySelectorAll('#vsc-evo-mode-btns button');
      var order = ['optimal', 'perchip', 'sim'];
      btns.forEach(function(b, idx) { b.setAttribute('aria-selected', String(order[idx] === mode)); });
      renderEvoSimulator();
    }

    buildEvoLines = function() {
      var f = evoState.flags;
      var mode = evoState.archMode || 'optimal';
      var justAdded = function(k) { return evoState.lastAddedKeys.indexOf(k) !== -1; };
      var hasOpt3 = !!(f.new_proto || f.proto_v2 || f.visa);
      var lines = [];

      function add(text, tag, ownerKey) {
        var cls = '';
        if (tag === 'NEW' && (!ownerKey || justAdded(ownerKey))) cls = 'is-new';
        else if (tag === 'MOD' && (!ownerKey || justAdded(ownerKey))) cls = 'is-mod';
        lines.push({ text: text, cls: cls, tag: cls ? tag : '' });
      }

      add('bench-host/', '');
      add('├── bundle/                                  # Immutable release (NEVER edited for plugins)', '');
      add('│   ├── bin/                               # ' + (mode === 'perchip' ? '4 binaries (+syncthing :22000)' : '3 Apache-2.0 binaries only'), '');
      add('│   │   ├── process-compose · nats-server · jaeger' + (mode === 'perchip' ? ' · syncthing' : ''), '');
      add('│   ├── config/', '');
      add('│   │   ├── process-compose.yaml           # Core boot DAG (' + (mode === 'optimal' ? '1 Bench-GW :19000' : (mode === 'perchip' ? 'Per-chip GW :19001+' : '--sim VirtualSiliconHal')) + ')', '');
      add('│   │   ├── nats.conf                      # ACC_CHIP_01' + (f.scale_64 ? '..64' : ''), f.scale_64 ? 'MOD' : '', 'scale_64');
      if (f.scale_64) {
        add('│   │   ├── chips/                         # Per-chip probe & rail manifests (modular!)', 'NEW', 'scale_64');
        add('│   │   │   └── chip01.yaml .. chip64.yaml', 'NEW', 'scale_64');
      }
      if (hasOpt3 || f.scale_64) {
        add('│   │   └── process-compose.override.yaml  # Opt Proc 3 / extra HAL entries only', 'MOD', f.scale_64 ? 'scale_64' : (f.visa ? 'visa' : (f.proto_v2 ? 'proto_v2' : 'new_proto')));
      }
      add('│   ├── proto/chip_gw_v1.proto             # Frozen 4-shape envelope (0 recompiles)', '');
      add('│   ├── sdk/                               # Shared modular Python SDK', '');
      add('│   │   └── chip_service_app.py · hal_client.py · lake_writer.py · trace_carrier.py', '');
      add('│   └── services/', '');
      add('│       ├── ' + (mode === 'optimal' ? 'bench_gw/                      # 1 stateless Dual-Mode GW (:19000)' : 'chip_gw/                       # Dual-Mode GW (:19001–19064)'), '');
      add('│       │   └── main.py · bulkhead.py · proto_passthrough.py · reflection_pool.py' + (mode === 'optimal' ? ' · delta_sync.py' : ''), '');
      add('│       ├── hal_arbiter/                   # Proc 2: Single-Probe P0..P3 + ThreadPool(1)', '');
      add('│       │   └── main.py · priority_queue.py · watchdog_p0.py · ' + (mode === 'sim' ? 'virtual_silicon_hal.py (--sim)' : 'drivers/ftdi_mpsse.py'), '');
      if (f.runner) {
        add('│       └── api_runner/                    # Modular remote script execution service', 'NEW', 'runner');
        add('│           └── main.py · sha256_barrier.py · sandbox_exec.py', 'NEW', 'runner');
      }
      if (hasOpt3) {
        add('├── services/                              # Opt Proc 3 isolated service directories (0 ports)', '');
        if (f.new_proto) {
          add('│   ├── serdes_v1/                         # Brand-new .proto v1 (0 GW / VS Code rebuild)', 'NEW', 'new_proto');
          add('│   │   ├── proto/serdes_v1.proto          # Owned 100% by serdes team', 'NEW', 'new_proto');
          add('│   │   ├── descriptor/serdes_v1.pb        # Served via $SRV.INFO (restart-safe)', 'NEW', 'new_proto');
          add('│   │   ├── src/lib.rs · Cargo.toml        # Native crash/GIL isolation', 'NEW', 'new_proto');
          add('│   │   └── app/main.py · tests/test_v1.py', 'NEW', 'new_proto');
        }
        if (f.proto_v2) {
          add('│   ├── serdes_v2/                         # Side-by-side v2 canary on SAME :19000 port!', 'NEW', 'proto_v2');
          add('│   │   ├── proto/serdes_v2.proto · descriptor/serdes_v2.pb', 'NEW', 'proto_v2');
          add('│   │   └── app/main.py · tests/test_v2.py', 'NEW', 'proto_v2');
        }
        if (f.visa) {
          add('│   └── visa_inst/                         # Opt Proc 3B shared host VISA SCPI pool', 'NEW', 'visa');
          add('│       ├── config/instruments.yaml        # Static SCPI addresses & limits', 'NEW', 'visa');
          add('│       └── drivers/scpi_pool.py · app/main.py', 'NEW', 'visa');
        }
      }
      if (f.scale_64) {
        add('├── dashboards/alerts/                     # Shared DuckDB views & thermal alerts', 'NEW', 'scale_64');
        add('│   └── duckdb_views.sql · thermal_rules.yaml', 'NEW', 'scale_64');
      }
      if (f.ci_chaos) {
        add('├── ci/                                    # Contract & schema breaking-change gates', 'NEW', 'ci_chaos');
        add('│   └── buf.yaml · verify_ports.py · smoke_sim.py', 'NEW', 'ci_chaos');
        add('├── tests/e2e/                             # Reliability & chaos verification suite', 'NEW', 'ci_chaos');
        add('│   └── test_bulkheads.py · test_proto_conflict.py · test_hal_watchdog.py · test_duckdb_zero_lock.py', 'NEW', 'ci_chaos');
      }
      add('└── state/                                 # External mutable runtime dir (survives upgrades)', '');
      add('    ├── creds/chip01.creds' + (f.scale_64 ? ' .. chip64.creds' : ''), f.scale_64 ? 'MOD' : '', 'scale_64');
      add('    ├── workspaces/chip01/', '');
      add('    │   ├── plugins/                       # Each plugin = clean modular package dir!', '');
      add('    │   │   ├── status/                    # [S0 Minimal] 1 API: status.get (10ms TTL)', evoState.stageIdx === 0 && !evoState.lastAddedKeys.length ? 'NEW' : '', '');
      add('    │   │   │   └── __init__.py · schema.py · handlers.py', evoState.stageIdx === 0 && !evoState.lastAddedKeys.length ? 'NEW' : '', '');
      if (f.sync) {
        add('    │   │   ├── reg_map/                   # Sync unary RPC package', 'NEW', 'sync');
        add('    │   │   │   └── schema.py · handlers.py · svd_map.yaml · test_reg_map.py', 'NEW', 'sync');
      }
      if (f.async) {
        add('    │   │   ├── bert_sweep/                # Async job + <=2ms P3 micro-chunker', 'NEW', 'async');
        add('    │   │   │   └── schema.py · job_fsm.py · chunker.py · test_bert.py', 'NEW', 'async');
      }
      if (f.telemetry) {
        add('    │   │   ├── power_seq/                 # P1 rail ramp + 100Hz pub/sub', 'NEW', 'telemetry');
        add('    │   │   │   └── rails.yaml · sequencer.py · telemetry_pub.py', 'NEW', 'telemetry');
      }
      if (f.fw_bidi) {
        add('    │   │   ├── fw_flash/                  # Chunked UploadFirmware -> 4KB HAL pages', 'NEW', 'fw_bidi');
        add('    │   │   │   └── uploader.py · spi_pager.py · crc.py', 'NEW', 'fw_bidi');
        add('    │   │   └── console_bidi/              # Full-duplex OpenBidiStream UART/GDB', 'NEW', 'fw_bidi');
        add('    │   │       └── uart_bridge.py · gdb_tunnel.py', 'NEW', 'fw_bidi');
      }
      if (f.runner) {
        add('    │   └── scripts/vdd_sweep/             # User validation script package', 'NEW', 'runner');
        add('    │       └── run.py · params.yaml', 'NEW', 'runner');
      }
      if (f.fw_bidi) {
        add('    ├── artifacts/fw_a1.bin                # Atomic os.replace() verified binaries', 'NEW', 'fw_bidi');
      }
      add('    ├── hot_logs/chip=01/svc=*/current.jsonl', '');
      if (f.async || f.telemetry || f.scale_64) {
        add('    └── lake/chip=*/svc=*/dt=*/*.parquet   # Zero-lock DuckDB :memory: lake', 'NEW', f.async ? 'async' : (f.telemetry ? 'telemetry' : 'scale_64'));
      }
      return lines;
    };

    renderEvoSimulator = function() {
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
      var mode = evoState.archMode || 'optimal';
      var dirCount = 3 + (evoState.flags.sync ? 1 : 0) + (evoState.flags.async ? 1 : 0) +
                     (evoState.flags.telemetry ? 1 : 0) + (evoState.flags.runner ? 2 : 0) +
                     (evoState.flags.fw_bidi ? 2 : 0) + (evoState.flags.new_proto ? 1 : 0) +
                     (evoState.flags.proto_v2 ? 1 : 0) + (evoState.flags.visa ? 1 : 0) +
                     (evoState.flags.scale_64 ? 2 : 0) + (evoState.flags.ci_chaos ? 2 : 0);
      var opt3Count = (evoState.flags.new_proto ? 1 : 0) + (evoState.flags.proto_v2 ? 1 : 0) + (evoState.flags.visa ? 1 : 0);
      var chips = evoState.flags.scale_64 ? 64 : 1;
      var extPorts = (mode === 'perchip') ? (chips + ' (:19001–190' + (chips < 10 ? '0' + chips : chips) + ')') : '1 (:19000)';
      var gwCount = (mode === 'perchip') ? chips : 1;
      var binCount = (mode === 'perchip') ? 4 : 3;
      var newCount = lines.filter(function(l) { return l.tag === 'NEW'; }).length;

      kpis.innerHTML =
        '<div class="vsc-evo-kpi"><div class="vsc-evo-kpi-lbl">Modular Service Dirs</div><div class="vsc-evo-kpi-val">' + dirCount + ' dirs</div></div>' +
        '<div class="vsc-evo-kpi"><div class="vsc-evo-kpi-lbl">GW Files Edited</div><div class="vsc-evo-kpi-val ok">0 (NEVER)</div></div>' +
        '<div class="vsc-evo-kpi"><div class="vsc-evo-kpi-lbl">VS Code Files Edited</div><div class="vsc-evo-kpi-val ok">0 (REFLECTION)</div></div>' +
        '<div class="vsc-evo-kpi"><div class="vsc-evo-kpi-lbl">External Ports</div><div class="vsc-evo-kpi-val ok">' + extPorts + '</div></div>' +
        '<div class="vsc-evo-kpi"><div class="vsc-evo-kpi-lbl">Static Binaries</div><div class="vsc-evo-kpi-val">' + binCount + '</div></div>';

      if (titleEl) {
        titleEl.textContent = EVO_STAGES[evoState.stageIdx].short + (newCount ? (' · +' + newCount + ' highlighted') : '');
      }

      treeEl.innerHTML = lines.map(function(l) {
        var badge = l.tag ? '<span class="vsc-diff-tag ' + l.tag.toLowerCase() + '">' + (l.tag === 'NEW' ? '+ NEW' : '~ MOD') + '</span>' : '';
        return '<div class="vsc-diff-line ' + l.cls + '"><span>' + esc(l.text) + '</span>' + badge + '</div>';
      }).join('');

      if (fbox) {
        fbox.innerHTML = '<strong>Growth Formula (' + mode.toUpperCase() + '):</strong> ' +
          '<code>GW_Recompiles = 0</code> · <code>VSCode_Rebuilds = 0</code> · ' +
          '<code>OS_Procs = ' + binCount + '_Bins + ' + gwCount + '_GW + ' + (mode === 'sim' ? '1_SimHAL' : (chips + '_HAL')) + ' + ' + opt3Count + '_Opt3</code>';
      }
    };

    renderEvoSimulator();
"""

last_script_end = html.rfind("</script>")
assert last_script_end != -1
html = html[:last_script_end] + ENHANCED_EVO_JS + "\n  " + html[last_script_end:]

with open(SRC, "w", encoding="utf-8") as f:
    f.write(html)

print(f"SUCCESS: Enhanced EVO to S0->S10 Modular Directory Evolution with 3 Architecture Modes -> {SRC} ({len(html)} bytes)")
