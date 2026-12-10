#!/usr/bin/env python3
"""
Upgrade L2 into a 10-Case Interactive Sequence Diagram Studio (5 Service/Process
Setup Sequences + 5 Runtime & Failure Containment Sequences) and register all 10
sequences in the vscode.dev Explorer Tree & Command Palette.
"""
import os
import shutil

SRC = "dist/chip_gw_mesh_architecture.html"
PREV = "dist/.chip_gw_mesh_architecture.html.tmp"

shutil.copy2(SRC, PREV)

with open(SRC, "r", encoding="utf-8") as f:
    html = f.read()

# 1. Locate renderSequenceSvg() and its end (just before "// L3: Architecture Delta Diff SVG" or next function)
fn_start = html.find("function renderSequenceSvg() {")
assert fn_start != -1, "Could not find renderSequenceSvg()"
next_fn = html.find("function renderDeltaDiffSvg()", fn_start)
if next_fn == -1:
    next_fn = html.find("function selectSeqStep(", fn_start)
assert next_fn != -1, "Could not find end of renderSequenceSvg()"

# Find the comment line right before next_fn if present
fn_end = html.rfind("\n", fn_start, next_fn)
assert fn_end != -1

NEW_SEQUENCE_ENGINE = r"""function renderSequenceSvg() {
      var dark = (state.theme === 'dark');
      var ink = dark ? '#f8fafc' : '#141413';
      var muted = dark ? '#94a3b8' : '#6b665e';
      var cardBg = dark ? '#0f172a' : '#ffffff';
      var borderCol = dark ? '#334155' : '#e2e0d8';

      var catalog = window.SEQUENCE_CATALOG || [];
      var activeId = state.seqCaseId || 'seq-boot-dag';
      var seq = catalog.find(function(c) { return c.id === activeId; }) || catalog[0];
      if (!seq) return '';

      var steps = seq.steps || [];
      var selIdx = Math.min(state.seqSelectedIdx || 0, Math.max(0, steps.length - 1));
      var actors = seq.actors || [];
      var W = 1160;
      var padX = 86;
      var stepSpacing = 40;
      var topY = 98;
      var lifelineEnd = topY + steps.length * stepSpacing + 14;
      var H = lifelineEnd + 74;
      var colSpan = actors.length > 1 ? (W - padX * 2) / (actors.length - 1) : 0;
      var xs = actors.map(function(_, i) { return Math.round(padX + i * colSpan); });

      // Selector toolbar rendered right above the SVG inside #svg-stage-container
      var catFilter = state.seqFilter || 'all';
      var bar = [];
      bar.push('<div style="display:flex;flex-direction:column;gap:8px;padding:10px 12px;border-bottom:1px solid ' + borderCol + ';background:' + (dark ? '#111827' : '#faf9f5') + '">');
      bar.push('<div style="display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap">');
      bar.push('<div style="display:flex;align-items:center;gap:6px;flex-wrap:wrap">');
      bar.push('<span class="pill-tag mono">' + esc(seq.category === 'setup' ? 'PROCESS / SERVICE SETUP' : 'RUNTIME / FAILURE FLOW') + '</span>');
      bar.push('<strong style="font-size:13.5px;color:' + ink + '">' + esc(seq.title) + '</strong>');
      bar.push('</div>');
      bar.push('<div style="display:flex;align-items:center;gap:4px;flex-wrap:wrap">');
      [['all', 'All (10)'], ['setup', 'Setup & Boot (5)'], ['runtime', 'Runtime & Faults (5)']].forEach(function(pair) {
        var active = (catFilter === pair[0]);
        bar.push('<button type="button" class="btn mono" style="padding:3px 8px;font-size:11px;' + (active ? 'background:var(--accent-primary);color:#fff;border-color:var(--accent-primary)' : '') + '" onclick="setSeqFilter(\'' + pair[0] + '\')">' + pair[1] + '</button>');
      });
      bar.push('<button type="button" class="btn mono" style="padding:3px 8px;font-size:11px" onclick="stepSeqArrow(-1)">◀ Step</button>');
      bar.push('<button type="button" class="btn mono" style="padding:3px 8px;font-size:11px" onclick="stepSeqArrow(1)">Step ▶</button>');
      bar.push('</div></div>');

      bar.push('<div style="display:flex;gap:5px;flex-wrap:wrap">');
      catalog.forEach(function(item) {
        if (catFilter !== 'all' && item.category !== catFilter) return;
        var isCur = (item.id === seq.id);
        var tagCol = item.category === 'setup' ? '#0969da' : '#059669';
        bar.push('<button type="button" class="btn mono" style="padding:3px 8px;font-size:11px;' +
          (isCur ? ('background:' + tagCol + ';color:#fff;border-color:' + tagCol) : '') +
          '" onclick="selectSeqCase(\'' + item.id + '\')">' + esc(item.shortTitle) + '</button>');
      });
      bar.push('</div></div>');

      var out = [bar.join('')];
      out.push('<svg id="active-arch-svg" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ' + W + ' ' + H + '">');
      out.push('<defs>');
      out.push('<marker id="sq-prim" viewBox="0 0 10 10" refX="8.5" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0 1.2 L9 5 L0 8.8 Z" fill="#059669"/></marker>');
      out.push('<marker id="sq-ctrl" viewBox="0 0 10 10" refX="8.5" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0 1.2 L9 5 L0 8.8 Z" fill="#d97706"/></marker>');
      out.push('<marker id="sq-obs" viewBox="0 0 10 10" refX="8.5" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0 1.2 L9 5 L0 8.8 Z" fill="#7c3aed"/></marker>');
      out.push('<marker id="sq-err" viewBox="0 0 10 10" refX="8.5" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0 1.2 L9 5 L0 8.8 Z" fill="#dc2626"/></marker>');
      out.push('<marker id="sq-setup" viewBox="0 0 10 10" refX="8.5" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0 1.2 L9 5 L0 8.8 Z" fill="#0284c7"/></marker>');
      out.push('</defs>');

      // Actors & lifelines
      actors.forEach(function(a, idx) {
        var cx = xs[idx];
        var roleKey = (a.node && COMPONENTS[a.node]) ? COMPONENTS[a.node].role : (a.role || 'service');
        var rc = roleColors(roleKey);
        var boxW = Math.min(156, Math.max(122, Math.floor(colSpan - 14)));
        out.push('<line x1="' + cx + '" y1="66" x2="' + cx + '" y2="' + lifelineEnd + '" stroke="' + muted + '" stroke-dasharray="4 4" stroke-width="1.2"/>');
        var clickAttr = (a.node && COMPONENTS[a.node]) ? (' style="cursor:pointer" onclick="focusNode(\'' + a.node + '\')"') : '';
        out.push('<g' + clickAttr + '>');
        out.push('<rect x="' + Math.round(cx - boxW / 2) + '" y="14" width="' + boxW + '" height="48" rx="8" fill="' + rc.fill + '" stroke="' + rc.stroke + '" stroke-width="1.8"/>');
        out.push('<text x="' + cx + '" y="34" text-anchor="middle" font-family="Inter, sans-serif" font-size="11.2" font-weight="700" fill="' + rc.ink + '">' + esc(a.label) + '</text>');
        out.push('<text x="' + cx + '" y="50" text-anchor="middle" font-family="JetBrains Mono, monospace" font-size="9.0" fill="' + muted + '">' + esc(a.sub) + '</text>');
        out.push('</g>');
      });

      // Sequence arrows (including self-loops when from === to)
      steps.forEach(function(st, i) {
        var y = topY + i * stepSpacing;
        var x1 = xs[st.from], x2 = xs[st.to];
        var isSel = (selIdx === i);
        var col = st.style === 'primary' ? '#059669'
                : (st.style === 'setup' ? '#0284c7'
                : (st.style === 'ctrl' ? '#d97706'
                : (st.style === 'obs' ? '#7c3aed'
                : (st.style === 'err' ? '#dc2626' : (dark ? '#cbd5e1' : '#334155')))));
        var mk = st.style === 'primary' ? 'url(#sq-prim)'
               : (st.style === 'setup' ? 'url(#sq-setup)'
               : (st.style === 'obs' ? 'url(#sq-obs)'
               : (st.style === 'err' ? 'url(#sq-err)' : 'url(#sq-ctrl)')));
        var dash = (st.style === 'ctrl' || st.style === 'obs') ? 'stroke-dasharray="5 3"' : '';
        if (isSel) {
          out.push('<rect x="14" y="' + (y - 19) + '" width="' + (W - 28) + '" height="35" rx="7" fill="' + (dark ? 'rgba(56,189,248,0.13)' : 'rgba(9,105,218,0.08)') + '"/>');
        }
        out.push('<g style="cursor:pointer" onclick="selectSeqStep(' + i + ')">');
        var labelTxt = st.n + ' · ' + st.label;
        var lw = Math.min(460, Math.max(170, Math.round(labelTxt.length * 5.8 + 26)));

        if (st.from === st.to) {
          // Self-loop arrow
          var dir = (st.from >= actors.length - 1) ? -1 : 1;
          var lx = x1 + dir * 34;
          out.push('<path d="M' + x1 + ' ' + (y - 6) + ' L' + lx + ' ' + (y - 6) + ' L' + lx + ' ' + (y + 9) + ' L' + (x1 + dir * 4) + ' ' + (y + 9) + '" fill="none" stroke="' + col + '" stroke-width="' + (isSel ? '2.4' : '1.8') + '" ' + dash + ' marker-end="' + mk + '"/>');
          var pillX = (dir > 0) ? (lx + 6) : (lx - lw - 6);
          pillX = Math.max(18, Math.min(W - lw - 18, pillX));
          out.push('<rect x="' + pillX + '" y="' + (y - 12) + '" width="' + lw + '" height="18" rx="5" fill="' + cardBg + '" stroke="' + col + '" stroke-width="1"/>');
          out.push('<text x="' + Math.round(pillX + lw / 2) + '" y="' + (y + 0.5) + '" text-anchor="middle" font-family="JetBrains Mono, monospace" font-size="9.1" font-weight="600" fill="' + ink + '">' + esc(labelTxt) + '</text>');
        } else {
          out.push('<line x1="' + x1 + '" y1="' + y + '" x2="' + x2 + '" y2="' + y + '" stroke="' + col + '" stroke-width="' + (isSel ? '2.5' : '1.8') + '" ' + dash + ' marker-end="' + mk + '"/>');
          var mid = Math.round((x1 + x2) / 2);
          var pillX2 = Math.max(18, Math.min(W - lw - 18, Math.round(mid - lw / 2)));
          out.push('<rect x="' + pillX2 + '" y="' + (y - 16) + '" width="' + lw + '" height="18" rx="5" fill="' + cardBg + '" stroke="' + col + '" stroke-width="1"/>');
          out.push('<text x="' + Math.round(pillX2 + lw / 2) + '" y="' + (y - 3.5) + '" text-anchor="middle" font-family="JetBrains Mono, monospace" font-size="9.1" font-weight="600" fill="' + ink + '">' + esc(labelTxt) + '</text>');
        }
        out.push('</g>');
      });

      // Selected step detail footer banner
      var cur = steps[selIdx] || steps[0];
      var footY = lifelineEnd + 10;
      out.push('<rect x="18" y="' + footY + '" width="' + (W - 36) + '" height="54" rx="8" fill="' + cardBg + '" stroke="' + borderCol + '" stroke-width="1.3"/>');
      out.push('<text x="32" y="' + (footY + 20) + '" font-family="JetBrains Mono, monospace" font-size="10.5" font-weight="700" fill="' + (dark ? '#38bdf8' : '#0969da') + '">STEP ' + esc(cur.n) + ' / ' + steps.length + ' · ' + esc(cur.label) + '</text>');
      out.push('<text x="32" y="' + (footY + 40) + '" font-family="Inter, sans-serif" font-size="11.2" fill="' + ink + '">' + esc(cur.detail) + '</text>');
      out.push('</svg>');
      return out.join('');
    }
"""

