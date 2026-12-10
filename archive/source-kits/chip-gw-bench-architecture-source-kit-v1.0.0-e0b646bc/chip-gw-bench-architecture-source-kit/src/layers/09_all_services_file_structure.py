#!/usr/bin/env python3
"""
Add an interactive "All Services Setup File Structure" page (ref-filetree) to
chip_gw_mesh_architecture.html covering the full immutable bundle/ + mutable
state/ monorepo and individual per-service setup trees for all 11 services.
"""
import json
import shutil

SRC = "dist/chip_gw_mesh_architecture.html"
PREV = "dist/.chip_gw_mesh_architecture.html.tmp"

shutil.copy2(SRC, PREV)

MASTER_TREE = r"""bench-host/
├── bundle/                                  # Immutable read-only release (atomic upgrade)
│   ├── bin/                                 # 100% Apache-2.0 / MPL-2.0 static binaries
│   │   ├── process-compose                  # DAG supervisor (process_healthy)
│   │   ├── nats-server                      # Host :4222 (<20 MB RAM, Accounts)
│   │   ├── jaeger                           # v2.23 OTLP :4317 / UI :16686
│   │   └── syncthing                        # Optional MPL-2.0 workspace sync (:22000)
│   ├── config/
│   │   ├── process-compose.yaml             # Host + Chip 2+1 boot DAG
│   │   ├── process-compose.override.yaml    # Opt Proc 3A/3B overrides (only on pain)
│   │   ├── nats.conf                        # ACC_CHIP_01..64 + max_connections
│   │   ├── jaeger-badger.yaml               # Local embedded Badger TTL store
│   │   └── ports.env                        # Safe registered band 19001-19064
│   ├── proto/
│   │   └── chip_gw_v1.proto                 # Frozen 4-shape envelope (0 recompiles)
│   ├── sdk/                                 # Shared Python SDK (0 boilerplate)
│   │   ├── chip_service_app.py              # Auto-wires NATS, $SRV.INFO, OTel, JSONL
│   │   ├── hal_client.py                    # Calls Proc 2 HAL over NATS (never USB)
│   │   ├── hal_priorities.py                # P0 Watchdog > P1 Pwr > P2 Reg > P3 BERT
│   │   ├── lake_writer.py                   # Atomic .tmp -> os.replace(UUID.parquet)
│   │   └── trace_carrier.py                 # W3C traceparent gRPC <-> NATS carrier
│   ├── services/                            # Per-service setup directories (all 11)
│   │   ├── chip_gw/                         # [Proc 1] grpc.aio :19001+ facade
│   │   ├── hal_arbiter/                     # [Proc 2] Single-Probe P0..P3 + ThreadPool(1)
│   │   ├── power_seq/                       # [Proc 1 Plugin] Rail sequencing + 100Hz pub
│   │   ├── reg_map/                         # [Proc 1 Plugin] SVD register R/W + verify
│   │   ├── bert_sweep/                      # [Proc 1 / Opt 3A] Async job + <=2ms chunks
│   │   ├── api_runner/                      # [Proc 1 / Opt 3A] Remote workspace script runner
│   │   ├── fw_flash/                        # [Proc 1 Plugin] Chunked upload -> SPI/JTAG
│   │   ├── console_bidi/                    # [Proc 1 Plugin] Full-duplex UART/JTAG/GDB
│   │   ├── serdes_native/                   # [Opt Proc 3A] C/C++/Rust PyO3 crash isolation
│   │   ├── visa_inst/                       # [Opt Proc 3B] Shared host VISA SCPI pool
│   │   └── parquet_compactor/               # [Infra] 15m ZSTD compactor + 30d TTL
│   └── scripts/
│       ├── nats_ready.py                    # Readiness probe for process-compose DAG
│       ├── verify_ports.py                  # Asserts 19001-19064 (<32768) compliance
│       └── smoke_sim.py                     # Offline --sim VirtualSiliconHal CI check
├── state/                                   # External mutable runtime dir (persists across upgrades)
│   ├── creds/                               # Per-chip NATS account credentials
│   │   └── chip01.creds .. chip64.creds
│   ├── workspaces/chip01/                   # Syncthing target (.stignore excludes .venv)
│   │   ├── .stignore
│   │   ├── plugins/my_calib.py              # Drop-in hot-reloadable Python plugins
│   │   └── scripts/sweep_vdd.py             # Remote scripts triggered via api-runner
│   ├── hot_logs/chip=01/svc=*/current.jsonl # Isolated append-only logs (0 DB locks)
│   ├── lake/chip=01/svc=*/dt=*/*.parquet    # Hive-partitioned atomic UUID Parquet lake
│   ├── artifacts/                           # Verified firmware bins & capture dumps
│   └── jaeger-badger/                       # Embedded trace storage
├── clients/
│   ├── vscode-ext/src/                      # TypeScript gRPC + $SRV.INFO discovery
│   ├── python-sdk/                          # CLI & automated test client
│   └── notebooks/query_64_chips.py          # Stateless duckdb.connect(':memory:')
└── tests/
    ├── test_zero_hang_gw.py
    ├── test_hal_priority.py
    ├── test_status_coalesce.py
    ├── test_async_cancel.py
    └── test_ring_buffer.py"""

