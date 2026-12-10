# Printable field guide · 0.3.0

Open `index.html` in Chromium or Edge. Choose **Print → Save as PDF**, A4 landscape, 100% scale, no margins or browser headers. Enable background graphics. The document contains all diagram glyph outlines and loads its adjacent stylesheet.

For a repeatable command-line build, run `python print-guide.py PATH/GUI3-Workbench-Standards.pdf` from this directory. The command uses Python Playwright. Run `python -m pip install playwright` and `python -m playwright install chromium` once, or set `GUI3_PRINT_BROWSER` to an installed Chromium executable. The print dialog above works without Python.

The 12 source outlines are copied from `public/fonts/iconify-atlas.json` in the GUI3 App Icon Atlas v6.5.0 source. Page 2 contains three of the 15 chip artwork revisions. The source assigns the chip entries MIT metadata and documents the Microsoft Codicon bases. The other nine entries use Microsoft Codicons. Keep the GUI3 source and Codicon attribution links with this guide. Pages 1 and 2 distinguish artwork dimensions, the host hit target and GUI3 standalone placements. The table and standalone rail use illustrative content.
