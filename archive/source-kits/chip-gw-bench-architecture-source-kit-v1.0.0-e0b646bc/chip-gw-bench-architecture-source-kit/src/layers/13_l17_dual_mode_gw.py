#!/usr/bin/env python3
"""
Add dedicated architecture view L17: Dual-Mode Chip-GW (Path A Frozen 4-Shape
Envelope + Path B Generic .proto Byte-Pass-Through Proxy + Live Reflection)
with a crisp interactive Vector SVG diagram, (i) node context badges, and full
Explorer / Tab / Status Bar / Command Palette integration.
"""
import shutil

SRC = "dist/chip_gw_mesh_architecture.html"
PREV = "dist/.chip_gw_mesh_architecture.html.tmp"

shutil.copy2(SRC, PREV)

with open(SRC, "r", encoding="utf-8") as f:
    html = f.read()

# 1. Add L17 view button to .view-bar (keeps legacy topology bar 100% synced)
old_l16_btn = """<button type="button" class="seg-btn active" id="view-l16-engine" onclick="setView('l16-engine')">L16 · 4 Perspective Diagrams &amp; Decision Engine</button>"""
new_l17_btn = old_l16_btn + """
          <button type="button" class="seg-btn" id="view-l17-dualmode" onclick="setView('l17-dualmode')">L17 · Dual-Mode Chip-GW (Path A + Path B)</button>"""
assert old_l16_btn in html, "old_l16_btn not found"
html = html.replace(old_l16_btn, new_l17_btn, 1)

# 2. Add 'l17-dualmode' to the view-button active-class array inside setView()
html = html.replace("'l15-pcr', 'l16-engine']", "'l15-pcr', 'l16-engine', 'l17-dualmode']")

