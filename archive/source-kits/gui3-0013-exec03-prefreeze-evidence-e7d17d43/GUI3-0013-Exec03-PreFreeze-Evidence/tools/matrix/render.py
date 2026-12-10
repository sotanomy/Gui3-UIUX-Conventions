#!/usr/bin/env python3
"""Render the pre-freeze expected matrix (JSON + Markdown) from expectations.py.

Usage: python3 -I render.py <out-dir> <baseline-run-dir>
"""
import hashlib, json, sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
import expectations as X  # noqa: E402

out, base = Path(sys.argv[1]), Path(sys.argv[2])
out.mkdir(parents=True, exist_ok=True)


def sha(p):
    return hashlib.sha256(Path(p).read_bytes()).hexdigest()


BASELINE = [
    ("node verify-files.mjs", "reference kit, fresh extraction", 0, "230 listed files verified", "ref-verify-files.log"),
    ("node run-tests.mjs", "reference kit, fresh extraction", 0, "56/56 named Node cases (standards 10, tokens 14, geometry 2, qa 7, tree 7, sash 4, release 12)", "ref-run-tests.log"),
    ("npm ci --prefix browser --cache <empty> --offline --ignore-scripts --no-audit --no-fund", "reference kit", 0, "vendored playwright-core 1.58.2 + axe-core 4.11.0", "ref-npm-ci.log"),
    ("node run-browser.mjs <out>", "reference kit (PLAYWRIGHT_BROWSERS_PATH set)", 0, "7 unique journeys × 2 engines = 14 PASS; 4 axe scans, 0 violations; Atlas digests equal planner's", "ref-browser.log"),
    ("node replay.mjs", "incremental checker, fresh extraction", 0, "17/17; both filed reports matched byte-for-byte; missing mapping HOLD exit 1", "inc-replay.log"),
    ("coverage-delta.mjs diff / check / check(missing-guide) — real path", "planner delta-evidence", "0 / 0 / 1", "delta.json, routing.json (MAPPED), missing-guide-routing.json (HOLD) reproduced byte-for-byte", "delta-*.json"),
    ("node verify-files.mjs after one-byte pin change", "disposable tamper copy", 1, "'SHA-256 mismatch: r5/config/package-catalog.json'", "tamper-verify.log"),
    ("node tools/probe/n07-probe.mjs <atlas> <pw> <out> {control,lost-focus,lost-selection,skipped-observation}", "Nested Atlas ad22a2ba…", "0 / 1 / 1 / 1", "control PASS both engines; each fault FAILS for its intended reason in both engines", "probe/n07-*.json"),
    ("python3 -I tools/probe/delta-probe.py <checker> <out>", "checker 0.1.0-alpha.1 sample registry", "per case", "11 cases; see X03-INC rows", "delta-probes/delta-probes.json"),
]

doc = {
    "schema": "gui3-0013-exec03-expected-matrix/1",
    "iteration": "0013",
    "executor": "03 • Claude Opus 5.5 • Independent QA",
    "phase": "PRE-FREEZE — expectations registered before any 0013 owner patch or 04 freeze",
    "decision": None,
    "decisionNote": "No verdict is issued in this file. verdict.md and matrix.json will be filed only against 04's frozen kit SHA-256, commit and tree.",
    "predictedDecision": {"decision": X.PREDICTED[0], "reason": X.PREDICTED[1]},
    "binding": {"frozenKitSha256": None, "candidateCommit": None, "candidateTree": None, "base": X.R5,
                "status": "AWAITING 04 FREEZE (04, 01 and 02 output folders contained only their assignments when checked)"},
    "inputs": X.INPUTS,
    "environment": X.ENVIRONMENT,
    "denominator": X.DENOMINATOR,
    "minimumCounts": {"packageCases": 26, "packagePositives": 13, "packageFaults": 13, "uiUniqueJourneys": 12,
                      "uiJourneysPerSurface": 2, "surfaces": ["N06", "N07", "N08", "N09", "N10", "N11"],
                      "uiExecutionsMin": 24, "engines": ["chromium", "firefox"],
                      "note": "Unique case IDs count once; engine/OS/theme/viewport are additional dimensions."},
    "evidenceTypes": ["SIMULATED_FIXTURE", "DIRECT_BROWSER", "HOSTED", "NATIVE_MANUAL"],
    "packagePairs": [dict(p, ownerCaseIds={"positive": None, "fault": None}, ownerFindingId=None,
                          expected={"positive": "PASS", "fault": "FAIL@" + p["category"]}) for p in X.PKG],
    "uiJourneys": [dict(u, common=X.COMMON_UI, ownerCaseId=None,
                        expected_per_engine={"chromium": "PASS", "firefox": "PASS"}) for u in X.UI],
    "incremental": [dict(id=i, scenario=s, expected=e, baselineObserved=o, baselineResult=r) for i, s, e, o, r in X.INC],
    "injectedFaults": [dict(id=i, fault=f, expected=e, calibration=c) for i, f, e, c in X.INJ],
    "acceptanceGates": [dict(id=g, name=n, criterion=c, owner=o, status="PENDING_FREEZE") for g, n, c, o in X.GATES],
    "preFreezeFindings": X.FINDINGS,
    "baselineReplay": [dict(command=c, cwd=w, exit=e, observed=o, log=l) for c, w, e, o, l in BASELINE],
}
jpath = out / "expected-matrix.pre-freeze.json"
jpath.write_text(json.dumps(doc, indent=2, ensure_ascii=False) + "\n")

