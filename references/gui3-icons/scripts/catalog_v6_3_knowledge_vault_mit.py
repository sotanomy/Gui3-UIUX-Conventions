#!/usr/bin/env python3
"""
Clean-Room First-Party MIT Replicate Icon Pack (`GUI3 Knowledge Vault, Graph & Spatial Canvas`, 24 Icons: 0xF6B0-0xF6C7).
Authored strictly from scratch on the 16x16 vscode-codicons grid (UPM=1200, 1px=75 UPM mitered monoline wireframe,
active safe box [1.0..15.0] x [1.0..15.0]) with ZERO Obsidian trademark or proprietary vector derivation.
License: MIT (100% cleared for commercial GUI3 redistribution).
"""

from codicon_primitives import BOX, FILL_BOX, RING, DOT, SEG, L, LOOP, U, DIFF


def _arrow_head_left(x, y, arm=2.2, sw=1.0):
    return L([(x + arm, y - arm), (x, y), (x + arm, y + arm)], w=sw, cap="flat", join="mitre")


def _arrow_head_right(x, y, arm=2.2, sw=1.0):
    return L([(x - arm, y - arm), (x, y), (x - arm, y + arm)], w=sw, cap="flat", join="mitre")


def _arrow_head_ne(x, y, arm=2.4, sw=1.0):
    return L([(x - arm, y), (x, y), (x, y + arm)], w=sw, cap="flat", join="mitre")


