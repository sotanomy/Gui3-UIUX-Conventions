#!/usr/bin/env python3
"""
v6.0 Mega Engineering, Scientific & Multi-Pane Workbench Expansion (148 New Canonical Icons):
  Strictly authored on the 16x16 (1200 UPM, 1px = 75 UPM) vscode-codicons wireframe grid
  (plus Codicon-style high-ink silhouettes for paired *-fill active-tab states).

Covers all ecosystems & workflows highlighted for GUI3 App Icon Atlas v6.0.0:
  1. Academicons (Scholarly, LaTeX, arXiv, ORCID, DOI, IEEE, Open Access, BibTeX) — https://github.com/jpswalsh/academicons
  2. Bioicons (Biology, Chemistry, Lab Glassware, Genomics & Telemetry) — https://github.com/duerrsimon/bioicons
  3. Nerd Fonts & IEC 60417 Power Symbols (nf-iec-*, tmux, neovim, FPGA, serial/USB, Linux) — https://github.com/ryanoasis/nerd-fonts
  4. IBM Carbon Icons (16px/20px Enterprise, Data Structure, Node Graph, AI & Scientific Charts) — https://github.com/carbon-design-system/carbon
  5. Tabler Icons (Dense Multi-Pane Admin, Dockable Tables, Freeze Panes, Math & 3D Gizmos) — https://github.com/tabler/tabler-icons
  6. Lucide + Dockview + Iconify/Icônes/UnoCSS/Nucleo/Pichon Multi-Pane Shell Icons — https://github.com/dockview/dockview
  7. Remix Icon & Phosphor Icons (Exact Paired *-line / *-fill Active-Tab States & Signal Waveforms) — https://github.com/Remix-Design/remixicon
"""
import math
from codicon_primitives import L, SEG, LOOP, BOX, FILL_BOX, RING, DOT, ARC, POLY_FILL, U, DIFF, MINI_FONT

U_ACAD = "https://github.com/jpswalsh/academicons"
U_BIO = "https://github.com/duerrsimon/bioicons"
U_NERD = "https://github.com/ryanoasis/nerd-fonts"
U_CARBON = "https://github.com/carbon-design-system/carbon"
U_TABLER = "https://github.com/tabler/tabler-icons"
U_LUCIDE = "https://github.com/lucide-icons/lucide"
U_DOCKVIEW = "https://github.com/dockview/dockview"
U_ICONIFY = "https://github.com/iconify/iconify"
U_ICONES = "https://github.com/antfu-collective/icones"
U_UNOCSS = "https://unocss.dev/presets/icons"
U_NUCLEO = "https://nucleoapp.com/"
U_PICHON = "https://icons8.com/app/windows-pichon"
U_REMIX = "https://github.com/Remix-Design/remixicon"
U_PHOSPHOR = "https://github.com/phosphor-icons/core"


def _hex(cx, cy, r, sw=0.95):
    return LOOP([(cx + r * math.cos(math.radians(60 * k - 30)), cy + r * math.sin(math.radians(60 * k - 30))) for k in range(6)], w=sw)


def _diamond(cx, cy, r, sw=0.95):
    return LOOP([(cx, cy - r), (cx + r, cy), (cx, cy + r), (cx - r, cy)], w=sw)


