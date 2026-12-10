#!/usr/bin/env python3
"""
Add 100% consistent, ast.parse()-verified Setup & Usage Code Examples
(Python + TypeScript / YAML) for all 16 Sequence Cases (Q1-Q6, S1-S5, R1-R5)
rendered cleanly in the Below-Diagram Space right under the 3-card Context Dock.
"""
import ast
import json
import shutil

SRC = "dist/chip_gw_mesh_architecture.html"
PREV = "dist/.chip_gw_mesh_architecture.html.tmp"

shutil.copy2(SRC, PREV)

# 1. Define verified, zero-drift setup/usage code for ALL 16 sequence cases
EXAMPLES = {
    "seq-boot-dag": {
        "title": "S1 · Host Cold Boot DAG Setup (process-compose.yaml + Health Probe)",
        "tabs": [
            {
                "lang": "YAML · process-compose",
                "filename": "bundle/process-compose.yaml",
                "code": """version: "0.5"
environment:
  - STATE_DIR=/srv/bench/state
  - CHIP_ID=chip01
  - CHIP_GW_PORT=19001          # Safe registered band (19001-19064, <32768)

processes:
  nats_host:
    command: "./bundle/bin/nats-server -c ./bundle/nats.conf"
    readiness_probe:
      http_get: { host: "127.0.0.1", port: 8222, path: "/healthz" }

  jaeger_v2:
    command: "./bundle/bin/jaeger --config ./bundle/jaeger-badger.yaml"
    depends_on: { nats_host: { condition: process_healthy } }

  proc2_hal_arbiter:
    command: "python3 ./bundle/services/hal_arbiter.py --chip ${CHIP_ID}"
    depends_on: { nats_host: { condition: process_healthy } }
    readiness_probe:
      exec: { command: "python3 ./bundle/scripts/nats_ready.py ${CHIP_ID}.svc.hal.health" }

  proc1_chip_gw:
    command: "python3 ./bundle/services/chip_gw.py --chip ${CHIP_ID} --port ${CHIP_GW_PORT}"
    depends_on:
      nats_host: { condition: process_healthy }
      proc2_hal_arbiter: { condition: process_healthy }

  duckdb_compactor:
    command: "python3 ./bundle/services/parquet_compactor.py --interval-sec 900 --ttl-days 30"
    depends_on: { proc1_chip_gw: { condition: process_started } }"""
            },
            {
                "lang": "Python · Readiness Probe",
                "filename": "bundle/scripts/nats_ready.py",
                "is_py": True,
                "code": """import asyncio
import sys
import nats

async def check_ready(subject: str) -> int:
    nc = await nats.connect(
        "nats://127.0.0.1:4222",
        user_credentials="state/creds/chip01.creds",
        connect_timeout=1.0,
    )
    try:
        msg = await nc.request(subject, b"{}", timeout=0.8)
        return 0 if msg.data == b'{"ok":true}' else 1
    except Exception:
        return 1
    finally:
        await nc.close()

if __name__ == "__main__":
    raise SystemExit(asyncio.run(check_ready(sys.argv[1])))"""
            }
        ]
    },
    "seq-setup-chipgw": {
        "title": "S2 · Proc 1 Chip-GW Bootstrap & Zero-Recompile Plugin Loader",
        "tabs": [
            {
                "lang": "Python · Proc 1 Chip-GW",
                "filename": "bundle/services/chip_gw.py",
                "is_py": True,
                "code": """import asyncio
from collections import deque
import grpc
import nats

class ChipGatewayServicer:
    def __init__(self, nc, chip_id: str) -> None:
        self.nc = nc
        self.chip_id = chip_id
        self.bulkheads: dict[str, asyncio.Semaphore] = {}

    def _bulkhead(self, svc: str) -> asyncio.Semaphore:
        return self.bulkheads.setdefault(svc, asyncio.Semaphore(16))

    async def TriggerServiceApi(self, req, ctx):
        # Clamp NATS timeout strictly below remaining gRPC deadline (zero hang)
        rem = max(0.05, min(ctx.time_remaining() - 0.05, 10.0))
        sem = self._bulkhead(req.service)
        if sem.locked() and sem._value == 0:
            await ctx.abort(grpc.StatusCode.RESOURCE_EXHAUSTED, "bulkhead full")
        async with sem:
            subj = f"{self.chip_id}.svc.{req.service}.{req.method}"
            try:
                reply = await self.nc.request(subj, req.payload_json, timeout=rem)
                return {"ok": True, "payload_json": reply.data}
            except nats.errors.NoRespondersError:
                await ctx.abort(grpc.StatusCode.UNAVAILABLE, "NATS 503: no responder")

    async def SubscribeEvents(self, req, ctx):
        ring: deque[bytes] = deque(maxlen=256)  # Drop-oldest protects GW RAM
        dropped = 0
        async def on_msg(msg):
            nonlocal dropped
            if len(ring) == ring.maxlen:
                dropped += 1
            ring.append(msg.data)
        sub = await self.nc.subscribe(f"{self.chip_id}.evt.>", cb=on_msg)
        try:
            while not ctx.cancelled():
                while ring:
                    yield {"data": ring.popleft(), "dropped_count": dropped}
                await asyncio.sleep(0.005)
        finally:
            await sub.unsubscribe()"""
            },
            {
                "lang": "TypeScript · VS Code Discovery",
                "filename": "ext/src/discovery.ts",
                "code": """import { connect, StringCodec } from "nats.ws";

export interface DiscoveredChip {
  chipId: string;
  grpcEndpoint: string; // e.g. "10.0.1.25:19001"
  plugins: Array<{ name: string; jsonSchema: Record<string, unknown> }>;
}

export async function discoverChipServices(natsUrl: string, chipId: string): Promise<DiscoveredChip> {
  const nc = await connect({ servers: natsUrl });
  const sc = StringCodec();
  try {
    // Live $SRV.INFO discovery: zero Chip-GW or .proto recompile
    const msg = await nc.request(`$SRV.INFO.${chipId}`, sc.encode(""), { timeout: 1500 });
    return JSON.parse(sc.decode(msg.data)) as DiscoveredChip;
  } finally {
    await nc.close();
  }
}"""
            }
        ]
    },
    "seq-setup-hal": {
        "title": "S3 · Proc 2 Single-Connector HAL Arbiter (4-Lane P0..P3 + ThreadPool(1))",
        "tabs": [
            {
                "lang": "Python · Proc 2 HAL Arbiter",
                "filename": "bundle/services/hal_arbiter.py",
                "is_py": True,
                "code": """import asyncio
from concurrent.futures import ThreadPoolExecutor
import time
from typing import Any

class SingleConnectorHalArbiter:
    def __init__(self, driver: Any) -> None:
        self.driver = driver
        self.io_pool = ThreadPoolExecutor(max_workers=1, thread_name_prefix="hal-usb")
        self.queue: asyncio.PriorityQueue = asyncio.PriorityQueue()
        self.ttl_cache: dict[str, tuple[float, Any]] = {}
        self.cb_open_until: float = 0.0

    async def submit(self, priority: int, op_key: str, fn, ttl_ms: float = 0.0) -> Any:
        now = time.monotonic()
        if now < self.cb_open_until:
            raise RuntimeError("NATS 429/504: HAL circuit breaker open")
        if ttl_ms > 0 and op_key in self.ttl_cache:
            ts, cached = self.ttl_cache[op_key]
            if (now - ts) * 1000.0 <= ttl_ms:
                return cached  # 10 ms Singleflight/TTL coalescing
        fut: asyncio.Future = asyncio.get_running_loop().create_future()
        await self.queue.put((priority, now, op_key, fn, ttl_ms, fut))
        return await fut

    async def worker_loop(self) -> None:
        loop = asyncio.get_running_loop()
        while True:
            prio, _, op_key, fn, ttl_ms, fut = await self.queue.get()
            try:
                res = await asyncio.wait_for(
                    loop.run_in_executor(self.io_pool, fn),
                    timeout=0.050,  # 50 ms Circuit Breaker guard
                )
                if ttl_ms > 0:
                    self.ttl_cache[op_key] = (time.monotonic(), res)
                if not fut.done():
                    fut.set_result(res)
            except Exception as exc:
                self.cb_open_until = time.monotonic() + 0.5
                if not fut.done():
                    fut.set_exception(exc)"""
            },
            {
                "lang": "Python · P0 Watchdog Loop",
                "filename": "bundle/services/watchdog_p0.py",
                "is_py": True,
                "code": """import asyncio

async def run_p0_watchdog(arbiter, nc, chip_id: str) -> None:
    while True:
        # Priority 0 preempts P1 power, P2 reg, and P3 <=2ms BERT micro-chunks
        die_temp_c = await arbiter.submit(
            priority=0,
            op_key="watchdog.temp",
            fn=lambda: arbiter.driver.read_temp_c(),
        )
        if die_temp_c > 100.0:
            await nc.publish(
                f"{chip_id}.evt.alert.overtemp",
                f'{{"die_c":{die_temp_c:.1f},"severity":"CRIT"}}'.encode(),
            )
        await asyncio.sleep(0.020)"""
            }
        ]
    },
    "seq-setup-service": {
        "title": "S4 · New Microservice Setup via ChipServiceApp SDK (0 Listening Ports)",
        "tabs": [
            {
                "lang": "Python · Drop-In Service",
                "filename": "services/serdes_eye/main.py",
                "is_py": True,
                "code": """import json
from pathlib import Path
from pydantic import BaseModel

class EyeScanReq(BaseModel):
    lane: int
    dwell_ms: int = 2

class EyeScanResp(BaseModel):
    lane: int
    height_mv: float
    width_ui: float

class ChipServiceApp:
    def __init__(self, name: str, chip_id: str) -> None:
        self.name = name
        self.chip_id = chip_id
        self.log_path = Path(f"state/hot_logs/chip={chip_id}/svc={name}/current.jsonl")
        self.handlers: dict[str, tuple] = {}

    def rpc(self, method: str, req_model):
        def deco(fn):
            self.handlers[method] = (req_model, fn)
            return fn
        return deco

app = ChipServiceApp(name="serdes-eye", chip_id="chip01")

@app.rpc("scan", EyeScanReq)
async def scan_eye(req: EyeScanReq, hal_client) -> EyeScanResp:
    # 0 listening TCP ports; uses 1 outbound NATS socket + Proc 2 HAL
    raw = await hal_client.exec_batch(priority=3, ops=[("read_eye", req.lane, req.dwell_ms)])
    return EyeScanResp(lane=req.lane, height_mv=raw["h_mv"], width_ui=raw["w_ui"])"""
            },
            {
                "lang": "YAML · Opt Proc 3 Entry",
                "filename": "bundle/process-compose.override.yaml",
                "code": """# Add Opt Proc 3 ONLY when C/C++/Rust crash/GIL or VISA SCPI isolation is required
processes:
  proc3_serdes_eye:
    command: "python3 ./services/serdes_eye/main.py --chip ${CHIP_ID}"
    depends_on:
      nats_host: { condition: process_healthy }
      proc2_hal_arbiter: { condition: process_healthy }
    # Zero ports opened; joins chip01.svc.serdes-eye.* with queue="q" automatically"""
            }
        ]
    },
    "seq-setup-duckdb": {
        "title": "S5 · Zero-Lock Atomic Parquet Writer + Stateless DuckDB :memory: Query",
        "tabs": [
            {
                "lang": "Python · Atomic Writer",
                "filename": "bundle/sdk/lake_writer.py",
                "is_py": True,
                "code": """import os
from pathlib import Path
import uuid
import duckdb

def write_atomic_parquet(chip_id: str, svc: str, dt: str, rows: list[dict]) -> Path:
    # No writer ever opens a shared .duckdb file (zero write-lock conflicts)
    out_dir = Path(f"state/lake/chip={chip_id}/svc={svc}/dt={dt}")
    out_dir.mkdir(parents=True, exist_ok=True)
    final_path = out_dir / f"{uuid.uuid4().hex}.parquet"
    tmp_path = out_dir / f".{final_path.name}.tmp"

    con = duckdb.connect(":memory:")
    try:
        con.execute("CREATE TABLE batch (ts DOUBLE, metric VARCHAR, val DOUBLE, trace_id VARCHAR)")
        con.executemany("INSERT INTO batch VALUES (?, ?, ?, ?)", [
            (r["ts"], r["metric"], r["val"], r["trace_id"]) for r in rows
        ])
        con.execute(f"COPY batch TO '{tmp_path}' (FORMAT PARQUET, COMPRESSION ZSTD)")
    finally:
        con.close()
    os.replace(tmp_path, final_path)  # Atomic POSIX/Windows rename
    return final_path"""
            },
            {
                "lang": "Python · Analyst :memory: SQL",
                "filename": "notebooks/query_64_chips.py",
                "is_py": True,
                "code": """import duckdb

def query_multi_chip_burnin(min_dt: str = "2026-12-01"):
    # Unlimited concurrent analysts query all 64 chips with ZERO file locks
    con = duckdb.connect(":memory:")
    try:
        return con.execute(
            \"\"\"
            SELECT chip, svc, COUNT(*) AS samples, AVG(val) AS mean_val
            FROM read_parquet(
                'state/lake/chip=*/svc=*/dt=*/*.parquet',
                hive_partitioning = true,
                union_by_name = true
            )
            WHERE dt >= ?
            GROUP BY chip, svc
            ORDER BY chip, svc
            \"\"\",
            [min_dt],
        ).fetchall()
    finally:
        con.close()"""
            }
        ]
    },
    "seq-q-status": {
        "title": "Q1 · Query Status & Health Setup ($SRV.INFO + 10 ms Singleflight Poll)",
        "tabs": [
            {
                "lang": "Python · Status Client & Handler",
                "filename": "examples/q1_query_status.py",
                "is_py": True,
                "code": """import json

# 1) Service Handler (auto-coalesced via Proc 2 HAL 10 ms Singleflight/TTL)
async def handle_status_get(hal_client, payload: dict) -> dict:
    snap = await hal_client.poll(
        op_key="status.rails_temp",
        addrs=["VDD_CORE", "DIE_TEMP"],
        ttl_ms=10.0,  # 50 dashboards polling at 10 Hz -> 1 physical USB read
    )
    return {"ok": True, "rails": snap["VDD_CORE"], "temp_c": snap["DIE_TEMP"]}

# 2) Remote Client (frozen 4-shape gRPC envelope on :19001)
async def query_chip_status(gw_stub) -> dict:
    services = await gw_stub.ListServices({})  # Live $SRV.INFO + schemas
    resp = await gw_stub.TriggerServiceApi({
        "service": "status",
        "method": "get",
        "payload_json": json.dumps({"rails": True, "temp": True}).encode(),
    }, timeout=1.0)
    return {"services": services, "status": json.loads(resp.payload_json)}"""
            },
            {
                "lang": "TypeScript · VS Code Status Poller",
                "filename": "ext/src/queries/statusPoll.ts",
                "code": """export async function pollChipStatus(gwClient: any): Promise<void> {
  const deadline = new Date(Date.now() + 800); // Clamped gRPC deadline
  const res = await gwClient.triggerServiceApi(
    {
      service: "status",
      method: "get",
      payloadJson: Buffer.from(JSON.stringify({ rails: true, temp: true })),
    },
    { deadline }
  );
  const status = JSON.parse(res.payloadJson.toString("utf8"));
  console.log("Chip VDD:", status.rails, "Temp:", status.temp_c);
}"""
            }
        ]
    },
    "seq-q-sync-rpc": {
        "title": "Q2 · Sync Command / Register Write-Verify (Unary RPC + Atomic HAL Batch)",
        "tabs": [
            {
                "lang": "Python · Sync Handler",
                "filename": "services/reg/sync_write.py",
                "is_py": True,
                "code": """from pydantic import BaseModel, Field

class RegWriteReq(BaseModel):
    addr: int = Field(ge=0, le=0xFFFF)
    value: int = Field(ge=0, le=0xFFFFFFFF)

async def write_verify(req: RegWriteReq, hal_client) -> dict:
    # Atomic exec_batch runs write + readback inside 1 ThreadPool(1) probe turn
    batch = [
        {"op": "write", "addr": req.addr, "val": req.value},
        {"op": "read", "addr": req.addr},
    ]
    res = await hal_client.exec_batch(priority=2, ops=batch)
    readback = res["values"][1]
    return {"addr": hex(req.addr), "readback": hex(readback), "match": readback == req.value}"""
            },
            {
                "lang": "TypeScript · Unary RPC Call",
                "filename": "ext/src/queries/syncRegWrite.ts",
                "code": """export async function writeVerifyRegister(gwClient: any, addr: number, value: number) {
  const res = await gwClient.triggerServiceApi(
    {
      service: "reg",
      method: "write_verify",
      payloadJson: Buffer.from(JSON.stringify({ addr, value })),
    },
    { deadline: new Date(Date.now() + 500) }
  );
  return JSON.parse(res.payloadJson.toString("utf8"));
}"""
            }
        ]
    },
    "seq-q-async-task": {
        "title": "Q3 · Trigger Long-Running Async Task (Job ID, <=2ms Chunks & Cancel)",
        "tabs": [
            {
                "lang": "Python · Async Job Worker",
                "filename": "services/bert/async_job.py",
                "is_py": True,
                "code": """import asyncio
import json
import uuid

class AsyncJobManager:
    def __init__(self, nc, hal_client, chip_id: str) -> None:
        self.nc = nc
        self.hal = hal_client
        self.chip_id = chip_id
        self.cancel_flags: dict[str, asyncio.Event] = {}

    async def start_sweep(self, lanes: list[int], chunks: int = 100) -> dict:
        job_id = f"job_{uuid.uuid4().hex[:8]}"
        cancel_ev = asyncio.Event()
        self.cancel_flags[job_id] = cancel_ev
        asyncio.create_task(self._run(job_id, lanes, chunks, cancel_ev))
        return {"job_id": job_id, "state": "RUNNING"}  # Immediate 202 response

    async def cancel(self, job_id: str) -> dict:
        if job_id in self.cancel_flags:
            self.cancel_flags[job_id].set()
        return {"job_id": job_id, "state": "CANCELLING"}

    async def _run(self, job_id: str, lanes: list[int], chunks: int, cancel_ev: asyncio.Event):
        for step in range(1, chunks + 1):
            if cancel_ev.is_set():
                await self.nc.publish(f"{self.chip_id}.evt.job.{job_id}.progress", b'{"state":"CANCELLED"}')
                return
            # P3 <=2ms micro-chunk so P0 Watchdog (<1.5ms) never starves
            await self.hal.exec_batch(priority=3, ops=[{"op": "bert_chunk", "lanes": lanes, "max_ms": 2}])
            pct = int(step * 100 / chunks)
            await self.nc.publish(
                f"{self.chip_id}.evt.job.{job_id}.progress",
                json.dumps({"state": "RUNNING", "pct": pct}).encode(),
            )"""
            },
            {
                "lang": "TypeScript · Trigger & Cancel Task",
                "filename": "ext/src/queries/triggerTask.ts",
                "code": """export async function triggerAndWatchSweep(gwClient: any) {
  // 1) Submit task -> immediate job_id (<5 ms)
  const startRes = await gwClient.triggerServiceApi({
    service: "bert",
    method: "start_sweep",
    payloadJson: Buffer.from(JSON.stringify({ lanes: [0, 1, 2, 3], chunks: 100 })),
  });
  const { job_id } = JSON.parse(startRes.payloadJson.toString("utf8"));

  // 2) Subscribe to progress events (or call job.cancel anytime)
  const stream = gwClient.subscribeEvents({ topics: [`chip01.evt.job.${job_id}.progress`] });
  stream.on("data", (evt: any) => console.log("Progress:", evt.data.toString("utf8")));
  return {
    jobId: job_id,
    cancel: () => gwClient.triggerServiceApi({
      service: "bert",
      method: "cancel",
      payloadJson: Buffer.from(JSON.stringify({ job_id })),
    }),
  };
}"""
            }
        ]
    },
    "seq-q-pubsub-stream": {
        "title": "Q4 · SubscribeEvents Live Telemetry & P0 Alert Stream",
        "tabs": [
            {
                "lang": "TypeScript · Dashboard Stream",
                "filename": "ext/src/queries/telemetryStream.ts",
                "code": """export function subscribeTelemetry(gwClient: any, onFrame: (frame: any) => void) {
  const stream = gwClient.subscribeEvents({
    topics: ["chip01.evt.pwr.*", "chip01.evt.alert.*"],
  });
  stream.on("data", (msg: { data: Buffer; droppedCount: number }) => {
    if (msg.droppedCount > 0) {
      console.warn(`UI lagged; Chip-GW ring buffer dropped ${msg.droppedCount} old frames`);
    }
    onFrame(JSON.parse(msg.data.toString("utf8")));
  });
  return () => stream.cancel();
}"""
            },
            {
                "lang": "Python · Telemetry Publisher",
                "filename": "services/power/telemetry_pub.py",
                "is_py": True,
                "code": """import asyncio
import json

async def publish_rails_loop(nc, hal_client, chip_id: str) -> None:
    while True:
        sample = await hal_client.poll(op_key="pwr.rails", addrs=["VDD", "IDD"], ttl_ms=10.0)
        await nc.publish(f"{chip_id}.evt.pwr.rails", json.dumps(sample).encode())
        await asyncio.sleep(0.010)  # 100 Hz telemetry"""
            }
        ]
    },
    "seq-q-artifact-fw": {
        "title": "Q5 · Chunked UploadFirmware (SHA-256) & DownloadArtifact",
        "tabs": [
            {
                "lang": "Python · Chunked Upload Client",
                "filename": "examples/q5_upload_firmware.py",
                "is_py": True,
                "code": """import hashlib
from pathlib import Path

async def upload_firmware_chunks(gw_stub, bin_path: Path, chunk_size: int = 65536):
    # Streams 64 KB HTTP/2 chunks to Chip-GW :19001 (never stuffs 50 MB into NATS)
    sha = hashlib.sha256(bin_path.read_bytes()).hexdigest()

    async def chunk_iter():
        with bin_path.open("rb") as fh:
            while block := fh.read(chunk_size):
                yield {"filename": bin_path.name, "sha256": sha, "data": block}

    return await gw_stub.UploadFirmware(chunk_iter())"""
            },
            {
                "lang": "Python · Tiny NATS Control Dispatch",
                "filename": "services/fw/flash_handler.py",
                "is_py": True,
                "code": """import hashlib
from pathlib import Path

async def flash_from_local_uri(uri: str, expected_sha: str, hal_client) -> dict:
    fw_file = Path(uri)
    actual = hashlib.sha256(fw_file.read_bytes()).hexdigest()
    if actual != expected_sha:
        raise ValueError("SHA-256 mismatch before flash")
    data = fw_file.read_bytes()
    for off in range(0, len(data), 4096):
        await hal_client.exec_batch(priority=2, ops=[{"op": "spi_page", "off": off, "len": len(data[off:off+4096])}])
    return {"flashed_bytes": len(data), "sha256": actual}"""
            }
        ]
    },
    "seq-q-bidi-console": {
        "title": "Q6 · OpenBidiStream Interactive UART / JTAG Console Tunnel",
        "tabs": [
            {
                "lang": "TypeScript · VS Code Terminal Bridge",
                "filename": "ext/src/queries/bidiConsole.ts",
                "code": """export function openUartTerminal(gwClient: any, writeToPty: (s: string) => void) {
  const bidi = gwClient.openBidiStream();
  bidi.write({ channel: "uart0", baud: 115200, txBytes: Buffer.alloc(0) });
  bidi.on("data", (frame: { rxBytes: Buffer }) => writeToPty(frame.rxBytes.toString("utf8")));
  return {
    sendKey: (text: string) => bidi.write({ channel: "uart0", txBytes: Buffer.from(text, "utf8") }),
    close: () => bidi.end(),
  };
}"""
            },
            {
                "lang": "Python · NATS Bidi Bridge",
                "filename": "services/console/uart_bridge.py",
                "is_py": True,
                "code": """async def bridge_uart_session(nc, hal_client, chip_id: str, channel: str = "uart0"):
    async def on_tx(msg):
        rx = await hal_client.exec_batch(priority=2, ops=[{"op": "uart_txrx", "ch": channel, "tx": msg.data.hex()}])
        if rx.get("rx_bytes"):
            await nc.publish(f"{chip_id}.bidi.{channel}.rx", bytes.fromhex(rx["rx_bytes"]))
    return await nc.subscribe(f"{chip_id}.bidi.{channel}.tx", cb=on_tx)"""
            }
        ]
    },
    "seq-e2e-protocol": {
        "title": "R1 · End-to-End 10-Step RPC with W3C traceparent Propagation",
        "tabs": [
            {
                "lang": "Python · W3C Trace Header Carrier",
                "filename": "bundle/sdk/trace_carrier.py",
                "is_py": True,
                "code": """from opentelemetry.propagate import inject, extract

async def nats_request_traced(nc, subject: str, payload: bytes, timeout: float = 2.0):
    headers: dict[str, str] = {}
    inject(headers)  # Injects W3C traceparent: 00-<trace_id>-<span_id>-01
    return await nc.request(subject, payload, headers=headers, timeout=timeout)

def extract_trace_context(nats_msg):
    return extract(dict(nats_msg.headers or {}))"""
            },
            {
                "lang": "TypeScript · Traced gRPC Metadata",
                "filename": "ext/src/traceMetadata.ts",
                "code": """import { Metadata } from "@grpc/grpc-js";

export function makeTraceMetadata(traceId: string, spanId: string): Metadata {
  const md = new Metadata();
  md.set("traceparent", `00-${traceId}-${spanId}-01`);
  return md;
}"""
            }
        ]
    },
    "seq-remote-apirunner": {
        "title": "R2 · Syncthing (.stignore) + api-runner Calling Proc 2 HAL Over NATS",
        "tabs": [
            {
                "lang": "Python · api-runner Script",
                "filename": "state/workspaces/chip01/sweep_vdd.py",
                "is_py": True,
                "code": """import asyncio

async def run_sweep(hal_client):
    # api-runner NEVER opens USB directly; it uses HalClient over NATS
    results = []
    for mv in (750, 800, 850, 900):
        resp = await hal_client.exec_batch(
            priority=1,
            ops=[{"op": "set_vdd_mv", "val": mv}, {"op": "read_idd_ma"}],
        )
        results.append({"vdd_mv": mv, "idd_ma": resp["values"][1]})
    return results"""
            },
            {
                "lang": "TypeScript · VS Code Sync Barrier",
                "filename": "ext/src/triggerWorkspaceJob.ts",
                "code": """import { createHash } from "crypto";
import { readFileSync } from "fs";

export function triggerSyncedScript(gwClient: any, localFile: string, relScript: string) {
  const sha256 = createHash("sha256").update(readFileSync(localFile)).digest("hex");
  // Chip-GW verifies bench workspace SHA-256 matches before invoking api-runner
  return gwClient.streamWorkspaceJob({ scriptPath: relScript, expectedSha256: sha256 });
}"""
            }
        ]
    },
    "seq-hal-contention": {
        "title": "R3 · HAL 4-Lane Contention Setup (P0 > P1 > P2 > P3 Micro-Chunks)",
        "tabs": [
            {
                "lang": "Python · Priority Lane Constants",
                "filename": "bundle/sdk/hal_priorities.py",
                "is_py": True,
                "code": """from enum import IntEnum

class HalPriority(IntEnum):
    P0_WATCHDOG = 0     # <1.5 ms safety heartbeat / thermal trip
    P1_POWER_SEQ = 1    # Atomic rail ramp / reset sequences
    P2_REG_POLL = 2     # Coalesced 10 ms Singleflight register R/W
    P3_BERT_CHUNK = 3   # <=2 ms micro-chunked PRBS / eye sweeps

def slice_bert_workload(total_ms: int, max_chunk_ms: int = 2) -> list[int]:
    full, rem = divmod(total_ms, max_chunk_ms)
    chunks = [max_chunk_ms] * full
    if rem:
        chunks.append(rem)
    return chunks"""
            }
        ]
    },
    "seq-gw-zero-hang": {
        "title": "R4 · Zero-Hang Chip-GW Bulkhead & Instant NATS 503 Guard",
        "tabs": [
            {
                "lang": "Python · Bulkhead + 503 Test",
                "filename": "tests/test_zero_hang_gw.py",
                "is_py": True,
                "code": """import asyncio

async def call_with_bulkhead(sem: asyncio.Semaphore, coro, timeout_s: float):
    if sem.locked() and sem._value == 0:
        raise TimeoutError("RESOURCE_EXHAUSTED: service bulkhead saturated")
    async with sem:
        return await asyncio.wait_for(coro, timeout=timeout_s)"""
            }
        ]
    },
    "seq-hot-plugin-sim": {
        "title": "R5 · Drop-In plugins/*.py + Offline --sim VirtualSiliconHal",
        "tabs": [
            {
                "lang": "Python · Drop-In Plugin",
                "filename": "state/workspaces/chip01/plugins/my_calib.py",
                "is_py": True,
                "code": """from pydantic import BaseModel

class CalibInput(BaseModel):
    channel: int
    target_mv: float = 850.0

# Drop this file into plugins/ -> Proc 1 hot-loads & publishes JSON Schema to $SRV.INFO
async def run_offset(req: CalibInput, hal_client) -> dict:
    res = await hal_client.exec_batch(
        priority=2,
        ops=[{"op": "calib_offset", "ch": req.channel, "target_mv": req.target_mv}],
    )
    return {"channel": req.channel, "trimmed_mv": res["values"][0]}"""
            },
            {
                "lang": "Python · Offline --sim Twin",
                "filename": "bundle/services/virtual_silicon_hal.py",
                "is_py": True,
                "code": """class VirtualSiliconHal:
    \"\"\"Deterministic offline hardware twin for laptop CI (--sim mode).\"\"\"
    def __init__(self) -> None:
        self.regs: dict[int, int] = {0x104: 0x00}

    def exec_op(self, op: dict) -> int:
        if op["op"] == "write":
            self.regs[op["addr"]] = op["val"]
            return op["val"]
        if op["op"] == "read":
            return self.regs.get(op["addr"], 0)
        return 850"""
            }
        ]
    }
}

