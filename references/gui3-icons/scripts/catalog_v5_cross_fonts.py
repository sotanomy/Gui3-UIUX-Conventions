#!/usr/bin/env python3
"""
v5.0 Cross-Font Canonical Catalog:
  166 Cross-Font Needed UI, Design, 3D, Audio/Waveform, Rich-Text, Graph-Rail & Infrastructure Icons
  using 100% CANONICAL upstream kebab-case icon names from Lucide, Tabler Icons, Phosphor Icons,
  Remix Icon, Primer Octicons, Fluent UI System Icons, Google Material Symbols, Bootstrap Icons,
  Boxicons, Ionicons, Font Awesome Free, Hugeicons, Lineicons, and Flaticon UICONS — while keeping
  all v4 slugs in backwards-compatible aliases!
"""
import sys
from pathlib import Path

INTERMEDIATE = Path("/working_dir/c_5a6dcd4c837e1b59/artifacts/file_generation/ttl=63d/intermediate")
sys.path.insert(0, str(INTERMEDIATE))

from codicon_primitives import L, SEG, LOOP, BOX, FILL_BOX, RING, DOT, ARC, POLY_FILL, U
from catalog_v4_cross_fonts import build_cross_font_icons as _v4_cross

# Canonical upstream kebab-case name mapping (old_slug -> canonical_upstream_name)
CANONICAL_RENAME = {
    # Vector & Design Canvas (Lucide / Tabler / Phosphor / Material canonical names)
    "pen-bezier": "pen-tool",
    "bezier-handle": "bezier-curve",
    "anchor-add": "pen-tool-plus",
    "anchor-remove": "pen-tool-minus",
    "lasso-select": "lasso",
    "eyedropper-pipette": "pipette",
    "paint-brush": "brush",
    "airbrush-spray": "spray-can",
    "clone-stamp": "stamp",
    "healing-bandaid": "bandage",
    "gradient-stop": "gradient",
    "crop-marks": "crop",
    "slice-knife": "slice",
    "scissors-cut": "scissors",
    "artboard-frame": "artboard",
    "guides-crosshair": "crosshair",
    "perspective-grid": "perspective",
    "blend-steps": "blend",
    "corner-radius": "border-radius",
    "stroke-width": "line-weight",
    "cursor-pointer": "mouse-pointer-click",
    "cursor-hand-grab": "hand",

    # Alignment & Pathfinder (Lucide / Tabler / Phosphor canonical names)
    "align-edges-left": "align-start-vertical",
    "align-center-h": "align-center-vertical",
    "align-edges-right": "align-end-vertical",
    "align-edges-top": "align-start-horizontal",
    "align-middle-v": "align-center-horizontal",
    "align-edges-bottom": "align-end-horizontal",
    "distribute-spacing-h": "align-horizontal-space-around",
    "distribute-spacing-v": "align-vertical-space-around",
    "boolean-union": "squares-unite",
    "boolean-subtract": "squares-subtract",
    "boolean-intersect": "squares-intersect",
    "boolean-exclude": "squares-exclude",
    "boolean-divide": "squares-divide",
    "rotate-cw-90": "rotate-cw",
    "rotate-ccw-90": "rotate-ccw",
    "scale-origin": "scaling",
    "skew-shear": "skew-x",
    "auto-layout-hug": "layout-list",

    # 3D, CAD & Spatial (Lucide / Tabler / Material canonical names)
    "cube-wireframe": "cube",
    "gizmo-axes-3d": "axis-3d",
    "camera-orbit": "orbit",
    "camera-ortho": "orthographic",
    "fillet-chamfer": "fillet",
    "revolve-lathe": "revolve",
    "bone-rig": "bone",
    "voxel-grid": "voxels",
    "shader-sphere": "sphere",
    "hdri-dome": "hemisphere",
    "frustum-bounds": "frustum",

    # Audio, Video & Telemetry (Lucide / Tabler / Phosphor / Remix canonical names)
    "fader-sliders": "sliders-vertical",
    "rotary-knob": "dialpad",
    "waveform-audio": "audio-waveform",
    "midi-piano": "keyboard-music",
    "metronome-tick": "metronome",
    "spectrum-bars": "audio-lines",
    "oscilloscope-sine": "wave-sine",
    "clock-signal": "wave-square",
    "marker-flag-time": "playhead",
    "keyframe-diamond": "keyframe",
    "keyframe-bezier": "ease-in-out",
    "razor-blade": "scissors-line-dashed",
    "timecode-smpte": "timecode",
    "solo-headphone": "headphones",

    # Rich-Text & Tables (Lucide / Tabler / Remix / Bootstrap canonical names)
    "heading-h1": "heading-1",
    "heading-h2": "heading-2",
    "heading-h3": "heading-3",
    "text-underline": "underline",
    "text-subscript": "subscript",
    "text-superscript": "superscript",
    "pilcrow-paragraph": "pilcrow",
    "text-align-left": "align-left",
    "text-align-center": "align-center",
    "text-align-right": "align-right",
    "text-align-justify": "align-justify",
    "blockquote-indent": "text-quote",
    "callout-panel": "callout",
    "slash-command": "slash",
    "toggle-block": "list-collapse",
    "table-add-row": "row-insert-bottom",
    "table-add-col": "column-insert-right",
    "table-merge-cells": "merge-cells-horizontal",
    "math-sigma": "sigma",
    "footnote-ref": "asterisk",

    # Hardware, Cloud & Charts (Lucide / Tabler / Octicons / Ionicons canonical names)
    "passkey-biometric": "key-round",
    "fingerprint-scan": "fingerprint",
    "totp-shield": "shield-check",
    "webhook-hook": "webhook",
    "cron-timer": "timer",
    "gpu-card": "gpu",
    "ram-dimm": "memory-stick",
    "nvme-ssd": "hard-drive",
    "docker-container-box": "container",
    "k8s-pod": "boxes",
    "load-balancer": "network",
    "firewall-brick": "brick-wall",
    "qr-matrix": "qr-code",
    "barcode-scan": "barcode",
    "nfc-waves": "nfc",
    "wifi-bars": "wifi",
    "bluetooth-rune": "bluetooth",
    "sun-light": "sun",
    "moon-dark": "moon",
    "chart-radar": "radar",
    "chart-sankey": "sankey",
    "gauge-speedometer": "gauge",

    # UI Controls, SaaS & Workspace Primitives (Lucide / Fluent / Octicons / Remix canonical names)
    "toggle-switch-on": "toggle-right",
    "toggle-switch-off": "toggle-left",
    "segmented-tabs": "segmented-control",
    "breadcrumb-trail": "breadcrumbs",
    "kanban-columns": "kanban",
    "gantt-bars": "chart-gantt",
    "mindmap-branch": "mind-map",
    "command-key": "command",
    "option-alt-key": "option",
    "shift-cap-key": "arrow-big-up",
    "pin-diagonal": "pushpin",
    "sparkles-ai": "sparkles",
    "receipt-invoice": "receipt",
    "wallet-card": "wallet",
}