html = html[:fn_start] + NEW_SEQUENCE_ENGINE + html[fn_end:]

# 2. Define the 10-Case SEQUENCE_CATALOG + selector helpers right before </script> of our Workbench JS
SEQ_CATALOG_JS = r"""
    /* =====================================================================
       10-CASE INTERACTIVE SEQUENCE DIAGRAM CATALOG
       (5 Service/Process Setup Sequences + 5 Runtime & Fault Sequences)
       ===================================================================== */
    window.SEQUENCE_CATALOG = [
      {
        id: 'seq-boot-dag',
        category: 'setup',
        shortTitle: 'S1 · Host Cold Boot DAG',
        title: 'Setup 1 · Host & Bench Cold Boot DAG (process-compose → NATS → Jaeger → HAL → Chip-GW)',
        actors: [
          { label: 'process-compose', sub: 'Apache-2.0 DAG', role: 'infra' },
          { label: 'nats-server', sub: 'Host :4222', node: 'nats_host', role: 'bus' },
          { label: 'Jaeger v2', sub: 'OTLP :4317/:16686', node: 'jaeger_v2', role: 'obs' },
          { label: 'Proc 2 HAL', sub: 'Single-Probe Arbiter', node: 'svc_hal', role: 'hal' },
          { label: 'Proc 1 Chip-GW', sub: 'grpc.aio :19001', node: 'chip_gw', role: 'gateway' },
          { label: '15m Compactor', sub: 'DuckDB :memory:', role: 'obs' }
        ],
        steps: [
          { n: 1, from: 0, to: 0, style: 'setup', label: 'Load bundle/process-compose.yaml & init external state/', detail: 'Immutable bundle/ stays read-only; external mutable state/hot_logs, state/lake, and state/workspaces are verified.' },
          { n: 2, from: 0, to: 1, style: 'setup', label: 'Start nats-server (:4222, Accounts, max_connections)', detail: 'Single per-host NATS binary (<20 MB RAM) boots with strict ACC_CHIP_01..64 accounts and connection caps.' },
          { n: 3, from: 1, to: 0, style: 'ctrl', label: 'GET :8222/healthz -> 200 OK (process_healthy)', detail: 'DAG gate unlocks downstream telemetry and chip processes only after NATS is accepting client connections.' },
          { n: 4, from: 0, to: 2, style: 'obs', label: 'Start Jaeger v2.23 (Badger embedded + OTLP :4317)', detail: 'Apache-2.0 Jaeger v2 starts with TTL-bounded local Badger storage and UI on :16686.' },
          { n: 5, from: 0, to: 3, style: 'setup', label: 'Start Proc 2 HAL Arbiter (claim USB/FTDI probe)', detail: 'HAL starts before Chip-GW so hardware bus, P0..P3 queue, and Watchdog are ready prior to external RPCs.' },
          { n: 6, from: 3, to: 1, style: 'primary', label: 'Register chip01.svc.hal.* + $SRV.INFO (0 TCP ports)', detail: 'Proc 2 opens 1 outbound NATS TCP socket, subscribes to exec_batch/poll, and exposes /ready to DAG.' },
          { n: 7, from: 0, to: 4, style: 'setup', label: 'Start Proc 1 Chip-GW (:19001) after HAL process_healthy', detail: 'Chip-GW binds safe registered port :19001 (<32768), mounts frozen 4-shape envelope, and loads plugins/*.py.' },
          { n: 8, from: 4, to: 1, style: 'primary', label: 'Publish $SRV.INFO chip01 (endpoint=10.0.1.25:19001)', detail: 'Remote VS Code, CLI, and dashboards now discover Chip-GW dynamically on host NATS.' },
          { n: 9, from: 0, to: 5, style: 'obs', label: 'Arm 15-min ZSTD Parquet Compactor (closed files only)', detail: 'Compactor runs stateless :memory: DuckDB against rotated files only, enforcing 30d TTL with zero writer locks.' }
        ]
      },
      {
        id: 'seq-setup-chipgw',
        category: 'setup',
        shortTitle: 'S2 · Proc 1 Chip-GW Setup',
        title: 'Setup 2 · Proc 1 Chip-GW Bootstrap, Frozen 4-Shape Envelope & Hot-Plugin Registration',
        actors: [
          { label: 'process-compose', sub: 'Env: CHIP_ID=01', role: 'infra' },
          { label: 'Proc 1 Chip-GW', sub: 'grpc.aio :19001', node: 'chip_gw', role: 'gateway' },
          { label: 'Bulkhead & RingBuf', sub: 'Sem(16)+deque(256)', role: 'gateway' },
          { label: 'plugins/*.py', sub: 'Hot-Reload Dir', role: 'service' },
          { label: 'nats-server', sub: 'ACC_CHIP_01 :4222', node: 'nats_host', role: 'bus' },
          { label: 'VS Code Client', sub: 'Discovery Listener', node: 'client_vscode', role: 'client' }
        ],
        steps: [
          { n: 1, from: 0, to: 1, style: 'setup', label: 'Spawn Proc 1 (PORT=19001, NATS_CREDS=chip01.creds)', detail: 'Port is deterministic in safe registered band 19001–19064; zero overlap with Windows/Linux ephemeral ports.' },
          { n: 2, from: 1, to: 1, style: 'setup', label: 'Bind grpc.aio HTTP/2 + mount frozen 4-shape .proto', detail: 'Mounts ListServices, TriggerServiceApi, StreamWorkspaceJob, SubscribeEvents, Upload/Download, OpenBidiStream.' },
          { n: 3, from: 1, to: 2, style: 'ctrl', label: 'Init per-service Semaphore(16) + drop-oldest deque(256)', detail: 'Prevents any slow downstream service or slow UI subscriber from ever hanging the Chip-GW asyncio loop.' },
          { n: 4, from: 1, to: 3, style: 'setup', label: 'Watch state/workspaces/chip01/plugins/*.py', detail: 'Hot-plugin loader imports Python handlers and extracts Pydantic v2 JSON Schemas with zero GW recompile.' },
          { n: 5, from: 3, to: 1, style: 'primary', label: 'Return 12 plugin schemas + subject bindings', detail: 'Each plugin declares its NATS subject, latency class, and input/output schema for auto-generated UI forms.' },
          { n: 6, from: 1, to: 4, style: 'primary', label: 'Connect 1 NATS TCP (ACC_CHIP_01) + $SRV.INFO', detail: 'Registers Chip-GW endpoint and live plugin catalog into NATS Services discovery under per-chip isolation.' },
          { n: 7, from: 4, to: 5, style: 'ctrl', label: '$SRV.INFO broadcast -> VS Code refreshes service tree', detail: 'VS Code and CLI clients immediately see all built-in and plugin RPCs with 0 .proto rebuilds.' }
        ]
      },
      {
        id: 'seq-setup-hal',
        category: 'setup',
        shortTitle: 'S3 · Proc 2 HAL Arbiter Setup',
        title: 'Setup 3 · Proc 2 Single-Connector HAL Arbiter Init, Probe Claim & P0 Watchdog Arm',
        actors: [
          { label: 'process-compose', sub: 'HAL_MODE=hw|sim', role: 'infra' },
          { label: 'Proc 2 HAL', sub: 'SingleConnectorHal', node: 'svc_hal', role: 'hal' },
          { label: 'ThreadPool(1)', sub: 'Blocking I/O Lane', role: 'hal' },
          { label: 'FTDI / J-Link', sub: '1 Physical Probe', role: 'hal' },
          { label: 'P0 Watchdog', sub: '<1.5 ms Heartbeat', role: 'service' },
          { label: 'nats-server', sub: 'ACC_CHIP_01 :4222', node: 'nats_host', role: 'bus' }
        ],
        steps: [
          { n: 1, from: 0, to: 1, style: 'setup', label: 'Spawn Proc 2 (USB_SERIAL or --sim VirtualSiliconHal)', detail: 'Isolates blocking pyftdi/J-Link C-extension calls from Proc 1 Chip-GW so USB latency never stalls gRPC.' },
          { n: 2, from: 1, to: 2, style: 'setup', label: 'Create ThreadPoolExecutor(max_workers=1)', detail: 'Guarantees strictly serialized hardware transactions without asyncio.Lock deadlocks across coroutines.' },
          { n: 3, from: 2, to: 3, style: 'primary', label: 'Claim MPSSE SPI/I2C/JTAG interface & reset bus', detail: 'Opens exclusive handle to the single physical probe (or mounts deterministic VirtualSiliconHal in --sim mode).' },
          { n: 4, from: 3, to: 2, style: 'ctrl', label: 'Probe IDCODE + rail sense verified (OK)', detail: 'Confirms probe responsiveness before marking Proc 2 healthy in process-compose.' },
          { n: 5, from: 1, to: 1, style: 'setup', label: 'Init 4-Lane PriorityQueue (P0>P1>P2>P3) + 10ms TTL + 50ms CB', detail: 'Singleflight coalesces redundant polls; 50 ms Circuit Breaker trips NATS 504/429 on probe wedge.' },
          { n: 6, from: 1, to: 4, style: 'ctrl', label: 'Arm P0 Watchdog timer (preempts <=2ms BERT chunks)', detail: 'Watchdog runs at highest P0 priority so safety trip latency remains <1.5 ms under full bus saturation.' },
          { n: 7, from: 1, to: 5, style: 'primary', label: 'Subscribe chip01.svc.hal.{exec_batch,poll} (queue="q")', detail: '0 listening TCP ports; ready for power, reg, bert, and api-runner over NATS.' }
        ]
      },
      {
        id: 'seq-setup-service',
        category: 'setup',
        shortTitle: 'S4 · New Service (Opt Proc 3)',
        title: 'Setup 4 · Adding a New Microservice via ChipServiceApp SDK (0 Ports, 0 GW Recompile)',
        actors: [
          { label: 'Developer / YAML', sub: 'Add to process-compose', role: 'client' },
          { label: 'New Service', sub: 'Opt Proc 3 (Py/Rust)', node: 'svc_reg', role: 'service' },
          { label: 'ChipServiceApp', sub: 'Auto-Wired SDK', role: 'service' },
          { label: 'nats-server', sub: 'ACC_CHIP_01 :4222', node: 'nats_host', role: 'bus' },
          { label: 'Proc 1 Chip-GW', sub: 'Dynamic Router', node: 'chip_gw', role: 'gateway' },
          { label: 'state/hot_logs/', sub: 'Isolated JSONL', role: 'obs' }
        ],
        steps: [
          { n: 1, from: 0, to: 1, style: 'setup', label: 'Add service entry (only when C++/GIL/VISA isolation needed)', detail: 'Ponytail 2+1 rule: pure Python uses plugins/*.py in Proc 1; native/heavy workers run as Opt Proc 3.' },
          { n: 2, from: 1, to: 2, style: 'setup', label: 'app = ChipServiceApp("serdes-eye", chip="chip01")', detail: 'Developer writes only Pydantic models and domain logic; SDK handles discovery, tracing, and retries.' },
          { n: 3, from: 2, to: 5, style: 'obs', label: 'Open isolated state/hot_logs/chip=01/svc=serdes/current.jsonl', detail: 'Dedicated per-service append file ensures zero write-lock conflicts with any other chip or service.' },
          { n: 4, from: 2, to: 3, style: 'primary', label: '1 outbound NATS TCP + queue="q" + $SRV.INFO JSON Schema', detail: 'Service binds 0 listening TCP ports; NATS $SRV.INFO advertises endpoints and Pydantic JSON Schema.' },
          { n: 5, from: 3, to: 4, style: 'ctrl', label: 'Chip-GW discovers chip01.svc.serdes.* live', detail: 'Zero Chip-GW restart, zero .proto edit, zero recompile; TriggerServiceApi routes immediately.' },
          { n: 6, from: 4, to: 1, style: 'primary', label: 'First TriggerServiceApi("serdes.scan") + traceparent', detail: 'End-to-end W3C traceparent and bulkhead Semaphore(16) apply automatically on call #1.' }
        ]
      },
      {
        id: 'seq-setup-duckdb',
        category: 'setup',
        shortTitle: 'S5 · Telemetry & DuckDB Lake',
        title: 'Setup 5 · Zero-Lock Multi-Chip Telemetry & Stateless DuckDB 1.4.4 Parquet Lake',
        actors: [
          { label: 'Chip 01..64 Writers', sub: 'Proc 1/2/3 Workers', node: 'svc_pwr', role: 'service' },
          { label: 'state/hot_logs/', sub: 'Per-Svc JSONL', role: 'obs' },
          { label: 'state/lake/', sub: 'Hive Parquet UUIDs', role: 'obs' },
          { label: '15m Compactor', sub: 'ZSTD + 30d TTL', role: 'infra' },
          { label: 'DuckDB :memory:', sub: 'Unlimited Analysts', node: 'jaeger_v2', role: 'client' },
          { label: 'Jaeger v2', sub: 'OTLP :4317/:16686', node: 'jaeger_v2', role: 'obs' }
        ],
        steps: [
          { n: 1, from: 0, to: 1, style: 'obs', label: 'Append structured logs -> chip=XX/svc=YY/current.jsonl', detail: 'Each process writes only its own partition file; NO writer ever opens a shared .duckdb database file.' },
          { n: 2, from: 0, to: 2, style: 'primary', label: 'Write batch metrics -> .tmp -> atomic os.replace(UUID.parquet)', detail: 'Atomic rename guarantees readers never see half-written Parquet files even under 64-chip burn-in.' },
          { n: 3, from: 0, to: 5, style: 'obs', label: 'Batch OTLP spans (trace_id) -> Jaeger v2 :4317', detail: 'Logs and traces share exact W3C trace_id for 1-click jump from SQL error row to Jaeger flamegraph.' },
          { n: 4, from: 3, to: 1, style: 'ctrl', label: 'Every 15m: rotate closed JSONL & tiny Parquet files only', detail: 'Compactor never touches active current.jsonl; merges closed batches into ZSTD Parquet + prunes >30d.' },
          { n: 5, from: 3, to: 2, style: 'setup', label: 'Atomic write compacted_dt=YYYY-MM-DD.parquet (ZSTD)', detail: 'Keeps long-running multi-week benches fast and bounded on disk without blocking live writers.' },
          { n: 6, from: 4, to: 2, style: 'primary', label: 'duckdb.connect(":memory:") read_parquet(..., union_by_name=true)', detail: 'Unlimited concurrent analysts and notebooks query all 64 chips simultaneously with ZERO file locks.' }
        ]
      },
      {
        id: 'seq-e2e-protocol',
        category: 'runtime',
        shortTitle: 'R1 · 10-Step E2E RPC (L2)',
        title: 'Runtime 1 · End-to-End 10-Step Protocol Sequence (Discovery → gRPC → NATS → HAL → Telemetry)',
        actors: [
          { label: 'Remote Client', sub: 'VS Code / SDK', node: 'client_vscode', role: 'client' },
          { label: 'nats-server', sub: 'Host :4222', node: 'nats_host', role: 'bus' },
          { label: 'Chip-GW', sub: 'gRPC :19001', node: 'chip_gw', role: 'gateway' },
          { label: 'Power-Seq', sub: 'svc.pwr.*', node: 'svc_pwr', role: 'service' },
          { label: 'RegMap (q)', sub: 'svc.reg.*', node: 'svc_reg', role: 'service' },
          { label: 'HAL Arbiter', sub: 'P0..P3 Probe', node: 'svc_hal', role: 'hal' },
          { label: 'Jaeger+DuckDB', sub: ':4317 + SQL', node: 'jaeger_v2', role: 'obs' }
        ],
        steps: SEQUENCE_STEPS
      },
      {
        id: 'seq-remote-apirunner',
        category: 'runtime',
        shortTitle: 'R2 · Syncthing + api-runner',
        title: 'Runtime 2 · Remote Workspace Sync (Syncthing) + VS Code Triggering api-runner → HAL',
        actors: [
          { label: 'VS Code (Laptop)', sub: 'Local Editor + Ext', node: 'client_vscode', role: 'client' },
          { label: 'Syncthing', sub: 'MPL-2.0 :22000', role: 'infra' },
          { label: 'Bench Workspace', sub: 'state/workspaces/', role: 'infra' },
          { label: 'Proc 1 Chip-GW', sub: 'gRPC :19001', node: 'chip_gw', role: 'gateway' },
          { label: 'api-runner', sub: 'HalClient SDK', node: 'svc_reg', role: 'service' },
          { label: 'Proc 2 HAL', sub: 'P0..P3 Arbiter', node: 'svc_hal', role: 'hal' }
        ],
        steps: [
          { n: 1, from: 0, to: 1, style: 'ctrl', label: 'Save sweep_vdd.py (.stignore skips .venv/__pycache__)', detail: 'Developer edits Python test script locally in VS Code with full IntelliSense and zero SSH lag.' },
          { n: 2, from: 1, to: 2, style: 'setup', label: 'Delta sync over :22000/TCP+UDP -> emit SHA-256 hash', detail: 'Syncthing replicates only changed blocks into bench host state/workspaces/chip01/.' },
          { n: 3, from: 0, to: 3, style: 'primary', label: 'StreamWorkspaceJob(script="sweep_vdd.py", sha256=...)', detail: 'VS Code sends frozen-envelope gRPC call over HTTP/2 :19001 with expected SHA-256 sync barrier.' },
          { n: 4, from: 3, to: 4, style: 'primary', label: 'Verify SHA-256 match -> dispatch chip01.svc.runner.exec', detail: 'Prevents running stale code; if hash lags, waits up to 2s or returns clear sync-pending error.' },
          { n: 5, from: 4, to: 5, style: 'primary', label: 'HalClient -> NATS chip01.svc.hal.exec_batch (P2)', detail: 'api-runner NEVER opens USB directly; it sends batched SPI/I2C reads/writes to Proc 2 HAL over NATS.' },
          { n: 6, from: 5, to: 4, style: 'ctrl', label: 'Serialized hardware response (<4 ms) via _INBOX', detail: 'HAL arbitrates probe access cleanly alongside Watchdog, power, and BERT.' },
          { n: 7, from: 4, to: 0, style: 'primary', label: 'Stream live stdout + Parquet artifact URI -> VS Code', detail: 'Server-streaming gRPC feeds real-time progress and logs directly into VS Code Output panel.' }
        ]
      },
      {
        id: 'seq-hal-contention',
        category: 'runtime',
        shortTitle: 'R3 · HAL 4-Lane Contention',
        title: 'Runtime 3 · Single-Connector HAL Contention (P0 Watchdog Preempting BERT + Singleflight)',
        actors: [
          { label: 'P0 Watchdog', sub: 'Priority 0 (<1.5ms)', role: 'service' },
          { label: 'power-svc', sub: 'Priority 1 (Rails)', node: 'svc_pwr', role: 'service' },
          { label: 'reg-svc', sub: 'Priority 2 (Polls)', node: 'svc_reg', role: 'service' },
          { label: 'bert-svc', sub: 'Priority 3 (PRBS)', role: 'service' },
          { label: 'HAL Arbiter', sub: '4-Lane + Singleflight', node: 'svc_hal', role: 'hal' },
          { label: 'FTDI / J-Link', sub: 'ThreadPool(1) USB', role: 'hal' }
        ],
        steps: [
          { n: 1, from: 3, to: 4, style: 'ctrl', label: 'Enqueue BERT sweep sliced into <=2 ms micro-chunks (P3)', detail: 'Large PRBS/eye scans are never executed as monolithic 500 ms USB locks; they yield every <=2 ms.' },
          { n: 2, from: 4, to: 5, style: 'primary', label: 'Dispatch BERT chunk #1 (1.8 ms) on ThreadPool(1)', detail: 'Single worker thread executes MPSSE SPI burst cleanly on the physical probe.' },
          { n: 3, from: 2, to: 4, style: 'ctrl', label: '20 concurrent status polls -> 10 ms Singleflight coalesces to 1', detail: 'Instead of 20 redundant I2C reads, 19 callers share the single in-flight hardware transaction.' },
          { n: 4, from: 1, to: 4, style: 'primary', label: 'Enqueue atomic rail voltage ramp exec_batch (P1)', detail: 'Power-seq jumps ahead of queued P2 polls and remaining P3 BERT chunks.' },
          { n: 5, from: 0, to: 4, style: 'err', label: 'P0 Watchdog heartbeat arrives (preempts queue head)', detail: 'Immediately takes priority 0 slot at the next <=2 ms micro-chunk boundary.' },
          { n: 6, from: 4, to: 5, style: 'primary', label: 'Execute P0 Watchdog (<1.2 ms) -> P1 Rail -> P2 Coalesced', detail: 'Strict P0 > P1 > P2 > P3 ordering guarantees zero thermal/safety starvation.' },
          { n: 7, from: 5, to: 4, style: 'err', label: '[Fault Guard] If USB stalls >50 ms -> Circuit Breaker trips 504/429', detail: 'Fails fast and triggers controlled probe reset instead of hanging callers indefinitely.' }
        ]
      },
      {
        id: 'seq-gw-zero-hang',
        category: 'runtime',
        shortTitle: 'R4 · Zero-Hang GW & 503 Guard',
        title: 'Runtime 4 · Zero-Hang Chip-GW Bulkheads, Instant NATS 503 & Slow-Client Ring Buffer',
        actors: [
          { label: 'Slow Web UI', sub: 'SubscribeEvents', node: 'client_vscode', role: 'client' },
          { label: 'Fast CLI Test', sub: 'TriggerServiceApi', role: 'client' },
          { label: 'Proc 1 Chip-GW', sub: 'Pure grpc.aio', node: 'chip_gw', role: 'gateway' },
          { label: 'Bulkheads', sub: 'Sem(16) per svc', role: 'gateway' },
          { label: 'nats-server', sub: 'Host :4222', node: 'nats_host', role: 'bus' },
          { label: 'Dead / Slow Svc', sub: 'Faulted Worker', role: 'service' }
        ],
        steps: [
          { n: 1, from: 1, to: 2, style: 'primary', label: 'Call TriggerServiceApi("missing_svc.op", deadline=2s)', detail: 'Chip-GW clamps NATS timeout strictly below remaining gRPC deadline.' },
          { n: 2, from: 2, to: 4, style: 'ctrl', label: 'NATS request chip01.svc.missing_svc.op (no_responders=true)', detail: 'NATS server sees 0 active subscribers on the target subject.' },
          { n: 3, from: 4, to: 2, style: 'err', label: 'Instant NATS/1.0 503 No Responders (<1 ms)', detail: 'Chip-GW immediately maps 503 -> gRPC UNAVAILABLE instead of waiting 2 seconds.' },
          { n: 4, from: 2, to: 3, style: 'err', label: 'Slow Svc saturates only its own Semaphore(16) bulkhead', detail: 'Excess calls to Slow Svc fail fast with RESOURCE_EXHAUSTED; other services keep full capacity.' },
          { n: 5, from: 1, to: 2, style: 'primary', label: 'Concurrent CLI call to healthy reg-svc succeeds in <3 ms', detail: 'Per-service bulkheads + pure grpc.aio ensure healthy services never feel noisy-neighbor stalls.' },
          { n: 6, from: 4, to: 2, style: 'obs', label: 'Telemetry burst (1000 evt/s) -> deque(maxlen=256) per stream', detail: 'Slow Web UI reader triggers drop-oldest policy in its own ring buffer; Chip-GW memory stays flat.' },
          { n: 7, from: 2, to: 0, style: 'ctrl', label: 'Deliver latest telemetry + dropped_count header', detail: 'UI stays responsive and knows exact drop count without ever back-pressuring the bench bus.' }
        ]
      },
      {
        id: 'seq-hot-plugin-sim',
        category: 'runtime',
        shortTitle: 'R5 · Hot-Plugin & --sim Twin',
        title: 'Runtime 5 · Drop-In plugins/*.py Hot-Reload & Offline --sim VirtualSiliconHal Verification',
        actors: [
          { label: 'Silicon Engineer', sub: 'Writes 25-line .py', role: 'client' },
          { label: 'plugins/calib.py', sub: 'Pydantic Schema', role: 'service' },
          { label: 'Proc 1 Hot-Loader', sub: 'Zero GW Restart', node: 'chip_gw', role: 'gateway' },
          { label: 'nats-server', sub: '$SRV.INFO Live', node: 'nats_host', role: 'bus' },
          { label: 'Proc 2 --sim Twin', sub: 'VirtualSiliconHal', node: 'svc_hal', role: 'hal' },
          { label: 'VS Code Auto-UI', sub: 'Schema Form + Test', node: 'client_vscode', role: 'client' }
        ],
        steps: [
          { n: 1, from: 0, to: 1, style: 'setup', label: 'Drop calib.py with @chip_rpc + Pydantic BaseModel', detail: 'No .proto edits, no CMake/Go/Rust build step, no Chip-GW container rebuild.' },
          { n: 2, from: 1, to: 2, style: 'setup', label: 'File watcher hot-loads calib.py in Proc 1 (<150 ms)', detail: 'Validates schema and binds chip01.svc.calib.run_offset atomically; syntax errors isolate safely.' },
          { n: 3, from: 2, to: 3, style: 'primary', label: 'Update $SRV.INFO metadata with calib JSON Schema', detail: 'Broadcasts updated capability catalog over NATS Services discovery.' },
          { n: 4, from: 3, to: 5, style: 'ctrl', label: 'VS Code fetches ListServices -> renders Auto-Form', detail: 'Engineer immediately gets typed parameter inputs and validation in VS Code UI.' },
          { n: 5, from: 5, to: 2, style: 'primary', label: 'TriggerServiceApi("calib.run_offset", target="sim")', detail: 'Executes full RPC path through frozen Chip-GW envelope with OTel traceparent.' },
          { n: 6, from: 2, to: 4, style: 'primary', label: 'HAL exec_batch -> VirtualSiliconHal deterministic model', detail: 'Simulates register timing, noise floor, and fault injection without touching physical silicon.' },
          { n: 7, from: 4, to: 5, style: 'obs', label: 'Return verified result + Jaeger trace + DuckDB Parquet row', detail: 'Same exact code promotes unchanged from laptop --sim bench to lab silicon rack.' }
        ]
      }
    ];

    function selectSeqCase(seqId) {
      state.seqCaseId = seqId;
      state.seqSelectedIdx = 0;
      if (state.view !== 'l2-sequence' && typeof window.setView === 'function') {
        window.setView('l2-sequence');
      } else if (typeof window.renderActiveStage === 'function') {
        window.renderActiveStage();
      }
    }

    function setSeqFilter(cat) {
      state.seqFilter = cat;
      if (typeof window.renderActiveStage === 'function') window.renderActiveStage();
    }

    function stepSeqArrow(delta) {
      var cat = window.SEQUENCE_CATALOG || [];
      var seq = cat.find(function(c) { return c.id === (state.seqCaseId || 'seq-boot-dag'); }) || cat[0];
      if (!seq || !seq.steps || !seq.steps.length) return;
      state.seqSelectedIdx = ((state.seqSelectedIdx || 0) + delta + seq.steps.length) % seq.steps.length;
      if (typeof window.renderActiveStage === 'function') window.renderActiveStage();
    }
"""

