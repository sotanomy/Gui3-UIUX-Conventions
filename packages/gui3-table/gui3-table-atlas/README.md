# Table Atlas · Code-OSS feature builder

## GUI3 UX standard update in 2.7.3

The workbench uses the N01 0.4.1 geometry contract and the N03 0.4.0 stylesheet. Choose GitHub Light Default, One Dark Pro, High Contrast Light or High Contrast Dark in the title bar. Compact, Comfortable and Touch apply throughout the workbench. The browser remembers both choices. The configured table's Display menu can override row density for that table.

Inspecting a record leaves the checkbox selection intact. Its inspector edge and the selected row's background identify different states. The live examples, copied React components and package downloads include the semantic tokens and the same widget rules. Recipe packages accept a theme prop and preserve the earlier night prop and density inputs. The virtual sensor matrix measures actual row and header geometry after density changes.

Open the release ZIP's index.html after extraction. Keep the companion HTML and starter archive alongside it to use the offline design reviews and foundation starter downloads. The source folder contains the reproducible React workspace and third-party notices.

The default editor composes 22 features across Controls, Data & rows, and Layout & summary. Put Inspect and Duplicate in an Actions cell, adjust numeric cells with buttons, and use table-wide and selection commands. Choose New record or CSV export to enable the table control bar. Bulk actions enable row selection. CSV includes the filtered, sorted records across pages and the visible data columns. The exported component accepts renderCellActions(row) and renderTableActions(filteredRows) for application-specific controls. Group by region, sensor or status. Choose Get code to copy ConfiguredTable.tsx or install the generated local npm package. Exported tables start with the sample records or your own rows.

The **Tier 1 foundation** preset includes typed filter pills, a side peek, sorting and paging. **Grouped operations** enables grouped rows and editing. Choose **Engineering review** for coverage and open acceptance work. The **Client/server starter** demonstrates explicit feature registration in a separate small project.

For the 13 focused recipes, choose a workflow in the recipe guide. Compare the fit and trade-off for each pattern and select an option to see the table. Choose **Play example** to interact with it, then **Get code** to export your preferred style, density, wrapping and theme. The downloaded local npm archive includes the compiled component, type declarations, editable source, rebuild script and a local preview. **Copy TSX** copies a single-file component. The appearance controls apply to both downloads and copies.

Each of the 13 packages includes a sample dataset. Use `defaultRows` to seed it or supply `rows` with `onRowsChange` to control edits in an existing React 19 application. Each package README includes its install command, a JSX import and a typed record example. The app supports the 12 visual treatments and 34 feature references in the original atlas.

From the source checkout on Node 22+, run `npm ci` and `npm run build`, then open `dist/index.html` in your browser or run `npm start`. The static build works offline. The atlas uses TanStack Table 9.3.1. Endpoint and stream data are local fixtures. Per-package .tgz downloads preserve styling and start with initial example data.

## Compact profile (2.7.0)

Use the **All 22 features** preset to exercise the compact toolbar. **Preview width** simulates split panes. Control-bar and row-action icons embed canonical SVG outlines from the Codicon & Code-OSS App Icon Atlas v2.0.0. See `review/compact-table-design.html` for feature placement and measured geometry.

## Theme integration

The shell and reusable tables read VS Code webview theme variables and use Light+ and Dark+ fallbacks in a standalone browser. Packages expose a styles.css entry for hosts that supply their own stylesheets. See the [VS Code webview guidelines](https://code.visualstudio.com/api/ux-guidelines/webviews) and [theme color reference](https://code.visualstudio.com/api/references/theme-color).

## Widths, cells and selected records

In Display, choose a visible field and enter a pixel width, fit its displayed content, or restore its default. Double-click a header divider to fit. Width overrides travel with the generated React component. Click the chart button in Cloud or select two or more records and choose Compare charts. The dock can also assign an owner, set status and export selected rows across loaded pages.

Use extraColumns to supply a unique ID, header and value accessor for a computed application field. Its optional render callback can display a control. Use renderSelectionActions, renderChart and renderDataCell to integrate your application's actions, charts and field components. The package retains native dialog behavior and Code-OSS tokens. The feature coverage page maps all 15 reference apps and 34 catalog entries to the builder and focused recipes.

## Code-OSS CSS in 2.7.1

The widget adapter in `src/shared/codeoss-widget-rules.css` uses declarations from Microsoft’s Code-OSS 1.140.0 action bar, button, input box, select box, table and dialog CSS. Source paths, blob IDs and the license are in `third-party-licenses/codeoss-widget-styles.txt`. The build includes the adapter after the layout stylesheet in the atlas, copied TSX, npm archives and foundation starter. Each package exposes `styles.css`. Use `injectStyles={false}` when loading the stylesheet separately.

## Live table fixes in 2.7.2

Get code carries over the search, status filter, hidden fields, field order, logical pinning, column sizes, row density and text wrapping. Switching a starting configuration resets the view and keeps edited demo records. The exported demo starts with its fixture data. Applications can provide their own rows.

In Display, Escape cancels a pending width edit. Press Escape again to close the panel and return to its trigger. At a table width of 650 px or less, the inspector opens beneath the grid. Run `npm run build` followed by `npm run test:live-table` to exercise the copied component and package entry with the same configuration.

To repeat the browser checks after building, install Playwright and axe-core in your test environment, install the selected Playwright browser, and run `node qa/check-appearance.cjs`. Set `GUI3_BROWSER` to `chromium` or `firefox` and optionally set `GUI3_BROWSER_PATH` to its executable. The checks cover the default builder in four profiles, local preferences, selection, focus return, small viewports and two-axis virtualization.
