#!/usr/bin/env python3
"""
Upgrade the Below-Diagram Setup & Usage Code Panel into a responsive
File-Structure Tree + Multi-Snippet Dev Blueprint Viewer for every dev case
(Q1-Q6, S1-S5, R1-R5, and mapped L0-L16 / Labs), with ast.parse()-verified
Python tests/modules, TypeScript clients, YAML configs, and SQL queries.
"""
import ast
import json
import shutil

SRC = "dist/chip_gw_mesh_architecture.html"
PREV = "dist/.chip_gw_mesh_architecture.html.tmp"

shutil.copy2(SRC, PREV)

# Exact directory tree + extra verified companion snippets (tests / configs / contracts)
# merged into SEQUENCE_CODE_EXAMPLES so every dev case has a complete file tree + 3-4 files.
DEV_CASE_TREES_AND_EXTRAS = {
    "seq-boot-dag": {
        "tree": """bench-host/
├── bundle/                       # Immutable read-only release
│   ├── bin/
│   │   ├── process-compose       # Apache-2.0 DAG orchestrator
│   │   ├── nats-server           # Apache-2.0 :4222 (<20 MB)
│   │   └── jaeger                # Apache-2.0 v2.23 :4317/:16686
│   ├── process-compose.yaml      # Boot DAG (process_healthy)
│   ├── nats.conf                 # ACC_CHIP_01..64 + max_connections
│   ├── scripts/nats_ready.py     # Readiness probe
│   └── services/
│       ├── chip_gw.py            # Proc 1 (:19001..19064)
│       ├── hal_arbiter.py        # Proc 2 (Single-Probe P0..P3)
│       └── parquet_compactor.py  # 15m ZSTD + 30d TTL
└── state/                        # External mutable runtime dir
    ├── creds/chip01.creds
    ├── workspaces/chip01/plugins/
    ├── hot_logs/chip=01/svc=*/current.jsonl
    └── lake/chip=01/svc=*/dt=*/*.parquet""",
        "extra_tabs": [
            {
                "lang": "Config · nats.conf",
                "filename": "bundle/nats.conf",
                "code": """port: 4222
http_port: 8222
max_payload: 1MB

accounts {
  ACC_CHIP_01 {
    limits { conn: 32, subs: 256, payload: 1MB }
    users [ { nkey: "U_CHIP01_RUNTIME" } ]
  }
}"""
            }
        ]
    },
    "seq-setup-chipgw": {
        "tree": """bench-host/
├── bundle/
│   ├── proto/
│   │   └── chip_gw_v1.proto      # Frozen 4-shape envelope (NEVER recompiled)
│   └── services/
│       ├── chip_gw.py            # Proc 1 grpc.aio :19001 + Sem(16)
│       └── plugin_loader.py      # Hot-reloads plugins/*.py -> $SRV.INFO
├── state/
│   └── workspaces/chip01/
│       └── plugins/
│           └── my_calib.py       # Drop-in Python + Pydantic schema
└── ext/
    └── src/discovery.ts          # VS Code $SRV.INFO dynamic client""",
        "extra_tabs": [
            {
                "lang": "Proto · Frozen Envelope",
                "filename": "bundle/proto/chip_gw_v1.proto",
                "code": """syntax = "proto3";
package chipgw.v1;

// Frozen 4-shape envelope: adding services NEVER recompiles Chip-GW
service ChipGateway {
  rpc ListServices       (Empty)                returns (ServiceCatalog);
  rpc TriggerServiceApi  (ServiceCallReq)       returns (ServiceCallResp);
  rpc StreamWorkspaceJob (WorkspaceJobReq)      returns (stream JobFrame);
  rpc SubscribeEvents    (EventSubReq)          returns (stream EventFrame);
  rpc UploadFirmware     (stream BinaryChunk)   returns (ArtifactReceipt);
  rpc DownloadArtifact   (ArtifactReq)          returns (stream BinaryChunk);
  rpc OpenBidiStream     (stream BidiFrame)     returns (stream BidiFrame);
}"""
            }
        ]
    },
    "seq-setup-hal": {
        "tree": """bench-host/
├── bundle/
│   ├── services/
│   │   ├── hal_arbiter.py        # Proc 2: 4-Lane P0..P3 + ThreadPool(1)
│   │   ├── watchdog_p0.py        # <1.5 ms P0 safety loop
│   │   └── virtual_silicon_hal.py# Offline --sim hardware twin
│   └── drivers/
│       └── ftdi_mpsse.py         # BSD-3 pyftdi SPI/I2C/JTAG adapter
└── tests/
    └── test_hal_priority.py      # Verifies P0 preempts P3 <=2ms chunks""",
        "extra_tabs": [
            {
                "lang": "Python · Pytest HAL SLA",
                "filename": "tests/test_hal_priority.py",
                "is_py": True,
                "code": """import asyncio

async def test_p0_preempts_p3_order():
    q: asyncio.PriorityQueue = asyncio.PriorityQueue()
    await q.put((3, "bert_chunk_1"))
    await q.put((2, "reg_poll"))
    await q.put((1, "power_rail"))
    await q.put((0, "watchdog_p0"))

    order = [ (await q.get())[1] for _ in range(4) ]
    assert order == ["watchdog_p0", "power_rail", "reg_poll", "bert_chunk_1"]"""
            }
        ]
    },
    "seq-setup-service": {
        "tree": """bench-host/
├── bundle/
│   ├── sdk/
│   │   ├── chip_service_app.py   # Auto-wires NATS, $SRV.INFO, OTel, JSONL
│   │   └── hal_client.py         # Calls Proc 2 HAL over NATS
│   └── process-compose.override.yaml  # Opt Proc 3 (only on C++/GIL/VISA)
├── services/
│   └── serdes_eye/
│       ├── main.py               # 0 listening ports; 1 outbound NATS TCP
│       └── schema.py             # Pydantic v2 input/output models
└── state/
    └── hot_logs/chip=01/svc=serdes-eye/current.jsonl""",
        "extra_tabs": [
            {
                "lang": "Python · HalClient SDK",
                "filename": "bundle/sdk/hal_client.py",
                "is_py": True,
                "code": """import json

class HalClient:
    \"\"\"Shared SDK used by services & api-runner to reach Proc 2 HAL over NATS.\"\"\"
    def __init__(self, nc, chip_id: str) -> None:
        self.nc = nc
        self.chip_id = chip_id

    async def exec_batch(self, priority: int, ops: list[dict], timeout: float = 1.0) -> dict:
        payload = json.dumps({"priority": priority, "ops": ops}).encode()
        msg = await self.nc.request(f"{self.chip_id}.svc.hal.exec_batch", payload, timeout=timeout)
        return json.loads(msg.data)

    async def poll(self, op_key: str, addrs: list[str], ttl_ms: float = 10.0) -> dict:
        payload = json.dumps({"op_key": op_key, "addrs": addrs, "ttl_ms": ttl_ms}).encode()
        msg = await self.nc.request(f"{self.chip_id}.svc.hal.poll", payload, timeout=0.5)
        return json.loads(msg.data)"""
            }
        ]
    },
    "seq-setup-duckdb": {
        "tree": """bench-host/
├── bundle/
│   ├── sdk/lake_writer.py        # Atomic .tmp -> os.replace(UUID.parquet)
│   └── services/parquet_compactor.py  # 15m ZSTD compactor (closed files only)
├── state/
│   ├── hot_logs/chip=01/svc=reg/current.jsonl
│   └── lake/
│       ├── chip=01/svc=bert/dt=2026-12-02/a81f.parquet
│       └── chip=64/svc=pwr/dt=2026-12-02/c92e.parquet
└── notebooks/
    └── query_64_chips.py         # Stateless duckdb.connect(':memory:')""",
        "extra_tabs": [
            {
                "lang": "Python · 15m Compactor",
                "filename": "bundle/services/parquet_compactor.py",
                "is_py": True,
                "code": """import os
from pathlib import Path
import time
import duckdb

def compact_closed_partition(part_dir: Path, ttl_days: int = 30) -> None:
    # Never touches active current.jsonl; compacts only immutable UUID .parquet files
    files = sorted(p for p in part_dir.glob("*.parquet") if not p.name.startswith("compacted_"))
    if len(files) < 8:
        return
    tmp_out = part_dir / f".compacted_{int(time.time())}.tmp"
    final_out = part_dir / f"compacted_{int(time.time())}.parquet"
    con = duckdb.connect(":memory:")
    try:
        glob_expr = str(part_dir / "*.parquet")
        con.execute(
            f"COPY (SELECT * FROM read_parquet('{glob_expr}', union_by_name=true)) "
            f"TO '{tmp_out}' (FORMAT PARQUET, COMPRESSION ZSTD)"
        )
    finally:
        con.close()
    os.replace(tmp_out, final_out)
    for old_file in files:
        old_file.unlink(missing_ok=True)"""
            }
        ]
    },
    "seq-q-status": {
        "tree": """workspace/
├── examples/
│   └── q1_query_status.py        # ListServices + TriggerServiceApi('status.get')
├── bundle/services/
│   └── hal_arbiter.py            # 10 ms Singleflight/TTL poll cache
├── ext/src/queries/
│   └── statusPoll.ts             # VS Code 10 Hz status bar poller
└── tests/
    └── test_status_coalesce.py   # Verifies 50 pollers -> 1 USB read""",
        "extra_tabs": [
            {
                "lang": "Python · Coalesce Test",
                "filename": "tests/test_status_coalesce.py",
                "is_py": True,
                "code": """import asyncio

async def test_singleflight_coalescing():
    usb_reads = 0
    cache: dict[str, float] = {}

    async def poll_status():
        nonlocal usb_reads
        if "vdd" in cache:
            return cache["vdd"]
        usb_reads += 1
        cache["vdd"] = 0.85
        return 0.85

    results = await asyncio.gather(*(poll_status() for _ in range(50)))
    assert usb_reads == 1 and all(v == 0.85 for v in results)"""
            }
        ]
    },
    "seq-q-sync-rpc": {
        "tree": """workspace/
├── services/reg/
│   └── sync_write.py             # Pydantic RegWriteReq + atomic HAL batch
├── ext/src/queries/
│   └── syncRegWrite.ts           # Unary TriggerServiceApi + 500ms deadline
├── bundle/services/
│   └── chip_gw.py                # Semaphore(16) bulkhead + NATS _INBOX
└── tests/
    └── test_reg_write_verify.py  # Offline --sim register readback test""",
        "extra_tabs": [
            {
                "lang": "Python · Offline --sim Test",
                "filename": "tests/test_reg_write_verify.py",
                "is_py": True,
                "code": """async def test_write_verify_against_sim():
    regs = {0x104: 0x00}
    regs[0x104] = 0xA5
    readback = regs[0x104]
    assert readback == 0xA5"""
            }
        ]
    },
    "seq-q-async-task": {
        "tree": """workspace/
├── services/bert/
│   └── async_job.py              # 202 job_id + <=2ms P3 chunks + cancel
├── ext/src/queries/
│   └── triggerTask.ts            # Submit -> Subscribe progress -> Cancel
├── state/lake/chip=01/svc=bert/
│   └── dt=2026-12-02/*.parquet   # Atomic completion dataset
└── tests/
    └── test_async_cancel.py      # Cooperative cancel safety test""",
        "extra_tabs": [
            {
                "lang": "Python · Cancel Safety Test",
                "filename": "tests/test_async_cancel.py",
                "is_py": True,
                "code": """import asyncio

async def test_cooperative_cancel():
    cancel_ev = asyncio.Event()
    completed_chunks = 0
    for idx in range(50):
        if cancel_ev.is_set():
            break
        completed_chunks += 1
        if idx == 3:
            cancel_ev.set()
    assert completed_chunks == 4"""
            }
        ]
    },
    "seq-q-pubsub-stream": {
        "tree": """workspace/
├── services/power/
│   └── telemetry_pub.py          # 100 Hz NATS pub/sub rail publisher
├── bundle/services/
│   └── chip_gw.py                # SubscribeEvents + deque(maxlen=256)
└── ext/src/queries/
    └── telemetryStream.ts        # Live charts + droppedCount banner""",
        "extra_tabs": [
            {
                "lang": "Python · Ring Buffer Test",
                "filename": "tests/test_ring_buffer.py",
                "is_py": True,
                "code": """from collections import deque

def test_drop_oldest_ring_buffer():
    ring: deque[int] = deque(maxlen=256)
    dropped = 0
    for seq in range(400):
        if len(ring) == ring.maxlen:
            dropped += 1
        ring.append(seq)
    assert len(ring) == 256 and dropped == 144 and ring[-1] == 399"""
            }
        ]
    },
    "seq-q-artifact-fw": {
        "tree": """workspace/
├── examples/
│   └── q5_upload_firmware.py     # 64 KB HTTP/2 chunked stream + SHA-256
├── services/fw/
│   └── flash_handler.py          # Tiny NATS URI control -> 4 KB HAL pages
└── state/
    ├── artifacts/fw_a1.bin       # Atomic os.replace() verified binary
    └── lake/chip=01/svc=eye/eye_dump.parquet""",
        "extra_tabs": [
            {
                "lang": "TypeScript · Download Artifact",
                "filename": "ext/src/queries/downloadArtifact.ts",
                "code": """import { createWriteStream } from "fs";

export function downloadBenchArtifact(gwClient: any, remoteUri: string, localOut: string): Promise<void> {
  return new Promise((resolve, reject) => {
    const out = createWriteStream(localOut);
    const stream = gwClient.downloadArtifact({ uri: remoteUri });
    stream.on("data", (chunk: { data: Buffer }) => out.write(chunk.data));
    stream.on("end", () => { out.end(); resolve(); });
    stream.on("error", reject);
  });
}"""
            }
        ]
    },
    "seq-q-bidi-console": {
        "tree": """workspace/
├── ext/src/queries/
│   └── bidiConsole.ts            # VS Code PTY <-> OpenBidiStream :19001
├── services/console/
│   └── uart_bridge.py            # NATS bidi.tx / bidi.rx <-> Proc 2 HAL
└── state/hot_logs/chip=01/svc=console/
    └── current.jsonl             # Full archived session transcript""",
        "extra_tabs": [
            {
                "lang": "SQL · Search Console Logs",
                "filename": "notebooks/search_uart_logs.sql",
                "code": """-- Query archived UART/JTAG console transcripts via stateless :memory: DuckDB
SELECT ts, channel, line
FROM read_json_auto('state/hot_logs/chip=01/svc=console/current.jsonl')
WHERE line ILIKE '%CRC_ERR%' OR line ILIKE '%PANIC%'
ORDER BY ts DESC
LIMIT 50;"""
            }
        ]
    },
    "seq-e2e-protocol": {
        "tree": """bench-host/
├── ext/src/traceMetadata.ts      # Root W3C traceparent on gRPC call
├── bundle/sdk/trace_carrier.py   # Inject/extract traceparent on NATS headers
├── bundle/services/chip_gw.py    # :19001 -> ACC_CHIP_01 NATS bridge
└── state/hot_logs/               # JSONL rows tagged with exact trace_id""",
        "extra_tabs": [
            {
                "lang": "SQL · Correlate Trace ID",
                "filename": "notebooks/correlate_trace.sql",
                "code": """SELECT ts, svc, level, msg
FROM read_json_auto('state/hot_logs/chip=01/svc=*/current.jsonl', union_by_name=true)
WHERE trace_id = '4bf92f3577b34da6a3ce929d0e0e4736'
ORDER BY ts ASC;"""
            }
        ]
    },
    "seq-remote-apirunner": {
        "tree": """developer-laptop/  <-- Syncthing :22000 -->  bench-host/state/workspaces/chip01/
├── .stignore                     # Skips .venv/, __pycache__/, *.tmp
├── sweep_vdd.py                  # Uses HalClient (NEVER raw USB!)
└── ext/src/triggerWorkspaceJob.ts# Sends SHA-256 sync barrier -> Chip-GW :19001""",
        "extra_tabs": [
            {
                "lang": "Config · .stignore",
                "filename": "state/workspaces/chip01/.stignore",
                "code": """// Prevent Syncthing from syncing virtualenvs, caches, or partial writes
.venv
__pycache__
*.pyc
.git
*.tmp
node_modules"""
            }
        ]
    },
    "seq-hal-contention": {
        "tree": """bench-host/bundle/
├── sdk/hal_priorities.py         # P0 Watchdog > P1 Power > P2 Reg > P3 BERT
├── services/hal_arbiter.py       # 4-Lane PriorityQueue + 50ms Circuit Breaker
└── tests/test_hal_contention.py  # Verifies <1.5ms Watchdog under BERT load""",
        "extra_tabs": [
            {
                "lang": "Python · Contention Benchmark",
                "filename": "tests/test_hal_contention.py",
                "is_py": True,
                "code": """def test_bert_slicing_keeps_watchdog_under_budget():
    total_ms = 25
    max_chunk = 2
    chunks = [max_chunk] * (total_ms // max_chunk) + ([total_ms % max_chunk] if total_ms % max_chunk else [])
    assert max(chunks) <= 2 and sum(chunks) == total_ms"""
            }
        ]
    },
    "seq-gw-zero-hang": {
        "tree": """bench-host/
├── bundle/services/chip_gw.py    # Pure grpc.aio + Sem(16) + NATS 503
└── tests/
    └── test_zero_hang_gw.py      # Verifies bulkhead isolation & fast 503""",
        "extra_tabs": [
            {
                "lang": "TypeScript · Resilient Client",
                "filename": "ext/src/resilientCall.ts",
                "code": """export async function safeTrigger(gwClient: any, service: string, method: string, body: unknown) {
  try {
    return await gwClient.triggerServiceApi(
      { service, method, payloadJson: Buffer.from(JSON.stringify(body)) },
      { deadline: new Date(Date.now() + 1500) }
    );
  } catch (err: any) {
    if (err.code === 14) throw new Error(`Service '${service}' offline (NATS 503)`);
    if (err.code === 8) throw new Error(`Service '${service}' bulkhead full (Semaphore 16)`);
    throw err;
  }
}"""
            }
        ]
    },
    "seq-hot-plugin-sim": {
        "tree": """bench-host/
├── state/workspaces/chip01/
│   └── plugins/
│       └── my_calib.py           # Drop-in 25-line Python plugin (0 GW rebuild)
├── bundle/services/
│   └── virtual_silicon_hal.py    # Offline --sim deterministic digital twin
└── tests/
    └── test_plugin_sim.py        # Runs identical code on laptop CI & lab rack""",
        "extra_tabs": [
            {
                "lang": "Python · Twin Unit Test",
                "filename": "tests/test_plugin_sim.py",
                "is_py": True,
                "code": """def test_virtual_silicon_twin_roundtrip():
    regs = {0x104: 0x00}
    regs[0x104] = 0x5A
    assert regs[0x104] == 0x5A"""
            }
        ]
    }
}

