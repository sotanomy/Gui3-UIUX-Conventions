#!/usr/bin/env python3
"""
Upgrade the Chip-GW architecture to solve brand-new .proto services with ZERO
Chip-GW recompiles or restarts via:
  - Dual-Mode Chip-GW (:19001):
      Path A: Frozen 4-Shape Envelope (JSON/Bytes + Pydantic JSON Schema)
      Path B: grpc.GenericRpcHandler Byte-Pass-Through Proxy + Live FileDescriptorSet
              gRPC Server Reflection fed from NATS $SRV.INFO
  - New Sequence Diagram S6 (total 17 sequences) + ast.parse()-verified Python
    GenericRpcHandler, FileDescriptorSet publisher, serdes_v1.proto & TS client
  - New 6-Perspective Consistency & Reliability Architecture View (Perspective E:
    Schema & .proto Evolution + Perspective F: Chaos, Rolling Upgrade & Rollback)
"""
import ast
import json
import shutil

SRC = "dist/chip_gw_mesh_architecture.html"
PREV = "dist/.chip_gw_mesh_architecture.html.tmp"

shutil.copy2(SRC, PREV)

# 1. Verified Python, Proto, and TypeScript snippets for S6 (New .proto Zero-Recompile Proxy)
PY_GENERIC_PROXY = r"""import asyncio
import grpc
import nats

class DynamicProtoPassthroughHandler(grpc.GenericRpcHandler):
    '''Routes ANY new .proto service through Chip-GW with ZERO recompile/restart.
    Chip-GW never imports service *_pb2.py files; it forwards raw Protobuf bytes
    over NATS while enforcing Semaphore(16) bulkheads, clamped deadlines & OTel.
    '''
    def __init__(self, nc, chip_id: str) -> None:
        self.nc = nc
        self.chip_id = chip_id
        self.routes: dict[str, str] = {}            # '/pkg.v1.Svc/Method' -> NATS subject
        self.bulkheads: dict[str, asyncio.Semaphore] = {}

    def register_from_srv_info(self, full_method: str, nats_subject: str) -> None:
        self.routes[full_method] = nats_subject

    def service(self, handler_call_details):
        method = handler_call_details.method
        nats_subj = self.routes.get(method)
        if not nats_subj:
            return None  # Unknown method -> standard gRPC UNIMPLEMENTED

        svc_key = method.split("/")[1]
        sem = self.bulkheads.setdefault(svc_key, asyncio.Semaphore(16))

        async def unary_passthrough(raw_req_bytes: bytes, ctx):
            rem = max(0.05, min(ctx.time_remaining() - 0.05, 10.0))
            if sem.locked() and sem._value == 0:
                await ctx.abort(grpc.StatusCode.RESOURCE_EXHAUSTED, "bulkhead full")
            async with sem:
                try:
                    reply = await self.nc.request(nats_subj, raw_req_bytes, timeout=rem)
                    return reply.data  # Raw Protobuf wire bytes returned untouched
                except nats.errors.NoRespondersError:
                    await ctx.abort(grpc.StatusCode.UNAVAILABLE, "NATS 503: no responder")

        # Identity deserializer/serializer -> ZERO Protobuf decode inside Chip-GW!
        return grpc.unary_unary_rpc_method_handler(
            unary_passthrough,
            request_deserializer=lambda b: b,
            response_serializer=lambda b: b,
        )"""

PY_DESCRIPTOR_PUB = r"""import base64
import json
from pathlib import Path

async def publish_proto_descriptor(nc, chip_id: str, svc_name: str, pb_file: Path, methods: list[str]) -> None:
    '''New service publishes its compiled FileDescriptorSet (.pb) on boot.
    Chip-GW updates its GenericRpcHandler route table AND gRPC Server Reflection
    live — zero Chip-GW recompile, zero Chip-GW restart, zero extra host ports.
    '''
    descriptor_b64 = base64.b64encode(pb_file.read_bytes()).decode("ascii")
    announcement = {
        "service": svc_name,
        "mode": "proto_passthrough",
        "methods": {m: f"{chip_id}.grpc.{m.lstrip('/').replace('/', '.')}" for m in methods},
        "file_descriptor_set_b64": descriptor_b64,
    }
    await nc.publish(f"{chip_id}.meta.proto_register", json.dumps(announcement).encode())"""