SERVICES_CATALOG = [
    {
        "id": "chip_gw", "name": "chip_gw (Proc 1 Facade)", "proc": "proc1", "procLabel": "Proc 1 · Gateway",
        "port": ":19001–19064 (gRPC HTTP/2)", "nats": "1 outbound TCP (ACC_CHIP_XX) + $SRV.INFO",
        "halLane": "N/A (routes via NATS)", "seq": "seq-setup-chipgw",
        "tree": """bundle/services/chip_gw/
├── main.py                # grpc.aio server + frozen 4-shape envelope
├── bulkhead.py            # Per-service Semaphore(16) + deadline clamp
├── plugin_loader.py       # Hot-reloads state/workspaces/*/plugins/*.py
└── ring_buffer.py         # Drop-oldest deque(maxlen=256) for SubscribeEvents"""
    },
    {
        "id": "hal_arbiter", "name": "hal_arbiter (Proc 2 Single-Probe)", "proc": "proc2", "procLabel": "Proc 2 · HAL",
        "port": "0 listening ports", "nats": "chip01.svc.hal.{exec_batch,poll,health} (queue='q')",
        "halLane": "Owns P0 > P1 > P2 > P3 + ThreadPool(1)", "seq": "seq-setup-hal",
        "tree": """bundle/services/hal_arbiter/
├── main.py                # NATS responder + 50ms Circuit Breaker
├── priority_queue.py      # 4-lane asyncio.PriorityQueue + 10ms Singleflight
├── watchdog_p0.py         # <1.5ms P0 thermal/safety heartbeat loop
├── virtual_silicon_hal.py # Deterministic --sim offline hardware twin
└── drivers/
    ├── ftdi_mpsse.py      # BSD-3 pyftdi SPI/I2C/JTAG/GPIO driver
    └── jlink_swd.py       # Optional J-Link SWD/JTAG adapter"""
    },
    {
        "id": "power_seq", "name": "power_seq (Rails & Telemetry)", "proc": "proc1", "procLabel": "Proc 1 · Plugin",
        "port": "0 listening ports", "nats": "chip01.svc.pwr.* + chip01.evt.pwr.rails",
        "halLane": "P1 (Atomic Rail Ramp) / P2 (10ms Poll)", "seq": "seq-q-pubsub-stream",
        "tree": """bundle/services/power_seq/
├── main.py                # ChipServiceApp('power') + Pydantic models
├── rails_schema.py        # Safe voltage/current bounds & ramp profiles
└── telemetry_pub.py       # 100 Hz rail pub/sub via 10ms HAL TTL cache"""
    },
    {
        "id": "reg_map", "name": "reg_map (Register R/W & Status)", "proc": "proc1", "procLabel": "Proc 1 · Plugin",
        "port": "0 listening ports", "nats": "chip01.svc.reg.* + chip01.svc.status.get",
        "halLane": "P2 (Atomic Write-Verify & Coalesced Poll)", "seq": "seq-q-sync-rpc",
        "tree": """bundle/services/reg_map/
├── main.py                # ChipServiceApp('reg') unary RPC handlers
├── sync_write.py          # Atomic write + readback verify batch
└── svd_loader.py          # CMSIS-SVD / YAML register bitfield map"""
    },
    {
        "id": "bert_sweep", "name": "bert_sweep (Async PRBS / Eye)", "proc": "proc1", "procLabel": "Proc 1 / Opt 3A",
        "port": "0 listening ports", "nats": "chip01.svc.bert.* + chip01.evt.job.<id>.progress",
        "halLane": "P3 (<=2 ms Micro-Chunks + Cancel)", "seq": "seq-q-async-task",
        "tree": """bundle/services/bert_sweep/
├── main.py                # Immediate 202 job_id + job.status + job.cancel
├── async_job.py           # Cooperative asyncio.Event cancellation loop
└── micro_chunker.py       # Slices sweeps into <=2ms P3 HAL turns + Parquet"""
    },
    {
        "id": "api_runner", "name": "api_runner (Remote Workspace)", "proc": "proc1", "procLabel": "Proc 1 / Opt 3A",
        "port": "0 listening ports", "nats": "chip01.svc.runner.exec + StreamWorkspaceJob",
        "halLane": "P1/P2 via HalClient (NEVER raw USB)", "seq": "seq-remote-apirunner",
        "tree": """bundle/services/api_runner/
├── main.py                # Executes synced user scripts in state/workspaces/
├── sha256_barrier.py      # Verifies Syncthing SHA-256 match before run
└── sandbox_exec.py        # Injects HalClient + streams live stdout to VS Code"""
    },
    {
        "id": "fw_flash", "name": "fw_flash (Firmware & Artifacts)", "proc": "proc1", "procLabel": "Proc 1 · Plugin",
        "port": "0 listening ports (streams via GW :19001)", "nats": "chip01.svc.fw.flash (tiny file URI only)",
        "halLane": "P2/P3 (4 KB SPI/JTAG Page Program)", "seq": "seq-q-artifact-fw",
        "tree": """bundle/services/fw_flash/
├── main.py                # Receives verified state/artifacts/*.bin URI
├── flash_handler.py       # Slices binary into 4 KB HAL page batches
└── crc_verify.py          # SHA-256 pre-flash & CRC32 readback check"""
    },
    {
        "id": "console_bidi", "name": "console_bidi (UART / JTAG / GDB)", "proc": "proc1", "procLabel": "Proc 1 · Plugin",
        "port": "0 listening ports (tunnels via OpenBidiStream)", "nats": "chip01.bidi.<ch>.{tx,rx}",
        "halLane": "P2 (Interleaved UART/JTAG FIFO)", "seq": "seq-q-bidi-console",
        "tree": """bundle/services/console_bidi/
├── main.py                # Full-duplex NATS <-> OpenBidiStream bridge
├── uart_bridge.py         # Single-writer lock + multi-observer tee
└── gdb_tunnel.py          # Optional GDB remote serial protocol + JSONL log"""
    },
    {
        "id": "serdes_native", "name": "serdes_native (C/C++/Rust Worker)", "proc": "proc3", "procLabel": "Opt Proc 3A · Native",
        "port": "0 listening ports", "nats": "chip01.svc.serdes.* (queue='q')",
        "halLane": "P2/P3 via NATS HalClient", "seq": "seq-setup-service",
        "tree": """bundle/services/serdes_native/
├── main.py                # ChipServiceApp wrapper in isolated OS process
├── Cargo.toml             # PyO3/Rust (or CMakeLists.txt for C/C++)
└── src/lib.rs             # Heavy DSP/FEC isolated from Proc 1 GIL/crashes"""
    },
    {
        "id": "visa_inst", "name": "visa_inst (Shared Host SCPI)", "proc": "proc3", "procLabel": "Opt Proc 3B · VISA",
        "port": "0 listening ports", "nats": "host.svc.visa.{scope,psu,smu}.*",
        "halLane": "Host-level VISA Lock (pyvisa-py)", "seq": "seq-setup-service",
        "tree": """bundle/services/visa_inst/
├── main.py                # Shared host service for scopes/PSUs across chips
├── scpi_pool.py           # Serializes TCP/USB-TMC SCPI commands safely
└── instruments.yaml       # Static VISA resource addresses & safety limits"""
    },
    {
        "id": "parquet_compactor", "name": "parquet_compactor (15m DuckDB)", "proc": "infra", "procLabel": "Infra · Telemetry",
        "port": "0 listening ports", "nats": "None (filesystem-only stateless timer)",
        "halLane": "N/A (touches closed files only)", "seq": "seq-setup-duckdb",
        "tree": """bundle/services/parquet_compactor/
├── main.py                # 15m timer using duckdb.connect(':memory:')
└── ttl_prune.py           # ZSTD compacts closed Parquet & prunes >30d TTL"""
    }
]

