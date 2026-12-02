#!/usr/bin/env python3
"""
Add 6 Service Query & RPC Pattern Sequence Diagrams (Q1-Q6: Query Status,
Sync Unary RPC, Trigger Async Task + Cancel, SubscribeEvents Telemetry Stream,
UploadFirmware / DownloadArtifact, and OpenBidiStream Console) into the
Interactive Sequence Diagram Studio (total 16 sequences).
"""
import shutil

SRC = "dist/chip_gw_mesh_architecture.html"
PREV = "dist/.chip_gw_mesh_architecture.html.tmp"

shutil.copy2(SRC, PREV)

with open(SRC, "r", encoding="utf-8") as f:
    html = f.read()

# 1. Update category filter buttons & badge label in renderSequenceSvg()
old_cat_label = "seq.category === 'setup' ? 'PROCESS / SERVICE SETUP' : 'RUNTIME / FAILURE FLOW'"
new_cat_label = "seq.category === 'setup' ? 'PROCESS / SERVICE SETUP' : (seq.category === 'query' ? 'SERVICE QUERY / RPC PATTERN' : 'RUNTIME / FAILURE FLOW')"
assert old_cat_label in html, "old_cat_label not found"
html = html.replace(old_cat_label, new_cat_label, 1)

old_filter_btns = "[['all', 'All (10)'], ['setup', 'Setup & Boot (5)'], ['runtime', 'Runtime & Faults (5)']]"
new_filter_btns = "[['all', 'All (16)'], ['query', 'Service Queries (6)'], ['setup', 'Setup & Boot (5)'], ['runtime', 'Runtime & Faults (5)']]"
assert old_filter_btns in html, "old_filter_btns not found"
html = html.replace(old_filter_btns, new_filter_btns, 1)

old_tag_col = "var tagCol = item.category === 'setup' ? '#0969da' : '#059669';"
new_tag_col = "var tagCol = item.category === 'query' ? '#7c3aed' : (item.category === 'setup' ? '#0969da' : '#059669');"
assert old_tag_col in html, "old_tag_col not found"
html = html.replace(old_tag_col, new_tag_col, 1)