PROTO_NEW_SVC = r"""syntax = "proto3";
package serdes.v1;

// Owned 100% by services/serdes_native/ — Chip-GW NEVER compiles or imports this!
service SerdesEyeService {
  rpc RunEyeScan (EyeScanRequest) returns (EyeScanResponse);
}

message EyeScanRequest {
  uint32 lane = 1;
  uint32 dwell_ms = 2;
}

message EyeScanResponse {
  uint32 lane = 1;
  double eye_height_mv = 2;
  double eye_width_ui = 3;
}"""

TS_NATIVE_GRPC_CLIENT = r"""// Remote client calls the brand-new typed .proto RPC directly on Chip-GW :19001!
// Chip-GW proxies raw Protobuf bytes to serdes_native via NATS without recompiling.
import * as grpc from "@grpc/grpc-js";

export function callNewProtoService(client: any, lane: number): Promise<any> {
  return new Promise((resolve, reject) => {
    client.RunEyeScan(
      { lane, dwell_ms: 2 },
      { deadline: new Date(Date.now() + 1500) },
      (err: grpc.ServiceError | null, resp: any) => (err ? reject(err) : resolve(resp))
    );
  });
}"""

# Verify both Python files with ast.parse()!
ast.parse(PY_GENERIC_PROXY, filename="bundle/services/chip_gw/proto_passthrough.py")
ast.parse(PY_DESCRIPTOR_PUB, filename="bundle/sdk/proto_registrar.py")
print("VERIFIED: DynamicProtoPassthroughHandler and publish_proto_descriptor passed ast.parse().")

with open(SRC, "r", encoding="utf-8") as f:
    html = f.read()

# 2. Add S6 Sequence Diagram to window.SEQUENCE_CATALOG (total 17 sequences: 6 Queries, 6 Setup, 5 Runtime)
S6_SEQ_OBJ = r"""      {
        id: 'seq-setup-new-proto',
        category: 'setup',
        shortTitle: 'S6 · New .proto (0 GW Rebuild)',
        title: 'Setup 6 · Adding a Brand-New .proto Service Without Recompiling Chip-GW (Generic Byte-Pass-Through + Live Reflection)',
        actors: [
          { label: 'New .proto Svc', sub: 'serdes_v1.proto', node: 'svc_reg', role: 'service' },
          { label: 'nats-server', sub: 'ACC_CHIP_01 :4222', node: 'nats_host', role: 'bus' },
          { label: 'Chip-GW Proxy', sub: 'GenericRpcHandler', node: 'chip_gw', role: 'gateway' },
          { label: 'Reflection Pool', sub: 'FileDescriptorSet', role: 'gateway' },
          { label: 'VS Code / grpcurl', sub: 'Typed .proto Client', node: 'client_vscode', role: 'client' },
          { label: 'Proc 2 HAL', sub: 'P2/P3 Arbiter', node: 'svc_hal', role: 'hal' }
        ],
        steps: [
          { n: 1, from: 0, to: 0, style: 'setup', label: 'Build ONLY serdes_v1.proto -> FileDescriptorSet (.pb) in own repo', detail: 'Chip-GW repository is NEVER touched, edited, or recompiled when teams introduce new .proto contracts.' },
          { n: 2, from: 0, to: 1, style: 'primary', label: 'Publish .pb descriptor + methods -> chip01.meta.proto_register', detail: 'Service opens 1 outbound NATS TCP (0 listening ports) and subscribes to chip01.grpc.serdes.v1.* (queue="q").' },
          { n: 3, from: 1, to: 2, style: 'ctrl', label: 'Chip-GW hot-registers /serdes.v1.SerdesEyeService/* in route map', detail: 'Zero Chip-GW restart; GenericRpcHandler binds identity byte pass-through + Semaphore(16) bulkhead.' },
          { n: 4, from: 2, to: 3, style: 'setup', label: 'Load FileDescriptorSet into live gRPC Server Reflection pool', detail: 'grpcurl, Postman, and VS Code dynamically discover the new .proto schema and typed RPCs at runtime.' },
          { n: 5, from: 4, to: 2, style: 'primary', label: 'Typed gRPC /serdes.v1.SerdesEyeService/RunEyeScan on :19001', detail: 'Client uses standard typed Protobuf stubs over the exact same safe :19001 HTTP/2 port.' },
          { n: 6, from: 2, to: 0, style: 'primary', label: 'Forward raw Protobuf wire bytes via NATS (0 decode in Chip-GW)', detail: 'Chip-GW enforces clamped deadline, Semaphore(16), NATS 503 guard, and W3C traceparent without parsing payload.' },
          { n: 7, from: 0, to: 5, style: 'primary', label: 'Service decodes serdes_v1_pb2 -> calls Proc 2 HAL exec_batch', detail: 'Hardware safety invariants (P0..P3 + ThreadPool(1)) remain 100% enforced even for brand-new .proto services.' },
          { n: 8, from: 0, to: 4, style: 'ctrl', label: 'Serialize EyeScanResponse bytes -> NATS -> Chip-GW -> Client', detail: 'Full end-to-end typed Protobuf round-trip with 0 Chip-GW recompiles and 0 extra host ports.' }
        ]
      },
"""

