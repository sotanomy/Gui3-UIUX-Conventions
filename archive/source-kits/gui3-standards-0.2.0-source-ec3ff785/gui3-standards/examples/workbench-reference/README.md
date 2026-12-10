# Workbench reference

Open `../GUI3-Workbench-Reference.html` in a current desktop browser. The file includes its stylesheet, symbols and scripts. The specimen uses scoped CSS, pane container queries and the native HTML Popover API.

Choose a surface in **Outline**, then select a row in its dimension register. The dashed outline identifies the illustrated element. The inspector shows the CSS token, its source, a usage example and the rendered measurement. The legend displays the token’s resolved value. A minimum constraint can be smaller than the actual box.

**Studio controls → Action toolbar** opens a signal table with a width control above it. Choose 320, 530, 735 or 1020 CSS px, or use the slider for one-pixel steps. The allocated pane controls the breakpoints. At 735 px and below the collection title shortens to “Signals.” At 530 px and below the five commands keep their glyphs, accessible names and active filter/sort counts. Wider samples scroll horizontally inside the specimen on a narrow screen.

Search the four signals, choose **Filter → Buses only**, then choose **Sort → Name Z–A**. The table shows SELECT followed by DATA. Escape closes either popover and restores focus to its trigger. Group, Display and More → Reset table also operate on the sample. Reset preserves the chosen pane width and host settings.

Select **Workbench shell → Activity Bar** or **Editor tabs** to change the corresponding host setting independently. The top controls set studio density and theme.

## Edit and build

- `workbench.html` and `workbench.css` define the host shell, parent-owned layout and responsive allocation.
- `surfaces.js` associates named surfaces and roles with N03 token suffixes.
- `workbench.js` owns selection, focus, measurement and navigation.
- `compact-ribbon.js` owns the pane allocation, filter/sort state, focus handling and keyed signal rows.
- `compact-ribbon.css` contains the allocated-width breakpoints and scoped fixture layout.
- `atlas-symbols.svg` contains only the Codicons used by the reference.

With N03 checked out beside N01, build its CSS first. Then from this example directory run:

```sh
node build.mjs
```

To use an installed or downloaded stylesheet, pass its path as the first argument and the destination HTML as the optional second argument. The build only reads N03 CSS. No runtime package installation or network is needed to open the result.

## Repeat the reflow and popover checks

Use Python with Playwright and Chromium installed. The browser test is optional for package consumers.

```sh
python check-ribbon.py
python check-ribbon.py --chromium /path/to/chromium --html ../GUI3-Workbench-Reference.html
```

The check exercises the 320 px and 1020 px endpoints, the 530 px and 735 px thresholds, and one pixel on either side of both thresholds. At each width it verifies a single 40 px compact ribbon, visible active counts, accessible commands and a table header that stays at the same vertical coordinate throughout Filter and Sort operations. It checks anchoring and Escape focus restoration, then exercises the 44 px Comfortable ribbon, the 52 px Touch ribbon and a narrow viewport. A native integration should let Code-OSS own its rail, sidebar, editor tabs and status bar.

## Icon credits

Microsoft VS Code Codicons, sourced via GUI3 App Icon Atlas 6.3.0. The reference extracts unmodified `currentColor` paths from `public/fonts/iconify-atlas.json` into a small SVG symbol set. The 1200-unit viewBox and slug names are preserved. The selected records carry the atlas license field `CC-BY-4.0`. [Microsoft source](https://github.com/microsoft/vscode-codicons) · [Creative Commons Attribution 4.0](https://creativecommons.org/licenses/by/4.0/)