# 3. Add renderDualModeGwSvg() and wire it into renderActiveStage()
L17_RENDER_JS = r"""
    function renderDualModeGwSvg() {
      var dark = (state.theme === 'dark');
      var ink = dark ? '#f8fafc' : '#141413';
      var muted = dark ? '#94a3b8' : '#57606a';
      var bgCard = dark ? '#0f172a' : '#ffffff';
      var bgZone = dark ? '#161d2e' : '#f6f8fa';
      var border = dark ? '#334155' : '#d0d7de';
      var blue = dark ? '#60a5fa' : '#0969da';
      var purple = dark ? '#a78bfa' : '#7c3aed';
      var green = dark ? '#34d399' : '#16825d';
      var amber = dark ? '#fbbf24' : '#d97706';

      var W = 1160, H = 560;
      var out = ['<svg id="active-arch-svg" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ' + W + ' ' + H + '">'];
      out.push('<defs>');
      out.push('<marker id="dm-blue" viewBox="0 0 10 10" refX="8.5" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0 1.2 L9 5 L0 8.8 Z" fill="' + blue + '"/></marker>');
      out.push('<marker id="dm-purple" viewBox="0 0 10 10" refX="8.5" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0 1.2 L9 5 L0 8.8 Z" fill="' + purple + '"/></marker>');
      out.push('<marker id="dm-green" viewBox="0 0 10 10" refX="8.5" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0 1.2 L9 5 L0 8.8 Z" fill="' + green + '"/></marker>');
      out.push('<marker id="dm-amber" viewBox="0 0 10 10" refX="8.5" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0 1.2 L9 5 L0 8.8 Z" fill="' + amber + '"/></marker>');
      out.push('</defs>');

      // Title Strip inside SVG
      out.push('<text x="20" y="28" font-family="Inter, sans-serif" font-size="14" font-weight="800" fill="' + ink + '">L17 · Dual-Mode Chip-GW Architecture (One :19001 Port · Path A Frozen Envelope + Path B Generic .proto Proxy)</text>');
      out.push('<text x="20" y="45" font-family="JetBrains Mono, monospace" font-size="10.2" fill="' + muted + '">0 Chip-GW Recompiles · 0 Chip-GW Restarts · 0 VS Code Rebuilds · Shared Semaphore(16) Bulkheads &amp; Proc 2 HAL Safety</text>');

      // Zone 1: Remote Clients (Left)
      out.push('<rect x="18" y="62" width="236" height="476" rx="10" fill="' + bgZone + '" stroke="' + border + '" stroke-width="1.3"/>');
      out.push('<text x="32" y="84" font-family="JetBrains Mono, monospace" font-size="10.5" font-weight="700" fill="' + muted + '">1. REMOTE CLIENTS (HTTP/2)</text>');

      // Node: VS Code Client
      out.push('<g data-node-id="client_vscode" style="cursor:pointer" onclick="focusNode(\'client_vscode\')">');
      out.push('<rect x="32" y="102" width="208" height="112" rx="8" fill="' + bgCard + '" stroke="' + blue + '" stroke-width="1.8"/>');
      out.push('<text x="44" y="124" font-family="Inter, sans-serif" font-size="12.5" font-weight="700" fill="' + ink + '">VS Code Extension / Web UI</text>');
      out.push('<text x="44" y="141" font-family="JetBrains Mono, monospace" font-size="9.5" fill="' + blue + '">Path A: $SRV.INFO + JSON Schema</text>');
      out.push('<text x="44" y="157" font-family="JetBrains Mono, monospace" font-size="9.5" fill="' + purple + '">Path B: Reflection (.pb) Auto-UI</text>');
      out.push('<text x="44" y="176" font-family="Inter, sans-serif" font-size="10" fill="' + muted + '">Zero extension rebuild when new</text>');
      out.push('<text x="44" y="191" font-family="Inter, sans-serif" font-size="10" fill="' + muted + '">.proto services join the bench</text>');
      out.push('</g>');

      // Node: Typed gRPC SDK / grpcurl
      out.push('<g data-node-id="client_vscode" style="cursor:pointer" onclick="focusNode(\'client_vscode\')">');
      out.push('<rect x="32" y="246" width="208" height="106" rx="8" fill="' + bgCard + '" stroke="' + purple + '" stroke-width="1.8"/>');
      out.push('<text x="44" y="268" font-family="Inter, sans-serif" font-size="12.5" font-weight="700" fill="' + ink + '">Python / Go / C++ / grpcurl</text>');
      out.push('<text x="44" y="285" font-family="JetBrains Mono, monospace" font-size="9.5" fill="' + purple + '">Typed Stubs: /pkg.v1.Svc/Method</text>');
      out.push('<text x="44" y="303" font-family="Inter, sans-serif" font-size="10" fill="' + muted + '">Calls v1 &amp; v2 .proto services</text>');
      out.push('<text x="44" y="318" font-family="Inter, sans-serif" font-size="10" fill="' + muted + '">side-by-side over :19001–19064</text>');
      out.push('</g>');

      // Node: Syncthing Workspace Sync
      out.push('<g style="cursor:pointer" onclick="selectAtlasCase(\'seq-remote-apirunner\')">');
      out.push('<rect x="32" y="388" width="208" height="90" rx="8" fill="' + bgCard + '" stroke="' + green + '" stroke-width="1.5" stroke-dasharray="4 3"/>');
      out.push('<text x="44" y="410" font-family="Inter, sans-serif" font-size="12" font-weight="700" fill="' + ink + '">Syncthing (:22000 MPL-2.0)</text>');
      out.push('<text x="44" y="427" font-family="JetBrains Mono, monospace" font-size="9.5" fill="' + green + '">Syncs plugins/*.py &amp; scripts</text>');
      out.push('<text x="44" y="445" font-family="Inter, sans-serif" font-size="10" fill="' + muted + '">SHA-256 barrier + .stignore</text>');
      out.push('<text x="44" y="460" font-family="Inter, sans-serif" font-size="10" fill="' + muted + '">triggers Path A hot-reload</text>');
      out.push('</g>');

      // Zone 2: Proc 1 Dual-Mode Chip-GW (Center Hero)
      out.push('<rect x="292" y="62" width="444" height="476" rx="10" fill="' + (dark ? '#111b2e' : '#f0f6ff') + '" stroke="' + blue + '" stroke-width="2"/>');
      out.push('<text x="308" y="84" font-family="JetBrains Mono, monospace" font-size="10.8" font-weight="800" fill="' + blue + '">2. PROC 1 · DUAL-MODE CHIP-GW (gRPC HTTP/2 :19001–19064)</text>');

      // Shared Guardrail Header Box inside Chip-GW
      out.push('<g data-node-id="chip_gw" style="cursor:pointer" onclick="focusNode(\'chip_gw\')">');
      out.push('<rect x="308" y="98" width="412" height="72" rx="8" fill="' + bgCard + '" stroke="' + amber + '" stroke-width="1.8"/>');
      out.push('<text x="322" y="119" font-family="Inter, sans-serif" font-size="12" font-weight="700" fill="' + ink + '">Shared Zero-Hang Ingress Guardrails (Applied to BOTH Paths)</text>');
      out.push('<text x="322" y="137" font-family="JetBrains Mono, monospace" font-size="9.5" fill="' + amber + '">Pure grpc.aio · Per-Svc Semaphore(16) · Clamped Deadline · W3C traceparent</text>');
      out.push('<text x="322" y="155" font-family="JetBrains Mono, monospace" font-size="9.5" fill="' + muted + '">Instant NATS/1.0 503 on dead worker · 1 NATS TCP under ACC_CHIP_01</text>');
      out.push('</g>');

      // Path A Box inside Chip-GW
      out.push('<g data-node-id="chip_gw" style="cursor:pointer" onclick="selectAtlasCase(\'l14-complete\')">');
      out.push('<rect x="308" y="186" width="412" height="148" rx="8" fill="' + bgCard + '" stroke="' + blue + '" stroke-width="2"/>');
      out.push('<text x="322" y="208" font-family="JetBrains Mono, monospace" font-size="10.5" font-weight="800" fill="' + blue + '">PATH A · FROZEN 4-SHAPE ENVELOPE (NO .PROTO NEEDED)</text>');
      out.push('<text x="322" y="227" font-family="Inter, sans-serif" font-size="11.5" font-weight="600" fill="' + ink + '">chip_gw_v1.proto (Frozen Forever — Rapid Python Plugins &amp; UI)</text>');
      out.push('<text x="322" y="246" font-family="JetBrains Mono, monospace" font-size="9.5" fill="' + muted + '">• ListServices / TriggerServiceApi / StreamWorkspaceJob</text>');
      out.push('<text x="322" y="262" font-family="JetBrains Mono, monospace" font-size="9.5" fill="' + muted + '">• SubscribeEvents (drop-oldest deque(256)) / Upload / OpenBidi</text>');
      out.push('<text x="322" y="280" font-family="JetBrains Mono, monospace" font-size="9.5" fill="' + blue + '">Route: chip01.svc.&lt;plugin&gt;.&lt;method&gt; + Pydantic JSON Schema</text>');
      out.push('<text x="322" y="302" font-family="Inter, sans-serif" font-size="10" font-weight="600" fill="' + green + '">Best for: Fast Python lab scripts, plugins/*.py, dynamic UI forms</text>');
      out.push('</g>');

      // Path B Box inside Chip-GW
      out.push('<g data-node-id="chip_gw" style="cursor:pointer" onclick="selectAtlasCase(\'seq-setup-new-proto\')">');
      out.push('<rect x="308" y="352" width="412" height="170" rx="8" fill="' + bgCard + '" stroke="' + purple + '" stroke-width="2"/>');
      out.push('<text x="322" y="374" font-family="JetBrains Mono, monospace" font-size="10.5" font-weight="800" fill="' + purple + '">PATH B · GENERIC .PROTO BYTE-PASS-THROUGH + LIVE REFLECTION</text>');
      out.push('<text x="322" y="393" font-family="Inter, sans-serif" font-size="11.5" font-weight="600" fill="' + ink + '">DeterministicMultiProtoProxy (grpc.GenericRpcHandler)</text>');
      out.push('<text x="322" y="412" font-family="JetBrains Mono, monospace" font-size="9.5" fill="' + muted + '">• Bijection: /&lt;pkg&gt;.&lt;Svc&gt;/&lt;Method&gt; &lt;-&gt; chip01.grpc.&lt;pkg&gt;.&lt;Svc&gt;.&lt;Method&gt;</text>');
      out.push('<text x="322" y="428" font-family="JetBrains Mono, monospace" font-size="9.5" fill="' + muted + '">• Pulls FileDescriptorSet (.pb) via $SRV.INFO (Zero Split-Brain!)</text>');
      out.push('<text x="322" y="444" font-family="JetBrains Mono, monospace" font-size="9.5" fill="' + muted + '">• Auto-binds all 4 shapes: unary, server-stream, client-stream, bidi</text>');
      out.push('<text x="322" y="460" font-family="JetBrains Mono, monospace" font-size="9.5" fill="' + purple + '">• 0 Protobuf decode in GW · SHA-256 Owner Conflict Guard (fail-closed)</text>');
      out.push('<text x="322" y="482" font-family="Inter, sans-serif" font-size="10" font-weight="600" fill="' + green + '">Best for: Teams adding brand-new typed .proto (Python/Go/Rust/C++)</text>');
      out.push('<text x="322" y="504" font-family="JetBrains Mono, monospace" font-size="9.2" fill="' + muted + '">v1 &amp; v2 .proto coexist cleanly on the exact same :19001 port</text>');
      out.push('</g>');

      // Zone 3: Internal NATS Bus + Services + HAL + Telemetry (Right)
      out.push('<rect x="774" y="62" width="368" height="476" rx="10" fill="' + bgZone + '" stroke="' + border + '" stroke-width="1.3"/>');
      out.push('<text x="788" y="84" font-family="JetBrains Mono, monospace" font-size="10.5" font-weight="700" fill="' + muted + '">3. NATS BUS (:4222) · SERVICES · HAL (0 PORTS)</text>');

      // Node: NATS Host Bus
      out.push('<g data-node-id="nats_host" style="cursor:pointer" onclick="focusNode(\'nats_host\')">');
      out.push('<rect x="788" y="98" width="340" height="72" rx="8" fill="' + bgCard + '" stroke="' + amber + '" stroke-width="1.8"/>');
      out.push('<text x="800" y="119" font-family="Inter, sans-serif" font-size="12" font-weight="700" fill="' + ink + '">Host nats-server (:4222 · ACC_CHIP_01)</text>');
      out.push('<text x="800" y="137" font-family="JetBrains Mono, monospace" font-size="9.3" fill="' + amber + '">$SRV.INFO + descriptor_subject + queue="q" drain</text>');
      out.push('<text x="800" y="154" font-family="Inter, sans-serif" font-size="9.8" fill="' + muted + '">Isolates up to 64 chips · &lt;20 MB RAM · Apache-2.0</text>');
      out.push('</g>');

      // Node: Path A Plugins
      out.push('<g data-node-id="svc_pwr" style="cursor:pointer" onclick="focusNode(\'svc_pwr\')">');
      out.push('<rect x="788" y="186" width="340" height="86" rx="8" fill="' + bgCard + '" stroke="' + blue + '" stroke-width="1.8"/>');
      out.push('<text x="800" y="207" font-family="Inter, sans-serif" font-size="12" font-weight="700" fill="' + ink + '">Path A Services &amp; Hot plugins/*.py</text>');
      out.push('<text x="800" y="224" font-family="JetBrains Mono, monospace" font-size="9.3" fill="' + blue + '">power · reg · bert · api-runner · my_calib.py</text>');
      out.push('<text x="800" y="242" font-family="Inter, sans-serif" font-size="9.8" fill="' + muted + '">Subscribes chip01.svc.* · 0 listening TCP ports</text>');
      out.push('<text x="800" y="258" font-family="Inter, sans-serif" font-size="9.8" fill="' + muted + '">Hot-reloads in &lt;150 ms with Pydantic schema</text>');
      out.push('</g>');

      // Node: Path B New .proto Services
      out.push('<g data-node-id="svc_reg" style="cursor:pointer" onclick="focusNode(\'svc_reg\')">');
      out.push('<rect x="788" y="288" width="340" height="92" rx="8" fill="' + bgCard + '" stroke="' + purple + '" stroke-width="1.8"/>');
      out.push('<text x="800" y="309" font-family="Inter, sans-serif" font-size="12" font-weight="700" fill="' + ink + '">Path B Brand-New .proto Services (Opt Proc 3)</text>');
      out.push('<text x="800" y="326" font-family="JetBrains Mono, monospace" font-size="9.3" fill="' + purple + '">serdes.v1 · serdes.v2 · visa.v1 (Py/Go/Rust)</text>');
      out.push('<text x="800" y="344" font-family="Inter, sans-serif" font-size="9.8" fill="' + muted + '">Owns &amp; decodes own *_pb2 · serves .pb on NATS</text>');
      out.push('<text x="800" y="361" font-family="Inter, sans-serif" font-size="9.8" fill="' + muted + '">Subscribes chip01.grpc.&lt;pkg&gt;.&lt;Svc&gt;.* (queue="q")</text>');
      out.push('</g>');

      // Node: Proc 2 HAL Arbiter
      out.push('<g data-node-id="svc_hal" style="cursor:pointer" onclick="focusNode(\'svc_hal\')">');
      out.push('<rect x="788" y="396" width="340" height="64" rx="8" fill="' + bgCard + '" stroke="' + green + '" stroke-width="1.8"/>');
      out.push('<text x="800" y="416" font-family="Inter, sans-serif" font-size="12" font-weight="700" fill="' + ink + '">Proc 2 · Single-Connector HAL Arbiter</text>');
      out.push('<text x="800" y="433" font-family="JetBrains Mono, monospace" font-size="9.3" fill="' + green + '">P0&gt;P1&gt;P2&gt;P3 · ThreadPool(1) · 10ms TTL · 50ms CB</text>');
      out.push('<text x="800" y="449" font-family="Inter, sans-serif" font-size="9.5" fill="' + muted + '">BOTH Path A &amp; Path B call HAL via NATS (never raw USB)</text>');
      out.push('</g>');

      // Node: Jaeger + DuckDB Lake
      out.push('<g data-node-id="jaeger_v2" style="cursor:pointer" onclick="focusNode(\'jaeger_v2\')">');
      out.push('<rect x="788" y="472" width="340" height="54" rx="8" fill="' + bgCard + '" stroke="' + muted + '" stroke-width="1.5"/>');
      out.push('<text x="800" y="492" font-family="Inter, sans-serif" font-size="11.5" font-weight="700" fill="' + ink + '">Jaeger v2 (:4317) + DuckDB :memory: Parquet Lake</text>');
      out.push('<text x="800" y="510" font-family="JetBrains Mono, monospace" font-size="9.2" fill="' + muted + '">Unified trace_id + isolated JSONL/Parquet (0 locks)</text>');
      out.push('</g>');

      // Connecting Arrows
      // Clients -> Path A
      out.push('<line x1="240" y1="145" x2="306" y2="230" stroke="' + blue + '" stroke-width="2" marker-end="url(#dm-blue)"/>');
      // Clients -> Path B
      out.push('<line x1="240" y1="168" x2="306" y2="395" stroke="' + purple + '" stroke-width="2" stroke-dasharray="5 3" marker-end="url(#dm-purple)"/>');
      out.push('<line x1="240" y1="300" x2="306" y2="425" stroke="' + purple + '" stroke-width="2.2" marker-end="url(#dm-purple)"/>');
      // Path A -> Path A Services
      out.push('<line x1="720" y1="230" x2="786" y2="230" stroke="' + blue + '" stroke-width="2.2" marker-end="url(#dm-blue)"/>');
      // Path B -> Path B Services
      out.push('<line x1="720" y1="415" x2="786" y2="338" stroke="' + purple + '" stroke-width="2.2" marker-end="url(#dm-purple)"/>');
      // NATS $SRV.INFO pull resync arrow
      out.push('<line x1="788" y1="134" x2="722" y2="134" stroke="' + amber + '" stroke-width="1.8" stroke-dasharray="4 3" marker-end="url(#dm-amber)"/>');

      out.push('</svg>');
      return out.join('');
    }
"""