# Insert SEQ_CATALOG_JS right before "var GUI3_ICON_PATHS ="
anchor_js = "    var GUI3_ICON_PATHS ="
assert anchor_js in html, "Could not find GUI3_ICON_PATHS"
html = html.replace(anchor_js, SEQ_CATALOG_JS + "\n" + anchor_js, 1)

# 3. Also add all 10 Sequence Cases into ATLAS_CASES (under a dedicated collapsible group
#    '2B. Sequence Diagrams (10)') so they appear in the vscode.dev Explorer Tree & Ctrl+P Command Palette!
SEQ_ATLAS_ENTRIES = r"""
      { id: 'seq-boot-dag', badge: 'SEQ', icon: 'play', title: 'S1 · Host Cold Boot DAG (process-compose)', group: '2B. Sequence Diagrams (10)', panel: 'stage', layer: 'l2-sequence', seqCase: 'seq-boot-dag',
        convention: 'process-compose enforces strict DAG health gates: nats-server -> Jaeger v2 -> Proc 2 HAL -> Proc 1 Chip-GW -> 15m Compactor.',
        action: 'Click any arrow or use ◀ Step / Step ▶ to walk through the 9-step cold boot sequence.',
        expected: 'Chip-GW advertises $SRV.INFO only after NATS and Proc 2 HAL pass health checks.' },
      { id: 'seq-setup-chipgw', badge: 'SEQ', icon: 'play', title: 'S2 · Proc 1 Chip-GW & Plugin Bootstrap', group: '2B. Sequence Diagrams (10)', panel: 'stage', layer: 'l2-sequence', seqCase: 'seq-setup-chipgw',
        convention: 'Proc 1 binds grpc.aio on :19001+, mounts the frozen 4-shape .proto, initializes Semaphore(16) bulkheads, and hot-loads plugins/*.py.',
        action: 'Step through how plugins/*.py publish Pydantic JSON Schemas to $SRV.INFO with 0 GW rebuilds.',
        expected: 'Remote VS Code discovers new plugin RPCs dynamically without recompiling Chip-GW.' },
      { id: 'seq-setup-hal', badge: 'SEQ', icon: 'play', title: 'S3 · Proc 2 HAL Arbiter & Watchdog Setup', group: '2B. Sequence Diagrams (10)', panel: 'stage', layer: 'l2-sequence', seqCase: 'seq-setup-hal',
        convention: 'Proc 2 isolates blocking USB/FTDI/J-Link calls inside ThreadPoolExecutor(1) behind a 4-lane P0..P3 PriorityQueue and 50 ms Circuit Breaker.',
        action: 'Inspect probe claim, --sim VirtualSiliconHal fallback, and P0 Watchdog arming.',
        expected: 'Watchdog stays <1.5 ms and HAL exposes 0 listening TCP ports (1 outbound NATS socket).' },
      { id: 'seq-setup-service', badge: 'SEQ', icon: 'play', title: 'S4 · New Microservice Setup (Opt Proc 3)', group: '2B. Sequence Diagrams (10)', panel: 'stage', layer: 'l2-sequence', seqCase: 'seq-setup-service',
        convention: 'ChipServiceApp SDK auto-wires 1 outbound NATS TCP socket, queue="q", $SRV.INFO schema, OTel traceparent, and isolated JSONL logs.',
        action: 'Trace how an optional C++/Rust/VISA Proc 3 joins the mesh with 0 listening ports and 0 GW recompiles.',
        expected: 'TriggerServiceApi routes to the new service immediately upon $SRV.INFO registration.' },
      { id: 'seq-setup-duckdb', badge: 'SEQ', icon: 'play', title: 'S5 · Telemetry & Zero-Lock DuckDB Lake', group: '2B. Sequence Diagrams (10)', panel: 'stage', layer: 'l2-sequence', seqCase: 'seq-setup-duckdb',
        convention: 'No writer ever opens a shared .duckdb file; isolated JSONL + atomic os.replace() Parquet + 15m ZSTD compactor feed stateless :memory: DuckDB.',
        action: 'Follow concurrent 64-chip writes, Jaeger OTLP spans, and unlimited analyst SQL queries.',
        expected: 'Zero write-lock errors even during multi-week continuous bench burn-in.' },
      { id: 'seq-e2e-protocol', badge: 'SEQ', icon: 'play', title: 'R1 · 10-Step End-to-End Protocol Flow', group: '2B. Sequence Diagrams (10)', panel: 'stage', layer: 'l2-sequence', seqCase: 'seq-e2e-protocol',
        convention: 'Full remote request path from VS Code discovery through Chip-GW, Power-Seq, RegMap, HAL Arbiter, and Jaeger+DuckDB.',
        action: 'Click any of the 10 steps to inspect exact subjects, queues, and traceparent propagation.',
        expected: 'Single W3C trace_id correlates every hop from laptop UI to hardware probe.' },
      { id: 'seq-remote-apirunner', badge: 'SEQ', icon: 'play', title: 'R2 · Syncthing + api-runner -> HAL Flow', group: '2B. Sequence Diagrams (10)', panel: 'stage', layer: 'l2-sequence', seqCase: 'seq-remote-apirunner',
        convention: 'Syncthing syncs local scripts with SHA-256 barrier; api-runner calls Proc 2 HAL over NATS (never raw USB) and streams output to VS Code.',
        action: 'Step through local save -> Syncthing :22000 -> StreamWorkspaceJob -> HalClient exec_batch.',
        expected: 'Remote scripts safely share the single hardware probe alongside power, reg, and Watchdog.' },
      { id: 'seq-hal-contention', badge: 'SEQ', icon: 'play', title: 'R3 · HAL 4-Lane Contention & Preemption', group: '2B. Sequence Diagrams (10)', panel: 'stage', layer: 'l2-sequence', seqCase: 'seq-hal-contention',
        convention: 'BERT slices into <=2 ms micro-chunks (P3), 10 ms Singleflight coalesces redundant polls (P2), and P0 Watchdog preempts cleanly.',
        action: 'Step through simultaneous P0/P1/P2/P3 traffic and the 50 ms Circuit Breaker fault guard.',
        expected: 'Zero thermal/Watchdog starvation and fast 504/429 fail-over on USB stall.' },
      { id: 'seq-gw-zero-hang', badge: 'SEQ', icon: 'play', title: 'R4 · Zero-Hang GW Bulkheads & NATS 503', group: '2B. Sequence Diagrams (10)', panel: 'stage', layer: 'l2-sequence', seqCase: 'seq-gw-zero-hang',
        convention: 'Pure grpc.aio + per-service Semaphore(16) bulkheads + instant NATS 503 + drop-oldest deque(256) ring buffer prevent gateway hangs.',
        action: 'Follow how dead services fail in <1 ms and slow web UIs never back-pressure healthy CLIs.',
        expected: 'Healthy services keep <3 ms latency even while another service or subscriber is stalled.' },
      { id: 'seq-hot-plugin-sim', badge: 'SEQ', icon: 'play', title: 'R5 · Hot-Plugin Reload & --sim Twin', group: '2B. Sequence Diagrams (10)', panel: 'stage', layer: 'l2-sequence', seqCase: 'seq-hot-plugin-sim',
        convention: 'Drop-in plugins/*.py hot-load in <150 ms and test deterministically against --sim VirtualSiliconHal before touching lab silicon.',
        action: 'Trace local plugin drop -> $SRV.INFO schema refresh -> VS Code auto-form -> --sim twin execution.',
        expected: 'Zero GW rebuilds and identical promotion path from laptop twin to real hardware rack.' },
"""

