#!/usr/bin/env bash
# GUI3 Iteration 0015 · Executor 03 · replay of the preflight baselines (and, later, the candidate).
# Requirements: Node 22+, Playwright 1.63.0 resolvable (PW_HOME below), its Chromium, a Playwright
# Firefox build (1543 / Firefox 155.0 used here), axe-core 4.14.1, certutil (only for the egress-proxy CA).
#   KIT   = extracted GUI3-Iteration-0015-Atlas-Design-Review.zip (SHA-256 8bd64e62...c46c831)
#   OUT   = output directory
#   FFBIN = Playwright Firefox executable;  FFTPL = Firefox profile template (see step 0)
#   AXE   = path to axe-core/axe.min.js;    PW_HOME = directory whose node_modules has playwright
set -euo pipefail
: "${KIT:?}" "${OUT:?}" "${FFBIN:?}" "${FFTPL:?}" "${AXE:?}"
HERE="$(cd "$(dirname "$0")" && pwd)"

# 0. Firefox profile template trusting the session egress-proxy CA (only needed behind a TLS-terminating proxy)
#    certutil -N -d sql:$FFTPL --empty-password
#    certutil -A -d sql:$FFTPL -n ccr-agent-proxy -t "C,," -i /root/.ccr/agent-proxy-ca.crt

# 1. Kit integrity (expects: "41 package members matched bytes and SHA-256.", exit 0)
(cd "$KIT" && node verify-members.mjs)
mkdir -p "$KIT/reference/released" && (cd "$KIT/reference/released" && unzip -oq ../GUI3-Atlas-Framework-Offline.zip)

# 2. Atlas acceptance matrix (M01-M19) for released alpha.1 and the planner preview
node "$HERE/atlas-matrix.mjs" released "$KIT/reference/released/gui3-atlas-framework.html" "$KIT/reference/released/atlas-casebook" "$KIT/demo" "$OUT/atlas" "$FFBIN" "$AXE"
node "$HERE/atlas-matrix.mjs" preview  "$KIT/START-HERE.html" - "$KIT/demo" "$OUT/atlas" "$FFBIN" "$AXE"

# 3. Atlas task trials: T1/T2 (cross-product) and A1/A2 (Atlas-specific)
for P in released preview; do
  H=$([ $P = released ] && echo "$KIT/reference/released/gui3-atlas-framework.html" || echo "$KIT/START-HERE.html")
  ONLY=T node "$HERE/atlas-tasks.mjs" $P "$H" "$KIT/demo" "$OUT/atlas-tasks" "$FFBIN"
  ONLY=A node "$HERE/atlas-tasks.mjs" $P "$H" "$KIT/demo" "$OUT/atlas-tasks" "$FFBIN"
done

# 4. vscode.dev T1/T2 (needs https://vscode.dev and its CDN; one fresh profile per trial)
node "$HERE/vsc-trials.mjs" "$KIT/demo" "$OUT/vscode" "$FFBIN" "$FFTPL"

# 5. CSV deliverables
node "$HERE/make-csv.mjs" "$OUT" "$OUT/vscode/vscode-trials.json" "$OUT"/atlas/*-matrix.json -- "$OUT"/atlas-tasks/*-tasks-*.json

# Candidate replay (after 04 files 04-integrated-freeze.json): verify identity first, then run steps 2-3
# with a "candidate" adapter pointing at the frozen dedicated Atlas HTML and its casebook directory.