# Insert renderDualModeGwSvg() right before renderSequenceSvg()
seq_fn_anchor = "function renderSequenceSvg() {"
assert seq_fn_anchor in html, "Could not find renderSequenceSvg()"
html = html.replace(seq_fn_anchor, L17_RENDER_JS + "\n    " + seq_fn_anchor, 1)

# Wire 'l17-dualmode' inside renderActiveStage()
stage_l2_anchor = "      if (state.view === 'l2-sequence') {"
assert stage_l2_anchor in html, "Could not find renderActiveStage l2-sequence branch"
html = html.replace(
    stage_l2_anchor,
    "      if (state.view === 'l17-dualmode') {\n        host.innerHTML = renderDualModeGwSvg();\n      } else if (state.view === 'l2-sequence') {",
    1
)

# 4. Register L17 in ATLAS_CASES under '2. Architecture Layers (L0–L17)' & map its setup code to 'seq-setup-new-proto'
html = html.replace("group: '2. Architecture Layers (L0–L16)'", "group: '2. Architecture Layers (L0–L17)'")
html = html.replace("TOPOLOGY LAYERS (L0–L16)", "TOPOLOGY LAYERS (L0–L17)")
html = html.replace("<span>L0–L16</span>", "<span>L0–L17</span>")
html = html.replace("<span class=\"vsc-act-badge\">17</span>", "<span class=\"vsc-act-badge\">18</span>", 1)