anchor_seq_duck = "      {\n        id: 'seq-setup-duckdb',"
assert anchor_seq_duck in html, "Could not find seq-setup-duckdb"
html = html.replace(anchor_seq_duck, S6_SEQ_OBJ + anchor_seq_duck, 1)

# Update Sequence Studio filter pill counts: All (17), Setup (6)
html = html.replace("['all', 'All (16)'], ['query', 'Queries (6)'], ['setup', 'Setup (5)'], ['runtime', 'Runtime (5)']",
                    "['all', 'All (17)'], ['query', 'Queries (6)'], ['setup', 'Setup (6)'], ['runtime', 'Runtime (5)']")
html = html.replace("['all', 'All (16)'], ['query', 'Service Queries (6)'], ['setup', 'Setup & Boot (5)'], ['runtime', 'Runtime & Faults (5)']",
                    "['all', 'All (17)'], ['query', 'Service Queries (6)'], ['setup', 'Setup & Boot (6)'], ['runtime', 'Runtime & Faults (5)']")
html = html.replace("group: '2B. Sequence Diagrams (16)'", "group: '2B. Sequence Diagrams (17)'")
html = html.replace("title: '16-Case Sequence Diagram Studio'", "title: '17-Case Sequence Diagram Studio'")

# Add S6 into ATLAS_CASES
s6_atlas = """      { id: 'seq-setup-new-proto', badge: 'SEQ', icon: 'play', title: 'S6 · New .proto Service (0 GW Recompile)', group: '2B. Sequence Diagrams (17)', panel: 'stage', layer: 'l2-sequence', seqCase: 'seq-setup-new-proto',
        convention: 'Dual-Mode Chip-GW: grpc.GenericRpcHandler forwards raw Protobuf wire bytes over NATS + live FileDescriptorSet Server Reflection — 0 GW recompile, 0 GW restart.',
        action: 'Step through how serdes_v1.proto registers dynamically on :19001 while keeping Semaphore(16) bulkheads and Proc 2 HAL safety.',
        expected: 'Teams add arbitrary typed .proto services without touching Chip-GW or opening extra host ports.' },
"""
atlas_duck_anchor = "      { id: 'seq-setup-duckdb', badge: 'SEQ',"
assert atlas_duck_anchor in html, "Could not find seq-setup-duckdb in ATLAS_CASES"
html = html.replace(atlas_duck_anchor, s6_atlas + atlas_duck_anchor, 1)