# 2. Insert Q1-Q6 into window.SEQUENCE_CATALOG right before seq-boot-dag
QUERY_SEQ_ITEMS = r"""      {
        id: 'seq-q-status',
        category: 'query',
        shortTitle: 'Q1 · Query Status & Health',
        title: 'Query 1 · Service Discovery ($SRV.INFO) & High-Frequency Status Poll (10 ms Singleflight)',
        actors: [
          { label: 'VS Code / UI', sub: 'Status Poller', node: 'client_vscode', role: 'client' },
          { label: 'nats-server', sub: '$SRV.INFO :4222', node: 'nats_host', role: 'bus' },
          { label: 'Proc 1 Chip-GW', sub: 'gRPC :19001', node: 'chip_gw', role: 'gateway' },
          { label: 'Reg / Pwr Svc', sub: 'svc.status.get', node: 'svc_pwr', role: 'service' },
          { label: 'Proc 2 HAL', sub: '10ms TTL Cache', node: 'svc_hal', role: 'hal' },
          { label: 'FTDI / J-Link', sub: '1 Physical Probe', role: 'hal' }
        ],
        steps: [
          { n: 1, from: 0, to: 2, style: 'ctrl', label: 'ListServices() -> discover active services, health & schemas', detail: 'Client queries frozen envelope ListServices to learn which services & plugins are currently alive on chip01.' },
          { n: 2, from: 2, to: 1, style: 'ctrl', label: 'NATS $SRV.INFO / $SRV.STATS fan-in (ACC_CHIP_01)', detail: 'Returns live endpoints, error counters, average latencies, and Pydantic JSON Schemas in <2 ms.' },
          { n: 3, from: 0, to: 2, style: 'primary', label: 'TriggerServiceApi("status.get", {rails: true, temp: true})', detail: 'Multiple dashboards or CLI scripts poll chip status concurrently at 10–20 Hz.' },
          { n: 4, from: 2, to: 3, style: 'primary', label: 'NATS req chip01.svc.status.get (Sem(16) + traceparent)', detail: 'Chip-GW forwards to status handler via NATS _INBOX with clamped deadline.' },
          { n: 5, from: 3, to: 4, style: 'primary', label: 'HAL poll(addrs=[VDD, TEMP]) -> check 10 ms Singleflight/TTL', detail: 'If another poll ran within 10 ms, HAL serves the cached snapshot immediately without touching USB.' },
          { n: 6, from: 4, to: 5, style: 'setup', label: '[Cache Miss Only] 1 coalesced P2 I2C/SPI read (<1.2 ms)', detail: '50 concurrent status queries collapse into a single physical probe transaction — zero bus storm.' },
          { n: 7, from: 4, to: 0, style: 'primary', label: 'Return typed JSON status + cache_age_ms + trace_id', detail: 'Consistent, non-blocking status response across all remote clients.' }
        ]
      },
      {
        id: 'seq-q-sync-rpc',
        category: 'query',
        shortTitle: 'Q2 · Sync Command (Unary)',
        title: 'Query 2 · Synchronous Service Command / Register Read-Write (example-sync-service)',
        actors: [
          { label: 'Python SDK / CLI', sub: 'Unary gRPC Call', node: 'client_vscode', role: 'client' },
          { label: 'Proc 1 Chip-GW', sub: 'gRPC :19001', node: 'chip_gw', role: 'gateway' },
          { label: 'Bulkhead Sem(16)', sub: 'Deadline Clamp', role: 'gateway' },
          { label: 'nats-server', sub: '_INBOX + queue="q"', node: 'nats_host', role: 'bus' },
          { label: 'Sync Service', sub: 'example-sync-svc', node: 'svc_reg', role: 'service' },
          { label: 'Proc 2 HAL', sub: 'Atomic exec_batch', node: 'svc_hal', role: 'hal' }
        ],
        steps: [
          { n: 1, from: 0, to: 1, style: 'primary', label: 'TriggerServiceApi("reg.write_verify", {addr:"0x104", val:"0xA5"})', detail: 'Uses frozen 4-shape gRPC envelope; no custom .proto needed for any new sync command.' },
          { n: 2, from: 1, to: 2, style: 'ctrl', label: 'Acquire reg Semaphore(16) & clamp NATS timeout < gRPC deadline', detail: 'Guarantees fast fail (RESOURCE_EXHAUSTED or DEADLINE_EXCEEDED) if downstream stalls.' },
          { n: 3, from: 2, to: 3, style: 'primary', label: 'NATS request chip01.svc.reg.write_verify + W3C traceparent', detail: 'Delivered via queue group "q" with instant NATS 503 protection if service is offline.' },
          { n: 4, from: 3, to: 4, style: 'primary', label: 'Pydantic v2 validates request schema -> build HAL batch', detail: 'Invalid register addresses or bitmasks fail immediately with structured 400 validation errors.' },
          { n: 5, from: 4, to: 5, style: 'primary', label: 'NATS req chip01.svc.hal.exec_batch (P1/P2 atomic sequence)', detail: 'Write + readback execute back-to-back inside 1 ThreadPool(1) probe turn so no other service interleaves.' },
          { n: 6, from: 5, to: 4, style: 'ctrl', label: 'Return {readback: "0xA5", match: true, latency_us: 640}', detail: 'Hardware result propagates back through _INBOX.' },
          { n: 7, from: 4, to: 0, style: 'obs', label: 'Reply JSON + OTel span -> Jaeger :4317 & JSONL log', detail: 'End-to-end synchronous RPC completes in <4 ms with full trace correlation.' }
        ]
      },
      {
        id: 'seq-q-async-task',
        category: 'query',
        shortTitle: 'Q3 · Trigger Async Task',
        title: 'Query 3 · Trigger Long-Running Async Task (Submit → Job ID → Progress → Status/Cancel)',
        actors: [
          { label: 'VS Code / CI', sub: 'Task Trigger', node: 'client_vscode', role: 'client' },
          { label: 'Proc 1 Chip-GW', sub: 'gRPC :19001', node: 'chip_gw', role: 'gateway' },
          { label: 'nats-server', sub: 'Req + Job Events', node: 'nats_host', role: 'bus' },
          { label: 'Async Service', sub: 'example-async-svc', node: 'svc_pwr', role: 'service' },
          { label: 'Proc 2 HAL', sub: 'P3 <=2ms Chunks', node: 'svc_hal', role: 'hal' },
          { label: 'state/lake/', sub: 'Atomic Parquet', role: 'obs' }
        ],
        steps: [
          { n: 1, from: 0, to: 1, style: 'primary', label: 'TriggerServiceApi("bert.start_sweep", {lanes:[0..3], dur_s:30})', detail: 'Long-running tasks never block a unary RPC for 30s; they return a job_id immediately.' },
          { n: 2, from: 1, to: 3, style: 'primary', label: 'Dispatch chip01.svc.bert.start_sweep via NATS', detail: 'Async service registers job_id="job_9f2a" in memory state machine (QUEUED -> RUNNING).' },
          { n: 3, from: 3, to: 0, style: 'ctrl', label: 'Immediate 202 Accepted {job_id: "job_9f2a", state: "RUNNING"}', detail: 'Client receives job_id in <5 ms and can subscribe to progress or poll job.status(job_id).' },
          { n: 4, from: 3, to: 4, style: 'primary', label: 'Loop: submit <=2 ms P3 micro-chunks to HAL Arbiter', detail: 'Yields bus between chunks so P0 Watchdog (<1.5 ms) and P1 power rails never starve.' },
          { n: 5, from: 3, to: 2, style: 'obs', label: 'Publish chip01.evt.job.job_9f2a.progress {pct: 45, ber: 1e-12}', detail: 'Any subscribed UI or CLI sees live progress; TriggerServiceApi("job.status") reads same state.' },
          { n: 6, from: 0, to: 3, style: 'err', label: '[Optional] TriggerServiceApi("job.cancel", {job_id: "job_9f2a"})', detail: 'Sets cooperative cancel flag; worker stops cleanly at next <=2 ms boundary and restores safe state.' },
          { n: 7, from: 3, to: 5, style: 'setup', label: 'Write results -> atomic os.replace(UUID.parquet) + emit DONE', detail: 'Final sweep dataset is immediately queryable in DuckDB :memory: with zero locks.' }
        ]
      },
      {
        id: 'seq-q-pubsub-stream',
        category: 'query',
        shortTitle: 'Q4 · Live Telemetry Stream',
        title: 'Query 4 · SubscribeEvents Live Telemetry & Alert Fanout (Drop-Oldest Ring Buffer)',
        actors: [
          { label: 'Web Dashboard', sub: 'gRPC Stream', node: 'client_vscode', role: 'client' },
          { label: 'Proc 1 Chip-GW', sub: 'SubscribeEvents', node: 'chip_gw', role: 'gateway' },
          { label: 'Ring Buffer', sub: 'deque(maxlen=256)', role: 'gateway' },
          { label: 'nats-server', sub: 'Pub/Sub Fanout', node: 'nats_host', role: 'bus' },
          { label: 'Power / Temp Svc', sub: '100 Hz Telemetry', node: 'svc_pwr', role: 'service' },
          { label: 'P0 Watchdog', sub: 'Fault Alerts', role: 'service' }
        ],
        steps: [
          { n: 1, from: 0, to: 1, style: 'primary', label: 'SubscribeEvents(topics=["chip01.evt.pwr.*", "chip01.evt.alert.*"])', detail: 'Opens 1 multiplexed HTTP/2 server-streaming RPC on safe port :19001.' },
          { n: 2, from: 1, to: 2, style: 'setup', label: 'Allocate bounded per-client deque(maxlen=256)', detail: 'Caps RAM per remote subscriber and enforces drop-oldest backpressure isolation.' },
          { n: 3, from: 1, to: 3, style: 'ctrl', label: 'NATS SUB chip01.evt.pwr.* & chip01.evt.alert.*', detail: 'Single shared NATS TCP connection fans out to N remote dashboards without extra ports.' },
          { n: 4, from: 4, to: 3, style: 'primary', label: 'PUB chip01.evt.pwr.rails {vdd: 0.85V, i_ma: 412}', detail: 'Services emit lightweight JSON telemetry events fire-and-forget.' },
          { n: 5, from: 5, to: 3, style: 'err', label: 'PUB chip01.evt.alert.overtemp {die_c: 104.2, severity: "CRIT"}', detail: 'Critical P0 Watchdog alerts bypass polling delays and push immediately.' },
          { n: 6, from: 3, to: 2, style: 'obs', label: 'Enqueue into deque(256) (slow UI drops oldest, increments counter)', detail: 'Slow browser tab never stalls NATS delivery or other subscribers.' },
          { n: 7, from: 2, to: 0, style: 'primary', label: 'Stream frames + dropped_count metadata -> Live Charts', detail: 'Dashboard renders real-time waveforms and shows alert banner instantly.' }
        ]
      },
      {
        id: 'seq-q-artifact-fw',
        category: 'query',
        shortTitle: 'Q5 · Firmware & Artifacts',
        title: 'Query 5 · Binary UploadFirmware & DownloadArtifact (Chunked HTTP/2 + SHA-256)',
        actors: [
          { label: 'CI / Engineer', sub: '50 MB .bin/.elf', node: 'client_vscode', role: 'client' },
          { label: 'Proc 1 Chip-GW', sub: 'Upload/Download', node: 'chip_gw', role: 'gateway' },
          { label: 'state/artifacts/', sub: 'Atomic .tmp->bin', role: 'infra' },
          { label: 'nats-server', sub: 'Tiny URI Control', node: 'nats_host', role: 'bus' },
          { label: 'Flash / Boot Svc', sub: 'svc.fw.flash', node: 'svc_reg', role: 'service' },
          { label: 'Proc 2 HAL', sub: 'SPI/JTAG Program', node: 'svc_hal', role: 'hal' }
        ],
        steps: [
          { n: 1, from: 0, to: 1, style: 'primary', label: 'UploadFirmware() client-stream (64 KB HTTP/2 chunks + sha256)', detail: 'Large binaries stream directly over gRPC :19001 — NEVER stuffed into 1 MB NATS payloads.' },
          { n: 2, from: 1, to: 2, style: 'setup', label: 'Stream to .tmp -> verify SHA-256 -> atomic os.replace()', detail: 'Guarantees zero corrupt or partial firmware images on bench disk.' },
          { n: 3, from: 1, to: 3, style: 'ctrl', label: 'NATS req chip01.svc.fw.flash {uri: "state/artifacts/fw_a1.bin"}', detail: 'Only a tiny 120-byte JSON control envelope crosses NATS.' },
          { n: 4, from: 3, to: 4, style: 'primary', label: 'Flash Svc reads local file & slices into 4 KB SPI/JTAG pages', detail: 'Reads directly from shared local bench disk at full SSD speed.' },
          { n: 5, from: 4, to: 5, style: 'primary', label: 'HAL exec_batch page program + CRC verify (P2/P3 chunks)', detail: 'Streams progress events while keeping P0 Watchdog responsive.' },
          { n: 6, from: 0, to: 1, style: 'ctrl', label: 'DownloadArtifact(uri="state/lake/.../eye_dump.parquet")', detail: 'Server-streams large capture dumps or logs back to remote laptop over HTTP/2.' }
        ]
      },
      {
        id: 'seq-q-bidi-console',
        category: 'query',
        shortTitle: 'Q6 · Bidi Console / UART',
        title: 'Query 6 · Interactive OpenBidiStream (Full-Duplex UART / JTAG Console / GDB Tunnel)',
        actors: [
          { label: 'VS Code Terminal', sub: 'Interactive TTY', node: 'client_vscode', role: 'client' },
          { label: 'Proc 1 Chip-GW', sub: 'OpenBidiStream', node: 'chip_gw', role: 'gateway' },
          { label: 'nats-server', sub: 'bidi.tx / bidi.rx', node: 'nats_host', role: 'bus' },
          { label: 'Console / GDB Svc', sub: 'Session Bridge', node: 'svc_reg', role: 'service' },
          { label: 'Proc 2 HAL', sub: 'UART / JTAG IO', node: 'svc_hal', role: 'hal' },
          { label: 'state/hot_logs/', sub: 'Session JSONL', role: 'obs' }
        ],
        steps: [
          { n: 1, from: 0, to: 1, style: 'primary', label: 'OpenBidiStream(channel="uart0", baud=115200)', detail: 'Uses frozen 4-shape bidirectional stream on :19001 — zero extra TCP ports to open in firewall.' },
          { n: 2, from: 1, to: 2, style: 'setup', label: 'Bind session subjects chip01.bidi.uart0.{tx,rx}', detail: 'Enforces single-writer lock or read-only observer mode for shared lab consoles.' },
          { n: 3, from: 0, to: 3, style: 'primary', label: 'Stream keystrokes / GDB packets -> GW -> NATS bidi.tx', detail: 'Sub-millisecond forwarding from VS Code terminal to bench service.' },
          { n: 4, from: 3, to: 4, style: 'primary', label: 'HAL writes TX bytes & reads RX FIFO on ThreadPool(1)', detail: 'Safely shares multi-channel FTDI MPSSE probe without disrupting SPI/I2C transactions.' },
          { n: 5, from: 4, to: 0, style: 'ctrl', label: 'Stream RX bytes -> NATS bidi.rx -> GW -> VS Code Terminal', detail: 'Full-duplex interactive prompt, boot logs, or GDB remote serial protocol.' },
          { n: 6, from: 3, to: 5, style: 'obs', label: 'Tee timestamped transcript -> svc=console/current.jsonl', detail: 'Every interactive debug session is automatically archived and searchable in DuckDB.' }
        ]
      },
"""