l16_atlas_end = "expected: 'Deterministic, conflict-free placement verified across every possible service profile.' },"
assert l16_atlas_end in html, "Could not find l16-engine entry end in ATLAS_CASES"
L17_ATLAS_ENTRY = l16_atlas_end + """
      { id: 'l17-dualmode', badge: 'L17', icon: 'layers', title: 'Dual-Mode Chip-GW (Path A + Path B)', group: '2. Architecture Layers (L0–L17)', panel: 'stage', layer: 'l17-dualmode',
        convention: 'One Chip-GW (:19001) handles BOTH Path A (Frozen 4-Shape Envelope for plugins/*.py) and Path B (Deterministic Generic .proto Byte-Pass-Through Proxy + Live FileDescriptorSet Reflection) with 0 GW or VS Code rebuilds.',
        action: 'Hover or click (i) on any zone inside the Dual-Mode Chip-GW SVG diagram, or click Path A / Path B boxes to jump to L14 or S6.',
        expected: 'Both paths share identical Semaphore(16) bulkheads, NATS 503 failover, Proc 2 HAL P0-P3 safety, and zero-lock DuckDB telemetry.' },"""
html = html.replace(l16_atlas_end, L17_ATLAS_ENTRY, 1)

# Map l17-dualmode -> seq-setup-new-proto in resolveCodeKeyForCase and open directly on L17!
html = html.replace("'l16-engine': 'seq-hot-plugin-sim',", "'l16-engine': 'seq-hot-plugin-sim',\n        'l17-dualmode': 'seq-setup-new-proto',", 1)
html = html.replace("activeCaseId: 'ref-perspectives',", "activeCaseId: 'l17-dualmode',", 1)
html = html.replace(
    "openTabs: ['ref-perspectives', 'seq-setup-new-proto', 'ref-filetree', 'seq-q-status', 'l16-engine'],",
    "openTabs: ['l17-dualmode', 'ref-perspectives', 'seq-setup-new-proto', 'ref-filetree', 'seq-q-status'],",
    1
)

with open(SRC, "w", encoding="utf-8") as f:
    f.write(html)

print(f"SUCCESS: Added L17 Dual-Mode Chip-GW Interactive Architecture Diagram -> {SRC} ({len(html)} bytes)")