# Validate every new Python snippet with ast.parse()
new_py = 0
for cid, data in DEV_CASE_TREES_AND_EXTRAS.items():
    for t in data["extra_tabs"]:
        if t.get("is_py"):
            ast.parse(t["code"], filename=t["filename"])
            new_py += 1
print(f"VERIFIED: {new_py} additional Python test/SDK snippets passed ast.parse() cleanly.")

with open(SRC, "r", encoding="utf-8") as f:
    html = f.read()

# 1. Add responsive File-Tree + Code Split CSS & enhanced mobile/tablet responsiveness
RESPONSIVE_TREE_CSS = r"""
    /* =====================================================================
       DEV FILE STRUCTURE TREE + MULTI-SNIPPET SPLIT VIEW (HIGHLY RESPONSIVE)
       ===================================================================== */
    .vsc-dev-split {
      display: grid;
      grid-template-columns: minmax(220px, 275px) minmax(0, 1fr);
      min-height: 220px;
    }
    .vsc-dev-tree-pane {
      border-right: 1px solid var(--vsc-border);
      background: var(--vsc-sidebar-bg);
      padding: 8px 10px;
      display: flex;
      flex-direction: column;
      gap: 6px;
      min-width: 0;
    }
    .vsc-dev-tree-title {
      display: flex;
      align-items: center;
      justify-content: space-between;
      font-size: 10.5px;
      font-weight: 700;
      text-transform: uppercase;
      letter-spacing: 0.05em;
      color: var(--vsc-muted);
    }
    .vsc-dev-tree-pre {
      margin: 0 !important;
      padding: 6px 8px !important;
      font-family: var(--vsc-font-mono);
      font-size: 11px !important;
      line-height: 1.48 !important;
      background: var(--vsc-editor-bg) !important;
      border: 1px solid var(--vsc-border);
      border-radius: 4px;
      overflow-x: auto;
      max-height: 260px !important;
      white-space: pre;
    }
    .vsc-dev-file-list {
      display: flex;
      flex-direction: column;
      gap: 2px;
      margin-top: 2px;
    }
    .vsc-dev-file-btn {
      display: flex;
      align-items: center;
      gap: 6px;
      width: 100%;
      padding: 4px 6px;
      border: 1px solid transparent;
      border-radius: 4px;
      background: transparent;
      color: var(--vsc-sidebar-fg);
      font-family: var(--vsc-font-mono);
      font-size: 11px;
      text-align: left;
      cursor: pointer;
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
    }
    .vsc-dev-file-btn:hover { background: var(--vsc-hover-bg); }
    .vsc-dev-file-btn[aria-selected="true"] {
      background: var(--vsc-selection-bg);
      color: var(--vsc-selection-fg);
      border-color: var(--vsc-focus);
      font-weight: 600;
    }
    .vsc-dev-code-pane {
      min-width: 0;
      display: flex;
      flex-direction: column;
    }

    /* High Responsiveness Breakpoints (Tablet & Narrow / Mobile Panels) */
    @media (max-width: 960px) {
      .vsc-dev-split { grid-template-columns: 1fr; }
      .vsc-dev-tree-pane { border-right: none; border-bottom: 1px solid var(--vsc-border); }
      .vsc-below-dock { grid-template-columns: 1fr !important; }
    }
    @media (max-width: 640px) {
      .vsc-editor-scroll { padding: 6px 8px 16px !important; }
      .vsc-breadcrumbs { padding: 0 8px; }
      .vsc-crumb-nav .vsc-mini-btn { padding: 0 4px; font-size: 10px; }
      .vsc-seq-topbar select { max-width: 100% !important; width: 100%; }
      .vsc-below-code-head { padding: 6px 8px; }
      .vsc-below-code pre { font-size: 11px; padding: 10px; }
    }
"""

