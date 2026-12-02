#!/usr/bin/env bash
set -euo pipefail
# Offline Replay Commands for GUI3 Iteration 0004 · N11 Offline SVG Bridge F-1 Candidate (5.6.1)
# Run from unpacked gui3-echarts-offline-bridge-5.6.1-review-kit/ directory with network disabled.

CACHE_DIR="$(mktemp -d)"
trap 'rm -rf "$CACHE_DIR"' EXIT

echo "1. Verify preserved @gui3/charts@0.1.0 and parent/candidate bridge tarball SHA-256 digests..."
grep -E "gui3-charts-0.1.0.tgz|gui3-echarts-offline-bridge-5.6" packages-sha256.txt && sha256sum -c packages-sha256.txt

echo "2. Clean offline install of original baseline consumer (5.6.0) & candidate consumer (5.6.1)..."
(cd consumer-baseline-5.6.0 && npm ci --offline --no-audit --no-fund --strict-peer-deps --cache "$CACHE_DIR" && npm run verify)
(cd consumer-candidate && npm ci --offline --no-audit --no-fund --strict-peer-deps --cache "$CACHE_DIR" && npm test && npm run build)

echo "3. Clean offline install & deterministic rebuild of unchanged two-row N10+N11 host with candidate 5.6.1 (use Node >=22.13.0 for strict N10 engine check)..."
(cd host-consumer-5.6.1 && npm ci --offline --no-audit --no-fund --strict-peer-deps --cache "$CACHE_DIR" && npm run build)

echo "4. Run full clean-consumer export, lock, and deterministic byte-identity audit..."
node tools/verify-locks-and-consumers.mjs

echo "5. Run headless Chromium offline 11-case F-1 matrix, 4-palette, N13 a11y, Canvas parity, and host focus suite..."
python3 tools/run-chromium-f1-verification.py
