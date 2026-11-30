# Table Atlas reviewer

Open the delivered HTML directly. The same reviewer runs inside the shared Dev decision Atlas.

Choose a data source, interaction, and action scope, then activate **Open example**. The eight example URLs have stable hash fragments, from `#local-browse-single` through `#server-edit-bulk`. The browser Back button returns to the previous example.

* **Browse** — inspect a register or open its History cell with Enter. Escape closes chart detail and restores the invoking control. Inspecting one register preserves checked IDs.
* **Edit** — focus a writable Value cell and press Enter. Commit a valid unsigned value with Enter. The History readout includes the new sample. Read-only registers reject edits and announce the reason.
* **Bulk** — open Filter and select Access = RW. Select all 96 matching registers, uncheck one, and change page. Export writes a CSV containing every selected stable ID in the filter scope, including selections from earlier pages.
* **State and width** — change the local import or offline endpoint fixture to Loading, Empty or Error. Retry restores the ready state after a simulated failure. A server request can finish during the Loading demonstration. The 320 px preview exposes each query control in the same toolbar.
* **React source** — copies a complete TSX file with the current recipe, theme and density. The local clipboard fallback retains the invoking control. **Capabilities** describes shipped Tier 1 functions and typed Tier 2/3 contracts.
* **Reset** — open another recipe or reload to restore synthetic data. Theme and density persist when the browser permits local storage.

## Reference behaviors

The [Table Atlas 2.7.3 source and offline reviewer](https://drive.google.com/drive/folders/1wPM3XNqiDS9xlfwwr0KfMLg6VNEdDn1O) were inspected directly. Its default feature builder displayed a configurable survey grid plus preview widths and ready/loading/empty/error controls. Three routed examples were opened from the downloaded `index.html` in Chromium:

| Existing route or source | Behavior carried into N10 |
| --- | --- |
| `#paged-endpoint` | Separate manual query boundary, reproducible in-memory endpoint, recovery from request failure |
| `#sensor-matrix` | Two-axis windowing with density-dependent row geometry; N10 has dedicated packed 100k-row tests |
| `#column-studio` | Resize and pin a visible field without losing the table context |
| `RecordChartDialog.tsx` and `use-recipe-source.ts` | Chart content supplied by a host, selection independent of the detail subject, user-gesture copy with offline fallback, runnable source for the current choices |

The fixture uses the N03 standalone profiles and N02 commercial-OSS artwork from release 6.5.2 (artwork 6.5.0). The [Latest Standard release index](https://docs.google.com/document/d/1xKIX2t1yx3wgr34WbGnBsCcKK0NG9AHIbiagnwojRg4/edit) and [engine specification](https://docs.google.com/document/d/1FXUV4RRQkq8FYvwYqTQMssxsTK0oftLngSqEIi7hXdM/edit) define the current geometry and delivery contract.

## Reproduce

From the installed source kit, run `npm run build` followed by `npm run build:atlas`. Set `GUI3_CHROMIUM_PATH` to a local Chromium executable and run `node atlas/check-workflows.mjs`. The workflow run writes its exact HTML digest, browser version, per-route checks, 320 px measurements and network request log to `evidence/atlas-workflows.json`.