# ---------------------------------------------------------------- Markdown
L = []
_w = L.append


def w(line):
    # Escape literal pipes inside table cells (e.g. "alpha.2||alpha.3") so rows keep their columns.
    if line.startswith("| ") and not line.startswith("|---"):
        cells = line[2:-2].split(" | ")
        line = "| " + " | ".join(c.replace("|", "\\|") for c in cells) + " |"
    _w(line)
w("# GUI3 Iteration 0013 • Executor 03 • Expected-result matrix (pre-freeze)\n")
w(f"**Phase:** {doc['phase']}  ")
w(f"**Decision:** none yet — {doc['decisionNote']}  ")
w(f"**Predicted decision on current inputs:** {X.PREDICTED[0]}. {X.PREDICTED[1]}  ")
w(f"**Binding:** {doc['binding']['status']}. Base {X.R5['tag']} · commit `{X.R5['commit']}` · tree `{X.R5['tree']}` · bundle SHA-256 `{X.R5['fullBundleSha256']}`.\n")
w("## Inputs verified\n")
w("| Input | Bytes | SHA-256 | Result |\n|---|---:|---|---|")
for i in X.INPUTS:
    w(f"| {i['name']} | {i['bytes']:,} | `{i['sha256'][:16]}…` | {i['result']}{' — ' + i['note'] if i.get('note') else ''} |")
w("\n## Environment\n")
for k, v in X.ENVIRONMENT.items():
    w(f"- **{k}:** {v}")
w("\n## Denominator\n")
for k, v in X.DENOMINATOR.items():
    w(f"- **{k}:** {', '.join(v) if isinstance(v, list) else v}")
w("\n## Package pairs (13 identities, ≥26 cases)\n")
w("| ID | Package | Node | Pin | Positive (expect PASS) | Owner fault (expect FAIL) | Finding | 03 independent fault |\n|---|---|---|---|---|---|---|---|")
for p in X.PKG:
    w(f"| {p['id']} | `{p['package']}@{p['version']}` `{p['sha']}…` | {p['node']} | {p['pin'] or '—'} | {p['positive']} | {p['fault']} | {p['category']}: {p['assertion']} | {p['inj03']} |")
w("\n## UI journeys (12 unique, both engines)\n")
w(f"Applies to every row: {X.COMMON_UI}\n")
w("| ID | Surface | Packed host | Steps | Expected observation | Viewports | DSL | Fault to reach |\n|---|---|---|---|---|---|---|---|")
for u in X.UI:
    w(f"| {u['id']} | {u['surface']} | {u['host']} | {u['steps']} | {u['expected']} | {u['viewports']} | {u['dsl']} | {u['fault']} |")
w("\n## Incremental coverage (GOV-COV-001)\n")
w("Baseline = released checker 0.1.0-alpha.1; the same cases are repeated on 02's coverage:changed at review.\n")
w("| ID | Scenario | Expected | Baseline observed | Result |\n|---|---|---|---|---|")
for i, s, e, o, r in X.INC:
    w(f"| {i} | {s} | {e} | {o} | {r} |")
w("\n## 03 injected faults\n")
w("| ID | Fault | Must reach | Calibration |\n|---|---|---|---|")
for i, f, e, c in X.INJ:
    w(f"| {i} | {f} | {e} | {c} |")
w("\n## Acceptance gates (APPROVED only if all pass on the exact freeze)\n")
w("| Gate | Name | Criterion | Owner | Status |\n|---|---|---|---|---|")
for g, n, c, o in X.GATES:
    w(f"| {g} | {n} | {c} | {o} | PENDING_FREEZE |")
w("\n## Pre-freeze findings\n")
for f in X.FINDINGS:
    w(f"### {f['id']} • {f['severity']}\n")
    w(f"- **Owner:** {f['owner']}")
    w(f"- **Observation:** {f['summary']}")
    w(f"- **Exact replay:** `{f['replay']}`")
    w(f"- **Closes when:** {f['closes']}\n")
w("## Baseline replay (03, independent)\n")
w("| Command | Where | Exit | Observed | Log |\n|---|---|---|---|---|")
for c, wh, e, o, l in BASELINE:
    w(f"| `{c}` | {wh} | {e} | {o} | {l} |")
w("\n## Review procedure once 04 files the freeze\n")
w("1. Download the kit; compare bytes and SHA-256 with 04's filing; extract into an empty directory.")
w("2. Reassemble and verify the r5 bundle (`e7461b1b…`), clone, fetch the candidate bundle, `git rev-parse HEAD HEAD^{tree} HEAD^`; compare commit, tree and parent; list changed paths.")
w("3. Rerun G02 baselines from the frozen kit; then `npm run coverage:full` and `npm run coverage:changed -- --base release/repo-2026-12-01-r5 --head <candidate>` twice each and diff the normalized reports.")
w("4. Map 01's case and finding IDs onto X03-PKG/X03-UI rows; execute positives and faults; apply X03-INJ faults one at a time in fresh extractions.")
w("5. File verdict.md and matrix.json with identical decision, kit SHA-256, commit and tree; send both links to 04 through the shared assignment.")
mpath = out / "expected-matrix.pre-freeze.md"
mpath.write_text("\n".join(L) + "\n")
print(jpath, sha(jpath))
print(mpath, sha(mpath))
