# Shared workbench consumer check

Run this command from the extracted release root with Python 3, Node.js and npm installed. The recorded run used Node.js 24.22.3 and npm 11.19.1.

```sh
python3 compatibility/strict-consumer/replay.py
```

If you have the release ZIP and a separate copy of this recipe, pass the ZIP path as the only argument to `replay.py`.

The script collects the 19 locked tarballs from the release packages, the compatibility folder and the existing offline bridge developer kit. It checks the SHA-256 of every input, installs offline in a temporary directory with a fresh npm cache and strict peer resolution, and exercises the four packages together through their public entry points. It renders one React tree containing a Tree, DataGrid, NumericField and Sparkline. The script removes the temporary consumer when finished.

Use Containers 0.1.0-alpha.3 for a consumer that combines these versions of Charts, Tree, Table and Forms. Charts, Tree and Table require exactly alpha.3. Forms accepts alpha.2 or alpha.3. An independent Containers alpha.4 consumer can use the pinned-preview keyboard fix. The alpha.3 shared consumer retains the earlier pinned-preview scrolling issue.

This offline fixture installs the 5.6.1 SVG bridge under the `echarts` dependency name. To use upstream Apache ECharts in another app, install a version in Charts’ published `^5.5.0 || ^6.0.0` range. The recorded shared smoke covers the offline bridge, package resolution, public model behavior and React server rendering. Package-specific browser and accessibility checks remain in the respective kits.
