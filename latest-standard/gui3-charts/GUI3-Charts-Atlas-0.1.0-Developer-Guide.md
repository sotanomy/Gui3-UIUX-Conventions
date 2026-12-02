# GUI3 Charts Atlas 0.1.0 — Interaction & Developer Guide

This guide accompanies **Charts Atlas 0.1.0** (`GUI3-Charts-Atlas-0.1.0.html`) and the six public chart wrappers shipped by **`@gui3/charts@0.1.0`** (`LineChart`, `BarChart`, `AreaChart`, `ScatterChart`, `Heatmap`, and inline `Sparkline`) over **Apache ECharts (`echarts@^5.5.0 || ^6.0.0`)**.

- **Latest Standard folder (`gui3-charts`)**: [https://drive.google.com/drive/folders/1WPH7SUjZJJa1ENrkWTAaWk3R0JYpMDF7](https://drive.google.com/drive/folders/1WPH7SUjZJJa1ENrkWTAaWk3R0JYpMDF7)
- **Dev package folder (`gui3-charts/0.1.0`)**: [https://drive.google.com/drive/folders/1kY2sRcXb0fJLZVFbOeTlUO13lHmLW2sZ](https://drive.google.com/drive/folders/1kY2sRcXb0fJLZVFbOeTlUO13lHmLW2sZ) ([earlier `0.1.0-alpha.1` candidate](https://drive.google.com/drive/folders/1gW9HfTTGs4IIxS6Rr4sA68E1_Kwee8H3))
- **Normative engine contract**: [02. GUI3 Independent Data Engines Delivery Specs (N10–N11)](https://docs.google.com/document/d/1FXUV4RRQkq8FYvwYqTQMssxsTK0oftLngSqEIi7hXdM/edit)
- **Latest Standard Release Index**: [00. GUI3 Latest Standard – Release Index](https://docs.google.com/document/d/1xKIX2t1yx3wgr34WbGnBsCcKK0NG9AHIbiagnwojRg4/edit)

## Three workbench interaction decisions

| Decision | How to apply it | Working example in Atlas |
| --- | --- | --- |
| Keep layout in the parent and tokens on `.gui3-root` | Read resolved `--gui3-*` custom properties (honoring mapped `--vscode-*` overrides first) from the nearest `.gui3-root` and cache the ramp until theme attributes or styles mutate. | Switch between GitHub Light Default, One Dark Pro, High Contrast Light, and High Contrast Dark on `#scale-50k`: axes, gridlines, and series repaint in `< 1 ms` without losing active zoom, brush, scroll offset, or hidden series. |
| Coordinate table and chart by stable IDs without cross-imports | Pass `SeriesId` and `PointId` (including numeric `0`) through `activePointId`, `activeSeriesId`, and `onCommand`. Keep `links.runtime: []` so neither `@gui3/table` nor `@gui3/charts` imports the other. | In `#sparkline-host`, focus Row `0` (`VDD_CORE`), step samples or press `Enter` on **Chart detail**, then press `Escape`: focus returns to the invoking Row `0` trigger in `trigger.ownerDocument`. |
| Never rely on color alone or `document.body` | Pair every series color with stroke dash arrays, geometric markers, and Apache ECharts `aria.decal` patterns, and anchor crosshair tooltips through `@gui3/ux-core` `<Portal trigger={stageEl}>`. | Open the secondary `AuxiliaryWindow` fixture in `#states` and sweep the plot: tooltips mount in the child window's `ownerDocument.body` with zero parent leaks. |

## Where code belongs

| Need | Owner and developer entry point |
| --- | --- |
| Render a cartesian, scatter, matrix, or inline trend | Import `LineChart`, `BarChart`, `AreaChart`, `ScatterChart`, `Heatmap`, or `Sparkline` from `@gui3/charts` (or subpath `@gui3/charts/LineChart`, etc.) and load `@gui3/charts/styles.css` beneath `@gui3/tokens/tokens.css`. |
| Supply or share an Apache ECharts runtime | Install `echarts@^5.5.0 || ^6.0.0` as a peer dependency or inject an explicit runtime via `<ChartsEngineProvider engine={echarts}>`. |
| Coordinate row selection, zoom windows, or brush spans | Keep `selectedPointId`, `zoomRange`, `brushRange`, and `hiddenSeriesIds` in the parent controller (`onCommand`) so pane splits, docking, and theme switches preserve working state. |
| Consume runnable recipes in N14 Gallery or host apps | Read `@gui3/charts/registry/charts.registry.json` (`schemaVersion: 1`, validated against `charts.registry.schema.json`). |

## Verified archive digests (`0.1.0`)

- `gui3-charts-0.1.0.tgz`: `c549f18e24f04291b8a01a5378e7f377bbba4244adce6e1fe1bb89c9b45c925c`
- `GUI3-Charts-Atlas-0.1.0.html`: `67be13b8b0ce627792349a787274d5df0d6f60cb03b1e5c66c1ac5074fe0a1b4`
- `charts.registry.json`: `bd73b796780c4c731bf16ce045a3a0b6d11b6385e8bc7798313ac9ce23807674`
- `node.graph.json`: `a2a546266323725573a7530407d717d4fe4d612293aa9f9804470f0f74df28eb`