with open(SRC, "r", encoding="utf-8") as f:
    html = f.read()

# 1. Add CSS for the All Services Setup File Structure page
TREE_PAGE_CSS = r"""
    /* =====================================================================
       ALL SERVICES MASTER SETUP FILE STRUCTURE VIEW (ref-filetree)
       ===================================================================== */
    .vsc-ft-grid {
      display: grid;
      grid-template-columns: minmax(280px, 1.05fr) minmax(0, 1.25fr);
      gap: 12px;
      align-items: start;
    }
    @media (max-width: 980px) {
      .vsc-ft-grid { grid-template-columns: 1fr; }
    }
    .vsc-ft-box {
      background: var(--vsc-editor-bg);
      border: 1px solid var(--vsc-border);
      border-radius: 6px;
      overflow: hidden;
    }
    .vsc-ft-head {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 8px;
      flex-wrap: wrap;
      padding: 7px 12px;
      background: var(--vsc-sidebar-bg);
      border-bottom: 1px solid var(--vsc-border);
      font-size: 12px;
      font-weight: 600;
    }
    .vsc-ft-pre {
      margin: 0;
      padding: 10px 12px;
      font-family: var(--vsc-font-mono);
      font-size: 11px;
      line-height: 1.48;
      overflow-x: auto;
      max-height: 540px;
      white-space: pre;
      color: var(--vsc-editor-fg);
    }
    .vsc-svc-cards {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(230px, 1fr));
      gap: 8px;
      padding: 10px;
    }
    .vsc-svc-card {
      text-align: left;
      padding: 8px 10px;
      border: 1px solid var(--vsc-border);
      border-left: 3px solid var(--vsc-focus);
      border-radius: 5px;
      background: var(--vsc-sidebar-bg);
      color: var(--vsc-editor-fg);
      cursor: pointer;
      display: flex;
      flex-direction: column;
      gap: 3px;
    }
    .vsc-svc-card:hover { background: var(--vsc-hover-bg); }
    .vsc-svc-card[aria-selected="true"] {
      background: var(--vsc-selection-bg);
      border-color: var(--vsc-focus);
    }
    .vsc-svc-detail {
      border-top: 1px solid var(--vsc-border);
      padding: 10px 12px;
      background: var(--vsc-editor-bg);
    }
"""