boot_anchor = "      {\n        id: 'seq-boot-dag',"
assert boot_anchor in html, "Could not find seq-boot-dag in SEQUENCE_CATALOG"
html = html.replace(boot_anchor, QUERY_SEQ_ITEMS + boot_anchor, 1)

# 3. Insert Q1-Q6 into ATLAS_CASES under '2B. Sequence Diagrams (16)'
QUERY_ATLAS_ENTRIES = r"""      { id: 'seq-q-status', badge: 'QRY', icon: 'play', title: 'Q1 · Query Status & Health ($SRV.INFO + TTL)', group: '2B. Sequence Diagrams (16)', panel: 'stage', layer: 'l2-sequence', seqCase: 'seq-q-status',
        convention: 'ListServices ($SRV.INFO) discovers live health/schemas; high-frequency status polls hit Proc 2 HAL 10 ms Singleflight/TTL cache.',
        action: 'Step through how 50 concurrent status pollers collapse into 1 physical I2C/SPI read.',
        expected: 'Zero USB probe storms and <0.4 ms cache-hit latency for dashboards.' },
      { id: 'seq-q-sync-rpc', badge: 'QRY', icon: 'play', title: 'Q2 · Sync Command / Register R/W (Unary)', group: '2B. Sequence Diagrams (16)', panel: 'stage', layer: 'l2-sequence', seqCase: 'seq-q-sync-rpc',
        convention: 'Frozen TriggerServiceApi unary call -> Semaphore(16) bulkhead -> clamped NATS _INBOX -> atomic HAL exec_batch.',
        action: 'Inspect Pydantic validation, queue="q" dispatch, and <4 ms round-trip trace correlation.',
        expected: 'No custom .proto required for new sync commands; invalid payloads fail fast.' },
      { id: 'seq-q-async-task', badge: 'QRY', icon: 'play', title: 'Q3 · Trigger Async Task (Job ID + Cancel)', group: '2B. Sequence Diagrams (16)', panel: 'stage', layer: 'l2-sequence', seqCase: 'seq-q-async-task',
        convention: 'Long-running tasks return 202 + job_id immediately, run <=2 ms P3 HAL micro-chunks, stream progress, and support cooperative cancel.',
        action: 'Step through job submission, progress pub/sub, optional job.cancel, and atomic Parquet completion.',
        expected: 'Zero blocked gRPC threads and zero Watchdog starvation during 30s+ sweeps.' },
      { id: 'seq-q-pubsub-stream', badge: 'QRY', icon: 'play', title: 'Q4 · Live Telemetry Stream (SubscribeEvents)', group: '2B. Sequence Diagrams (16)', panel: 'stage', layer: 'l2-sequence', seqCase: 'seq-q-pubsub-stream',
        convention: 'SubscribeEvents bridges NATS pub/sub telemetry & P0 alerts over HTTP/2 using a per-client drop-oldest deque(maxlen=256).',
        action: 'Follow 100 Hz rail telemetry and critical overtemp alert push to remote dashboards.',
        expected: 'Slow browser tabs drop oldest frames safely without back-pressuring the bench bus.' },
      { id: 'seq-q-artifact-fw', badge: 'QRY', icon: 'play', title: 'Q5 · Firmware Upload & Artifact Download', group: '2B. Sequence Diagrams (16)', panel: 'stage', layer: 'l2-sequence', seqCase: 'seq-q-artifact-fw',
        convention: 'Large binaries stream in 64 KB HTTP/2 chunks to disk with SHA-256 + atomic os.replace(); only a tiny file URI crosses NATS.',
        action: 'Step through UploadFirmware, HAL SPI/JTAG page flashing, and DownloadArtifact streaming.',
        expected: 'Keeps NATS memory flat (<20 MB) while transferring 50 MB+ firmware or waveform captures.' },
      { id: 'seq-q-bidi-console', badge: 'QRY', icon: 'play', title: 'Q6 · Interactive Bidi Console (UART / GDB)', group: '2B. Sequence Diagrams (16)', panel: 'stage', layer: 'l2-sequence', seqCase: 'seq-q-bidi-console',
        convention: 'OpenBidiStream tunnels full-duplex UART/JTAG/GDB traffic over existing :19001 HTTP/2 with automatic JSONL session archiving.',
        action: 'Follow bidirectional keystroke/RX bridging across Chip-GW, NATS, and Proc 2 HAL.',
        expected: 'Zero extra firewall ports and full DuckDB searchability of every console transcript.' },
"""