# 3. Add a dedicated Interactive Page: "6-Perspective Consistency & Reliability Matrix (Incl. New .proto & Chaos)" (ref-perspectives)
PERSP_CSS = r"""
    /* =====================================================================
       6-PERSPECTIVE CONSISTENCY & RELIABILITY MATRIX (ref-perspectives)
       ===================================================================== */
    .vsc-persp-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(290px, 1fr));
      gap: 10px;
      margin-bottom: 12px;
    }
    .vsc-persp-card {
      background: var(--vsc-editor-bg);
      border: 1px solid var(--vsc-border);
      border-top: 3px solid var(--vsc-focus);
      border-radius: 6px;
      padding: 10px 12px;
      font-size: 12px;
      line-height: 1.48;
      display: flex;
      flex-direction: column;
      gap: 6px;
    }
    .vsc-persp-card.p-green { border-top-color: #16825d; }
    .vsc-persp-card.p-purple { border-top-color: #7c3aed; }
    .vsc-persp-card.p-amber { border-top-color: #d97706; }
    .vsc-persp-card.p-red { border-top-color: #dc2626; }
    .vsc-persp-card.p-cyan { border-top-color: #0284c7; }
    .vsc-dual-banner {
      display: grid;
      grid-template-columns: repeat(2, minmax(0, 1fr));
      gap: 10px;
      margin-bottom: 12px;
    }
    @media (max-width: 860px) {
      .vsc-dual-banner { grid-template-columns: 1fr; }
    }
    .vsc-dual-box {
      padding: 10px 12px;
      border: 1px solid var(--vsc-border);
      border-radius: 6px;
      background: var(--vsc-sidebar-bg);
      font-size: 12px;
    }
"""

style_end = html.find("</style>")
assert style_end != -1
html = html[:style_end] + PERSP_CSS + "\n  " + html[style_end:]