style_end = html.find("</style>")
assert style_end != -1
html = html[:style_end] + TREE_PAGE_CSS + "\n  " + html[style_end:]

# 2. Inject the new <section data-atlas-panel="ref-filetree"> inside <main class="container"> right before </main>
main_close = "</main>\n            <!-- Consistent Below-Diagram Context & Quick-Jump Dock (All Pages) -->"
assert main_close in html, "Could not find </main> before below-dock"

FILETREE_SECTION_HTML = """
    <section class="card" id="all-services-filetree-section" data-atlas-panel="ref-filetree" data-atlas-active="false">
      <div style="display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap;border-bottom:1px solid var(--vsc-border);padding-bottom:8px;margin-bottom:10px">
        <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap">
          <span class="pill-tag mono">ALL 11 SERVICES</span>
          <h2 style="font-size:16.5px;margin:0">Master Bench Repository &amp; Per-Service Setup File Structure</h2>
        </div>
        <div style="display:flex;gap:4px;flex-wrap:wrap" id="vsc-ft-filters">
          <button type="button" class="vsc-code-pill" aria-selected="true" onclick="filterServicesTree('all')">All (11)</button>
          <button type="button" class="vsc-code-pill" aria-selected="false" onclick="filterServicesTree('proc1')">Proc 1 &amp; Plugins (7)</button>
          <button type="button" class="vsc-code-pill" aria-selected="false" onclick="filterServicesTree('proc2')">Proc 2 HAL (1)</button>
          <button type="button" class="vsc-code-pill" aria-selected="false" onclick="filterServicesTree('proc3')">Opt Proc 3 (2)</button>
          <button type="button" class="vsc-code-pill" aria-selected="false" onclick="filterServicesTree('infra')">Infra (1)</button>
        </div>
      </div>

      <div class="vsc-ft-grid">
        <div class="vsc-ft-box">
          <div class="vsc-ft-head">
            <span>Complete Portable Bench Tree (Immutable bundle/ + Mutable state/)</span>
            <button type="button" class="vsc-mini-btn mono" id="vsc-copy-master-tree" onclick="copyMasterBenchTree()">Copy Full Tree</button>
          </div>
          <pre class="vsc-ft-pre" id="vsc-master-tree-pre"></pre>
        </div>

        <div class="vsc-ft-box">
          <div class="vsc-ft-head">
            <span>Per-Service Setup Structure (Click any Service to Inspect)</span>
            <span class="mono" style="font-size:10.5px;color:var(--vsc-muted)">0 listening ports per internal svc</span>
          </div>
          <div class="vsc-svc-cards" id="vsc-svc-cards"></div>
          <div class="vsc-svc-detail" id="vsc-svc-detail"></div>
        </div>
      </div>
    </section>
"""