# Rename group '2B. Sequence Diagrams (10)' -> '2B. Sequence Diagrams (16)'
html = html.replace("group: '2B. Sequence Diagrams (10)'", "group: '2B. Sequence Diagrams (16)'")

atlas_boot_anchor = "      { id: 'seq-boot-dag', badge: 'SEQ',"
assert atlas_boot_anchor in html, "Could not find seq-boot-dag in ATLAS_CASES"
html = html.replace(atlas_boot_anchor, QUERY_ATLAS_ENTRIES + atlas_boot_anchor, 1)

# Update L2 title to 16-Case Sequence Diagram Studio
html = html.replace("title: '10-Case Sequence Diagram Studio'", "title: '16-Case Sequence Diagram Studio'", 1)

# Open directly on Q1 · Query Status & Health with Q2, Q3, S1, L16 open as tabs
html = html.replace("activeCaseId: 'seq-boot-dag',", "activeCaseId: 'seq-q-status',", 1)
html = html.replace(
    "openTabs: ['seq-boot-dag', 'seq-setup-chipgw', 'seq-setup-hal', 'l16-engine', 'sim-decision'],",
    "openTabs: ['seq-q-status', 'seq-q-sync-rpc', 'seq-q-async-task', 'seq-boot-dag', 'l16-engine'],",
    1
)

with open(SRC, "w", encoding="utf-8") as f:
    f.write(html)

print("SUCCESS: Added 6 Service Query & RPC Sequence Diagrams (Q1-Q6, total 16 sequences) ->", SRC, f"({len(html)} bytes)")