# Insert SEQ_ATLAS_ENTRIES right before sim-interactions in ATLAS_CASES
sim_anchor = "      { id: 'sim-interactions',"
assert sim_anchor in html, "Could not find sim-interactions in ATLAS_CASES"
html = html.replace(sim_anchor, SEQ_ATLAS_ENTRIES + "\n" + sim_anchor, 1)

# 4. Update selectAtlasCase() so selecting any seqCase sets state.seqCaseId & resets seqSelectedIdx
old_layer_sync = """      if (item.layer && typeof window.setView === 'function' && !_syncingView) {
        _syncingView = true;
        try { window.setView(item.layer); } finally { _syncingView = false; }
      }"""
new_layer_sync = """      if (item.seqCase) {
        state.seqCaseId = item.seqCase;
        state.seqSelectedIdx = 0;
      }
      if (item.layer && typeof window.setView === 'function' && !_syncingView) {
        _syncingView = true;
        try { window.setView(item.layer); } finally { _syncingView = false; }
      }"""
assert old_layer_sync in html, "Could not find layer sync in selectAtlasCase"
html = html.replace(old_layer_sync, new_layer_sync, 1)

# 5. Update L2 entry title in ATLAS_CASES to reflect 10-Case Sequence Studio and add quick menu item
html = html.replace(
    "title: '10-Step Protocol Sequence', group: '2. Architecture Layers (L0–L16)'",
    "title: '10-Case Sequence Diagram Studio', group: '2. Architecture Layers (L0–L16)'",
    1
)

# Open directly on S1 Host Cold Boot DAG Sequence Studio with L16, Decision Engine, and Code tabs ready
html = html.replace("activeCaseId: 'l16-engine',", "activeCaseId: 'seq-boot-dag',", 1)
html = html.replace("openTabs: ['l16-engine', 'sim-decision', 'ref-code'],", "openTabs: ['seq-boot-dag', 'seq-setup-chipgw', 'seq-setup-hal', 'l16-engine', 'sim-decision'],", 1)

# Also update selectSeqStep so it clamps against active SEQUENCE_CATALOG entry instead of only SEQUENCE_STEPS
old_sel_step = """function selectSeqStep(i) {
      state.seqSelectedIdx = i;
      renderActiveStage();
    }"""
if old_sel_step in html:
    pass  # already works cleanly because renderSequenceSvg uses state.seqSelectedIdx!

with open(SRC, "w", encoding="utf-8") as f:
    f.write(html)

print("SUCCESS: Added 10-Case Interactive Sequence Diagram Studio (5 Setup + 5 Runtime) ->", SRC, f"({len(html)} bytes)")