html = html.replace(main_close, FILETREE_SECTION_HTML + "\n" + main_close, 1)

# 3. Register 'ref-filetree' in ATLAS_CASES (under 4. Code, Matrices & Specs) & open it as a tab
ref_code_anchor = "      { id: 'ref-code',"
assert ref_code_anchor in html, "ref-code anchor not found"
FILETREE_ATLAS_ENTRY = """      { id: 'ref-filetree', badge: 'TREE', icon: 'list-tree', title: 'All Services Setup File Structure (11)', group: '4. Code, Matrices & Specs', panel: 'ref-filetree',
        convention: 'Strict immutable bundle/ vs. external mutable state/ layout across all 11 services (Proc 1, Proc 2 HAL, Opt Proc 3A/3B, and 15m Compactor).',
        action: 'Filter by process boundary and click any of the 11 services to inspect its exact folder tree, port contract, HAL lane, and sequence flow.',
        expected: 'Zero port conflicts (:19001-19064), zero GW recompiles, and clean atomic bundle upgrades without touching runtime state/.' },
"""
html = html.replace(ref_code_anchor, FILETREE_ATLAS_ENTRY + ref_code_anchor, 1)

# Open directly on ref-filetree with Q1, S1, and L16 tabs ready so user immediately sees the full services setup structure!
html = html.replace("activeCaseId: 'seq-q-status',", "activeCaseId: 'ref-filetree',", 1)
html = html.replace(
    "openTabs: ['seq-q-status', 'seq-q-sync-rpc', 'seq-q-async-task', 'seq-boot-dag', 'l16-engine'],",
    "openTabs: ['ref-filetree', 'seq-q-status', 'seq-boot-dag', 'l16-engine', 'sim-decision'],",
    1
)

# 4. Inject JS renderer for All Services Master File Structure
MASTER_JSON = json.dumps(MASTER_TREE)
CATALOG_JSON = json.dumps(SERVICES_CATALOG)

