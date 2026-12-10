# F-1 reproducer: offline bridge SVG drops a lone valid sample after a gap

Input: slot 02 `host-offline.html`, Drive 1JZDQA3FVQWvdrMH35Wq3I94Yxr8gJzPd,
SHA-256 9aa76f319b0c7299bf63421b12a029e9739d7dce645c4eaf8af8d6d562626ff7.
Runtime in those bytes: @gui3/charts 0.1.0, React 19.2.0, ECharts 5.6.0-gui3-offline-bridge, renderer svg.

1. Make a scratch copy that changes only the row 0 data literal:
   `sed 's/samples:\[0,2,4,null,3,1\]/samples:[0,2,4,null,3,null]/' host-offline.html > host-probe-lone.html`
   (probe SHA-256 e80e0c0532c22ab96db787292de5e0114b60af49e4969d55dcbd1018648f8adc; the probe is a test input, never a candidate)
2. Open the copy from disk with networking blocked. Focus the row 0 History cell and press Enter.
3. Read the series path in `dialog[open] .gui3-chart-echarts-mount svg`.

Expected: index 4 (value 3) is visible as a segment or a symbol.
Observed (Chromium 158.0.8127.36 and Firefox 155.0): `d="M52.0 241.1L142.8 134.0L233.6 26.9M415.2 80.4"`, markerCount 0.
Index 4 is a bare move-to with no stroke and no marker, so the sample is invisible. The accessible table still shows `3.00`.
The zero sample and the missing-sample gap are correct.

The shipped fixture `[0,2,4,null,3,1]` has two valid samples after the gap, so it does not exercise this case.
The same defect fails v11 row 0 (`[0,2,3,null,2]`) in all three engines.
Owner: renderer (bridge in the released Charts 0.1.0 bytes), Executor 01 for provenance; Executor 02 for the host label.
Suggested fix: draw symbols (or a zero-length round-cap segment) for isolated points in the bridge SVG path, matching its canvas path.