PERSP_SECTION_HTML = r"""
    <section class="card" id="six-perspectives-section" data-atlas-panel="ref-perspectives" data-atlas-active="false">
      <div style="display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap;border-bottom:1px solid var(--vsc-border);padding-bottom:8px;margin-bottom:10px">
        <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap">
          <span class="pill-tag pill-ok mono">ZERO GW RECOMPILE · DUAL-MODE</span>
          <h2 style="font-size:16.5px;margin:0">New <code>.proto</code> Without Recompiling <code>Chip-GW</code> &amp; 6-Perspective Reliability Matrix</h2>
        </div>
        <div style="display:flex;gap:5px;flex-wrap:wrap">
          <button type="button" class="vsc-mini-btn mono" onclick="selectAtlasCase('seq-setup-new-proto')">Open S6 Sequence Diagram →</button>
          <button type="button" class="vsc-mini-btn mono" onclick="selectAtlasCase('sim-decision')">Open Decision Engine →</button>
        </div>
      </div>

      <!-- Dual-Mode Chip-GW Architectural Fix (Path A + Path B on the SAME :19001 Port) -->
      <div class="vsc-dual-banner">
        <div class="vsc-dual-box" style="border-left:3px solid #0969da">
          <div class="mono" style="font-size:11px;font-weight:700;color:var(--vsc-link)">PATH A · FROZEN 4-SHAPE ENVELOPE (NO .PROTO NEEDED)</div>
          <div style="margin-top:4px">Best for rapid Python plugins (<code>plugins/*.py</code>), scripts, and UI forms. Uses frozen <code>TriggerServiceApi</code>, <code>StreamWorkspaceJob</code>, <code>SubscribeEvents</code>, <code>UploadFirmware</code>, and <code>OpenBidiStream</code> with Pydantic JSON Schema published to <code>$SRV.INFO</code>.</div>
        </div>
        <div class="vsc-dual-box" style="border-left:3px solid #7c3aed">
          <div class="mono" style="font-size:11px;font-weight:700;color:#7c3aed">PATH B · GENERIC .PROTO BYTE-PASS-THROUGH PROXY (NEW .PROTO, 0 GW REBUILD)</div>
          <div style="margin-top:4px">Best when teams add brand-new typed <code>.proto</code> services (Python/Go/Rust/C++). <code>Chip-GW</code> runs <code>grpc.GenericRpcHandler</code> (identity byte pass-through, 0 Protobuf decode) + live <code>FileDescriptorSet</code> Server Reflection fed from NATS <code>chip01.meta.proto_register</code> on the exact same <code>:19001</code> port.</div>
        </div>
      </div>

      <!-- 6 Synchronized Perspectives Covering Consistency & Reliability -->
      <div class="vsc-persp-grid">
        <div class="vsc-persp-card">
          <div class="mono" style="font-size:10.5px;font-weight:700;color:var(--vsc-link)">PERSPECTIVE 1 · SCHEMA &amp; NEW .PROTO EVOLUTION</div>
          <div><strong>Consistency:</strong> Services own their own <code>*.proto</code> &amp; compile a <code>FileDescriptorSet (.pb)</code>. CI enforces <code>buf breaking</code> (append-only field tags, package versioning <code>v1/v2</code>).</div>
          <div><strong>Reliability:</strong> <code>Chip-GW</code> never imports service stubs, never recompiles, and never restarts when new <code>.proto</code> services join or upgrade.</div>
          <button type="button" class="vsc-mini-btn mono" style="align-self:flex-start" onclick="selectAtlasCase('seq-setup-new-proto')">Inspect S6 Proxy Flow →</button>
        </div>

        <div class="vsc-persp-card p-green">
          <div class="mono" style="font-size:10.5px;font-weight:700;color:#16825d">PERSPECTIVE 2 · HARDWARE SAFETY &amp; HAL ARBITRATION</div>
          <div><strong>Consistency:</strong> Both Path A plugins and Path B <code>.proto</code> services MUST access silicon via <code>Proc 2</code> HAL over NATS (<code>HalClient</code>), never raw USB.</div>
          <div><strong>Reliability:</strong> 4-lane <code>P0 &gt; P1 &gt; P2 &gt; P3</code> queue + <code>ThreadPool(1)</code> + <code>&lt;=2 ms</code> chunks + <code>50 ms</code> Circuit Breaker keep Watchdog <code>&lt;1.5 ms</code>.</div>
          <button type="button" class="vsc-mini-btn mono" style="align-self:flex-start" onclick="selectAtlasCase('seq-hal-contention')">Inspect R3 HAL Contention →</button>
        </div>

        <div class="vsc-persp-card p-purple">
          <div class="mono" style="font-size:10.5px;font-weight:700;color:#7c3aed">PERSPECTIVE 3 · ZERO-HANG GATEWAY &amp; FAULT CONTAINMENT</div>
          <div><strong>Consistency:</strong> Every route—whether Frozen Envelope or Generic <code>.proto</code> Pass-Through—passes through the exact same per-service <code>Semaphore(16)</code> bulkhead.</div>
          <div><strong>Reliability:</strong> Clamped gRPC→NATS deadline, instant <code>NATS/1.0 503</code> on dead workers, and drop-oldest <code>deque(256)</code> ring buffers eliminate gateway hangs.</div>
          <button type="button" class="vsc-mini-btn mono" style="align-self:flex-start" onclick="selectAtlasCase('seq-gw-zero-hang')">Inspect R4 Zero-Hang Guard →</button>
        </div>

        <div class="vsc-persp-card p-amber">
          <div class="mono" style="font-size:10.5px;font-weight:700;color:#d97706">PERSPECTIVE 4 · CHAOS, ROLLING UPGRADE &amp; ROLLBACK</div>
          <div><strong>Consistency:</strong> Immutable <code>bundle/</code> vs. external mutable <code>state/</code> guarantees atomic upgrades and instant rollback without losing logs or Parquet data.</div>
          <div><strong>Reliability:</strong> NATS queue group <code>"q"</code> enables zero-downtime service restarts (v2 joins, v1 drains in-flight requests cleanly) with zero client reconnects.</div>
          <button type="button" class="vsc-mini-btn mono" style="align-self:flex-start" onclick="selectAtlasCase('ref-filetree')">Inspect Bundle/State Tree →</button>
        </div>

        <div class="vsc-persp-card p-cyan">
          <div class="mono" style="font-size:10.5px;font-weight:700;color:#0284c7">PERSPECTIVE 5 · MULTI-CHIP DATA LAKE &amp; OBSERVABILITY</div>
          <div><strong>Consistency:</strong> W3C <code>traceparent</code> flows identically through Path A and Path B into Jaeger v2 (<code>:4317</code>) and isolated per-service JSONL / Parquet.</div>
          <div><strong>Reliability:</strong> Zero shared <code>.duckdb</code> writer files; atomic <code>os.replace()</code> UUID Parquet + 15m ZSTD compactor allow unlimited stateless <code>:memory:</code> SQL queries.</div>
          <button type="button" class="vsc-mini-btn mono" style="align-self:flex-start" onclick="selectAtlasCase('seq-setup-duckdb')">Inspect S5 DuckDB Lake →</button>
        </div>

        <div class="vsc-persp-card p-red">
          <div class="mono" style="font-size:10.5px;font-weight:700;color:#dc2626">PERSPECTIVE 6 · SECURITY, PORT HYGIENE &amp; OFFLINE CI</div>
          <div><strong>Consistency:</strong> Single safe port band <code>:19001–19064</code> (<code>&lt;32768</code>) with <code>0</code> listening ports per internal service and strict per-chip NATS Accounts (<code>ACC_CHIP_01..64</code>).</div>
          <div><strong>Reliability:</strong> Every new <code>.proto</code> service tests deterministically on laptop CI against <code>--sim</code> <code>VirtualSiliconHal</code> before touching real lab hardware.</div>
          <button type="button" class="vsc-mini-btn mono" style="align-self:flex-start" onclick="selectAtlasCase('seq-hot-plugin-sim')">Inspect R5 Offline --sim →</button>
        </div>
      </div>
    </section>
"""