def build_v6_3_knowledge_vault_icons():
    """Returns list of (slug, cp, displayName, aliases, category, geom16) for 24 clean-room MIT icons."""
    icons = [
        # 1. vault-facet (0xF6B0): Symmetric Codicon hexagonal/cube knowledge vault container with internal Y-rib
        (
            "vault-facet",
            0xF6B0,
            "Knowledge Vault Container",
            ["vault-facet", "knowledge-vault", "vault-cube"],
            "Files, Docs & Code",
            U(
                LOOP([(8.0, 1.5), (14.0, 4.8), (14.0, 11.2), (8.0, 14.5), (2.0, 11.2), (2.0, 4.8)], w=1.0),
                SEG(2.2, 5.0, 8.0, 8.2, 1.0),
                SEG(13.8, 5.0, 8.0, 8.2, 1.0),
                SEG(8.0, 8.2, 8.0, 14.3, 1.0),
                DOT(8.0, 4.8, 0.75),
            ),
        ),
        # 2. vault-switcher (0xF6B1): Vault directory box + crisp Codicon up/down selector chevrons
        (
            "vault-switcher",
            0xF6B1,
            "Vault Switcher",
            ["vault-switcher", "workspace-vault-switch"],
            "Workbench & Container Chrome",
            U(
                BOX(1.5, 2.5, 8.5, 11.0, sw=1.0),
                SEG(4.0, 2.5, 4.0, 13.5, 1.0),
                DOT(6.8, 8.0, 0.75),
                L([(11.5, 6.4), (13.2, 4.7), (14.9, 6.4)], w=1.0, cap="flat", join="mitre"),
                L([(11.5, 9.6), (13.2, 11.3), (14.9, 9.6)], w=1.0, cap="flat", join="mitre"),
            ),
        ),
        # 3. wikilink-brackets (0xF6B2): Crisp double square brackets [[·]] for bidirectional internal links
        (
            "wikilink-brackets",
            0xF6B2,
            "Wikilink Double Brackets",
            ["wikilink-brackets", "wikilink", "double-brackets"],
            "AST & Language Symbols",
            U(
                L([(4.6, 2.5), (1.8, 2.5), (1.8, 13.5), (4.6, 13.5)], w=1.0, cap="flat", join="mitre"),
                L([(6.8, 4.2), (4.6, 4.2), (4.6, 11.8), (6.8, 11.8)], w=1.0, cap="flat", join="mitre"),
                L([(11.4, 2.5), (14.2, 2.5), (14.2, 13.5), (11.4, 13.5)], w=1.0, cap="flat", join="mitre"),
                L([(9.2, 4.2), (11.4, 4.2), (11.4, 11.8), (9.2, 11.8)], w=1.0, cap="flat", join="mitre"),
                DOT(8.0, 8.0, 0.8),
            ),
        ),
        # 4. backlinks-incoming (0xF6B3): Note card with incoming horizontal backlink arrow
        (
            "backlinks-incoming",
            0xF6B3,
            "Incoming Backlinks",
            ["backlinks-incoming", "backlinks", "incoming-links"],
            "Navigation & Chevrons",
            U(
                L([(10.5, 2.0), (2.0, 2.0), (2.0, 14.0), (11.0, 14.0), (11.0, 11.2)], w=1.0, cap="flat", join="mitre"),
                SEG(4.0, 5.0, 8.5, 5.0, 1.0),
                SEG(4.0, 11.0, 7.5, 11.0, 1.0),
                SEG(6.5, 8.0, 14.8, 8.0, 1.0),
                _arrow_head_left(6.5, 8.0, arm=2.2, sw=1.0),
            ),
        ),
        # 5. links-outgoing (0xF6B4): Note card with outgoing northeast reference arrow
        (
            "links-outgoing",
            0xF6B4,
            "Outgoing Note Links",
            ["links-outgoing", "outgoing-links", "forward-links"],
            "Navigation & Chevrons",
            U(
                L([(8.2, 2.5), (2.0, 2.5), (2.0, 14.0), (13.5, 14.0), (13.5, 7.8)], w=1.0, cap="flat", join="mitre"),
                SEG(4.2, 9.5, 8.2, 9.5, 1.0),
                SEG(4.2, 11.6, 10.2, 11.6, 1.0),
                SEG(7.8, 8.2, 14.2, 1.8, 1.0),
                _arrow_head_ne(14.2, 1.8, arm=3.0, sw=1.0),
            ),
        ),
        # 6. unlinked-mentions (0xF6B5): Broken/open link brackets + magnifier dot for unlinked mentions
        (
            "unlinked-mentions",
            0xF6B5,
            "Unlinked Mentions",
            ["unlinked-mentions", "implicit-mentions"],
            "Files, Docs & Code",
            U(
                L([(5.0, 3.0), (2.0, 3.0), (2.0, 7.0)], w=1.0, cap="flat", join="mitre"),
                L([(2.0, 9.5), (2.0, 13.0), (5.0, 13.0)], w=1.0, cap="flat", join="mitre"),
                L([(11.0, 3.0), (14.0, 3.0), (14.0, 6.5)], w=1.0, cap="flat", join="mitre"),
                SEG(5.0, 6.2, 10.0, 6.2, 1.0),
                SEG(5.0, 9.2, 8.2, 9.2, 1.0),
                RING(11.2, 10.8, 2.0, sw=1.0),
                SEG(12.7, 12.3, 14.6, 14.2, 1.0),
            ),
        ),
        # 7. graph-local (0xF6B6): 1-hop ego-node centered at (8,8) with 3 radial 1px edges & ring vertices
        (
            "graph-local",
            0xF6B6,
            "Local Ego Graph (1-Hop)",
            ["graph-local", "local-graph", "ego-graph"],
            "AST & Language Symbols",
            U(
                RING(8.0, 8.4, 2.1, sw=1.0),
                DOT(8.0, 8.4, 0.7),
                RING(3.0, 3.4, 1.4, sw=1.0),
                RING(13.0, 3.4, 1.4, sw=1.0),
                RING(8.0, 13.4, 1.3, sw=1.0),
                SEG(4.1, 4.5, 6.4, 6.8, 1.0),
                SEG(11.9, 4.5, 9.6, 6.8, 1.0),
                SEG(8.0, 10.6, 8.0, 12.0, 1.0),
            ),
        ),
        # 8. graph-global (0xF6B7): Multi-cluster constellation knowledge graph mesh
        (
            "graph-global",
            0xF6B7,
            "Global Knowledge Graph",
            ["graph-global", "knowledge-graph", "vault-graph"],
            "AST & Language Symbols",
            U(
                RING(4.2, 4.2, 1.5, sw=1.0),
                RING(12.2, 3.8, 1.5, sw=1.0),
                RING(3.6, 12.2, 1.5, sw=1.0),
                RING(11.8, 12.0, 1.7, sw=1.0),
                DOT(8.0, 7.8, 1.05),
                SEG(5.6, 4.6, 10.7, 4.0, 1.0),
                SEG(5.2, 5.4, 7.3, 7.1, 1.0),
                SEG(11.1, 5.0, 8.7, 7.1, 1.0),
                SEG(4.9, 11.1, 7.3, 8.5, 1.0),
                SEG(10.6, 10.8, 8.7, 8.5, 1.0),
                SEG(5.1, 12.2, 10.0, 12.1, 1.0),
            ),
        ),
        # 9. canvas-card-node (0xF6B8): Spatial 2D JSON-Canvas card with title divider & 4 port anchors
        (
            "canvas-card-node",
            0xF6B8,
            "Spatial Canvas Card Node",
            ["canvas-card-node", "json-canvas-card", "spatial-card"],
            "Workbench & Container Chrome",
            U(
                BOX(3.0, 3.0, 10.0, 10.0, sw=1.0),
                SEG(3.0, 6.2, 13.0, 6.2, 1.0),
                SEG(5.0, 8.6, 11.0, 8.6, 1.0),
                SEG(5.0, 10.6, 9.2, 10.6, 1.0),
                FILL_BOX(7.2, 1.2, 1.6, 1.8),
                FILL_BOX(7.2, 13.0, 1.6, 1.8),
                FILL_BOX(1.2, 7.2, 1.8, 1.6),
                FILL_BOX(13.0, 7.2, 1.8, 1.6),
            ),
        ),
        # 10. canvas-edge-label (0xF6B9): Two spatial cards linked by an orthogonal edge + inline label badge
        (
            "canvas-edge-label",
            0xF6B9,
            "Canvas Labeled Edge Connector",
            ["canvas-edge-label", "canvas-connector", "labeled-edge"],
            "Workbench & Container Chrome",
            U(
                BOX(1.5, 2.0, 4.8, 4.4, sw=1.0),
                BOX(9.7, 9.6, 4.8, 4.4, sw=1.0),
                L([(3.9, 6.4), (3.9, 8.0), (5.6, 8.0)], w=1.0, cap="flat", join="mitre"),
                BOX(5.6, 6.6, 4.8, 2.8, sw=1.0),
                L([(10.4, 8.0), (12.1, 8.0), (12.1, 9.6)], w=1.0, cap="flat", join="mitre"),
            ),
        ),
        # 11. canvas-group-frame (0xF6BA): Spatial canvas group container with top tab + 2 nested cards
        (
            "canvas-group-frame",
            0xF6BA,
            "Spatial Canvas Group Frame",
            ["canvas-group-frame", "canvas-cluster"],
            "Workbench & Container Chrome",
            U(
                BOX(1.5, 3.5, 13.0, 11.0, sw=1.0),
                BOX(1.5, 1.5, 5.5, 2.2, sw=1.0),
                BOX(3.4, 6.0, 4.2, 6.2, sw=1.0),
                BOX(8.6, 6.0, 4.2, 6.2, sw=1.0),
            ),
        ),
        # 12. stacked-spine-tabs (0xF6BB): Sliding panes / Andy-Matuschak vertical spine deck
        (
            "stacked-spine-tabs",
            0xF6BB,
            "Stacked Vertical Spine Tabs",
            ["stacked-spine-tabs", "sliding-panes", "spine-deck"],
            "Workbench & Container Chrome",
            U(
                BOX(1.5, 2.0, 13.0, 12.0, sw=1.0),
                SEG(4.4, 2.0, 4.4, 14.0, 1.0),
                SEG(7.3, 2.0, 7.3, 14.0, 1.0),
                SEG(9.2, 5.2, 12.8, 5.2, 1.0),
                SEG(9.2, 7.8, 12.8, 7.8, 1.0),
                SEG(9.2, 10.4, 11.6, 10.4, 1.0),
            ),
        ),
        # 13. ribbon-rail-left (0xF6BC): App frame with narrow left action ribbon + 3 tool ticks
        (
            "ribbon-rail-left",
            0xF6BC,
            "Left Action Ribbon Rail",
            ["ribbon-rail-left", "workspace-ribbon"],
            "Workbench & Container Chrome",
            U(
                BOX(1.5, 2.0, 13.0, 12.0, sw=1.0),
                SEG(5.0, 2.0, 5.0, 14.0, 1.0),
                FILL_BOX(2.8, 4.0, 1.2, 1.2),
                FILL_BOX(2.8, 6.8, 1.2, 1.2),
                FILL_BOX(2.8, 9.6, 1.2, 1.2),
                SEG(7.2, 5.5, 12.2, 5.5, 1.0),
                SEG(7.2, 8.5, 11.2, 8.5, 1.0),
            ),
        ),
        # 14. daily-calendar-note (0xF6BD): Calendar binding rings + Markdown daily journal lines
        (
            "daily-calendar-note",
            0xF6BD,
            "Daily Calendar Note",
            ["daily-calendar-note", "daily-note", "periodic-note"],
            "Files, Docs & Code",
            U(
                BOX(2.0, 3.0, 12.0, 11.5, sw=1.0),
                SEG(2.0, 6.2, 14.0, 6.2, 1.0),
                SEG(5.2, 1.4, 5.2, 4.2, 1.0),
                SEG(10.8, 1.4, 10.8, 4.2, 1.0),
                SEG(4.5, 8.8, 11.5, 8.8, 1.0),
                SEG(4.5, 11.4, 9.5, 11.4, 1.0),
            ),
        ),
        # 15. yaml-frontmatter-props (0xF6BE): Note header properties / YAML frontmatter key:value rows
        (
            "yaml-frontmatter-props",
            0xF6BE,
            "Frontmatter Properties Block",
            ["yaml-frontmatter-props", "note-properties", "frontmatter"],
            "Files, Docs & Code",
            U(
                BOX(2.0, 1.8, 12.0, 12.4, sw=1.0),
                SEG(2.0, 8.2, 14.0, 8.2, 1.0),
                FILL_BOX(4.0, 3.8, 1.4, 1.2),
                SEG(6.4, 4.4, 12.0, 4.4, 1.0),
                FILL_BOX(4.0, 5.8, 1.4, 1.2),
                SEG(6.4, 6.4, 10.8, 6.4, 1.0),
                SEG(4.2, 10.8, 11.8, 10.8, 1.0),
            ),
        ),
        # 16. callout-admonition (0xF6BF): Admonition / Callout block with 2px left accent bar + info mark
        (
            "callout-admonition",
            0xF6BF,
            "Callout Admonition Block",
            ["callout-admonition", "markdown-callout", "admonition-box"],
            "Files, Docs & Code",
            U(
                BOX(2.0, 2.5, 12.5, 11.0, sw=1.0),
                FILL_BOX(2.0, 2.5, 2.2, 11.0),
                DOT(6.4, 5.4, 0.72),
                SEG(6.4, 7.2, 6.4, 11.2, 1.0),
                SEG(8.8, 6.2, 12.4, 6.2, 1.0),
                SEG(8.8, 9.4, 11.8, 9.4, 1.0),
            ),
        ),
        # 17. block-embed-transclude (0xF6C0): ![[embed]] transcluded sub-document block
        (
            "block-embed-transclude",
            0xF6C0,
            "Transcluded Block Embed",
            ["block-embed-transclude", "transclude", "note-embed"],
            "Files, Docs & Code",
            U(
                L([(5.5, 2.0), (1.8, 2.0), (1.8, 14.0), (5.5, 14.0)], w=1.0, cap="flat", join="mitre"),
                L([(10.5, 2.0), (14.2, 2.0), (14.2, 14.0), (10.5, 14.0)], w=1.0, cap="flat", join="mitre"),
                BOX(4.5, 4.5, 7.0, 7.0, sw=1.0),
                SEG(6.2, 7.0, 9.8, 7.0, 1.0),
                SEG(6.2, 9.2, 8.8, 9.2, 1.0),
            ),
        ),
        # 18. tag-hierarchy-hash (0xF6C1): Nested `#tag/subtag` octothorpe + child tree branch
        (
            "tag-hierarchy-hash",
            0xF6C1,
            "Nested Tag Hierarchy",
            ["tag-hierarchy-hash", "nested-tags"],
            "AST & Language Symbols",
            U(
                SEG(3.6, 1.8, 2.6, 9.6, 1.0),
                SEG(6.8, 1.8, 5.8, 9.6, 1.0),
                SEG(1.5, 4.4, 8.2, 4.4, 1.0),
                SEG(1.3, 7.2, 8.0, 7.2, 1.0),
                L([(9.8, 5.6), (9.8, 12.8), (14.4, 12.8)], w=1.0, cap="flat", join="mitre"),
                SEG(9.8, 9.2, 13.6, 9.2, 1.0),
            ),
        ),
        # 19. heading-fold-crease (0xF6C2): Foldable section heading (chevron-down + H bar + folded dots)
        (
            "heading-fold-crease",
            0xF6C2,
            "Foldable Section Heading",
            ["heading-fold-crease", "fold-heading"],
            "Files, Docs & Code",
            U(
                L([(1.6, 4.2), (3.5, 6.2), (5.4, 4.2)], w=1.0, cap="flat", join="mitre"),
                SEG(7.2, 5.2, 14.4, 5.2, 1.2),
                SEG(5.2, 8.8, 13.2, 8.8, 1.0),
                FILL_BOX(5.2, 11.4, 1.4, 1.2),
                FILL_BOX(8.0, 11.4, 1.4, 1.2),
                FILL_BOX(10.8, 11.4, 1.4, 1.2),
            ),
        ),
        # 20. outline-toc-tree (0xF6C3): Indented 3-level document Table of Contents outline
        (
            "outline-toc-tree",
            0xF6C3,
            "Document Outline Tree",
            ["outline-toc-tree", "toc-outline"],
            "Files, Docs & Code",
            U(
                SEG(2.0, 3.0, 13.5, 3.0, 1.0),
                L([(3.2, 3.0), (3.2, 12.8), (6.0, 12.8)], w=1.0, cap="flat", join="mitre"),
                SEG(3.2, 7.8, 5.6, 7.8, 1.0),
                SEG(6.8, 7.8, 14.0, 7.8, 1.0),
                SEG(7.2, 12.8, 14.0, 12.8, 1.0),
            ),
        ),
        # 21. quick-switcher-bolt (0xF6C4): Fast note Quick Switcher palette frame + jump caret
        (
            "quick-switcher-bolt",
            0xF6C4,
            "Quick Note Switcher",
            ["quick-switcher-bolt", "quick-switcher"],
            "General UI & Actions",
            U(
                BOX(1.5, 2.5, 13.0, 11.0, sw=1.0),
                SEG(1.5, 6.0, 14.5, 6.0, 1.0),
                L([(4.2, 8.2), (6.2, 9.8), (4.2, 11.4)], w=1.0, cap="flat", join="mitre"),
                SEG(7.6, 9.8, 12.2, 9.8, 1.0),
            ),
        ),
        # 22. markdown-live-preview (0xF6C5): Split raw Markdown `#` vs live rendered block preview
        (
            "markdown-live-preview",
            0xF6C5,
            "Markdown Live Preview Split",
            ["markdown-live-preview", "live-preview-mode"],
            "Files, Docs & Code",
            U(
                BOX(1.5, 2.0, 13.0, 12.0, sw=1.0),
                SEG(8.0, 2.0, 8.0, 14.0, 1.0),
                SEG(3.5, 5.2, 3.5, 10.8, 0.9),
                SEG(5.7, 5.2, 5.7, 10.8, 0.9),
                SEG(2.6, 7.0, 6.6, 7.0, 0.9),
                SEG(2.6, 9.0, 6.6, 9.0, 0.9),
                FILL_BOX(9.6, 4.8, 3.4, 2.0),
                SEG(9.6, 8.6, 13.0, 8.6, 1.0),
                SEG(9.6, 10.8, 12.0, 10.8, 1.0),
            ),
        ),
        # 23. knowledge-base-table (0xF6C6): Local-first Markdown property database (`Bases` view)
        (
            "knowledge-base-table",
            0xF6C6,
            "Knowledge Base Property Grid",
            ["knowledge-base-table", "vault-bases", "property-grid"],
            "Files, Docs & Code",
            U(
                BOX(1.5, 2.2, 13.0, 11.6, sw=1.0),
                SEG(1.5, 5.8, 14.5, 5.8, 1.0),
                SEG(1.5, 9.8, 14.5, 9.8, 1.0),
                SEG(6.2, 2.2, 6.2, 13.8, 1.0),
                SEG(10.5, 5.8, 10.5, 13.8, 1.0),
                DOT(3.8, 4.0, 0.65),
            ),
        ),
        # 24. vault-sync-verified (0xF6C7): Vault folder + crisp Codicon verified checkmark
        (
            "vault-sync-verified",
            0xF6C7,
            "Vault Local Sync Verified",
            ["vault-sync-verified", "vault-ready"],
            "Infra, Terminal & Telemetry",
            U(
                L([(13.5, 7.2), (13.5, 4.5), (7.6, 4.5), (6.2, 2.8), (1.8, 2.8), (1.8, 13.2), (7.4, 13.2)], w=1.0, cap="flat", join="mitre"),
                L([(8.8, 11.2), (10.8, 13.2), (14.6, 9.0)], w=1.05, cap="flat", join="mitre"),
            ),
        ),
    ]
    return icons
