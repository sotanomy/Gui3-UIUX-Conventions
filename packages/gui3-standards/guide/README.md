# Printable field guide · N01 0.4.1

Open `index.html` in Chromium or Edge. Choose **Print → Save as PDF**, A4 landscape, 100% scale, no margins or browser headers. Enable background graphics. Keep both stylesheets and the two capture PNGs beside the HTML.

Run `python print-guide.py PATH/GUI3-Workbench-Standards.pdf` from this directory for a repeatable build. The command uses Python Playwright. Install its Chromium once with `python -m playwright install chromium`, or point `GUI3_PRINT_BROWSER` at an installed Chromium executable. The print dialog works without Python.

## Figures and provenance

The diagrams embed 15 original outlines from the source atlas’s `public/fonts/iconify-atlas.json`. Page 2 shows three of the 15 chip icons revised in v6.5.0. The source assigns those three MIT metadata and credits their Microsoft Codicon bases. The other twelve entries use Microsoft Codicons, CC BY 4.0. Keep the source and license links in the guide. [GUI3 App Icon Atlas v6.5.0 source](https://drive.google.com/file/d/1pUss4WigBN1ZmEEG8g2r_OPljdsKVLKi/view) · [Microsoft VS Code Codicons](https://github.com/microsoft/vscode-codicons) · [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/)

Pages 1–3 distinguish Code-OSS shell geometry, atlas glyph sizing and independent GUI3 studio density. The standalone rail and register table use illustrative content. Page 4’s named palettes cite the GitHub Theme 6.3.5 release (2024-10-03) and One Dark Pro 3.20.7 regular release (2026-11-20). Both are MIT. The editor pairs shown come from the published themes. GUI3 adapts state foregrounds and boundaries for workbench use. [GitHub Light Default generator at ad3f175](https://github.com/primer/github-vscode-theme/blob/ad3f17519f2f7d7060afffac2b557c69c4534610/src/theme.js) · [One Dark Pro regular at 19db06b](https://github.com/Binaryify/OneDark-Pro/blob/19db06b98d3a4e553ac87f421a7125718a6ce7bb/themes/OneDark-Pro.json)

The two screenshots on page 5 are from **Studio controls → Control states** in the bundled, standalone workbench reference. They use a 1440 × 900 viewport at device pixel ratio 2. The capture script presses Tab to move focus from Channel A to B, then presses Enter only for the dark image. It checks the selected/current semantics, enabled state, 28 px input, 16 px status glyph, and 2 px focus outline. The exported colors for the rail and toolbar figures come from the same light root.

After rebuilding the portable reference, run `python capture-specimen.py`, then run the PDF command above. To capture a separately downloaded copy, pass `--html /path/to/GUI3-Workbench-Reference.html`.

Page 6 summarizes nine desktop review checks from N01’s [professional desktop checklist](../docs/pro-desktop-checklist.md). Source geometry and standalone colors use N03 0.4.0. The hosted checklist includes the complete set of symptoms and tests. [Open the desktop checklist](https://gui3-workbench-reviewer.duongtu.chatgpt.site/guides.html?doc=desktop-checklist)
