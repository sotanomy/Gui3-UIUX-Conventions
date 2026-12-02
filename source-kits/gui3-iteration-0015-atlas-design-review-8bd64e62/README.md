# GUI3 Atlas Framework · Iteration 0015 design review

Open **START-HERE.html** in a desktop browser. The preview works from disk with the network off. The review package is a planner prototype. The proposed installable Dev version is `@gui3/atlas-framework@0.1.0-alpha.2`; Executor 04 owns that separate build.

## Try the design

1. Choose **Find state**, type **Preserved draft** and press Enter. The live CTRL register opens with draft `A5` and stored byte `09`.
2. Choose **Pin state**, clear the search in the explorer and open **Queue ready**. The inspector keeps the expected result and fixture data for Preserved draft while the editor shows the live queue. **Release pin** returns the inspector to the current state. Pins refer to the registry fixture, so local edits to a live input do not change the expected result.
3. Return to Preserved draft, enter `C4` in the draft field, switch to **TSX source** and back. The working value survives the view switch. **Copy TSX** copies the source displayed for that case. If clipboard access is unavailable, the text is selected for the system copy command.
4. At 320 CSS pixels, **Find state** opens the explorer over the work area. Choose a result or use Escape to return. The inspector follows the editor in reading order. The theme selector switches between the shipped GitHub Light and One Dark Pro token profiles.

## Review material

- `review/A-F-workspace.svg` maps the six parent-owned regions proposed for the shell.
- `review/benchmark.md` describes comparable work in VS Code for the Web and the Atlas. Use the included `demo/` folder as the neutral source workspace.
- `evidence/planner-replay.json` reports the released search baseline and the prototype replay in Chromium and Firefox. Screenshots show the comparison and narrow layout.
- `reference/drive-inputs.json` records the byte counts, SHA-256 and direct locations of 13 downloaded primary inputs. `reference/GUI3-Atlas-Framework-Offline.zip` is the original alpha.1 release. Its static casebook contains 11 portable state pages.
- `fixtures/UIUX-Case-Registry.json` and `demo/` hold the released case metadata and TSX specimens. `icons/` contains the published 6.5.2 component, mapping, CSS, webfont and notices. Browser passes here are scoped to the planner preview. The independent VS Code comparison, candidate accessibility audit and release verdict belong to Executor 03.

## Rebuild from the included packages

Requires Node 22+ and npm. From the extracted package directory run the following commands. The preview runtime and build dependencies are included under vendor.

```sh
node verify-members.mjs
npm ci --offline --ignore-scripts --no-audit --no-fund
npm run build
```

For browser replay, extract the contents of `reference/GUI3-Atlas-Framework-Offline.zip` to `reference/released/`. Supply Playwright Core 1.58.2 and its Chromium 145 and Firefox 146 browser builds, then run `node verify.mjs`. The optional environment variables PLAYWRIGHT_MODULE, CHROMIUM_BIN, FIREFOX_BIN, BASELINE_HTML and QA_OUTPUT accept local absolute paths. The check uses the clipboard API with a simulated success and a simulated denial so system clipboard contents stay private. The genuine file-based routes and fixtures run in both browsers with networking disabled. The browser engines and Playwright are an external QA toolchain. Optional strict typechecking uses TypeScript 5.9.3, @types/react 19.2.0, @types/react-dom 19.2.0 and csstype 3.2.4 from the pinned N07 source archive. Run `tsc -p .` with that toolchain available.

## Provenance

The shell composes the published AtlasFrame and N07 NestedActivityBar from packed dependencies. Geometry and host color resolution come from GUI3 tokens. All Atlas action glyphs are supplied by the 6.5.2 Icon Atlas. For built-in N07 chooser and specimen settings affordances, build.mjs looks up the declared slug in the same published stylesheet. It keeps the component semantics and accessible names. The waveform is specimen data. The three displayed source files are the exact Dev Kit TSX, including the trailing newline. The supporting notices are bundled beside the font and included in the original dependency tarballs.