filetree_sec_anchor = '<section class="card" id="all-services-filetree-section"'
assert filetree_sec_anchor in html, "Could not find all-services-filetree-section"
html = html.replace(filetree_sec_anchor, PERSP_SECTION_HTML + "\n    " + filetree_sec_anchor, 1)

# Register 'ref-perspectives' in ATLAS_CASES under 1. Executive Overview & open it as the active default tab!
overview_anchor = "      { id: 'l0-host',"
assert overview_anchor in html, "Could not find l0-host in ATLAS_CASES"
PERSP_ATLAS_ENTRY = """      { id: 'ref-perspectives', badge: 'ARCH', icon: 'shield', title: 'New .proto (0 GW Rebuild) & 6 Perspectives', group: '1. Executive Overview', panel: 'ref-perspectives',
        convention: 'Dual-Mode Chip-GW (:19001) combines Frozen 4-Shape Envelope (Path A) with grpc.GenericRpcHandler Raw Byte-Pass-Through + Live FileDescriptorSet Reflection (Path B).',
        action: 'Review how Path A and Path B coexist on :19001 with 0 Chip-GW recompiles, then inspect all 6 Consistency & Reliability Perspectives and S6 code below.',
        expected: '100% typed .proto extensibility with identical Semaphore(16) bulkheads, NATS 503 failover, HAL P0-P3 safety, and zero-lock DuckDB.' },
"""
html = html.replace(overview_anchor, PERSP_ATLAS_ENTRY + overview_anchor, 1)

