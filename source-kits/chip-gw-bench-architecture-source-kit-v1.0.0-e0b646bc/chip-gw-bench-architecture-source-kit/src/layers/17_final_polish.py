#!/usr/bin/env python3
"""Final UI polish & cross-studio consistency pass."""
import ast, json

SRC = "dist/chip_gw_mesh_architecture.html"
with open(SRC, "r", encoding="utf-8") as f:
    s = f.read()

# 1. Explicit blue contrast on active filter button
s = s.replace("background:var(--accent-primary);color:#fff;border-color:var(--accent-primary)", "background:#005fb8;color:#fff;border-color:#005fb8")
# 2. Secondary Side Bar open by default on desktop >= 1180px
s = s.replace("vscState.secondaryOpen = false;", "vscState.secondaryOpen = window.matchMedia('(min-width: 1180px)').matches;")
# 3. Prevent SVG horizontal clipping between both open sidebars
s = s.replace(
    "      width: 100% !important;\n      max-width: 1180px !important;\n      max-height: 76vh !important;\n      height: auto !important;",
    "      min-width: 0 !important;\n      width: 100% !important;\n      max-width: 1180px !important;\n      max-height: 76vh !important;\n      height: auto !important;",
    1
)
# 4. Pull-based $SRV.INFO consistency wording
s = s.replace(
    "fed from NATS <code>chip01.meta.proto_register</code> on the exact same <code>:19001</code> port.",
    "pulled via NATS <code>$SRV.INFO</code> + <code>descriptor_subject</code> (restart-safe, zero split-brain) on the exact same <code>:19001</code> port.",
    1
)
s = s.replace("['Zero-Recompile $SRV.INFO + Frozen 4-Shape Envelope', 'l14-complete'],", "['Zero-Recompile Dual-Mode GW (4-Shape + New .proto Proxy)', 'ref-perspectives'],", 1)
s = s.replace("10-CASE INTERACTIVE SEQUENCE DIAGRAM CATALOG", "17-CASE INTERACTIVE SEQUENCE DIAGRAM CATALOG", 1)

with open(SRC, "w", encoding="utf-8") as f:
    f.write(s)
print("SUCCESS: Applied final polish & consistency alignment ->", SRC)