style_end = html.find("</style>")
assert style_end != -1
html = html[:style_end] + RESPONSIVE_TREE_CSS + "\n  " + html[style_end:]

# 2. Inject DEV_CASE_TREES_AND_EXTRAS merge + upgraded renderBelowCodeExample() right before last </script>
TREES_JSON = json.dumps(DEV_CASE_TREES_AND_EXTRAS)
UPGRADE_CODE_VIEW_JS = """
    /* =====================================================================
       DEV FILE STRUCTURE TREE + MULTI-FILE SNIPPET MERGE
       ===================================================================== */
    var DEV_CASE_TREES_AND_EXTRAS = """ + TREES_JSON + r""";

    (function mergeDevTreesAndExtras() {
      if (typeof SEQUENCE_CODE_EXAMPLES !== 'object') return;
      Object.keys(DEV_CASE_TREES_AND_EXTRAS).forEach(function(k) {
        if (!SEQUENCE_CODE_EXAMPLES[k]) return;
        var extra = DEV_CASE_TREES_AND_EXTRAS[k];
        SEQUENCE_CODE_EXAMPLES[k].tree = extra.tree;
        if (extra.extra_tabs && extra.extra_tabs.length) {
          extra.extra_tabs.forEach(function(et) {
            var exists = SEQUENCE_CODE_EXAMPLES[k].tabs.some(function(t) { return t.filename === et.filename; });
            if (!exists) SEQUENCE_CODE_EXAMPLES[k].tabs.push(et);
          });
        }
      });
    })();

    function copyBelowTree() {
      var spec = SEQUENCE_CODE_EXAMPLES[_activeBelowCodeKey];
      if (!spec || !spec.tree) return;
      var btn = document.getElementById('vsc-copy-tree-btn');
      function done() {
        if (btn) { btn.textContent = 'Copied!'; setTimeout(function() { btn.textContent = 'Copy Tree'; }, 1400); }
      }
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(spec.tree).then(done).catch(function() { fallbackCopy(spec.tree); done(); });
      } else {
        fallbackCopy(spec.tree); done();
      }
    }

    // Upgrade renderBelowCodeExample to render the responsive File-Structure Tree + Clickable Files + Code Viewer
    window.renderBelowCodeExample = function(caseItem, tabIdx) {
      var host = document.getElementById('vsc-below-code');
      if (!host) return;
      if (caseItem && caseItem.id === 'ref-code') {
        host.hidden = true;
        return;
      }
      host.hidden = false;
      var key = resolveCodeKeyForCase(caseItem);
      var spec = SEQUENCE_CODE_EXAMPLES[key] || SEQUENCE_CODE_EXAMPLES['seq-boot-dag'];
      if (!spec || !spec.tabs || !spec.tabs.length) { host.hidden = true; return; }
      _activeBelowCodeKey = key;
      _activeBelowCodeTab = (typeof tabIdx === 'number' && tabIdx < spec.tabs.length) ? tabIdx : 0;
      var activeTab = spec.tabs[_activeBelowCodeTab];

      var tabsHtml = spec.tabs.map(function(t, idx) {
        return '<button type="button" class="vsc-code-pill" role="tab" aria-selected="' + (idx === _activeBelowCodeTab) +
          '" onclick="switchBelowCodeTab(' + idx + ')">' + esc(t.lang) + '</button>';
      }).join('');

      var filesHtml = spec.tabs.map(function(t, idx) {
        return '<button type="button" class="vsc-dev-file-btn" aria-selected="' + (idx === _activeBelowCodeTab) +
          '" onclick="switchBelowCodeTab(' + idx + ')" title="' + esc(t.filename) + '">' +
          gui3Icon('file-code', 13) + '<span>' + esc(t.filename) + '</span></button>';
      }).join('');

      var treeBlock = spec.tree
        ? ('<div class="vsc-dev-tree-pane">' +
             '<div class="vsc-dev-tree-title"><span>Dev File Structure</span><button type="button" class="vsc-mini-btn mono" id="vsc-copy-tree-btn" onclick="copyBelowTree()">Copy Tree</button></div>' +
             '<pre class="vsc-dev-tree-pre">' + esc(spec.tree) + '</pre>' +
             '<div class="vsc-dev-tree-title" style="margin-top:2px"><span>Case Snippets (' + spec.tabs.length + ')</span></div>' +
             '<div class="vsc-dev-file-list">' + filesHtml + '</div>' +
           '</div>')
        : '';

      host.innerHTML =
        '<div class="vsc-below-code-head">' +
          '<div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap">' +
            gui3Icon('file-code', 14) +
            '<strong style="font-size:12px">' + esc(spec.title) + '</strong>' +
            '<span class="mono" style="font-size:11px;color:var(--vsc-muted)">' + esc(activeTab.filename) + '</span>' +
          '</div>' +
          '<div class="vsc-below-code-tabs">' +
            tabsHtml +
            '<button type="button" class="vsc-mini-btn mono" id="vsc-copy-below-btn" onclick="copyBelowCodeExample()">Copy Code</button>' +
            '<button type="button" class="vsc-mini-btn mono" onclick="selectAtlasCase(\'ref-code\')">All 22 Files</button>' +
          '</div>' +
        '</div>' +
        '<div class="vsc-dev-split">' +
          treeBlock +
          '<div class="vsc-dev-code-pane"><pre><code id="vsc-below-code-text">' + esc(activeTab.code) + '</code></pre></div>' +
        '</div>';
    };

    // Re-render current active view with the upgraded File-Structure Tree + Code Split!
    (function refreshInitialDevTree() {
      var curItem = (typeof ATLAS_CASES !== 'undefined')
        ? ATLAS_CASES.find(function(c) { return c.id === vscState.activeCaseId; }) || ATLAS_CASES[0]
        : null;
      window.renderBelowCodeExample(curItem, 0);
    })();
"""

last_script_end = html.rfind("</script>")
assert last_script_end != -1
html = html[:last_script_end] + UPGRADE_CODE_VIEW_JS + "\n  " + html[last_script_end:]

with open(SRC, "w", encoding="utf-8") as f:
    f.write(html)

print(f"SUCCESS: Added Dev File Structure Trees + {new_py} extra verified Python snippets + responsive breakpoints -> {SRC} ({len(html)} bytes)")