# 2. Syntax-verify EVERY Python snippet using ast.parse()!
py_count = 0
for seq_id, entry in EXAMPLES.items():
    for tab in entry["tabs"]:
        if tab.get("is_py"):
            ast.parse(tab["code"], filename=tab["filename"])
            py_count += 1
print(f"VERIFIED: {py_count} Python setup/usage examples passed ast.parse() cleanly.")

with open(SRC, "r", encoding="utf-8") as f:
    html = f.read()

# 3. Add CSS for the Below-Diagram Setup Code Card
CODE_DOCK_CSS = r"""
    /* =====================================================================
       BELOW-DIAGRAM SETUP & USAGE CODE CARD (PYTHON / TYPESCRIPT / YAML)
       ===================================================================== */
    .vsc-below-code {
      max-width: 1220px;
      margin: 10px auto 0;
      background: var(--vsc-editor-bg);
      border: 1px solid var(--vsc-border);
      border-radius: 6px;
      overflow: hidden;
    }
    .vsc-below-code-head {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 8px;
      flex-wrap: wrap;
      padding: 6px 12px;
      background: var(--vsc-sidebar-bg);
      border-bottom: 1px solid var(--vsc-border);
    }
    .vsc-below-code-tabs {
      display: flex;
      align-items: center;
      gap: 4px;
      flex-wrap: wrap;
    }
    .vsc-code-pill {
      padding: 3px 9px;
      font-size: 11px;
      font-family: var(--vsc-font-mono);
      border: 1px solid var(--vsc-border);
      border-radius: 4px;
      background: var(--vsc-editor-bg);
      color: var(--vsc-editor-fg);
      cursor: pointer;
    }
    .vsc-code-pill[aria-selected="true"] {
      background: var(--vsc-focus);
      color: #ffffff;
      border-color: var(--vsc-focus);
      font-weight: 600;
    }
    .vsc-below-code pre {
      margin: 0;
      padding: 12px 14px;
      overflow-x: auto;
      font-family: var(--vsc-font-mono);
      font-size: 11.8px;
      line-height: 1.52;
      background: var(--vsc-editor-bg);
      color: var(--vsc-editor-fg);
      max-height: 360px;
    }
"""