FILETREE_JS = """
    /* =====================================================================
       ALL SERVICES MASTER REPO & PER-SERVICE SETUP STRUCTURE CONTROLLER
       ===================================================================== */
    var MASTER_BENCH_TREE = """ + MASTER_JSON + """;
    var ALL_SERVICES_SETUP = """ + CATALOG_JSON + r""";
    var _ftFilter = 'all';
    var _ftSelectedId = 'chip_gw';

    function renderAllServicesFileTree() {
      var pre = document.getElementById('vsc-master-tree-pre');
      var cards = document.getElementById('vsc-svc-cards');
      var detail = document.getElementById('vsc-svc-detail');
      if (!pre || !cards || !detail) return;

      pre.textContent = MASTER_BENCH_TREE;

      var list = ALL_SERVICES_SETUP.filter(function(s) {
        return _ftFilter === 'all' || s.proc === _ftFilter;
      });
      if (!list.some(function(s) { return s.id === _ftSelectedId; }) && list.length) {
        _ftSelectedId = list[0].id;
      }

      cards.innerHTML = list.map(function(s) {
        var sel = (s.id === _ftSelectedId);
        return '<button type="button" class="vsc-svc-card" aria-selected="' + sel + '" onclick="selectServiceTree(\'' + s.id + '\')">' +
          '<div style="display:flex;justify-content:space-between;align-items:center;gap:6px">' +
            '<strong style="font-size:12px">' + esc(s.name) + '</strong>' +
          '</div>' +
          '<span class="mono" style="font-size:10px;color:var(--vsc-link)">' + esc(s.procLabel) + '</span>' +
          '<span class="mono" style="font-size:10px;color:var(--vsc-muted);overflow:hidden;text-overflow:ellipsis;white-space:nowrap">' + esc(s.port) + '</span>' +
        '</button>';
      }).join('');

      var cur = ALL_SERVICES_SETUP.find(function(s) { return s.id === _ftSelectedId; }) || ALL_SERVICES_SETUP[0];
      if (!cur) return;
      detail.innerHTML =
        '<div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;margin-bottom:6px">' +
          '<strong style="font-size:13px">' + esc(cur.name) + '</strong>' +
          '<div style="display:flex;gap:5px;flex-wrap:wrap">' +
            '<button type="button" class="vsc-mini-btn mono" onclick="copySelectedSvcTree()">Copy Svc Tree</button>' +
            '<button type="button" class="vsc-mini-btn mono" onclick="selectAtlasCase(\'' + cur.seq + '\')">Open Sequence &amp; Code →</button>' +
          '</div>' +
        '</div>' +
        '<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(190px,1fr));gap:6px;margin-bottom:8px;font-size:11.2px">' +
          '<div><span style="color:var(--vsc-muted)">Ports:</span> <span class="mono">' + esc(cur.port) + '</span></div>' +
          '<div><span style="color:var(--vsc-muted)">NATS:</span> <span class="mono">' + esc(cur.nats) + '</span></div>' +
          '<div><span style="color:var(--vsc-muted)">HAL Lane:</span> <span class="mono">' + esc(cur.halLane) + '</span></div>' +
        '</div>' +
        '<pre class="vsc-dev-tree-pre" style="max-height:190px">' + esc(cur.tree) + '</pre>';
    }

    function filterServicesTree(procKey) {
      _ftFilter = procKey;
      var btns = document.querySelectorAll('#vsc-ft-filters button');
      var order = ['all', 'proc1', 'proc2', 'proc3', 'infra'];
      btns.forEach(function(b, idx) {
        b.setAttribute('aria-selected', String(order[idx] === procKey));
      });
      renderAllServicesFileTree();
    }

    function selectServiceTree(id) {
      _ftSelectedId = id;
      renderAllServicesFileTree();
    }

    function copyMasterBenchTree() {
      var btn = document.getElementById('vsc-copy-master-tree');
      function done() { if (btn) { btn.textContent = 'Copied!'; setTimeout(function() { btn.textContent = 'Copy Full Tree'; }, 1400); } }
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(MASTER_BENCH_TREE).then(done).catch(function() { fallbackCopy(MASTER_BENCH_TREE); done(); });
      } else { fallbackCopy(MASTER_BENCH_TREE); done(); }
    }

    function copySelectedSvcTree() {
      var cur = ALL_SERVICES_SETUP.find(function(s) { return s.id === _ftSelectedId; });
      if (!cur) return;
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(cur.tree).catch(function() { fallbackCopy(cur.tree); });
      } else { fallbackCopy(cur.tree); }
    }

    renderAllServicesFileTree();
"""

last_script_end = html.rfind("</script>")
assert last_script_end != -1
html = html[:last_script_end] + FILETREE_JS + "\n  " + html[last_script_end:]

with open(SRC, "w", encoding="utf-8") as f:
    f.write(html)

print(f"SUCCESS: Added All 11 Services Master Setup File Structure view -> {SRC} ({len(html)} bytes)")