def build_cross_font_icons_v5():
    """Returns 166 canonical cross-font icons (slug, cp, displayName, aliases, cat, src_fam, src_url, geom_16)."""
    U_LUCIDE = "https://github.com/lucide-icons/lucide"
    U_FLUENT = "https://github.com/microsoft/fluentui-system-icons"

    out = []
    for old_slug, cp, disp, aliases, cat, src_fam, src_url, geom_16 in _v4_cross():
        new_slug = CANONICAL_RENAME.get(old_slug, old_slug)

        # Make mouse-pointer-click & wallet unmistakably distinct from official Codicons cursor & credit-card!
        if new_slug == "mouse-pointer-click":
            disp = "Mouse Pointer Click"
            geom_16 = U(
                LOOP([(4.6, 4.4), (13.4, 10.2), (9.4, 10.8), (11.2, 14.2), (9.4, 14.8), (7.6, 11.4), (4.6, 13.6)], 0.95),
                SEG(4.6, 1.4, 4.6, 3.0, 0.95),
                SEG(1.4, 4.6, 3.0, 4.6, 0.95),
                SEG(2.2, 2.2, 3.4, 3.4, 0.95),
                SEG(7.0, 2.2, 5.8, 3.4, 0.95),
            )
        elif new_slug == "wallet":
            disp = "Wallet"
            aliases = ["wallet", "wallet-card"]
            geom_16 = U(
                BOX(1.8, 3.8, 11.8, 9.4, 1.0, r=1.4),
                L([(3.2, 3.8), (11.8, 2.0), (11.8, 3.8)], 0.95),
                BOX(9.8, 7.0, 4.6, 3.0, 0.95, r=0.8),
                DOT(11.4, 8.5, 0.7),
            )
        elif new_slug == "keyboard-music":
            aliases = ["keyboard-music", "midi-piano"]
        elif new_slug == "sliders-vertical":
            aliases = ["sliders-vertical", "sliders", "fader-sliders", "sliders-v"]

        merged_aliases = []
        for a in [new_slug, old_slug] + list(aliases):
            if a not in merged_aliases and a not in ("piano", "credit-card", "cursor"):
                merged_aliases.append(a)
        out.append((new_slug, cp, disp, merged_aliases, cat, src_fam, src_url, geom_16))

    # Append the 6 canonical Lucide / Fluent UI icons migrated out of v4's codicons-2026 bucket
    extra_6 = [
        ("wand-sparkles", 0xF1A0, "Wand Sparkles", ["wand-sparkles", "wand-sparkle"], "AI & Coding Agents", "Lucide", U_LUCIDE,
         U(SEG(2.0, 14.0, 10.5, 5.5, 1.15), POLY_FILL([(12.2, 1.5), (13.0, 3.0), (14.5, 3.8), (13.0, 4.6), (12.2, 6.1), (11.4, 4.6), (9.9, 3.8), (11.4, 3.0)]), DOT(7.5, 2.8, 0.65), DOT(13.4, 8.4, 0.65))),
        ("panel-bottom-open", 0xF1A1, "Panel Bottom Open", ["panel-bottom-open", "bottom-panel-show"], "Workbenches & Containers", "Lucide", U_LUCIDE,
         U(BOX(1.5, 2.2, 13.0, 11.6, 1.0), FILL_BOX(1.8, 9.6, 12.4, 3.9), L([(6.0, 6.8), (8.0, 4.8), (10.0, 6.8)], 0.95))),
        ("panel-bottom-close", 0xF1A2, "Panel Bottom Close", ["panel-bottom-close", "bottom-panel-hide"], "Workbenches & Containers", "Lucide", U_LUCIDE,
         U(BOX(1.5, 2.2, 13.0, 11.6, 1.0), SEG(1.8, 10.0, 14.2, 10.0, 1.0), L([(6.0, 5.4), (8.0, 7.4), (10.0, 5.4)], 0.95))),
        ("picture-in-picture-2", 0xF1A3, "Floating Picture-in-Picture", ["picture-in-picture-2", "floating-window"], "Workbenches & Containers", "Lucide", U_LUCIDE,
         U(L([(1.5, 5.5), (1.5, 13.8), (10.5, 13.8), (10.5, 11.0)], 1.0), BOX(5.2, 2.0, 9.3, 7.5, 1.0), SEG(5.2, 4.4, 14.5, 4.4, 0.9))),
        ("upload", 0xF1A4, "Upload", ["upload"], "General UI & Actions", "Lucide", U_LUCIDE,
         U(SEG(8.0, 10.8, 8.0, 2.2, 1.05), L([(4.6, 5.6), (8.0, 2.2), (11.4, 5.6)], 1.05), L([(2.2, 11.2), (2.2, 13.8), (13.8, 13.8), (13.8, 11.2)], 1.05))),
        ("box-select", 0xF1A5, "Box Marquee Select", ["box-select", "selection", "marquee-selection"], "Workbenches & Containers", "Lucide", U_LUCIDE,
         U(L([(2.0, 4.5), (2.0, 2.0), (4.5, 2.0)], 1.0), SEG(6.5, 2.0, 9.5, 2.0, 1.0), L([(11.5, 2.0), (14.0, 2.0), (14.0, 4.5)], 1.0),
           SEG(14.0, 6.5, 14.0, 9.5, 1.0), L([(14.0, 11.5), (14.0, 14.0), (11.5, 14.0)], 1.0), SEG(6.5, 14.0, 9.5, 14.0, 1.0),
           L([(4.5, 14.0), (2.0, 14.0), (2.0, 11.5)], 1.0), SEG(2.0, 6.5, 2.0, 9.5, 1.0))),
    ]
    extra_6.append(("square-terminal", 0xF1A6, "Terminal Prompt", ["square-terminal", "terminal-sparkle"], "AI & Coding Agents", "Lucide", U_LUCIDE,
         U(BOX(1.8, 2.2, 12.4, 11.6, 1.0, r=1.4), L([(4.2, 6.0), (6.8, 8.2), (4.2, 10.4)], 1.0), SEG(8.0, 10.6, 11.6, 10.6, 1.0))))
    out.extend(extra_6)
    return out
