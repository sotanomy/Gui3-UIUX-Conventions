# Printable field guide · 0.2.0

Open `index.html` in Chromium or Edge. Choose **Print → Save as PDF**, A4 landscape, 100% scale, no margins or browser headers. Enable background graphics. The document contains all diagram glyph outlines and loads its adjacent stylesheet.

For a repeatable command-line build, run `python print-guide.py PATH/GUI3-Workbench-Standards-0.2.0.pdf` from this directory. The command uses Python Playwright. Run `python -m pip install playwright` and `python -m playwright install chromium` once, or set `GUI3_PRINT_BROWSER` to an installed Chromium executable. The print dialog above works without Python.

The seven glyph outlines are from the GUI3 App Icon Atlas v6.3.0 entries for Microsoft Codicons. The atlas supplies SVG-ready outlines. Attribution and license links appear on page 3. The examples use semantic labels and illustrative register names.
