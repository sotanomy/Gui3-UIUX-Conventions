# GUI3 Iteration 0002 · Executor 03 · replay kit (extensions to harness v2)

Use with harness-source-v2.zip (Drive 178ZKCIe00e5rfiHeyaa6rwJ7SKO8DLAL, SHA-256 b1d603e4…8c84). Copy these files next to its lib.mjs.
Paths inside the two configs point at the reviewer's scratch directories; rebind them to your local downloads.

| File | Purpose |
| --- | --- |
| identity.py | `python3 -I identity.py <chooser> <v11 chooser> <route-manifest.json> <site dir> <out.json>` — embedded payloads vs manifest and v11; every Site file vs hostedInventory; writes the two staged payloads for F-1 |
| config.staged.r1.json | harness v2 `replay.mjs` config bound to Atlas r1 |
| hostgrid.mjs | rows 0 and 1 × plot/table × 1280/320 × 4 palettes, keyboard entry alternating #package=N11 / #decision=chart-data |
| f1.mjs + f1-inputs.json | F-1 run on host payloads opened from disk (probe files are test inputs, never candidates) |
| site-config.r1.json | harness v2 `site.mjs` config (127.0.0.1) |
| sitehost.mjs + rowpass.mjs | hosted keyboard pass: entries → stable links, host rows 0/1 + reload, ?atlas= keys |
| build_replay.py | assembles replay.json |

Firefox: Playwright firefox-1543 (Firefox 155.0) passed as FIREFOX_EXECUTABLE.