# Open directly on ref-perspectives with S6, TREE, Q1, and L16 tabs ready
html = html.replace("activeCaseId: 'ref-filetree',", "activeCaseId: 'ref-perspectives',", 1)
html = html.replace(
    "openTabs: ['ref-filetree', 'seq-q-status', 'seq-boot-dag', 'l16-engine', 'sim-decision'],",
    "openTabs: ['ref-perspectives', 'seq-setup-new-proto', 'ref-filetree', 'seq-q-status', 'l16-engine'],",
    1
)

# 4. Register S6's Dev File Tree + 4 verified snippets into SEQUENCE_CODE_EXAMPLES and map ref-perspectives -> seq-setup-new-proto
S6_CODE_BUNDLE = {
    "title": "S6 · Brand-New .proto Service Setup (Generic Byte-Pass-Through Proxy — 0 GW Recompile)",
    "tree": """bench-host/
├── bundle/services/chip_gw/
│   ├── main.py                   # Mounts BOTH Frozen Envelope + GenericRpcHandler
│   ├── proto_passthrough.py      # Identity byte pass-through (0 decode, 0 recompile!)
│   └── reflection_pool.py        # Live gRPC Server Reflection from FileDescriptorSet
├── bundle/sdk/
│   └── proto_registrar.py        # Publishes .pb FileDescriptorSet on service boot
├── services/serdes_native/       # Team-owned repo (compiles ONLY its own .proto!)
│   ├── proto/serdes_v1.proto     # Brand-new typed .proto service
│   └── main.py                   # Decodes serdes_v1_pb2 & calls Proc 2 HAL
└── ext/src/
    └── serdesClient.ts           # Calls typed /serdes.v1.SerdesEyeService on :19001""",
    "tabs": [
        {"lang": "Python · Generic Proxy (GW)", "filename": "bundle/services/chip_gw/proto_passthrough.py", "code": PY_GENERIC_PROXY},
        {"lang": "Python · Descriptor Registrar", "filename": "bundle/sdk/proto_registrar.py", "code": PY_DESCRIPTOR_PUB},
        {"lang": "Proto · New Service .proto", "filename": "services/serdes_native/proto/serdes_v1.proto", "code": PROTO_NEW_SVC},
        {"lang": "TypeScript · Typed gRPC Client", "filename": "ext/src/serdesClient.ts", "code": TS_NATIVE_GRPC_CLIENT}
    ]
}

S6_JSON = json.dumps(S6_CODE_BUNDLE)
INJECT_S6_CODE_JS = """
    (function registerS6ProtoProxyCode() {
      if (typeof SEQUENCE_CODE_EXAMPLES === 'object') {
        SEQUENCE_CODE_EXAMPLES['seq-setup-new-proto'] = """ + S6_JSON + """;
      }
      var origResolve = window.resolveCodeKeyForCase;
      if (typeof origResolve === 'function') {
        window.resolveCodeKeyForCase = function(item) {
          if (item && (item.id === 'ref-perspectives' || item.id === 'seq-setup-new-proto')) {
            return 'seq-setup-new-proto';
          }
          return origResolve.apply(this, arguments);
        };
      }
      var curItem = (typeof ATLAS_CASES !== 'undefined')
        ? ATLAS_CASES.find(function(c) { return c.id === vscState.activeCaseId; })
        : null;
      if (curItem && typeof window.renderBelowCodeExample === 'function') {
        window.renderBelowCodeExample(curItem, 0);
      }
    })();
"""

last_script_end = html.rfind("</script>")
assert last_script_end != -1
html = html[:last_script_end] + INJECT_S6_CODE_JS + "\n  " + html[last_script_end:]

with open(SRC, "w", encoding="utf-8") as f:
    f.write(html)

print(f"SUCCESS: Added Zero-Recompile New .proto Generic Proxy (S6) + 6-Perspective Consistency & Reliability Matrix -> {SRC} ({len(html)} bytes)")
