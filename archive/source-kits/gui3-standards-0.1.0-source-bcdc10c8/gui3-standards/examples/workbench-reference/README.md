# Workbench reference

Open `../GUI3-Workbench-Reference.html` in a current desktop browser. The file includes its stylesheet, symbols and scripts. The filters use the native HTML Popover API.

Choose a surface in **Outline**, then select a row in its dimension register. The dashed outline identifies the illustrated element. The inspector shows the CSS token, its source, a usage example and the rendered measurement. The legend displays the token’s resolved value. A minimum constraint can be smaller than the actual box.

**Studio controls → Action toolbar** opens a functional 320 px table pane. Search the fixture or select **Filter → Buses only**. Sort, group, column visibility and reset work on the four sample signals. Tab reaches every command, Escape dismisses the filter and returns focus to its trigger. Select **Workbench shell → Activity Bar** or **Editor tabs** to change the corresponding host setting independently. The top controls set studio density and theme.

## Edit and build

- `workbench.html` and `workbench.css` define the host shell, parent-owned layout and responsive allocation.
- `surfaces.js` associates named surfaces and roles with N03 token suffixes.
- `workbench.js` owns selection, focus, measurement and navigation.
- `compact-ribbon.js` implements the live search, filter and table fixture.
- `atlas-symbols.svg` contains only the Codicons used by the reference.

With N03 checked out beside N01, build its CSS first. Then from this example directory run:

```sh
node build.mjs
```

To use an installed or downloaded stylesheet, pass its path as the first argument and the destination HTML as the optional second argument. The build only reads N03 CSS. No runtime package installation or network is needed to open the result.

## Repeat the 320 px check

Use Python with Playwright and Chromium installed. The browser test is optional for package consumers.

```sh
python check-ribbon.py
python check-ribbon.py --chromium /path/to/chromium --html ../GUI3-Workbench-Reference.html
```

The check measures a 320 × 40 CSS px ribbon, confirms its commands fit within the pane, applies a filter and asserts the table header retains the same vertical coordinate when the popover opens, updates the rows and closes. It also checks keyboard focus restoration. The standalone host is a browser reference fixture. A native integration should let Code-OSS own its rail, sidebar, editor tabs and status bar.

## Icon credits

Microsoft VS Code Codicons, sourced via GUI3 App Icon Atlas 6.3.0. The reference extracts unmodified `currentColor` paths from `public/fonts/iconify-atlas.json` into a small SVG symbol set. The 1200-unit viewBox and slug names are preserved. The selected records carry the atlas license field `CC-BY-4.0`. [Microsoft source](https://github.com/microsoft/vscode-codicons) · [Creative Commons Attribution 4.0](https://creativecommons.org/licenses/by/4.0/)
