# Workbench reference

Open `../GUI3-Workbench-Reference.html` in a current desktop browser. The file includes its stylesheet, symbols and scripts. The specimen uses scoped CSS, pane container queries and the native HTML Popover API.

Choose a surface in **Outline**, then select a row in its dimension register. The dashed outline identifies the illustrated element. The inspector shows the CSS token, its source, a usage example and the rendered measurement. The legend displays the token’s resolved value. A minimum constraint can be smaller than the actual box.

**Studio controls → Action toolbar** opens a signal table with a width control above it. Choose 320, 530, 735 or 1020 CSS px, or use the slider for one-pixel steps. The allocated pane controls the breakpoints. At 735 px and below the collection title shortens to “Signals.” At 530 px and below the five commands keep their glyphs, accessible names and active filter/sort counts. Wider samples scroll horizontally inside the specimen on a narrow screen.

Search the four signals, choose **Filter → Buses only**, then choose **Sort → Name Z–A**. The table shows SELECT followed by DATA. Escape closes either popover and restores focus to its trigger. Group, Display and More → Reset table also operate on the sample. Reset preserves the chosen pane width and host settings.

Select **Workbench shell → Activity Bar** or **Editor tabs** to change the corresponding host setting independently. The top controls set studio density and theme.

## Control states

Open **Studio controls → Control states** or append `?surface=states` to the standalone HTML URL. Channel A initially owns a 128-sample capture. Tab to Channel B and compare the focus ring with the two visible labels, **Selected** for the draft and **Current** for the applied channel. Press Space to select B. Enter 32 samples to see a valid short-capture warning. Enter 2048 to see the range error and a disabled Apply command. Enter 256 and press **Apply capture** to commit B and see a success confirmation. Every diagnostic has a label and an atlas glyph.

The form keeps its draft and committed settings while you inspect color roles or change theme and density. GitHub Light Default and One Dark Pro are the standard desktop palettes. Follow system tracks your browser’s light/dark preference. HC Light and HC Dark are available explicitly.

## Edit and build

- `workbench.html` and `workbench.css` define the host shell, parent-owned layout and responsive allocation.
- `state-semantics.js` and `state-semantics.css` implement the editable capture form and its state presentation.
- `surfaces.js` associates named surfaces and roles with N03 token suffixes.
- `workbench.js` owns selection, focus, measurement and navigation.
- `compact-ribbon.js` owns the pane allocation, filter/sort state, focus handling and keyed signal rows.
- `compact-ribbon.css` contains the allocated-width breakpoints and scoped fixture layout.
- `atlas-symbols.svg` contains the 33 original drawing paths used by the reference.

With N03 checked out beside N01, build its CSS first. Then from this example directory run:

```sh
node build.mjs
```

To use an installed or downloaded stylesheet, pass its path as the first argument and the destination HTML as the optional second argument. The build reads the N03 CSS and both upstream MIT notices in the package’s `licenses/` directory. If the stylesheet and licenses are stored separately, pass the license directory as the third argument after the output path. Open **Theme licenses** in the inspector to read both notices offline.

## Repeat the reflow and popover checks

Use Python with Playwright and Chromium installed. The browser test is optional for package consumers.

```sh
python check-ribbon.py
python check-states.py
python check-ribbon.py --chromium /path/to/chromium --html ../GUI3-Workbench-Reference.html
```

The check exercises the 320 px and 1020 px endpoints, the 530 px and 735 px thresholds, and one pixel on either side of both thresholds. At each width it verifies a single 40 px compact ribbon, visible active counts, accessible commands and a table header that stays at the same vertical coordinate throughout Filter and Sort operations. It checks anchoring and Escape focus restoration, then exercises the 44 px Comfortable ribbon, the 52 px Touch ribbon and a narrow viewport. A native integration should let Code-OSS own its rail, sidebar, editor tabs and status bar.

## Icon placement and source

The Activity Bar specimen uses the same semantic destinations as the source atlas. Chip engineering uses `register-database` (ID 1236) and Atlas downloads uses `cloud-download` (94). Switch between regular and compact rail modes to measure the same engineering glyph at 24 and 16 px.

| Placement | N02 artwork | Rendered size |
| --- | --- | --- |
| Expanded section | `chevron-down-compact` (570), `folder-opened` (144) | 12 px disclosure, 16 px folder |
| Collapsed section | `chevron-right-compact` (572), `folder` (35) | 12 px disclosure, 16 px folder |
| SystemRDL document in the tree and editor tab | `systemrdl-spec` (1239) | 16 px |
| Close slot in the tab anatomy diagram | `close-compact` (577) | 12 px |
| Address-map table resource | `address-map-table` (1238) | 16 px |
| Ready status | `pass` (309) | 14 px |

The 6.5.0 source DTCG file declares `gui3.icon.grid.standard` (16 px), `grid.compact` (12 px) and `grid.toolbarRow` (40 px). The rail, tab and status placements come from the `slot-density-inspector` fixture. The 28 px toolbar control is specified by the compact toolbar fixture. The standalone example embeds the SVG paths and the N03 stylesheet and opens without a font installation. Its interactive controls have accessible names; a decorative SVG inherits its parent's color.

To refresh the checked-in sprite, extract the N02 source archive, then run the following from this example directory.

```sh
node sync-atlas.mjs path/to/extracted/atlas
node build.mjs
```

Microsoft VS Code Codicons are credited under CC BY 4.0. The three silicon drawings are by GUI3 App Icon Atlas Contributors and use the MIT license. The extracted symbols retain their 1200-unit viewBox, N02 IDs and original paths. [GUI3 App Icon Atlas 6.5.0 source archive](https://drive.google.com/file/d/1pUss4WigBN1ZmEEG8g2r_OPljdsKVLKi/view) · [Microsoft source](https://github.com/microsoft/vscode-codicons) · [Creative Commons Attribution 4.0](https://creativecommons.org/licenses/by/4.0/)