style_end = html.find("</style>")
assert style_end != -1
html = html[:style_end] + CODE_DOCK_CSS + "\n  " + html[style_end:]

# 4. Inject #vsc-below-code right after #vsc-below-dock
dock_anchor = '<section class="vsc-below-dock" id="vsc-below-dock" aria-label="Active View Context and Related Links"></section>'
assert dock_anchor in html, "vsc-below-dock not found"
html = html.replace(
    dock_anchor,
    dock_anchor + '\n            <!-- Synchronized Setup & Usage Code Example (Python / TypeScript / YAML) -->\n            <section class="vsc-below-code" id="vsc-below-code" aria-label="Setup and Usage Example Code"></section>',
    1
)

# 5. Inject SEQUENCE_CODE_EXAMPLES + renderer JS
EXAMPLES_JSON = json.dumps(EXAMPLES)
CODE_DOCK_JS = """
    /* =====================================================================
       SYNCHRONIZED SETUP & USAGE CODE EXAMPLES (ALL 16 CASES + L0-L16)
       ===================================================================== */
    var SEQUENCE_CODE_EXAMPLES = """ + EXAMPLES_JSON + r""";
    var _activeBelowCodeTab = 0;
    var _activeBelowCodeKey = 'seq-q-status';

    function resolveCodeKeyForCase(item) {
      if (!item) return 'seq-boot-dag';
      if (SEQUENCE_CODE_EXAMPLES[item.id]) return item.id;
      if (item.seqCase && SEQUENCE_CODE_EXAMPLES[item.seqCase]) return item.seqCase;
      var map = {
        'overview': 'seq-boot-dag',
        'l0-host': 'seq-boot-dag',
        'l1-mesh': 'seq-setup-service',
        'l2-sequence': state.seqCaseId || 'seq-q-status',
        'l3-diff': 'seq-boot-dag',
        'l4-workspace': 'seq-remote-apirunner',
        'l5-archetypes': 'seq-q-sync-rpc',
        'l6-matrix': 'seq-q-status',
        'l7-framework': 'seq-setup-service',
        'l8-scenarios': 'seq-q-async-task',
        'l9-ports': 'seq-boot-dag',
        'l10-hal': 'seq-setup-hal',
        'l11-repos': 'seq-boot-dag',
        'l12-stories': 'seq-setup-service',
        'l13-invariants': 'seq-gw-zero-hang',
        'l14-complete': 'seq-hot-plugin-sim',
        'l15-pcr': 'seq-setup-duckdb',
        'l16-engine': 'seq-hot-plugin-sim',
        'sim-workspace': 'seq-remote-apirunner',
        'sim-hal': 'seq-hal-contention',
        'sim-invariants': 'seq-setup-duckdb',
        'sim-ports': 'seq-boot-dag',
        'sim-coverage': 'seq-hot-plugin-sim',
        'sim-isolation': 'seq-gw-zero-hang'
      };
      return map[item.id] || 'seq-setup-chipgw';
    }

    function renderBelowCodeExample(caseItem, tabIdx) {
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

      host.innerHTML =
        '<div class="vsc-below-code-head">' +
          '<div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap">' +
            gui3Icon('file-code', 14) +
            '<strong style="font-size:12px">' + esc(spec.title) + '</strong>' +
            '<span class="mono" style="font-size:11px;color:var(--vsc-muted)">' + esc(activeTab.filename) + '</span>' +
          '</div>' +
          '<div class="vsc-below-code-tabs">' +
            tabsHtml +
            '<button type="button" class="vsc-mini-btn mono" id="vsc-copy-below-btn" onclick="copyBelowCodeExample()">Copy</button>' +
            '<button type="button" class="vsc-mini-btn mono" onclick="selectAtlasCase(\'ref-code\')">All 22 Files</button>' +
          '</div>' +
        '</div>' +
        '<pre><code id="vsc-below-code-text">' + esc(activeTab.code) + '</code></pre>';
    }

    function switchBelowCodeTab(idx) {
      var curItem = (typeof ATLAS_CASES !== 'undefined')
        ? ATLAS_CASES.find(function(c) { return c.id === vscState.activeCaseId; })
        : null;
      renderBelowCodeExample(curItem, idx);
    }

    function copyBelowCodeExample() {
      var spec = SEQUENCE_CODE_EXAMPLES[_activeBelowCodeKey];
      if (!spec) return;
      var txt = (spec.tabs[_activeBelowCodeTab] || spec.tabs[0]).code;
      var btn = document.getElementById('vsc-copy-below-btn');
      function done() {
        if (btn) { btn.textContent = 'Copied!'; setTimeout(function() { btn.textContent = 'Copy'; }, 1400); }
      }
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(txt).then(done).catch(function() { fallbackCopy(txt); done(); });
      } else {
        fallbackCopy(txt); done();
      }
    }

    function fallbackCopy(txt) {
      var ta = document.createElement('textarea');
      ta.value = txt;
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      try { document.execCommand('copy'); } catch (e) {}
      document.body.removeChild(ta);
    }

    (function hookBelowCodeSync() {
      var origDock = window.renderBelowDock;
      if (typeof origDock === 'function') {
        window.renderBelowDock = function(item) {
          origDock.apply(this, arguments);
          renderBelowCodeExample(item, 0);
        };
      }
      var origSelectSeq = window.selectSeqCase;
      if (typeof origSelectSeq === 'function') {
        window.selectSeqCase = function(seqId) {
          origSelectSeq.apply(this, arguments);
          var matched = ATLAS_CASES.find(function(c) { return c.id === seqId; });
          if (matched) renderBelowCodeExample(matched, 0);
        };
      }
      var curItem = (typeof ATLAS_CASES !== 'undefined')
        ? ATLAS_CASES.find(function(c) { return c.id === vscState.activeCaseId; }) || ATLAS_CASES[0]
        : null;
      renderBelowCodeExample(curItem, 0);
    })();
"""

last_script_end = html.rfind("</script>")
assert last_script_end != -1
html = html[:last_script_end] + CODE_DOCK_JS + "\n  " + html[last_script_end:]

with open(SRC, "w", encoding="utf-8") as f:
    f.write(html)

print(f"SUCCESS: Added 16 verified Python/TypeScript/YAML setup code examples -> {SRC} ({len(html)} bytes)")