def build_v6_mega_expansion():
    """Returns list of 148 tuples: (slug, cp, displayName, aliases, category, source_family, source_url, geom_16)."""
    items = []
    cp = 0xF530

    def add(slug, disp, aliases, cat, fam, url, geom):
        nonlocal cp
        items.append((slug, cp, disp, aliases, cat, fam, url, geom))
        cp += 1

    # =========================================================================
    # 1. ACADEMICONS (18 icons — ai-* aliases included)
    # =========================================================================
    F_ACAD = "Academicons"
    add("arxiv", "arXiv Preprint Repository Cross", ["ai-arxiv", "academicons-arxiv"], "Scientific & Academic", F_ACAD, U_ACAD,
        U(SEG(2.4, 2.2, 13.6, 13.8, 1.05), SEG(13.6, 2.2, 2.4, 13.8, 1.05), L([(10.6, 2.2), (13.6, 2.2), (13.6, 5.2)], 0.95), L([(2.4, 10.8), (2.4, 13.8), (5.4, 13.8)], 0.95)))
    add("orcid", "ORCID Researcher iD Badge", ["ai-orcid", "orcid-id"], "Scientific & Academic", F_ACAD, U_ACAD,
        U(RING(8.0, 8.0, 6.2, 1.0), SEG(5.0, 6.2, 5.0, 11.2, 0.95), DOT(5.0, 4.4, 0.65), LOOP([(7.2, 5.4), (9.8, 5.4), (11.2, 6.8), (11.2, 9.8), (9.8, 11.2), (7.2, 11.2)], 0.95)))
    add("doi", "Digital Object Identifier Badge", ["ai-doi", "doi-org"], "Scientific & Academic", F_ACAD, U_ACAD,
        U(RING(8.0, 8.0, 6.2, 1.0), SEG(4.8, 5.2, 4.8, 10.8, 0.95), ARC(4.8, 8.0, 2.6, 270, 450, 0.95), RING(9.4, 8.0, 1.8, 0.9), SEG(12.2, 5.6, 12.2, 10.4, 0.95)))
    add("google-scholar", "Google Scholar Mortarboard & Page", ["ai-google-scholar", "scholar"], "Scientific & Academic", F_ACAD, U_ACAD,
        U(LOOP([(1.8, 6.2), (8.0, 2.6), (14.2, 6.2), (8.0, 9.8)], 1.0), L([(4.2, 7.8), (4.2, 12.2), (8.0, 13.8), (11.8, 12.2), (11.8, 7.8)], 0.95), SEG(14.2, 6.2, 14.2, 11.0, 0.9)))
    add("ieee", "IEEE Diamond Kite Emblem", ["ai-ieee", "ieee-xplore"], "Scientific & Academic", F_ACAD, U_ACAD,
        U(_diamond(8.0, 8.0, 6.2, 1.05), RING(8.0, 8.0, 2.4, 0.95), SEG(8.0, 3.6, 8.0, 12.4, 0.9), L([(6.6, 5.0), (8.0, 3.4), (9.4, 5.0)], 0.9)))
    add("pubmed", "PubMed Biomedical Literature Spine", ["ai-pubmed", "ncbi-pubmed"], "Scientific & Academic", F_ACAD, U_ACAD,
        U(BOX(2.4, 2.0, 11.2, 12.0, 1.0, r=1.0), SEG(5.2, 2.0, 5.2, 14.0, 0.9), SEG(7.4, 8.0, 11.6, 8.0, 1.0), SEG(9.5, 5.9, 9.5, 10.1, 1.0)))
    add("open-access", "Open Access Unlocked Shackle", ["ai-open-access", "oa-lock"], "Scientific & Academic", F_ACAD, U_ACAD,
        U(ARC(8.0, 5.6, 3.4, 180, 395, 1.05), RING(8.0, 10.4, 3.8, 1.05), DOT(8.0, 10.4, 1.1)))
    add("bibtex", "BibTeX Citation Braces & Key", ["ai-bibtex", "cite-bibtex"], "Scientific & Academic", F_ACAD, U_ACAD,
        U(L([(5.0, 2.6), (3.0, 2.6), (3.0, 7.0), (1.8, 8.0), (3.0, 9.0), (3.0, 13.4), (5.0, 13.4)], 0.95), L([(11.0, 2.6), (13.0, 2.6), (13.0, 7.0), (14.2, 8.0), (13.0, 9.0), (13.0, 13.4), (11.0, 13.4)], 0.95), DOT(6.4, 6.6, 0.9), SEG(8.4, 6.6, 10.4, 6.6, 0.95), SEG(5.8, 9.8, 10.4, 9.8, 0.95)))
    add("overleaf", "Overleaf Collaborative LaTeX Leaf", ["ai-overleaf", "latex-leaf"], "Scientific & Academic", F_ACAD, U_ACAD,
        U(LOOP([(3.0, 13.0), (4.2, 5.4), (13.2, 2.6), (11.4, 11.2)], 1.05, "round"), L([(3.0, 13.2), (8.2, 8.0), (11.8, 4.4)], 0.95)))
    add("zotero", "Zotero Reference Z-Frame", ["ai-zotero", "zotero-bib"], "Scientific & Academic", F_ACAD, U_ACAD,
        U(_hex(8.0, 8.0, 6.2, 1.0), L([(5.4, 5.4), (10.6, 5.4), (5.4, 10.6), (10.6, 10.6)], 1.05)))
    add("researchgate", "ResearchGate Academic Network Monogram", ["ai-researchgate"], "Scientific & Academic", F_ACAD, U_ACAD,
        U(BOX(2.0, 2.0, 12.0, 12.0, 1.0, r=1.8), L([(4.8, 11.2), (4.8, 5.0), (8.2, 5.0), (9.2, 6.4), (8.2, 7.8), (4.8, 7.8)], 0.95), SEG(7.4, 7.8, 9.6, 11.2, 0.95), ARC(11.4, 9.2, 1.6, 40, 330, 0.9)))
    add("semantic-scholar", "Semantic Scholar Paper Stack & Pulse", ["ai-semantic-scholar"], "Scientific & Academic", F_ACAD, U_ACAD,
        U(L([(2.4, 6.0), (8.0, 3.0), (13.6, 6.0)], 1.0), L([(2.4, 9.0), (8.0, 12.0), (13.6, 9.0)], 1.0), ARC(8.0, 8.0, 2.8, 200, 340, 1.0), DOT(8.0, 13.6, 0.9)))
    add("cv-academic", "Curriculum Vitae Academic Dossier", ["ai-cv", "academic-cv"], "Scientific & Academic", F_ACAD, U_ACAD,
        U(BOX(2.6, 1.8, 10.8, 12.4, 1.0, r=1.0), ARC(6.4, 6.8, 1.8, 45, 315, 0.95), L([(8.8, 5.2), (10.2, 8.6), (11.6, 5.2)], 0.95), SEG(4.6, 11.2, 11.4, 11.2, 0.95)))
    add("preprint", "Timestamped Manuscript Preprint", ["ai-preprint", "biorxiv"], "Scientific & Academic", F_ACAD, U_ACAD,
        U(L([(10.2, 1.8), (3.0, 1.8), (3.0, 14.2), (9.2, 14.2)], 1.0), SEG(5.0, 5.2, 9.0, 5.2, 0.95), SEG(5.0, 8.0, 7.8, 8.0, 0.95), RING(11.4, 11.2, 2.8, 0.95), L([(11.4, 9.8), (11.4, 11.4), (12.6, 11.4)], 0.85)))
    add("peer-review", "Double-Blind Peer Review Magnifier", ["ai-peer-review"], "Scientific & Academic", F_ACAD, U_ACAD,
        U(BOX(2.2, 2.0, 8.8, 11.6, 0.95, r=0.8), RING(10.6, 9.8, 2.8, 1.0), SEG(12.6, 11.8, 14.4, 13.6, 1.1), L([(4.4, 6.6), (5.8, 8.0), (8.4, 5.2)], 0.95)))
    add("citation-graph", "Directed Bibliometric Citation DAG", ["ai-citations", "cite-graph"], "Scientific & Academic", F_ACAD, U_ACAD,
        U(RING(3.6, 8.0, 1.8, 1.0), RING(11.8, 3.8, 1.8, 1.0), RING(11.8, 12.2, 1.8, 1.0), SEG(5.2, 7.2, 10.0, 4.6, 0.95), SEG(5.2, 8.8, 10.0, 11.4, 0.95), SEG(11.8, 5.6, 11.8, 10.4, 0.85)))
    add("dataset-open", "FAIR Open Research Dataset Cube", ["ai-open-data", "zenodo"], "Scientific & Academic", F_ACAD, U_ACAD,
        U(_hex(8.0, 7.8, 5.6, 1.0), L([(3.2, 5.0), (8.0, 7.8), (12.8, 5.0)], 0.9), SEG(8.0, 7.8, 8.0, 13.4, 0.9), DOT(8.0, 4.6, 0.85)))
    add("jupyter-book", "Executable Scientific Notebook", ["ai-jupyter", "quarto-doc"], "Scientific & Academic", F_ACAD, U_ACAD,
        U(BOX(3.0, 2.0, 10.4, 12.0, 1.0, r=1.0), SEG(1.8, 5.0, 3.8, 5.0, 1.0), SEG(1.8, 8.0, 3.8, 8.0, 1.0), SEG(1.8, 11.0, 3.8, 11.0, 1.0), ARC(8.4, 6.6, 2.2, 190, 350, 0.95), ARC(8.4, 9.4, 2.2, 10, 170, 0.95)))

    # =========================================================================
    # 2. BIOICONS & SCIENTIFIC LAB / TELEMETRY (18 icons)
    # =========================================================================
    F_BIO = "Bioicons (Science & Lab)"
    add("dna-helix", "Double-Stranded DNA Helix", ["bio-dna", "genetics"], "Scientific & Academic", F_BIO, U_BIO,
        U(L([(4.2, 1.8), (11.8, 5.8), (4.2, 10.2), (11.8, 14.2)], 1.05, "round"), L([(11.8, 1.8), (4.2, 5.8), (11.8, 10.2), (4.2, 14.2)], 1.05, "round"), SEG(5.6, 3.8, 10.4, 3.8, 0.85), SEG(5.6, 8.0, 10.4, 8.0, 0.85), SEG(5.6, 12.2, 10.4, 12.2, 0.85)))
    add("rna-strand", "Single-Stranded mRNA Backbone", ["bio-rna", "transcript"], "Scientific & Academic", F_BIO, U_BIO,
        U(L([(3.2, 2.0), (6.8, 5.0), (3.6, 8.2), (7.2, 11.2), (4.0, 14.0)], 1.05, "round"), SEG(5.4, 3.6, 11.6, 3.6, 0.95), SEG(5.4, 6.8, 12.6, 6.8, 0.95), SEG(5.6, 10.0, 11.8, 10.0, 0.95), SEG(5.4, 13.0, 10.8, 13.0, 0.95)))
    add("microscope-lab", "Compound Optical Microscope", ["bio-microscope"], "Scientific & Academic", F_BIO, U_BIO,
        U(SEG(9.8, 2.0, 6.8, 7.6, 1.25), BOX(8.8, 1.6, 2.6, 2.0, 0.95), ARC(9.4, 8.8, 3.8, 290, 455, 1.05), SEG(4.2, 9.6, 9.8, 9.6, 1.0), SEG(2.4, 14.0, 13.6, 14.0, 1.15)))
    add("petri-dish", "Agar Culture Petri Dish", ["bio-petri", "cell-culture"], "Scientific & Academic", F_BIO, U_BIO,
        U(RING(8.0, 8.4, 6.0, 1.05), ARC(8.0, 7.6, 6.0, 180, 360, 0.9), DOT(6.0, 7.6, 0.85), DOT(9.6, 6.8, 0.75), DOT(8.8, 10.2, 0.95)))
    add("centrifuge-tube", "Conical Microcentrifuge Eppendorf Tube", ["bio-eppendorf", "centrifuge"], "Scientific & Academic", F_BIO, U_BIO,
        U(SEG(4.2, 2.4, 11.8, 2.4, 1.15), L([(5.4, 2.4), (5.4, 9.6), (8.0, 14.2), (10.6, 9.6), (10.6, 2.4)], 1.0), SEG(5.4, 7.4, 10.6, 7.4, 0.85), ARC(4.2, 2.4, 1.4, 90, 270, 0.9)))
    add("flask-conical", "Graduated Erlenmeyer Titration Flask", ["bio-erlenmeyer", "chemistry-flask"], "Scientific & Academic", F_BIO, U_BIO,
        U(SEG(5.8, 2.0, 10.2, 2.0, 1.05), L([(6.6, 2.0), (6.6, 5.6), (2.6, 13.8), (13.4, 13.8), (9.4, 5.6), (9.4, 2.0)], 1.0, "round"), SEG(4.4, 10.4, 11.6, 10.4, 0.9), DOT(7.4, 12.2, 0.7), DOT(9.6, 11.8, 0.65)))
    add("pipette-micro", "Precision Laboratory Micropipette", ["bio-pipette"], "Scientific & Academic", F_BIO, U_BIO,
        U(BOX(6.4, 1.6, 3.2, 2.2, 0.95), BOX(6.0, 3.8, 4.0, 5.4, 1.0), L([(6.8, 9.2), (7.6, 14.2), (8.4, 14.2), (9.2, 9.2)], 0.95), SEG(10.0, 4.6, 12.0, 5.8, 0.95)))
    add("pcr-cycler", "Thermal PCR Amplification Curve", ["bio-pcr", "qpcr"], "Scientific & Academic", F_BIO, U_BIO,
        U(BOX(1.8, 2.2, 12.4, 11.6, 1.0, r=1.0), L([(3.2, 11.8), (6.4, 11.8), (8.6, 5.2), (12.8, 5.2)], 1.05, "round"), L([(3.2, 11.8), (7.8, 11.8), (10.0, 7.2), (12.8, 7.2)], 0.85, "round")))
    add("benzene-ring", "Aromatic Benzene Kekule Hexagon", ["bio-benzene", "organic-chem"], "Scientific & Academic", F_BIO, U_BIO,
        U(_hex(8.0, 8.0, 6.0, 1.05), RING(8.0, 8.0, 3.1, 0.9)))
    add("protein-fold", "Alpha-Helix & Beta-Sheet Ribbon", ["bio-protein", "alphafold"], "Scientific & Academic", F_BIO, U_BIO,
        U(ARC(5.2, 5.4, 2.8, 120, 410, 1.05), ARC(10.8, 10.6, 2.8, 300, 590, 1.05), L([(7.2, 7.2), (11.6, 4.2), (13.4, 6.2)], 1.0), SEG(2.6, 12.8, 6.8, 9.8, 1.0)))
    add("cell-nucleus", "Eukaryotic Cell Membrane & Organelles", ["bio-cell"], "Scientific & Academic", F_BIO, U_BIO,
        U(RING(8.0, 8.0, 6.2, 1.05), RING(7.2, 7.6, 2.4, 0.95), DOT(7.2, 7.6, 0.8), DOT(11.2, 5.6, 0.75), ARC(10.8, 10.8, 1.4, 0, 180, 0.85)))
    add("well-plate-96", "Microplate Multi-Well Assay Grid", ["bio-well-plate", "assay-plate"], "Scientific & Academic", F_BIO, U_BIO,
        U(BOX(1.6, 3.0, 12.8, 10.0, 1.0, r=1.0), DOT(4.4, 5.8, 0.9), DOT(8.0, 5.8, 0.9), DOT(11.6, 5.8, 0.9), DOT(4.4, 10.2, 0.9), DOT(8.0, 10.2, 0.9), DOT(11.6, 10.2, 0.9)))
    add("chromatography", "HPLC Retention Peak Chromatogram", ["bio-hplc", "mass-spec"], "Scientific & Academic", F_BIO, U_BIO,
        U(L([(2.0, 2.2), (2.0, 13.8), (14.2, 13.8)], 1.0), L([(2.6, 13.8), (4.8, 13.8), (6.2, 4.2), (7.6, 13.8), (9.8, 13.8), (11.2, 7.6), (12.6, 13.8)], 1.0, "round")))
    add("spectrometer", "Optical Dispersion Spectrum Bars", ["bio-spectrum", "spectroscopy"], "Debug, Hardware & Telemetry", F_BIO, U_BIO,
        U(LOOP([(2.0, 13.2), (6.2, 3.2), (10.4, 13.2)], 1.0), SEG(8.6, 6.8, 14.2, 4.6, 0.95), SEG(9.2, 8.6, 14.2, 8.6, 0.95), SEG(9.8, 10.4, 14.2, 12.6, 0.95)))
    add("oscilloscope", "Mixed-Signal Oscilloscope Graticule", ["scope-trace", "dso-scope"], "Debug, Hardware & Telemetry", F_BIO, U_BIO,
        U(BOX(1.6, 2.4, 12.8, 11.2, 1.0, r=1.2), SEG(8.0, 2.4, 8.0, 13.6, 0.7), L([(2.4, 8.2), (4.6, 4.6), (7.2, 11.4), (9.8, 4.6), (12.2, 11.4), (13.6, 8.2)], 1.0, "round")))
    add("logic-analyzer", "Digital Timing Bus Analyzer", ["la-timing", "digital-bus"], "Debug, Hardware & Telemetry", F_BIO, U_BIO,
        U(L([(1.8, 5.6), (4.6, 5.6), (4.6, 3.0), (8.6, 3.0), (8.6, 5.6), (11.8, 5.6), (11.8, 3.0), (14.2, 3.0)], 0.95), L([(1.8, 12.4), (6.2, 12.4), (6.2, 9.6), (10.4, 9.6), (10.4, 12.4), (14.2, 12.4)], 0.95), SEG(6.2, 2.2, 6.2, 13.8, 0.75)))
    add("waveform-ecg", "Biomedical Telemetry QRS Trace", ["bio-ecg", "vital-pulse"], "Debug, Hardware & Telemetry", F_BIO, U_BIO,
        U(L([(1.4, 8.6), (4.6, 8.6), (6.0, 5.4), (7.6, 13.2), (9.4, 2.4), (11.0, 8.6), (14.6, 8.6)], 1.05, "round")))
    add("bioreactor", "Stirred Impeller Bioreactor Vessel", ["bio-fermentor"], "Scientific & Academic", F_BIO, U_BIO,
        U(BOX(3.2, 2.4, 9.6, 11.4, 1.0, r=1.8), SEG(8.0, 1.4, 8.0, 10.6, 1.0), SEG(5.2, 10.6, 10.8, 10.6, 1.15), SEG(2.0, 4.6, 14.0, 4.6, 0.95)))

    # =========================================================================
    # 3. NERD FONTS & IEC 60417 POWER SYMBOLS (20 icons — nf-* classes!)
    # =========================================================================
    F_NERD = "Nerd Fonts & IEC Power"
    add("iec-power", "IEC 60417-5009 Standby Power", ["nf-iec-power", "power-standby"], "Debug, Hardware & Telemetry", F_NERD, U_NERD,
        U(ARC(8.0, 8.6, 5.2, 300, 600, 1.15), SEG(8.0, 1.8, 8.0, 8.4, 1.15)))
    add("iec-toggle-power", "IEC 60417-5010 Push-Push Power", ["nf-iec-toggle-power"], "Debug, Hardware & Telemetry", F_NERD, U_NERD,
        U(RING(8.0, 8.0, 5.8, 1.1), SEG(8.0, 4.2, 8.0, 11.8, 1.15)))
    add("iec-power-on", "IEC 60417-5007 Power On Line", ["nf-iec-power-on"], "Debug, Hardware & Telemetry", F_NERD, U_NERD,
        U(SEG(8.0, 2.0, 8.0, 14.0, 1.35), DOT(8.0, 2.0, 0.7), DOT(8.0, 14.0, 0.7)))
    add("iec-sleep-mode", "IEC 60417-5010 Crescent Sleep State", ["nf-iec-sleep-mode", "hibernate-crescent"], "Debug, Hardware & Telemetry", F_NERD, U_NERD,
        DIFF(RING(8.4, 8.0, 5.6, 1.1), DOT(11.4, 6.2, 4.6)))
    add("iec-power-off", "IEC 60417-5008 Power Off Ring", ["nf-iec-power-off"], "Debug, Hardware & Telemetry", F_NERD, U_NERD,
        U(RING(8.0, 8.0, 5.6, 1.25), RING(8.0, 8.0, 1.2, 0.8)))
    add("nf-tmux", "tmux Terminal Multiplexer Panes", ["nf-dev-tmux", "tmux-panes"], "Workbenches & Containers", F_NERD, U_NERD,
        U(BOX(1.6, 2.0, 12.8, 12.0, 1.05, r=1.0), SEG(8.0, 2.0, 8.0, 12.2, 0.95), SEG(8.0, 7.6, 14.4, 7.6, 0.95), FILL_BOX(1.6, 12.2, 12.8, 1.8)))
    add("nf-neovim", "Neovim Hyperextensible Editor Mark", ["nf-linux-neovim", "nvim"], "Files, Code & Symbols", F_NERD, U_NERD,
        U(LOOP([(2.8, 4.2), (5.2, 1.8), (5.2, 14.2), (2.8, 11.8)], 0.95), LOOP([(10.8, 1.8), (13.2, 4.2), (13.2, 11.8), (10.8, 14.2)], 0.95), SEG(4.8, 2.4, 11.2, 13.6, 1.15)))
    add("nf-vim", "Vim Modal Editor V-Chevron", ["nf-dev-vim", "vim-editor"], "Files, Code & Symbols", F_NERD, U_NERD,
        U(L([(2.4, 3.0), (6.0, 3.0)], 1.05), L([(10.0, 3.0), (13.8, 3.0)], 1.05), L([(4.2, 3.0), (4.2, 13.4), (12.4, 3.0)], 1.15), _diamond(12.2, 11.8, 1.8, 0.9)))
    add("nf-microchip", "DIP IC Silicon Die Package", ["nf-fa-microchip", "ic-dip"], "Debug, Hardware & Telemetry", F_NERD, U_NERD,
        U(BOX(3.8, 3.8, 8.4, 8.4, 1.05, r=0.8), BOX(6.0, 6.0, 4.0, 4.0, 0.9), SEG(5.6, 1.6, 5.6, 3.8, 0.95), SEG(10.4, 1.6, 10.4, 3.8, 0.95), SEG(5.6, 12.2, 5.6, 14.4, 0.95), SEG(10.4, 12.2, 10.4, 14.4, 0.95), SEG(1.6, 5.6, 3.8, 5.6, 0.95), SEG(1.6, 10.4, 3.8, 10.4, 0.95), SEG(12.2, 5.6, 14.4, 5.6, 0.95), SEG(12.2, 10.4, 14.4, 10.4, 0.95)))
    add("nf-serial-port", "RS-232 / UART DB9 Serial Connector", ["nf-md-serial-port", "uart-port"], "Debug, Hardware & Telemetry", F_NERD, U_NERD,
        U(LOOP([(2.0, 4.6), (14.0, 4.6), (12.4, 11.4), (3.6, 11.4)], 1.05, "round"), DOT(5.2, 7.0, 0.65), DOT(8.0, 7.0, 0.65), DOT(10.8, 7.0, 0.65), DOT(6.6, 9.4, 0.65), DOT(9.4, 9.4, 0.65)))
    add("nf-usb-port", "USB Trident Host Bus Symbol", ["nf-fa-usb", "usb-trident"], "Debug, Hardware & Telemetry", F_NERD, U_NERD,
        U(SEG(2.2, 8.0, 13.6, 8.0, 1.0), L([(11.4, 6.0), (13.8, 8.0), (11.4, 10.0)], 1.0), L([(5.4, 8.0), (7.6, 4.4), (10.4, 4.4)], 0.95), DOT(10.8, 4.4, 1.0), L([(6.8, 8.0), (8.8, 11.6), (10.8, 11.6)], 0.95), FILL_BOX(10.4, 10.6, 2.0, 2.0), DOT(2.6, 8.0, 1.2)))
    add("nf-fpga", "FPGA Programmable LUT Fabric", ["nf-md-fpga", "verilog-lut"], "Debug, Hardware & Telemetry", F_NERD, U_NERD,
        U(BOX(2.2, 2.2, 11.6, 11.6, 1.0, r=0.8), BOX(4.6, 4.6, 2.6, 2.6, 0.85), BOX(8.8, 4.6, 2.6, 2.6, 0.85), BOX(4.6, 8.8, 2.6, 2.6, 0.85), BOX(8.8, 8.8, 2.6, 2.6, 0.85), SEG(7.2, 5.9, 8.8, 5.9, 0.8), SEG(5.9, 7.2, 5.9, 8.8, 0.8)))
    add("nf-pomodoro", "Pomicons Focus Sprint Timer", ["nf-pom-clean-code", "pomodoro-timer"], "Status, Security & Alerts", F_NERD, U_NERD,
        U(RING(8.0, 9.0, 5.2, 1.05), L([(5.6, 3.4), (8.0, 4.4), (10.4, 3.4)], 1.0), SEG(8.0, 2.0, 8.0, 4.2, 1.0), L([(8.0, 6.4), (8.0, 9.2), (10.2, 10.4)], 0.95)))
    add("nf-linux-tux", "Linux Kernel Penguin Silhouette", ["nf-linux-tux-mark", "kernel-tux"], "Engineering & Cloud Brands (Codiconized)", F_NERD, U_NERD,
        U(ARC(8.0, 5.2, 2.8, 180, 360, 1.0), LOOP([(5.2, 5.2), (4.0, 11.8), (6.2, 13.8), (9.8, 13.8), (12.0, 11.8), (10.8, 5.2)], 1.0, "round"), DOT(7.0, 4.8, 0.55), DOT(9.0, 4.8, 0.55), L([(7.0, 6.2), (8.0, 7.2), (9.0, 6.2)], 0.85)))
    add("nf-ubuntu", "Ubuntu Circle of Friends Mark", ["nf-linux-ubuntu"], "Engineering & Cloud Brands (Codiconized)", F_NERD, U_NERD,
        U(RING(8.0, 8.0, 4.2, 1.0), DOT(13.2, 8.0, 1.25), DOT(5.4, 3.5, 1.25), DOT(5.4, 12.5, 1.25)))
    add("nf-debian", "Debian Open Spiral Swirl", ["nf-linux-debian"], "Engineering & Cloud Brands (Codiconized)", F_NERD, U_NERD,
        U(ARC(8.0, 8.0, 5.6, 110, 410, 1.05), ARC(8.4, 8.2, 3.2, 260, 520, 0.95), ARC(8.0, 8.0, 1.4, 40, 260, 0.9)))
    add("nf-pl-left-soft", "Powerline Thin Right Chevron Divider", ["nf-pl-left-soft-divider"], "Files, Code & Symbols", F_NERD, U_NERD,
        L([(4.4, 1.6), (11.8, 8.0), (4.4, 14.4)], 1.05))
    add("nf-pl-right-soft", "Powerline Thin Left Chevron Divider", ["nf-pl-right-soft-divider"], "Files, Code & Symbols", F_NERD, U_NERD,
        L([(11.6, 1.6), (4.2, 8.0), (11.6, 14.4)], 1.05))
    add("nf-git-ahead", "Branch Commits Ahead / Behind Badge", ["nf-oct-git-compare-arrows"], "Git & Version Control", F_NERD, U_NERD,
        U(SEG(4.6, 13.4, 4.6, 3.2, 1.05), L([(2.4, 5.6), (4.6, 3.0), (6.8, 5.6)], 1.05), SEG(11.4, 2.6, 11.4, 12.8, 1.05), L([(9.2, 10.4), (11.4, 13.0), (13.6, 10.4)], 1.05)))
    add("nf-ssh-tunnel", "Encrypted SSH Port-Forward Tunnel", ["ssh-forward", "nf-md-ssh"], "Status, Security & Alerts", F_NERD, U_NERD,
        U(ARC(8.0, 10.6, 5.8, 180, 360, 1.05), ARC(8.0, 10.6, 3.4, 180, 360, 0.95), SEG(2.2, 10.6, 2.2, 13.6, 1.05), SEG(13.8, 10.6, 13.8, 13.6, 1.05), SEG(5.6, 12.4, 10.4, 12.4, 1.0), L([(8.8, 10.8), (10.6, 12.4), (8.8, 14.0)], 0.95)))

    # =========================================================================
    # 4. IBM CARBON ICONS — ENTERPRISE, AI, NODE & SCIENTIFIC ANALYTICS (24 icons)
    # =========================================================================
    F_CARBON = "IBM Carbon Design Icons"
    add("carbon-data-structured", "Structured Relational Schema Hierarchy", ["carbon-schema"], "Files, Code & Symbols", F_CARBON, U_CARBON,
        U(BOX(5.6, 1.8, 4.8, 3.0, 1.0), BOX(1.6, 11.0, 3.6, 3.0, 0.95), BOX(6.2, 11.0, 3.6, 3.0, 0.95), BOX(10.8, 11.0, 3.6, 3.0, 0.95), SEG(8.0, 4.8, 8.0, 11.0, 0.9), L([(3.4, 11.0), (3.4, 8.0), (12.6, 8.0), (12.6, 11.0)], 0.9)))
    add("carbon-tree-view-alt", "Enterprise Indented Tree Hierarchy", ["carbon-tree"], "Workbenches & Containers", F_CARBON, U_CARBON,
        U(DOT(3.0, 3.2, 1.2), SEG(5.4, 3.2, 13.4, 3.2, 1.0), L([(3.0, 4.4), (3.0, 12.6), (6.4, 12.6)], 0.95), SEG(3.0, 8.2, 6.4, 8.2, 0.95), BOX(6.6, 6.8, 6.8, 2.6, 0.95), BOX(6.6, 11.2, 6.8, 2.6, 0.95)))
    add("carbon-flow-connection", "Port-to-Port Bezier Edge Wire", ["carbon-edge-wire"], "Diagramming & State Graphs", F_CARBON, U_CARBON,
        U(BOX(1.8, 2.2, 3.6, 3.6, 1.0), BOX(10.6, 10.2, 3.6, 3.6, 1.0), L([(5.4, 4.0), (8.0, 4.0), (8.0, 12.0), (10.6, 12.0)], 1.0, "round"), DOT(8.0, 8.0, 0.95)))
    add("carbon-node-plus", "Insert Graph Compute Node", ["add-graph-node"], "Diagramming & State Graphs", F_CARBON, U_CARBON,
        U(_hex(6.8, 8.0, 4.8, 1.0), SEG(12.2, 3.8, 12.2, 7.8, 1.0), SEG(10.2, 5.8, 14.2, 5.8, 1.0), DOT(6.8, 8.0, 1.0)))
    add("carbon-chart-scatter", "Multivariate Scatter Regression Plot", ["scatter-plot"], "Debug, Hardware & Telemetry", F_CARBON, U_CARBON,
        U(L([(2.2, 2.0), (2.2, 13.8), (14.2, 13.8)], 1.0), DOT(4.8, 10.6, 0.95), DOT(6.8, 7.4, 0.95), DOT(9.4, 8.8, 0.95), DOT(11.8, 4.4, 0.95), DOT(12.8, 6.8, 0.85), SEG(3.6, 12.0, 13.4, 3.6, 0.8)))
    add("carbon-chart-candlestick", "OHLC Quantitative Candlestick Chart", ["ohlc-candles"], "Debug, Hardware & Telemetry", F_CARBON, U_CARBON,
        U(SEG(4.4, 2.4, 4.4, 13.6, 0.9), BOX(3.0, 5.2, 2.8, 5.2, 0.95), SEG(9.0, 3.2, 9.0, 13.8, 0.9), FILL_BOX(7.6, 6.6, 2.8, 4.4), SEG(13.0, 2.0, 13.0, 12.0, 0.9), BOX(11.6, 4.0, 2.8, 4.8, 0.95)))
    add("carbon-chart-radar", "Spider / ADR Polygon Radar Chart", ["radar-polygon"], "Debug, Hardware & Telemetry", F_CARBON, U_CARBON,
        U(LOOP([(8.0, 1.8), (14.0, 6.2), (11.6, 13.6), (4.4, 13.6), (2.0, 6.2)], 0.95), LOOP([(8.0, 4.2), (11.6, 7.2), (9.6, 11.4), (5.8, 10.2), (4.8, 6.8)], 1.05)))
    add("carbon-chart-box-plot", "Quartile Distribution Box-and-Whisker", ["boxplot-iqr"], "Scientific & Academic", F_CARBON, U_CARBON,
        U(SEG(5.0, 2.2, 5.0, 13.8, 0.9), BOX(3.0, 5.2, 4.0, 5.6, 1.0), SEG(3.0, 8.0, 7.0, 8.0, 1.0), SEG(11.2, 3.0, 11.2, 13.2, 0.9), BOX(9.2, 6.4, 4.0, 4.6, 1.0), SEG(9.2, 8.8, 13.2, 8.8, 1.0)))
    add("carbon-chart-sankey", "Alluvial / Sankey Flow Conservation", ["sankey-diagram"], "Diagramming & State Graphs", F_CARBON, U_CARBON,
        U(FILL_BOX(1.8, 2.4, 2.0, 11.2), FILL_BOX(12.2, 2.4, 2.0, 4.4), FILL_BOX(12.2, 9.2, 2.0, 4.4), L([(3.8, 4.4), (8.0, 4.4), (12.2, 4.4)], 1.25), L([(3.8, 10.6), (8.0, 11.4), (12.2, 11.4)], 1.25), L([(3.8, 7.4), (8.0, 7.4), (10.2, 11.0), (12.2, 11.0)], 0.95)))
    add("carbon-chart-treemap", "Hierarchical Space-Filling Treemap", ["treemap-tiles"], "Workbenches & Containers", F_CARBON, U_CARBON,
        U(BOX(1.8, 2.2, 12.4, 11.6, 1.05), SEG(7.6, 2.2, 7.6, 13.8, 0.95), SEG(7.6, 8.0, 14.2, 8.0, 0.95), SEG(11.0, 8.0, 11.0, 13.8, 0.9), SEG(1.8, 9.6, 7.6, 9.6, 0.9)))
    add("carbon-chemistry-lab", "Carbon Hexagonal Bond & Retort", ["carbon-chemistry"], "Scientific & Academic", F_CARBON, U_CARBON,
        U(_hex(6.2, 9.4, 4.2, 1.05), SEG(9.8, 7.2, 13.2, 5.2, 1.0), DOT(13.4, 5.0, 1.1), SEG(6.2, 5.2, 6.2, 2.2, 1.0), DOT(6.2, 2.0, 1.0)))
    add("carbon-ai-governance", "Model Guardrail & Policy Shield", ["ai-safety-shield"], "AI & Coding Agents", F_CARBON, U_CARBON,
        U(LOOP([(8.0, 1.8), (13.6, 4.0), (12.6, 10.4), (8.0, 14.2), (3.4, 10.4), (2.4, 4.0)], 1.05, "round"), _diamond(8.0, 7.8, 2.4, 0.95), DOT(8.0, 7.8, 0.75)))
    add("carbon-prompt-template", "Parameterized System Prompt Slot", ["prompt-vars"], "AI & Coding Agents", F_CARBON, U_CARBON,
        U(BOX(2.0, 2.4, 12.0, 11.2, 1.0, r=1.2), L([(4.4, 6.0), (6.4, 8.0), (4.4, 10.0)], 1.0), BOX(8.0, 6.2, 4.0, 3.6, 0.9, r=0.6)))
    add("carbon-vector-index", "HNSW Embedding Similarity Space", ["vector-db", "embedding-space"], "AI & Coding Agents", F_CARBON, U_CARBON,
        U(L([(2.4, 13.2), (2.4, 3.0)], 0.95), L([(2.4, 13.2), (13.4, 13.2)], 0.95), SEG(2.4, 13.2, 11.6, 4.4, 1.0),SEG(2.4, 13.2, 13.0, 8.8, 0.95), DOT(11.8, 4.2, 1.15), DOT(13.2, 8.8, 1.15), DOT(7.4, 5.2, 0.95)))
    add("carbon-kube-pod", "Kubernetes Heptagon Pod Workload", ["k8s-pod"], "Debug, Hardware & Telemetry", F_CARBON, U_CARBON,
        U(LOOP([(8.0, 1.8), (13.0, 4.2), (14.2, 9.6), (10.8, 13.8), (5.2, 13.8), (1.8, 9.6), (3.0, 4.2)], 1.0), BOX(5.8, 5.8, 4.4, 4.4, 0.95)))
    add("carbon-container-registry", "OCI Artifact Layer Registry", ["oci-registry"], "Files, Code & Symbols", F_CARBON, U_CARBON,
        U(BOX(2.0, 2.2, 5.2, 5.2, 1.0), BOX(8.8, 2.2, 5.2, 5.2, 1.0), BOX(2.0, 8.8, 5.2, 5.2, 1.0), _diamond(11.4, 11.4, 2.6, 1.0)))
    add("carbon-load-balancer", "Layer-7 Traffic Fan-Out Balancer", ["l7-ingress"], "Debug, Hardware & Telemetry", F_CARBON, U_CARBON,
        U(DOT(2.8, 8.0, 1.4), SEG(4.2, 8.0, 7.6, 8.0, 1.0), L([(7.6, 3.6), (7.6, 12.4)], 0.95), SEG(7.6, 3.6, 11.6, 3.6, 0.95), SEG(7.6, 8.0, 11.6, 8.0, 0.95), SEG(7.6, 12.4, 11.6, 12.4, 0.95), DOT(12.8, 3.6, 1.1), DOT(12.8, 8.0, 1.1), DOT(12.8, 12.4, 1.1)))
    add("carbon-firewall-shield", "Brick-Wall Packet Inspection Filter", ["network-firewall"], "Status, Security & Alerts", F_CARBON, U_CARBON,
        U(BOX(1.8, 2.6, 12.4, 10.8, 1.05, r=0.8), SEG(1.8, 6.2, 14.2, 6.2, 0.9), SEG(1.8, 9.8, 14.2, 9.8, 0.9), SEG(6.2, 2.6, 6.2, 6.2, 0.9), SEG(10.0, 6.2, 10.0, 9.8, 0.9), SEG(5.8, 9.8, 5.8, 13.4, 0.9)))
    add("carbon-timeseries", "Windowed Streaming Time-Series", ["tsdb-stream"], "Debug, Hardware & Telemetry", F_CARBON, U_CARBON,
        U(L([(1.8, 11.4), (5.0, 7.8), (7.8, 9.8), (11.2, 4.2), (14.2, 6.4)], 1.05, "round"), RING(11.2, 4.2, 1.4, 0.95), SEG(1.8, 13.6, 14.2, 13.6, 0.9)))
    add("carbon-function-math", "Mathematical Function f(x) Operator", ["math-fx", "pure-fn"], "Files, Code & Symbols", F_CARBON, U_CARBON,
        U(ARC(7.6, 4.0, 2.0, 180, 340, 1.05), SEG(5.6, 4.0, 5.6, 13.6, 1.05), SEG(3.4, 7.4, 8.0, 7.4, 1.0), SEG(9.4, 8.2, 13.8, 13.2, 1.0), SEG(13.8, 8.2, 9.4, 13.2, 1.0)))
    add("carbon-sigma-sum", "Capital Sigma Summation Operator", ["math-sigma", "aggregate-sum"], "Rich-Text & Tables", F_CARBON, U_CARBON,
        L([(12.8, 4.2), (12.8, 2.4), (3.4, 2.4), (8.6, 8.0), (3.4, 13.6), (12.8, 13.6), (12.8, 11.8)], 1.1, "square"))
    add("carbon-tensor-grid", "3D Rank-3 Tensor Rank Cube", ["nd-tensor"], "AI & Coding Agents", F_CARBON, U_CARBON,
        U(BOX(2.0, 4.6, 8.8, 8.8, 1.0), L([(4.8, 4.6), (4.8, 2.0), (13.8, 2.0), (13.8, 10.8), (10.8, 10.8)], 0.95), SEG(10.8, 4.6, 13.8, 2.0, 0.9), SEG(6.4, 4.6, 6.4, 13.4, 0.85), SEG(2.0, 9.0, 10.8, 9.0, 0.85)))
    add("carbon-calibrate", "Precision Hardware Zero-Point Crosshair", ["sensor-calibrate"], "Debug, Hardware & Telemetry", F_CARBON, U_CARBON,
        U(RING(8.0, 8.0, 5.2, 1.0), SEG(8.0, 1.4, 8.0, 4.6, 1.0), SEG(8.0, 11.4, 8.0, 14.6, 1.0), SEG(1.4, 8.0, 4.6, 8.0, 1.0), SEG(11.4, 8.0, 14.6, 8.0, 1.0), _diamond(8.0, 8.0, 1.6, 0.9)))
    add("carbon-observability", "Distributed Trace & Telemetry Eye", ["otel-eye"], "Debug, Hardware & Telemetry", F_CARBON, U_CARBON,
        U(ARC(8.0, 9.8, 6.4, 205, 335, 1.05), ARC(8.0, 6.2, 6.4, 25, 155, 1.05), RING(8.0, 8.0, 2.0, 1.0), SEG(8.0, 1.6, 8.0, 3.2, 0.9), SEG(12.2, 2.4, 11.2, 3.8, 0.9), SEG(3.8, 2.4, 4.8, 3.8, 0.9)))

    # =========================================================================
    # 5. TABLER ICONS — DENSE MULTI-PANE, TABLE & NODE-GRAPH UI (24 icons)
    # =========================================================================
    F_TABLER = "Tabler Icons"
    add("layout-dock", "Multi-Pane Bottom & Side Dock Shell", ["tabler-dock"], "Workbenches & Containers", F_TABLER, U_TABLER,
        U(BOX(1.6, 2.2, 12.8, 11.6, 1.05, r=1.2), SEG(5.2, 2.2, 5.2, 10.4, 0.95), SEG(1.6, 10.4, 14.4, 10.4, 0.95), DOT(3.4, 12.0, 0.7), DOT(6.0, 12.0, 0.7)))
    add("layout-board-split", "Quad-Viewport Asymmetric Split", ["quad-split"], "Workbenches & Containers", F_TABLER, U_TABLER,
        U(BOX(1.6, 2.0, 12.8, 12.0, 1.05, r=1.0), SEG(7.4, 2.0, 7.4, 14.0, 0.95), SEG(1.6, 9.0, 7.4, 9.0, 0.95), SEG(7.4, 6.6, 14.4, 6.6, 0.95)))
    add("layout-navbar-collapse", "Collapse Top Command Chrome", ["collapse-header"], "Workbenches & Containers", F_TABLER, U_TABLER,
        U(BOX(1.6, 2.2, 12.8, 11.6, 1.0, r=1.0), SEG(1.6, 5.6, 14.4, 5.6, 0.95), L([(6.0, 10.6), (8.0, 8.2), (10.0, 10.6)], 1.0)))
    add("layout-bottombar-expand", "Expand Docked Diagnostics Panel", ["open-bottom-dock"], "Workbenches & Containers", F_TABLER, U_TABLER,
        U(BOX(1.6, 2.2, 12.8, 11.6, 1.0, r=1.0), SEG(1.6, 10.4, 14.4, 10.4, 0.95), L([(6.0, 7.8), (8.0, 5.4), (10.0, 7.8)], 1.0)))
    add("columns-three", "Three-Pane Master-Editor-Inspector", ["three-pane"], "Workbenches & Containers", F_TABLER, U_TABLER,
        U(BOX(1.6, 2.2, 12.8, 11.6, 1.05, r=1.0), SEG(5.8, 2.2, 5.8, 13.8, 0.95), SEG(10.2, 2.2, 10.2, 13.8, 0.95)))
    add("freeze-row", "Pin Sticky Table Header Row", ["sticky-thead"], "Rich-Text & Tables", F_TABLER, U_TABLER,
        U(BOX(1.8, 2.2, 12.4, 11.6, 1.0, r=0.8), FILL_BOX(1.8, 2.2, 12.4, 3.2), SEG(1.8, 9.4, 14.2, 9.4, 0.85), SEG(8.0, 5.4, 8.0, 13.8, 0.85)))
    add("freeze-column", "Pin Sticky Left Key Column", ["sticky-col"], "Rich-Text & Tables", F_TABLER, U_TABLER,
        U(BOX(1.8, 2.2, 12.4, 11.6, 1.0, r=0.8), FILL_BOX(1.8, 2.2, 3.4, 11.6), SEG(5.2, 8.0, 14.2, 8.0, 0.85), SEG(9.8, 2.2, 9.8, 13.8, 0.85)))
    add("table-import", "Import CSV / Parquet into Grid", ["grid-import"], "Rich-Text & Tables", F_TABLER, U_TABLER,
        U(L([(13.8, 8.2), (13.8, 2.2), (2.0, 2.2), (2.0, 13.8), (7.8, 13.8)], 1.0), SEG(2.0, 6.0, 13.8, 6.0, 0.85), SEG(6.2, 2.2, 6.2, 13.8, 0.85), SEG(14.2, 11.8, 9.6, 11.8, 1.05), L([(11.4, 9.8), (9.4, 11.8), (11.4, 13.8)], 1.0)))
    add("table-export", "Export Filtered Grid to CSV", ["grid-export"], "Rich-Text & Tables", F_TABLER, U_TABLER,
        U(L([(13.8, 8.2), (13.8, 2.2), (2.0, 2.2), (2.0, 13.8), (7.8, 13.8)], 1.0), SEG(2.0, 6.0, 13.8, 6.0, 0.85), SEG(6.2, 2.2, 6.2, 13.8, 0.85), SEG(9.4, 11.8, 14.0, 11.8, 1.05), L([(12.2, 9.8), (14.2, 11.8), (12.2, 13.8)], 1.0)))
    add("table-options", "Column Visibility & Facet Gear", ["grid-settings"], "Rich-Text & Tables", F_TABLER, U_TABLER,
        U(L([(13.8, 7.6), (13.8, 2.2), (2.0, 2.2), (2.0, 13.8), (7.6, 13.8)], 1.0), SEG(2.0, 6.0, 13.8, 6.0, 0.85), RING(11.4, 11.4, 2.0, 1.0), DOT(11.4, 11.4, 0.55)))
    add("filter-cog", "Rule-Builder Faceted Filter", ["faceted-filter"], "Navigation & Inspection", F_TABLER, U_TABLER,
        U(L([(1.8, 2.6), (13.8, 2.6), (9.2, 8.0), (9.2, 12.6), (6.4, 13.8), (6.4, 8.0), (1.8, 2.6)], 1.0), RING(12.4, 11.6, 1.8, 0.95)))
    add("sort-asc-numbers", "Sort Numeric Column 1-to-9", ["numeric-asc"], "Navigation & Inspection", F_TABLER, U_TABLER,
        U(SEG(4.4, 2.4, 4.4, 13.6, 1.05), L([(2.2, 5.0), (4.4, 2.4), (6.6, 5.0)], 1.0), SEG(11.2, 3.0, 11.2, 7.2, 1.0), RING(11.2, 10.6, 1.6, 0.95), SEG(12.8, 10.6, 12.8, 13.6, 0.95)))
    add("sort-desc-letters", "Sort Lexical Column Z-to-A", ["alpha-desc"], "Navigation & Inspection", F_TABLER, U_TABLER,
        U(SEG(4.4, 2.4, 4.4, 13.6, 1.05), L([(2.2, 11.0), (4.4, 13.6), (6.6, 11.0)], 1.0), L([(9.4, 3.0), (13.4, 3.0), (9.4, 7.2), (13.4, 7.2)], 0.95), L([(9.4, 13.6), (11.4, 9.2), (13.4, 13.6)], 0.95)))
    add("binary-tree-2", "Balanced AST / Search Tree", ["ast-tree"], "Diagramming & State Graphs", F_TABLER, U_TABLER,
        U(RING(8.0, 3.0, 1.6, 1.0), RING(4.0, 9.0, 1.5, 0.95), RING(12.0, 9.0, 1.5, 0.95), DOT(2.2, 13.4, 1.1), DOT(5.8, 13.4, 1.1), SEG(6.8, 4.2, 5.0, 7.6, 0.9), SEG(9.2, 4.2, 11.0, 7.6, 0.9), SEG(3.4, 10.4, 2.4, 12.6, 0.85), SEG(4.6, 10.4, 5.6, 12.6, 0.85)))
    add("topology-ring", "Token-Ring Distributed Mesh", ["ring-mesh"], "Diagramming & State Graphs", F_TABLER, U_TABLER,
        U(RING(8.0, 8.0, 4.8, 0.9), DOT(8.0, 3.2, 1.35), DOT(12.8, 8.0, 1.35), DOT(8.0, 12.8, 1.35), DOT(3.2, 8.0, 1.35)))
    add("topology-star", "Hub-and-Spoke Orchestrator Graph", ["star-hub"], "Diagramming & State Graphs", F_TABLER, U_TABLER,
        U(RING(8.0, 8.0, 2.0, 1.05), DOT(8.0, 2.0, 1.15), DOT(13.4, 11.2, 1.15), DOT(2.6, 11.2, 1.15), SEG(8.0, 6.0, 8.0, 3.0, 0.95), SEG(9.7, 9.0, 12.6, 10.8, 0.95), SEG(6.3, 9.0, 3.4, 10.8, 0.95)))
    add("git-cherry-pick", "Cherry-Pick Commit onto Target Branch", ["cherry-pick"], "Git & Version Control", F_TABLER, U_TABLER,
        U(SEG(4.0, 2.0, 4.0, 14.0, 1.05), DOT(4.0, 8.0, 1.5), RING(11.6, 5.6, 2.0, 1.0), RING(11.6, 11.4, 2.0, 1.0), SEG(9.6, 5.6, 5.6, 8.0, 0.95)))
    add("git-squash", "Squash Multi-Commit Stack into One", ["squash-merge"], "Git & Version Control", F_TABLER, U_TABLER,
        U(DOT(4.2, 3.2, 1.2), DOT(4.2, 8.0, 1.2), DOT(4.2, 12.8, 1.2), SEG(4.2, 3.2, 4.2, 12.8, 0.9), SEG(5.6, 3.2, 10.8, 8.0, 0.9), SEG(5.6, 8.0, 10.8, 8.0, 0.9), SEG(5.6, 12.8, 10.8, 8.0, 0.9), RING(12.2, 8.0, 1.8, 1.05)))
    add("variable-plus", "Bind Reactive Signal / Store Variable", ["create-signal"], "Files, Code & Symbols", F_TABLER, U_TABLER,
        U(ARC(3.8, 8.0, 4.6, 130, 230, 1.0), ARC(10.2, 8.0, 4.6, 310, 410, 1.0), SEG(5.0, 5.8, 9.0, 10.6, 1.0), SEG(9.0, 5.8, 5.0, 10.6, 1.0), SEG(12.8, 2.2, 12.8, 6.2, 0.95), SEG(10.8, 4.2, 14.8, 4.2, 0.95)))
    add("brackets-contain", "Array / Tuple Inclusion Check", ["in-array"], "Files, Code & Symbols", F_TABLER, U_TABLER,
        U(L([(5.2, 2.4), (2.4, 2.4), (2.4, 13.6), (5.2, 13.6)], 1.05), L([(10.8, 2.4), (13.6, 2.4), (13.6, 13.6), (10.8, 13.6)], 1.05), DOT(6.2, 8.0, 1.0), DOT(9.8, 8.0, 1.0)))
    add("math-integral", "Definite Calculus Integral Sign", ["integral-dx"], "Scientific & Academic", F_TABLER, U_TABLER,
        U(ARC(9.6, 3.6, 1.8, 180, 360, 1.05), SEG(7.8, 3.6, 7.8, 12.4, 1.1), ARC(6.0, 12.4, 1.8, 0, 180, 1.05)))
    add("math-matrix", "2x2 Linear Algebra Matrix Brackets", ["eigen-matrix"], "Scientific & Academic", F_TABLER, U_TABLER,
        U(L([(4.4, 2.2), (2.2, 2.2), (2.2, 13.8), (4.4, 13.8)], 1.0), L([(11.6, 2.2), (13.8, 2.2), (13.8, 13.8), (11.6, 13.8)], 1.0), DOT(6.0, 5.8, 0.95), DOT(10.0, 5.8, 0.95), DOT(6.0, 10.2, 0.95), DOT(10.0, 10.2, 0.95)))
    add("gizmo-3d", "Orthogonal XYZ Transform Manipulator", ["axis-gizmo"], "Vector & Design Canvas", F_TABLER, U_TABLER,
        U(SEG(6.4, 9.6, 6.4, 2.0, 1.05), L([(4.8, 4.0), (6.4, 2.0), (8.0, 4.0)], 0.95), SEG(6.4, 9.6, 14.0, 9.6, 1.05), L([(12.0, 8.0), (14.0, 9.6), (12.0, 11.2)], 0.95), SEG(6.4, 9.6, 2.2, 13.8, 1.05), DOT(6.4, 9.6, 1.15)))
    add("uv-grid", "Texture UV Unwrap Checker Mesh", ["uv-unwrap"], "Vector & Design Canvas", F_TABLER, U_TABLER,
        U(BOX(2.0, 2.0, 12.0, 12.0, 1.0), SEG(6.0, 2.0, 6.0, 14.0, 0.85), SEG(10.0, 2.0, 10.0, 14.0, 0.85), SEG(2.0, 6.0, 14.0, 6.0, 0.85), SEG(2.0, 10.0, 14.0, 10.0, 0.85), FILL_BOX(2.0, 2.0, 4.0, 4.0), FILL_BOX(6.0, 6.0, 4.0, 4.0), FILL_BOX(10.0, 10.0, 4.0, 4.0)))

    # =========================================================================
    # 6. LUCIDE + DOCKVIEW + ICONIFY / ICONES / UNOCSS / NUCLEO SHELL (20 icons)
    # =========================================================================
    F_SHELL = "Dockview · Iconify · Lucide"
    add("dockview-split", "Dockview Draggable Splitview Group", ["dockview", "dock-splitview"], "Workbenches & Containers", F_SHELL, U_DOCKVIEW,
        U(BOX(1.6, 2.2, 12.8, 11.6, 1.05, r=1.2), SEG(1.6, 5.2, 14.4, 5.2, 0.9), SEG(8.2, 5.2, 8.2, 13.8, 1.05), FILL_BOX(2.6, 3.0, 3.6, 1.4), BOX(9.2, 3.0, 3.6, 1.4, 0.8)))
    add("dockview-float", "Dockview Floating Overlay Group", ["floating-group"], "Workbenches & Containers", F_SHELL, U_DOCKVIEW,
        U(L([(11.6, 4.6), (11.6, 2.2), (1.8, 2.2), (1.8, 11.6), (4.6, 11.6)], 0.95), BOX(5.2, 5.4, 9.2, 8.4, 1.05, r=1.0), SEG(5.2, 8.0, 14.4, 8.0, 0.9)))
    add("dockview-popout", "Extract Docked Panel to Popout Window", ["popout-panel"], "Workbenches & Containers", F_SHELL, U_DOCKVIEW,
        U(L([(8.4, 3.2), (2.0, 3.2), (2.0, 13.8), (12.8, 13.8), (12.8, 7.6)], 1.0), SEG(8.2, 7.8, 14.0, 2.0, 1.1), L([(10.0, 2.0), (14.0, 2.0), (14.0, 6.0)], 1.05)))
    add("dockview-edge-pin", "Dockview Edge-Pinned Drawer Rail", ["edge-group"], "Workbenches & Containers", F_SHELL, U_DOCKVIEW,
        U(BOX(1.6, 2.2, 12.8, 11.6, 1.0, r=1.0), FILL_BOX(11.6, 2.2, 2.8, 11.6), L([(8.6, 6.2), (10.6, 8.0), (8.6, 9.8)], 0.95)))
    add("panel-left-dashed", "Transient Peek Left Sidebar", ["lucide-panel-left-dashed"], "Workbenches & Containers", F_SHELL, U_LUCIDE,
        U(BOX(1.6, 2.2, 12.8, 11.6, 1.05, r=1.2), SEG(5.6, 3.2, 5.6, 5.2, 0.95), SEG(5.6, 7.0, 5.6, 9.0, 0.95), SEG(5.6, 10.8, 5.6, 12.8, 0.95)))
    add("panel-right-dashed", "Transient Peek Right Inspector", ["lucide-panel-right-dashed"], "Workbenches & Containers", F_SHELL, U_LUCIDE,
        U(BOX(1.6, 2.2, 12.8, 11.6, 1.05, r=1.2), SEG(10.4, 3.2, 10.4, 5.2, 0.95), SEG(10.4, 7.0, 10.4, 9.0, 0.95), SEG(10.4, 10.8, 10.4, 12.8, 0.95)))
    add("panel-bottom-dashed", "Transient Peek Bottom Terminal", ["lucide-panel-bottom-dashed"], "Workbenches & Containers", F_SHELL, U_LUCIDE,
        U(BOX(1.6, 2.2, 12.8, 11.6, 1.05, r=1.2), SEG(3.2, 10.2, 5.2, 10.2, 0.95), SEG(7.0, 10.2, 9.0, 10.2, 0.95), SEG(10.8, 10.2, 12.8, 10.2, 0.95)))
    add("tab-pinned", "Pinned Non-Closable Editor Tab", ["pinned-tab"], "Workbenches & Containers", F_SHELL, U_DOCKVIEW,
        U(L([(1.6, 12.8), (3.4, 4.2), (12.6, 4.2), (14.4, 12.8)], 1.05), SEG(1.0, 12.8, 15.0, 12.8, 1.0), DOT(8.0, 8.4, 1.35)))
    add("diff-inline", "Unified Inline Hunk Diff View", ["unified-diff"], "Git & Version Control", F_SHELL, U_LUCIDE,
        U(BOX(2.2, 1.8, 11.6, 12.4, 1.0, r=1.0), SEG(4.6, 5.6, 11.4, 5.6, 1.0), SEG(8.0, 3.8, 8.0, 7.4, 1.0), SEG(4.6, 10.8, 11.4, 10.8, 1.0)))
    add("diff-side-by-side", "Split Side-by-Side Diff Panes", ["split-diff"], "Git & Version Control", F_SHELL, U_LUCIDE,
        U(BOX(1.6, 2.2, 5.6, 11.6, 1.0, r=0.8), BOX(8.8, 2.2, 5.6, 11.6, 1.0, r=0.8), SEG(3.0, 8.0, 5.8, 8.0, 1.0), SEG(10.2, 8.0, 13.0, 8.0, 1.0), SEG(11.6, 6.6, 11.6, 9.4, 1.0)))
    add("composer-sparkle", "Multi-File Agentic Composer Pane", ["cursor-composer"], "AI & Coding Agents", F_SHELL, U_LUCIDE,
        U(L([(10.6, 2.2), (2.2, 2.2), (2.2, 13.8), (13.8, 13.8), (13.8, 7.8)], 1.0), _diamond(12.2, 3.8, 2.2, 1.0), SEG(4.6, 7.4, 9.4, 7.4, 0.95), SEG(4.6, 10.4, 11.2, 10.4, 0.95)))
    add("context-at", "Workspace @-Context Mention Chip", ["at-context"], "AI & Coding Agents", F_SHELL, U_LUCIDE,
        U(RING(8.0, 8.0, 2.2, 1.0), ARC(8.0, 8.0, 5.8, 40, 345, 1.05), L([(10.2, 6.0), (10.2, 9.8), (12.6, 9.8), (13.6, 8.0)], 0.95)))
    add("codebase-index", "Semantic AST & Embedding Index", ["repo-index"], "AI & Coding Agents", F_SHELL, U_LUCIDE,
        U(BOX(2.0, 2.2, 12.0, 3.2, 1.0, r=0.8), BOX(2.0, 6.6, 8.2, 3.2, 1.0, r=0.8), BOX(2.0, 11.0, 6.4, 2.8, 1.0, r=0.8), RING(12.0, 11.4, 2.2, 1.0), SEG(13.6, 13.0, 14.8, 14.2, 1.05)))
    add("apply-patch", "Accept & Apply Staged Code Hunk", ["accept-hunk"], "Git & Version Control", F_SHELL, U_LUCIDE,
        U(BOX(2.0, 2.0, 12.0, 12.0, 1.0, r=1.6), L([(4.6, 8.2), (7.0, 10.8), (11.6, 5.4)], 1.15, "round")))
    add("reject-patch", "Discard Staged Code Hunk", ["discard-hunk"], "Git & Version Control", F_SHELL, U_LUCIDE,
        U(BOX(2.0, 2.0, 12.0, 12.0, 1.0, r=1.6), SEG(5.2, 5.2, 10.8, 10.8, 1.1), SEG(10.8, 5.2, 5.2, 10.8, 1.1)))
    add("iconify-mark", "Iconify Universal Icon Framework", ["iconify", "iconify-icon"], "Engineering & Cloud Brands (Codiconized)", F_SHELL, U_ICONIFY,
        U(RING(8.0, 8.0, 6.0, 1.05), SEG(8.0, 6.6, 8.0, 11.8, 1.2), DOT(8.0, 4.4, 0.95), ARC(8.0, 8.0, 3.6, 200, 340, 0.85)))
    add("icones-bag", "Icônes Subset Bag & Instant Explorer", ["icones", "icon-bag"], "Engineering & Cloud Brands (Codiconized)", F_SHELL, U_ICONES,
        U(BOX(2.6, 5.4, 10.8, 8.8, 1.05, r=1.2), ARC(8.0, 5.4, 2.8, 180, 360, 1.0), L([(8.6, 7.2), (6.6, 10.0), (9.2, 10.0), (7.4, 12.6)], 0.95)))
    add("unocss-mark", "UnoCSS Pure-CSS Atomic Icons", ["unocss", "preset-icons"], "Engineering & Cloud Brands (Codiconized)", F_SHELL, U_UNOCSS,
        U(ARC(5.4, 7.6, 3.2, 0, 180, 1.1), SEG(2.2, 4.0, 2.2, 7.6, 1.1), SEG(8.6, 4.0, 8.6, 7.6, 1.1), RING(12.2, 5.4, 2.0, 1.0), _diamond(11.8, 11.6, 2.2, 1.0)))
    add("nucleo-app", "Nucleo Desktop SVG Pack Organizer", ["nucleo"], "Engineering & Cloud Brands (Codiconized)", F_SHELL, U_NUCLEO,
        U(RING(8.0, 8.0, 6.0, 1.0), RING(8.0, 8.0, 2.2, 1.05), DOT(8.0, 2.0, 1.1), DOT(13.2, 11.0, 1.1), DOT(2.8, 11.0, 1.1)))
    add("pichon-drop", "Pichon Desktop Drag-to-Figma Dropper", ["pichon", "icons8-pichon"], "Engineering & Cloud Brands (Codiconized)", F_SHELL, U_PICHON,
        U(BOX(2.0, 2.0, 7.6, 7.6, 1.0, r=1.0), BOX(6.4, 6.4, 7.6, 7.6, 1.05, r=1.0), L([(8.4, 8.4), (11.8, 11.8)], 1.0), L([(9.4, 11.8), (11.8, 11.8), (11.8, 9.4)], 0.95)))

    # =========================================================================
    # 7. REMIX ICON & PHOSPHOR ICONS — PAIRED LINE + FILL & SIGNAL WAVEFORMS (24 icons)
    # =========================================================================
    F_REMIX_PH = "Remix & Phosphor (Line + Fill)"
    # Pair 1: Folder Line / Fill
    add("tab-folder-line", "Inactive Tab Folder (Line)", ["ri-folder-line"], "Files, Code & Symbols", F_REMIX_PH, U_REMIX,
        LOOP([(1.8, 3.2), (6.4, 3.2), (7.8, 4.8), (14.2, 4.8), (14.2, 13.4), (1.8, 13.4)], 1.05, "round"))
    add("tab-folder-fill", "Active Tab Folder (Solid Fill)", ["ri-folder-fill"], "Files, Code & Symbols", F_REMIX_PH, U_REMIX,
        DIFF(POLY_FILL([(1.8, 3.2), (6.4, 3.2), (7.8, 4.8), (14.2, 4.8), (14.2, 13.4), (1.8, 13.4)]), FILL_BOX(3.2, 6.4, 9.6, 1.2)))
    # Pair 2: Terminal Box Line / Fill
    add("tab-terminal-line", "Inactive Tab Terminal (Line)", ["ri-terminal-box-line"], "Debug, Hardware & Telemetry", F_REMIX_PH, U_REMIX,
        U(BOX(1.8, 2.4, 12.4, 11.2, 1.05, r=1.2), L([(4.2, 6.0), (6.6, 8.0), (4.2, 10.0)], 1.0), SEG(7.8, 10.2, 11.4, 10.2, 1.0)))
    add("tab-terminal-fill", "Active Tab Terminal (Solid Fill)", ["ri-terminal-box-fill"], "Debug, Hardware & Telemetry", F_REMIX_PH, U_REMIX,
        DIFF(FILL_BOX(1.8, 2.4, 12.4, 11.2, r=1.2), U(L([(4.2, 6.0), (6.6, 8.0), (4.2, 10.0)], 1.25), SEG(7.8, 10.2, 11.4, 10.2, 1.25))))
    # Pair 3: Database Line / Fill
    add("tab-database-line", "Inactive Tab Database (Line)", ["ri-database-2-line"], "Files, Code & Symbols", F_REMIX_PH, U_REMIX,
        U(RING(8.0, 4.0, 4.6, 1.0), L([(3.4, 4.0), (3.4, 12.0)], 1.0), L([(12.6, 4.0), (12.6, 12.0)], 1.0), ARC(8.0, 12.0, 4.6, 0, 180, 1.0)))
    add("tab-database-fill", "Active Tab Database (Solid Fill)", ["ri-database-2-fill"], "Files, Code & Symbols", F_REMIX_PH, U_REMIX,
        DIFF(FILL_BOX(3.0, 2.4, 10.0, 11.2, r=2.2), U(SEG(4.2, 6.4, 11.8, 6.4, 1.15), SEG(4.2, 9.8, 11.8, 9.8, 1.15))))
    # Pair 4: CPU Line / Fill
    add("tab-cpu-line", "Inactive Tab Compute Core (Line)", ["ri-cpu-line"], "Debug, Hardware & Telemetry", F_REMIX_PH, U_REMIX,
        U(BOX(3.4, 3.4, 9.2, 9.2, 1.05, r=1.0), BOX(6.0, 6.0, 4.0, 4.0, 0.9), SEG(8.0, 1.4, 8.0, 3.4, 1.0), SEG(8.0, 12.6, 8.0, 14.6, 1.0), SEG(1.4, 8.0, 3.4, 8.0, 1.0), SEG(12.6, 8.0, 14.6, 8.0, 1.0)))
    add("tab-cpu-fill", "Active Tab Compute Core (Solid Fill)", ["ri-cpu-fill"], "Debug, Hardware & Telemetry", F_REMIX_PH, U_REMIX,
        U(DIFF(FILL_BOX(3.4, 3.4, 9.2, 9.2, r=1.0), FILL_BOX(6.2, 6.2, 3.6, 3.6)), SEG(8.0, 1.4, 8.0, 3.4, 1.1), SEG(8.0, 12.6, 8.0, 14.6, 1.1), SEG(1.4, 8.0, 3.4, 8.0, 1.1), SEG(12.6, 8.0, 14.6, 8.0, 1.1)))
    # Pair 5: Compass Line / Fill
    add("tab-compass-line", "Inactive Tab Spatial Compass (Line)", ["ri-compass-3-line"], "Navigation & Inspection", F_REMIX_PH, U_REMIX,
        U(RING(8.0, 8.0, 6.0, 1.05), LOOP([(6.6, 6.6), (10.8, 5.2), (9.4, 9.4), (5.2, 10.8)], 0.95)))
    add("tab-compass-fill", "Active Tab Spatial Compass (Solid Fill)", ["ri-compass-3-fill"], "Navigation & Inspection", F_REMIX_PH, U_REMIX,
        DIFF(DOT(8.0, 8.0, 6.2), POLY_FILL([(6.4, 6.4), (11.2, 4.8), (9.6, 9.6), (4.8, 11.2)])))
    # Pair 6: Stack Layers Line / Fill
    add("tab-stack-line", "Inactive Tab Layer Stack (Line)", ["ph-stack"], "Workbenches & Containers", F_REMIX_PH, U_PHOSPHOR,
        U(LOOP([(2.0, 5.8), (8.0, 2.6), (14.0, 5.8), (8.0, 9.0)], 1.05), L([(2.0, 9.6), (8.0, 12.8), (14.0, 9.6)], 1.0)))
    add("tab-stack-fill", "Active Tab Layer Stack (Solid Fill)", ["ph-stack-fill"], "Workbenches & Containers", F_REMIX_PH, U_PHOSPHOR,
        U(POLY_FILL([(2.0, 5.8), (8.0, 2.4), (14.0, 5.8), (8.0, 9.2)]), L([(2.0, 10.2), (8.0, 13.4), (14.0, 10.2)], 1.2)))
    # Pair 7: Flask Line / Fill
    add("tab-flask-line", "Inactive Tab Experiment Lab (Line)", ["ph-flask"], "Scientific & Academic", F_REMIX_PH, U_PHOSPHOR,
        U(L([(6.4, 2.2), (6.4, 6.0), (2.8, 13.4), (13.2, 13.4), (9.6, 6.0), (9.6, 2.2)], 1.05, "round"), SEG(5.2, 2.2, 10.8, 2.2, 1.0)))
    add("tab-flask-fill", "Active Tab Experiment Lab (Solid Fill)", ["ph-flask-fill"], "Scientific & Academic", F_REMIX_PH, U_PHOSPHOR,
        U(L([(6.4, 2.2), (6.4, 6.0), (2.8, 13.4), (13.2, 13.4), (9.6, 6.0), (9.6, 2.2)], 1.05, "round"), POLY_FILL([(3.4, 13.2), (5.2, 9.2), (10.8, 9.2), (12.6, 13.2)]), SEG(5.2, 2.2, 10.8, 2.2, 1.05)))
    # Pair 8: Bug Line / Fill
    add("tab-bug-line", "Inactive Tab Diagnostics Bug (Line)", ["ri-bug-2-line"], "Debug, Hardware & Telemetry", F_REMIX_PH, U_REMIX,
        U(BOX(4.8, 4.8, 6.4, 8.2, 1.05, r=3.0), SEG(2.2, 7.2, 4.8, 7.2, 0.95), SEG(11.2, 7.2, 13.8, 7.2, 0.95), SEG(2.2, 10.6, 4.8, 10.6, 0.95), SEG(11.2, 10.6, 13.8, 10.6, 0.95), L([(5.8, 2.4), (7.0, 4.8)], 0.95), L([(10.2, 2.4), (9.0, 4.8)], 0.95)))
    add("tab-bug-fill", "Active Tab Diagnostics Bug (Solid Fill)", ["ri-bug-2-fill"], "Debug, Hardware & Telemetry", F_REMIX_PH, U_REMIX,
        U(DIFF(FILL_BOX(4.6, 4.6, 6.8, 8.6, r=3.2), SEG(8.0, 6.0, 8.0, 11.8, 1.1)), SEG(2.0, 8.6, 4.6, 8.6, 1.05), SEG(11.4, 8.6, 14.0, 8.6, 1.05), L([(5.8, 2.2), (7.0, 4.6)], 1.0), L([(10.2, 2.2), (9.0, 4.6)], 1.0)))

    # 8 Creative Boolean & Signal Synthesizer Waveforms (Phosphor)
    add("oscillator-sine", "Analog Sine Oscillator Waveform", ["ph-wave-sine"], "Debug, Hardware & Telemetry", F_REMIX_PH, U_PHOSPHOR,
        U(ARC(5.0, 8.0, 3.0, 180, 360, 1.1), ARC(11.0, 8.0, 3.0, 0, 180, 1.1)))
    add("oscillator-square", "Digital PWM Square Waveform", ["ph-wave-square"], "Debug, Hardware & Telemetry", F_REMIX_PH, U_PHOSPHOR,
        L([(1.8, 8.0), (1.8, 3.6), (8.0, 3.6), (8.0, 12.4), (14.2, 12.4), (14.2, 8.0)], 1.1, "square"))
    add("oscillator-triangle", "Linear Triangle LFO Waveform", ["ph-wave-triangle"], "Debug, Hardware & Telemetry", F_REMIX_PH, U_PHOSPHOR,
        L([(1.6, 8.0), (5.0, 3.0), (11.0, 13.0), (14.4, 8.0)], 1.1, "round"))
    add("oscillator-sawtooth", "Ramp / Sawtooth Synth Waveform", ["ph-wave-sawtooth"], "Debug, Hardware & Telemetry", F_REMIX_PH, U_PHOSPHOR,
        L([(1.6, 11.6), (8.0, 3.6), (8.0, 12.4), (14.4, 4.4)], 1.1, "square"))
    add("csg-union", "Pathfinder Boolean Union", ["ph-unite-square"], "Vector & Design Canvas", F_REMIX_PH, U_PHOSPHOR,
        LOOP([(2.0, 2.0), (9.8, 2.0), (9.8, 6.2), (14.0, 6.2), (14.0, 14.0), (6.2, 14.0), (6.2, 9.8), (2.0, 9.8)], 1.05))
    add("csg-difference", "Pathfinder Boolean Subtract Front", ["ph-subtract-square"], "Vector & Design Canvas", F_REMIX_PH, U_PHOSPHOR,
        U(L([(9.8, 5.6), (9.8, 2.0), (2.0, 2.0), (2.0, 9.8), (5.6, 9.8)], 1.0), FILL_BOX(6.2, 6.2, 7.8, 7.8)))
    add("csg-intersection", "Pathfinder Boolean Intersection", ["ph-intersect-square"], "Vector & Design Canvas", F_REMIX_PH, U_PHOSPHOR,
        U(BOX(2.0, 2.0, 7.8, 7.8, 0.9), BOX(6.2, 6.2, 7.8, 7.8, 0.9), FILL_BOX(6.2, 6.2, 3.6, 3.6)))
    add("csg-xor", "Pathfinder Boolean XOR Difference", ["ph-exclude-square"], "Vector & Design Canvas", F_REMIX_PH, U_PHOSPHOR,
        DIFF(U(FILL_BOX(2.0, 2.0, 8.0, 8.0), FILL_BOX(6.0, 6.0, 8.0, 8.0)), FILL_BOX(6.0, 6.0, 4.0, 4.0)))

    return items
