#!/usr/bin/env bash
# GUI3 Iteration 0001 — Executor 01 (Gemini Carbon A)
# Reproducible Verification & Replay Commands for @gui3/charts@0.1.0 (Gate M6-Charts: OPEN)
set -euo pipefail

# Inputs staged from Google Drive Latest Standard & Dev 0.1.0:
# - gui3-charts-0.1.0.tgz                (1fMefAlWIAe71_C4e3B3Mjoa_mpkSZwMC)
# - charts.registry.json                 (1_4mjMAaCds4jrzBut98Z9J9lWxeruV6p)
# - GUI3-Charts-Atlas-0.1.0.html         (1yfIm3rTp4MQlURIWw9Qe5p16XGZ3UX2C)
# - SHA256SUMS.txt                       (1JMDOS86t3sWPLSf55wbYhjL0ytNiDAGf)
# - GUI3-N11-Charts-0.1.0-Developer-Kit.zip (1y7dVIeeon2pLxgis1wKFQoZ608zRKhac)

WORKDIR="${WORKDIR:-$(mktemp -d -t gui3-n11-replay-XXXXXX)}"
ARTIFACTS_DIR="${ARTIFACTS_DIR:-$(pwd)}"
mkdir -p "$WORKDIR/unpacked" "$WORKDIR/devkit" "$WORKDIR/consumer" "$WORKDIR/empty-cache"

echo "=== Step 1: Verify Downloaded Byte SHA-256 Digests & Packed Manifest ==="
sha256sum "$ARTIFACTS_DIR/gui3-charts-0.1.0.tgz" \
          "$ARTIFACTS_DIR/charts.registry.json" \
          "$ARTIFACTS_DIR/GUI3-Charts-Atlas-0.1.0.html" \
          "$ARTIFACTS_DIR/SHA256SUMS.txt"

grep -F "c549f18e24f04291b8a01a5378e7f377bbba4244adce6e1fe1bb89c9b45c925c  gui3-charts-0.1.0.tgz" "$ARTIFACTS_DIR/SHA256SUMS.txt"
grep -F "bd73b796780c4c731bf16ce045a3a0b6d11b6385e8bc7798313ac9ce23807674  charts.registry.json" "$ARTIFACTS_DIR/SHA256SUMS.txt"
grep -F "67be13b8b0ce627792349a787274d5df0d6f60cb03b1e5c66c1ac5074fe0a1b4  GUI3-Charts-Atlas-0.1.0.html" "$ARTIFACTS_DIR/SHA256SUMS.txt"

tar -xzf "$ARTIFACTS_DIR/gui3-charts-0.1.0.tgz" -C "$WORKDIR/unpacked"
node -e '
  const fs = require("node:fs");
  const pkg = JSON.parse(fs.readFileSync(process.argv[1], "utf8"));
  if (pkg.name !== "@gui3/charts" || pkg.version !== "0.1.0") process.exit(1);
  console.log("Verified packed manifest:", `${pkg.name}@${pkg.version}`);
' "$WORKDIR/unpacked/package/package.json"
cmp -s "$ARTIFACTS_DIR/charts.registry.json" "$WORKDIR/unpacked/package/registry/charts.registry.json"

echo "=== Step 2: Clean Locked Offline Consumer Install, 6 Exports & Schema Validation ==="
unzip -q "$ARTIFACTS_DIR/GUI3-N11-Charts-0.1.0-Developer-Kit.zip" -d "$WORKDIR/devkit"
PKG_DIR="$WORKDIR/devkit/gui3-charts-0.1.0/packages"

cat > "$WORKDIR/consumer/package.json" <<EOF
{
  "name": "gui3-n11-clean-consumer",
  "version": "0.0.0",
  "private": true,
  "type": "module",
  "dependencies": {
    "@gui3/tokens": "file:$PKG_DIR/gui3-tokens-0.4.0.tgz",
    "@gui3/ux-core": "file:$PKG_DIR/gui3-ux-core-0.1.0.tgz",
    "@gui3/primitives": "file:$PKG_DIR/gui3-primitives-0.1.0-alpha.2.tgz",
    "@gui3/containers": "file:$PKG_DIR/gui3-containers-0.1.0-alpha.3.tgz",
    "@gui3/charts": "file:$ARTIFACTS_DIR/gui3-charts-0.1.0.tgz",
    "echarts": "file:$PKG_DIR/gui3-echarts-offline-bridge-5.6.0.tgz",
    "react": "file:$PKG_DIR/react-19.2.0.tgz",
    "react-dom": "file:$PKG_DIR/react-dom-19.2.0.tgz",
    "scheduler": "file:$PKG_DIR/scheduler-0.25.0.tgz"
  }
}
EOF

(
  cd "$WORKDIR/consumer"
  npm install --offline --no-audit --no-fund --strict-peer-deps --cache "$WORKDIR/empty-cache"
  node --input-type=module -e '
    import assert from "node:assert/strict";
    import * as charts from "@gui3/charts";
    import * as echarts from "echarts";
    import React from "react";
    for (const name of ["LineChart", "BarChart", "AreaChart", "ScatterChart", "Heatmap", "Sparkline"]) {
      const sub = await import(`@gui3/charts/${name}`);
      assert.equal(typeof charts[name], "function");
      assert.equal(charts[name], sub[name]);
    }
    console.log(JSON.stringify({
      verifiedExports: ["LineChart", "BarChart", "AreaChart", "ScatterChart", "Heatmap", "Sparkline"],
      reactRuntime: React.version,
      echartsRuntimeVersion: echarts.version
    }, null, 2));
  '
)

python3 - "$ARTIFACTS_DIR/charts.registry.json" "$WORKDIR/unpacked/package/registry/charts.registry.schema.json" <<'PYEOF'
import json, sys, jsonschema
reg = json.load(open(sys.argv[1]))
schema = json.load(open(sys.argv[2]))
jsonschema.Draft7Validator(schema).validate(reg)
print(f"Validated {len(reg['entries'])} entries, {len(reg['decisionTree'])} decisions, and {len(reg['recipes'])} recipes against Draft-07 schema.")
PYEOF

echo "=== Step 3A: Offline Atlas Replay (Bundled Bridge @gui3/echarts-offline-bridge@5.6.0) ==="
node "$WORKDIR/devkit/gui3-charts-0.1.0/tools/unpack-dev-tarballs.mjs"
cp "$ARTIFACTS_DIR/GUI3-Charts-Atlas-0.1.0.html" "$WORKDIR/devkit/gui3-charts-0.1.0/GUI3-Charts-Atlas-0.1.0.html"
python3 "$WORKDIR/devkit/gui3-charts-0.1.0/qa/run-chromium-suite.py"

echo "=== Step 3B: Separate Upstream apache/echarts@5.6.0 Replay ==="
# Place official echarts-5.6.0.tgz, zrender-*.tgz, and tslib-*.tgz into $PKG_DIR on a networked/staged host:
node "$WORKDIR/devkit/gui3-charts-0.1.0/tools/verify-upstream-echarts.mjs"
