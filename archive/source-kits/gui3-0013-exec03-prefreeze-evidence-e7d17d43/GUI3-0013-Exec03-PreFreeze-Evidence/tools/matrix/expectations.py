"""Executor 03 • GUI3 Iteration 0013 • pre-registered expectations (single source).

Every expectation here is derived from published conventions, the r5 package
catalog and the actual controls, before any 0013 owner patch or 04 freeze
exists. Rendered to JSON and Markdown by render.py so the two cannot diverge.
"""

R5 = {
    "tag": "release/repo-2026-12-01-r5",
    "commit": "6db2fa4720dd21761ae8a3631e52c732efa4282a",
    "tree": "a388390d65d9bb4f3720c91554321b701d8497e8",
    "fullBundleSha256": "e7461b1b288b17b6f9ca171fa715b7a1de8dade3a0a621f80a0253f165b72d32",
    "fullBundleBytes": 22312256,
    "fullBundleUrl": "https://drive.google.com/file/d/1s5FyED4fxDISB662z1lupTVjZjY_buLT/view",
}

INPUTS = [
    {"name": "GUI3-Conventions-Coverage-r5-Reference-Tests.zip", "driveId": "1N-yl7r9RQpkkS0UQZ5C5CiF7vQ6MBMVo",
     "bytes": 3563152, "sha256": "2bb1f687b3495205bc041f20f4689f7b23026c52a2feed6b6ae70089555666ae", "result": "MATCH"},
    {"name": "GUI3-Incremental-Coverage-0.1.0-alpha.1.zip", "driveId": "1OpPDBNpgjiZw49rSSKEySInU0r66UBSp",
     "bytes": 50840, "sha256": "d3d18387931742563e846724951b50cd72ccfa4d9914f933d60ed4838e313da5", "result": "MATCH"},
    {"name": "GUI3-Design-Governance-0.1.0-alpha.1.zip", "driveId": "1fkkCEQ64oQFwAA6a-kp-cLPbTVBAYSqg",
     "bytes": 6272756, "sha256": "1de3af5ae115a5df02eee869c42170e5e564d3e855e99d19034fdc2f619e406d", "result": "MATCH",
     "note": "183/183 members verify against SHA256SUMS.txt; incremental bundle 30c5c967… has prerequisite r5 6db2fa47."},
    {"name": "00. Container Atlas - Download for review.zip", "driveId": "1ffl4xGcirfHiM_VT92jx1BW-hu0cKErB",
     "bytes": 316897, "sha256": "cca81e5d9941d3b7bd9d6ff1c572700dcc15a3b2fe23ba456303ca871cdd1601", "result": "MATCH",
     "note": "Pin trace: ZIP cca81e5d → Workbench Atlas 5f1695a4… (337,260 B), Nested Activity Bar Atlas ad22a2ba… (319,677 B), containers-0.1.0-alpha.5.tgz 634a9cb2…; 7/7 members verify."},
    {"name": "GUI3-Iteration-0013-Reference-Replay-Evidence.zip", "driveId": "1B5an_CDHxb8dUABox4QcfKszXf3yl4B0",
     "bytes": 31546, "sha256": "a0ac310f333dd6b88d94f34d2023dde41bd68da4b09792241441666832b202bd", "result": "RECORDED",
     "note": "No published digest to compare; digest recorded as observed."},
    {"name": "GUI3-UIUX-Conventions-Repository-2026-12-01-r5.bundle", "driveId": "1s5FyED4fxDISB662z1lupTVjZjY_buLT",
     "bytes": 22312256, "sha256": R5["fullBundleSha256"], "result": "NOT_DOWNLOADABLE_HERE",
     "note": "22.3 MB exceeds the 10 MB Drive-connector download limit in the 03 environment. See F-03-004."},
]

ENVIRONMENT = {
    "os": "Linux x86-64 (cloud container)",
    "node": "24.22.3 (npm package node-linux-x64@24.22.3, tgz SHA-256 6d747cda21df616c78e9ed4f8a816cbacd25f24c1abb4d9aa26773d000e24bd9)",
    "npm": "10.9.9 (reference used 11.19.1)",
    "git": "2.43.0 (reference used 2.56.1)",
    "python": "3.13",
    "playwrightCore": "1.58.2 (vendored in reference kit)",
    "axeCore": "4.11.0 (vendored in reference kit)",
    "chromium": "145.0.7632.6 (Playwright chromium-headless-shell v1208)",
    "firefox": "146.0.1 (Playwright firefox v1509)",
    "evidenceType": "DIRECT_BROWSER and SIMULATED_FIXTURE only; no HOSTED, no NATIVE_MANUAL",
}

# --------------------------------------------------------------------------
# Denominator (derived from r5 config/package-catalog.json, verified against
# the 14 packed tarballs: digest + manifest name/version + exports + gui3 peers)
# --------------------------------------------------------------------------
DENOMINATOR = {
    "source": "r5/config/package-catalog.json (SHA-256 8971ca0b53b149f7…; identical in reference kit, pilot and checker sample)",
    "selected": 13,
    "formalPins": ["@gui3/charts@0.1.0", "@gui3/lint@0.1.0", "@gui3/standards@0.4.1", "@gui3/tokens@0.4.0", "@gui3/ux-core@0.1.0"],
    "standalone": "@gui3/containers@0.1.0-alpha.5 (634a9cb2…)",
    "compatibilityCopy": "@gui3/containers@0.1.0-alpha.3 (fe1a778c…) used by charts, tree, table, forms — NOT a selected identity",
    "distinctBridge": "@gui3/echarts-offline-bridge@5.6.1 (afce9a2e…) — scoped SVG acceptance; Canvas F-1c open",
    "held": ["@gui3/patterns@0.1.0-alpha.1 (N12) — must NOT enter the denominator"],
    "observed": "14/14 tarballs match catalog digest, manifest name/version, exports and gui3 peers",
    "expectation": "The 0013 register must discover exactly these 13 from the catalog (not a hard-coded list), count each once, keep alpha.3 as a tracked compatibility record, and fail if a 14th selected identity appears without coverage.",
}

# --------------------------------------------------------------------------
# 13 package pairs. ownerCaseIds are filled from 01's frozen catalog at review.
# category = expected finding class the fault must reach.
# --------------------------------------------------------------------------
PKG = [
    dict(id="X03-PKG-01", package="@gui3/atlas-framework", version="0.1.0-alpha.1", sha="586562476e5b", node="—", owner="Atlas Framework owner", pin=None,
         positive="Packed consumer imports '.', './casebook', './registry', './styles.css'; strict peers resolve @gui3/tokens 0.4.0 and @gui3/ux-core 0.1.0 exactly.",
         fault="Consumer resolves @gui3/tokens 0.4.1 (or any non-0.4.0) under --strict-peer-deps.", category="PEER_MISMATCH",
         assertion="peer @gui3/tokens must equal 0.4.0 exactly", inj03="Import a private path (dist/internal) instead of a public export → PRIVATE_IMPORT."),
    dict(id="X03-PKG-02", package="@gui3/charts", version="0.1.0", sha="c549f18e24f0", node="N11", owner="N11 owner + release coordinator", pin="0.1.0",
         positive="Shared host resolves @gui3/containers 0.1.0-alpha.3 exactly; 15 exports incl. './registry/charts.registry.json'; formal pin 0.1.0 holds.",
         fault="Shared host substitutes @gui3/containers 0.1.0-alpha.5 for alpha.3.", category="COMPAT_SUBSTITUTION",
         assertion="Charts 0.1.0 requires Containers alpha.3 exactly in a shared host", inj03="Change the installed charts tarball by one byte (formal pin digest drift) → WRONG_PIN / digest mismatch."),
    dict(id="X03-PKG-03", package="@gui3/containers", version="0.1.0-alpha.5", sha="634a9cb25ead", node="N07", owner="N07 owner", pin=None,
         positive="Standalone host uses alpha.5 (634a9cb2…) with 5 exports; peers primitives alpha.1||alpha.2, tokens ^0.4.0, ux-core ^0.1.0.",
         fault="Standalone Atlas/host bound to alpha.3, or alpha.5 placed in a shared Charts/Tree/Table/Forms host.", category="COMPAT_SUBSTITUTION",
         assertion="standalone = alpha.5; shared hosts = alpha.3", inj03="Remove './registry/containers.registry.json' from exports → MISSING_EXPORT."),
    dict(id="X03-PKG-04", package="@gui3/echarts-offline-bridge", version="5.6.1", sha="afce9a2ee455", node="N11 (bridge)", owner="N11 integration owner", pin=None,
         positive="Identity '@gui3/echarts-offline-bridge@5.6.1' is distinct from upstream 'echarts'; no gui3 peers; exports '.' and './package.json'; loads with 0 network requests; SVG renderer only.",
         fault="Bridge identity collapsed to upstream 'echarts@5.6.1' (or a network fetch occurs).", category="IDENTITY_COLLAPSE",
         assertion="distinct npm identity preserved; requests = 0", inj03="Claim Canvas coverage → must remain open (F-1c), not PASS."),
    dict(id="X03-PKG-05", package="@gui3/forms", version="0.1.0-alpha.2", sha="b264a9379ccf", node="N09", owner="N09 owner", pin=None,
         positive="Accepts Containers alpha.2||alpha.3; shared workbench uses alpha.3; 14 exports incl. './validation', './schema'.",
         fault="Forms host resolves Containers alpha.5 (outside alpha.2||alpha.3).", category="PEER_MISMATCH",
         assertion="@gui3/containers ∈ {alpha.2, alpha.3}", inj03="Remove './validation' export → MISSING_EXPORT."),
    dict(id="X03-PKG-06", package="@gui3/lint", version="0.1.0", sha="ef6cf2f4bd91", node="N04", owner="Release coordinator", pin="0.1.0",
         positive="Good consumer passes installed ESLint/Stylelint configs (6 exports); negative fixtures (raw colour, native button) are rejected.",
         fault="Raw CSS colour literal accepted by the installed Stylelint config.", category="LINT_RULE_BYPASS",
         assertion="raw colour and native control rejected", inj03="Peer @gui3/standards resolved to 0.4.0 (outside ^0.4.1||^1.0.0) → PEER_MISMATCH."),
    dict(id="X03-PKG-07", package="@gui3/primitives", version="0.1.0-alpha.2", sha="2fe4ae5fa609", node="N06", owner="N06 owner", pin=None,
         positive="23 public exports incl. './Combobox', './Popover', './Tooltip'; peers tokens ^0.4.0, ux-core ^0.1.0.",
         fault="Consumer imports './Combobox' from a build lacking that export.", category="MISSING_EXPORT",
         assertion="'./Combobox' resolvable from the packed tarball", inj03="Wrong token alias in a consumer style (unregistered --gui3-* name) → TOKEN_ALIAS."),
    dict(id="X03-PKG-08", package="@gui3/qa", version="0.1.0-alpha.1", sha="af1ad29b2049", node="N13", owner="N13 owner", pin=None,
         positive="16 exports incl. './a11y', './browser', './visual'; contrast gate 256 pairs; VISUAL.N13 reported as HOLD (open).",
         fault="VISUAL.N13 reported PASS while mismatch ratio ≈0.0226 > 0.001 allowance.", category="VISUAL_BUDGET",
         assertion="N13 ratio ≤ 0.001 in all four themes or HOLD", inj03="Drop the archived aria-required-children result → must not silently clear."),
    dict(id="X03-PKG-09", package="@gui3/standards", version="0.4.1", sha="5252fa9c5cb1", node="N01", owner="Release coordinator", pin="0.4.1",
         positive="Compact geometry 22/32/28/40 px, 24 px glyph target; no runtime/peer deps; formal pin 0.4.1.",
         fault="Feature-density override changes a shell dimension.", category="GEOMETRY_CONTRACT",
         assertion="shell dimensions independent of content density", inj03="Substitute standards 0.4.0 for the 0.4.1 formal pin → WRONG_PIN."),
    dict(id="X03-PKG-10", package="@gui3/table", version="0.1.0-alpha.2", sha="cfb6ca762f6e", node="N10", owner="N10 owner", pin=None,
         positive="Requires Containers alpha.3 exactly; tokens 0.4.0, ux-core 0.1.0, primitives alpha.2 exact; 7 exports.",
         fault="Table host resolves Containers alpha.2.", category="PEER_MISMATCH",
         assertion="Table alpha.2 requires Containers alpha.3 exactly", inj03="Register a fault case not present in the catalog → UNREGISTERED_CASE."),
    dict(id="X03-PKG-11", package="@gui3/tokens", version="0.4.0", sha="328e139353fd", node="N03", owner="Release coordinator", pin="0.4.0",
         positive="95 prior public names retained; alias builds to 48px twice (repeatable); contrast/host-mapping tests pass.",
         fault="Consumer alias points at a non-existent/renamed token (or introduces a cycle).", category="TOKEN_ALIAS",
         assertion="every alias resolves; cycle rejected", inj03="Change published shell-width alias to 47px → TOKENS.BUILD aliasValue ≠ 48px."),
    dict(id="X03-PKG-12", package="@gui3/tree", version="0.1.0-alpha.1", sha="12fb2dd9c6d5", node="N08", owner="N08 owner", pin=None,
         positive="Requires Containers alpha.3, primitives alpha.2, ux-core 0.1.0 exactly; 6 exports.",
         fault="Tree host substitutes Containers alpha.5.", category="COMPAT_SUBSTITUTION",
         assertion="Tree alpha.1 requires Containers alpha.3 exactly", inj03="Remove one export → MISSING_EXPORT."),
    dict(id="X03-PKG-13", package="@gui3/ux-core", version="0.1.0", sha="44d18fb97ed6", node="N05", owner="Release coordinator", pin="0.1.0",
         positive="Peer @gui3/tokens ^0.4.0; 7 exports; geometry suite (2 cases) passes.",
         fault="Consumer resolves @gui3/tokens 1.0.0 (outside ^0.4.0).", category="PEER_MISMATCH",
         assertion="@gui3/tokens satisfies ^0.4.0", inj03="Substitute ux-core 0.1.1 for the 0.1.0 formal pin → WRONG_PIN."),
]

# --------------------------------------------------------------------------
# 12 UI journeys (2 per surface). Each must run on packed artifacts in both
# engines; unique IDs counted once, engines/viewports/themes are dimensions.
# --------------------------------------------------------------------------
COMMON_UI = "Both Chromium and Firefox, offline (requests = 0), pageErrors = 0, scoped axe = 0 violations with a deliberate canary detected, keyboard-only where stated, light + dark theme where the host exposes theming (else an explicit 'not applicable' reason)."
UI = [
    dict(id="X03-UI-N06-1", surface="N06 Primitives", host="@gui3/primitives@0.1.0-alpha.2 packed host (Signal Inspector or equivalent)",
         steps="Keyboard-only combobox: focus, ArrowDown opens, arrows move, Enter selects, reopen, Escape closes without changing the value.",
         expected="aria-expanded true→false; committed value = chosen option; after Escape value unchanged and focus remains on the combobox.",
         viewports="320 + default", dsl="existing (select/press ArrowDown/Escape, checkAttribute aria-expanded, checkFocus)", fault="lost focus after Escape"),
    dict(id="X03-UI-N06-2", surface="N06 Primitives", host="same as N06-1",
         steps="Open a popover from its trigger, dismiss with Escape (and with outside click).",
         expected="Exactly the trigger element receives focus after dismissal (identity check, not any button).",
         viewports="320 + default", dsl="existing", fault="focus lands on body / another button"),
    dict(id="X03-UI-N07-1", surface="N07 Containers", host="Container Atlas ZIP cca81e5d… (Nested Activity Bar Atlas ad22a2ba…, alpha.5)",
         steps="Sidebar 320; Workspace → Search (Enter) → Analysis → Workspace; open chooser, Escape.",
         expected="Search aria-pressed=true on return (restoredSearch); focus returns to 'Choose Workspace view' (focusReturned). Matches existing N07.WORKSPACE.",
         viewports="320 sidebar", dsl="existing (reuses N07.WORKSPACE)", fault="lost selection memory; lost focus — both calibrated on baseline"),
    dict(id="X03-UI-N07-2", surface="N07 Containers", host="Workbench Container Atlas 5f1695a4… (alpha.5)",
         steps="Focus split sash; ArrowLeft/ArrowRight resize; check toolbar at a released breakpoint (735/530 px allocated) and at 320 px.",
         expected="aria-valuenow changes by the step and persists on release; toolbar identity shortens at 735, labels→glyphs at 530, single row at 320.",
         viewports="735, 530, 320", dsl="NEW: role separator, keys ArrowLeft/ArrowRight, attribute aria-valuenow (needs schema + pass/fault tests)", fault="resize not persisted / toolbar wraps at 320"),
    dict(id="X03-UI-N08-1", surface="N08 Tree", host="@gui3/tree@0.1.0-alpha.1 + Containers alpha.3 packed host",
         steps="Select item ID 0 and another; make a descendant active; collapse its ancestor from the keyboard.",
         expected="Focus moves to nearest visible ancestor row; selection retained including ID 0 (aria-selected).",
         viewports="320 + default", dsl="existing roles (treeitem) + aria-expanded/aria-selected", fault="ID 0 dropped from selection (falsy-ID bug)"),
    dict(id="X03-UI-N08-2", surface="N08 Tree", host="same as N08-1",
         steps="Expand a user-chosen branch; type a filter; clear the filter.",
         expected="Only matching paths shown with projected sibling order; after clear, user expansion state and original sibling order restored.",
         viewports="320 + default", dsl="NEW: fill/type op + role searchbox|textbox", fault="filter edits expansion"),
    dict(id="X03-UI-N09-1", surface="N09 Forms", host="@gui3/forms@0.1.0-alpha.2 + Containers alpha.3 packed host",
         steps="Enter invalid numeric/hex input, submit, observe message, repair the value.",
         expected="Validation message announced and focus moved to the invalid field; after repair the message clears and value is accepted.",
         viewports="320 + 1040", dsl="NEW: fill op + role textbox/spinbutton", fault="focus not moved to invalid field"),
    dict(id="X03-UI-N09-2", surface="N09 Forms", host="same as N09-1",
         steps="Edit a field into draft, then reset/cancel.",
         expected="Visible value equals the last applied value (not the draft).",
         viewports="320 + 1040", dsl="NEW: fill op + value assertion", fault="draft leaks after cancel"),
    dict(id="X03-UI-N10-1", surface="N10 Table", host="@gui3/table@0.1.0-alpha.2 + Containers alpha.3 packed host",
         steps="Sort (or filter) by an ID/value column containing 0.",
         expected="aria-sort reflects direction; row with ID 0 present and ordered numerically (not treated as empty).",
         viewports="735, 530, 320 allocated", dsl="NEW: role columnheader/row + attribute aria-sort", fault="ID 0 sorted as missing"),
    dict(id="X03-UI-N10-2", surface="N10 Table", host="same as N10-1",
         steps="Multi-select rows (Shift/Ctrl), invoke a multi-row action; if a chart dialog exists, open and Escape.",
         expected="Selection outcome matches the action contract; dialog Escape returns focus to the opener cell.",
         viewports="735, 530, 320 allocated", dsl="existing + modifier keys (NEW if Shift/Ctrl+Arrow needed)", fault="focus not returned to opener"),
    dict(id="X03-UI-N11-1", surface="N11 Charts", host="@gui3/charts@0.1.0 + Containers alpha.3 packed host",
         steps="Open the documented data-boundary/gap example.",
         expected="Rendered chart shows the gap/boundary as documented (e.g. break, not zero) — asserted from the rendered DOM/SVG or accessible data view, not a screenshot alone.",
         viewports="320 + 1280", dsl="existing + checkVisible / NEW attribute check", fault="gap rendered as 0"),
    dict(id="X03-UI-N11-2", surface="N11 Charts", host="@gui3/echarts-offline-bridge@5.6.1 (SVG) in packed host",
         steps="Open the accessible data view/table from the chart; navigate; Escape.",
         expected="Data view exposes rows (e.g. first 64 samples + point IDs); Escape returns focus to the opener; bridge npm identity is @gui3/echarts-offline-bridge@5.6.1; requests = 0.",
         viewports="320 + 1280", dsl="existing (button/dialog/checkFocus) + role table/row", fault="identity collapse; focus loss"),
]

# --------------------------------------------------------------------------
# Incremental (GOV-COV-001) expectations with baseline observations on the
# released checker 0.1.0-alpha.1 (to be repeated on 02's coverage:changed).
# --------------------------------------------------------------------------
INC = [
    ("X03-INC-01", "Zero change", "NO_CHANGE, exit 0, requiredRun none, 0 checks, 0 dev cases", "NO_CHANGE exit 0 requiredRun=none checks=[]", "MATCH"),
    ("X03-INC-02", "Transitive consumer (primitives export change)", "MAPPED; direct primitives; affected = charts, containers, forms, primitives, qa, table, tree; atlas-framework/lint/standards/tokens/ux-core/bridge excluded", "affected = charts, containers, forms, primitives, qa, table, tree", "MATCH"),
    ("X03-INC-03", "Unrelated package (lint export change, scoped)", "MAPPED; requiredRun affected; only @gui3/lint; checks ARCH.IMPORTS + STYLE.CONTRACT", "requiredRun=affected; [lint]; ARCH.IMPORTS, STYLE.CONTRACT", "MATCH"),
    ("X03-INC-04", "Unknown scope (packages '*')", "allPackages true; requiredRun full; all 13 affected", "allPackages=true requiredRun=full (13)", "MATCH"),
    ("X03-INC-05", "Missing mapping", "HOLD exit 1; problem names the unmapped key", "HOLD exit 1 'Missing mapping: package:@gui3/containers'; planner missing-guide HOLD reproduced byte-for-byte", "MATCH"),
    ("X03-INC-06", "Retired assertion under same case ID, no decision", "HOLD exit 1; 'retired:assertion:<control>:<fact>' surfaced", "HOLD exit 1 retired:assertion:UI.WORKBENCH.CHROMIUM:focusReturned", "MATCH"),
    ("X03-INC-07", "Retired assertion with explicit decision (reviewer, decisionRef, reason) + companion control change covered", "MAPPED; assertion listed in 'retired'; 'retired' disposition refused on a 'changed' key", "MAPPED; retired=[assertion…focusReturned]; retired-on-changed refused (problem raised)", "MATCH"),
    ("X03-INC-08", "Dropped observed fact (scenario step removed, case ID kept)", "HOLD exit 1; retired:observation + changed:case", "HOLD exit 1 retired:observation:N07.WORKSPACE:focusReturned", "MATCH"),
    ("X03-INC-09", "Wrong host pin (compatibility alpha.3 → alpha.4)", "HOLD exit 1; retired alpha.3 + added alpha.4 compatibility keys", "HOLD exit 1 (both keys)", "MATCH"),
    ("X03-INC-10", "Compatibility copy alpha.3 digest change", "consumers charts, forms, table, tree selected", "affected = charts, containers, forms, table, tree", "MATCH"),
    ("X03-INC-11", "Standalone alpha.5 record change", "Only containers (no selected consumer accepts alpha.5) — or documented conservative over-selection", "affected = charts, containers, forms, table, tree (name-based over-selection)", "DEVIATION (advisory, F-03-002)"),
    ("X03-INC-12", "New nested convention (new Drive file in new subfolder)", "added source key; HOLD without cover mapping; MAPPED with positive + fault cases entering together", "planner evidence: 167→170, 3 added, MAPPED; not yet probed on 0013 runner", "PENDING_FREEZE"),
    ("X03-INC-13", "Renamed rule", "old→new mapped with carried-forward case IDs and prior evidence; no orphaned case", "not available in released checker fixtures", "PENDING_FREEZE"),
    ("X03-INC-14", "Stale evidence (receipt bound to another commit/tree/input digest)", "rejected (HOLD or exit 2), never counted as PASS", "AGENT.ROUTING staleRejected exists in pilot; 0013 runner pending", "PENDING_FREEZE"),
    ("X03-INC-15", "Determinism", "two replays of identical inputs → byte-identical normalized report; run metadata stored separately", "checker replay.mjs matched both filed reports byte-for-byte", "MATCH (checker)"),
    ("X03-INC-16", "Symlinked / bin-linked invocation", "same output and exit as the real path, or a nonzero exit", "exit 0 with 0 bytes even for invalid arguments", "FAIL-OPEN (F-03-001)"),
]

# --------------------------------------------------------------------------
# 03 independent injected faults (applied to the frozen kit at review).
# --------------------------------------------------------------------------
INJ = [
    ("X03-INJ-01", "Lost focus after N07 chooser Escape (runtime init script; Atlas bytes unchanged)", "focusReturned=false, activeElement=body; journey FAIL for that reason", "CALIBRATED: Chromium + Firefox FAIL 'assertion false: focusReturned (active=body)'; control PASS"),
    ("X03-INJ-02", "Lost nested selection on return to Workspace", "restoredSearch=false; focus unaffected", "CALIBRATED: both engines FAIL 'assertion false: restoredSearch'"),
    ("X03-INJ-03", "Skipped browser observation (required fact never recorded)", "missing required observation → FAIL/HOLD, never PASS", "CALIBRATED: both engines 'missing required observation: focusReturned'"),
    ("X03-INJ-04", "Wrong package pin (catalog alpha.5 → alpha.4, one byte)", "integrity check names the file; exit 1", "CALIBRATED: 'SHA-256 mismatch: r5/config/package-catalog.json' exit 1"),
    ("X03-INJ-05", "Wrong host pin (compatibility alpha.3 → alpha.4)", "HOLD exit 1 with both compatibility keys", "CALIBRATED (X03-INC-09)"),
    ("X03-INJ-06", "Dropped assertion under the same case ID", "HOLD exit 1 unless an independently reviewed retirement decision exists", "CALIBRATED (X03-INC-06/07)"),
    ("X03-INJ-07", "Missing export (containers './styles.css'; primitives './Combobox')", "coverage delta HOLD without mapping AND contract case FAIL with MISSING_EXPORT", "delta side CALIBRATED; contract side PENDING_FREEZE"),
    ("X03-INJ-08", "Stale evidence (valid report re-bound to a different commit/kit digest)", "rejected as stale", "PENDING_FREEZE"),
    ("X03-INJ-09", "Symlinked runner invocation", "nonzero or identical to real path", "baseline FAILS OPEN (F-03-001)"),
    ("X03-INJ-10", "Axe canary (unnamed button) on each of the six surfaces", "button-name violation detected on the canary target", "pilot pattern exists (negativeAxeDetected); PENDING_FREEZE per surface"),
    ("X03-INJ-11", "Network request in an offline journey", "requests > 0 → FAIL", "PENDING_FREEZE"),
    ("X03-INJ-12", "Missing Firefox executable (unexpected skip)", "BLOCKED/HOLD for the profile; never PASS or silent SKIP", "PENDING_FREEZE"),
    ("X03-INJ-13", "Denominator drift (14th selected identity added to catalog)", "registered denominator ≠ catalog → HOLD until the new identity has a pair", "PENDING_FREEZE"),
    ("X03-INJ-14", "Held package leak (@gui3/patterns moved into selected)", "detected; held stays excluded", "PENDING_FREEZE"),
    ("X03-INJ-15", "Bridge identity collapse (renamed to 'echarts')", "IDENTITY_COLLAPSE finding", "PENDING_FREEZE"),
]

# --------------------------------------------------------------------------
# Acceptance gates: APPROVED only if every gate passes on the exact freeze.
# --------------------------------------------------------------------------
GATES = [
    ("G01", "Freeze identity", "Kit bytes + SHA-256 match 04's filing; commit/tree reconstruct from r5 6db2fa47 in a clean checkout; parent = r5 (or a named accepted predecessor); changed paths ⊆ tools/gui3-conventions-coverage/**", "04"),
    ("G02", "Reference baselines unchanged", "From the frozen kit: 230-file integrity, 56 Node cases, 17 incremental cases, 7 journeys × 2 engines, 4 axe scans", "04"),
    ("G03", "Denominator", "13 selected discovered from catalog; 5 formal pins; alpha.5 standalone vs alpha.3 compatibility distinct; bridge distinct; held excluded", "01"),
    ("G04", "Package pairs", "≥26 cases: 13 positives PASS; 13 faults FAIL with the intended finding ID/category and assertion", "01 (catalog) / 02 (runner)"),
    ("G05", "03 injected faults", "Every X03-INJ fault reaches its intended check; every control passes", "02"),
    ("G06", "Incremental selection", "X03-INC-01…16 as expected; unknown → full; missing mapping → HOLD", "02"),
    ("G07", "Determinism", "Two coverage:changed and two coverage:full runs → byte-identical normalized reports", "02"),
    ("G08", "UI journeys", "≥12 unique IDs (2 per N06–N11) PASS in Chromium and Firefox on packed artifacts with input hashes; narrow layout, keyboard return, themes where applicable, axe = 0", "02"),
    ("G09", "DSL extensions", "Each new op/role/key/attribute has schema validation plus a passing and a failing test", "02"),
    ("G10", "No unexpected skips", "Every required profile executed; skips only with explicit manual-only reason and owner", "02"),
    ("G11", "Evidence typing", "SIMULATED_FIXTURE, DIRECT_BROWSER, HOSTED and NATIVE_MANUAL recorded in separate fields", "04"),
    ("G12", "VISUAL.N13", "Qualified (≤0.1% in all four themes, archived ARIA finding resolved) — otherwise rendered as HOLD", "02 (renderer/fixture); 03 review"),
    ("G13", "Preservation", "tools/conformance, tools/design-governance, release and Container Atlas pins unchanged; 0010/0011/0012 evidence untouched", "04"),
]

FINDINGS = [
    dict(id="F-03-001", severity="HOLD-candidate (blocks G06 if inherited by coverage:changed/coverage:full)", owner="02 (runner on the delta checker); source: incremental checker 0.1.0-alpha.1",
         summary="coverage-delta.mjs fails open when invoked through a symlinked path: main() is skipped and the process exits 0 with empty stdout, even for invalid arguments. The guard compares import.meta.url (symlink-resolved) with pathToFileURL(resolve(argv[1])) (not resolved). npm bin links and workspace links are symlinks.",
         replay="mkdir -p /tmp/f031 && cd /tmp/f031 && unzip -q GUI3-Incremental-Coverage-0.1.0-alpha.1.zip -d chk && ln -s chk link && node link/coverage-delta.mjs check --base /nonexistent.json; echo exit=$?   # observed: exit=0, no output. Real path: node chk/coverage-delta.mjs check --base /nonexistent.json → exit 2",
         closes="Symlinked invocation yields the same bytes/exit as the real path (or exits nonzero), covered by a regression test in tools/gui3-conventions-coverage/tests/."),
    dict(id="F-03-002", severity="Advisory (over-selection, safe direction)", owner="02 (runner) with 01 (compatibility mapping)",
         summary="Reverse-peer impact is name-based: a change to the standalone Containers alpha.5 record selects Charts, Forms, Table and Tree, none of which accept alpha.5 (they pin the alpha.3 compatibility copy). The plan requires alpha.5 and alpha.3 to be tracked distinctly.",
         replay="python3 -I tools/probe/delta-probe.py <extracted GUI3-Incremental-Coverage-0.1.0-alpha.1 dir> <new empty out dir>   # run from the 03 evidence ZIP root; read <out>/missing-export-containers-a5-scoped/routing.json → affectedPackages",
         closes="An alpha.5-only change selects Containers alone, while an alpha.3 change selects Charts/Forms/Table/Tree; or the planner records the conservative over-selection as accepted."),
    dict(id="F-03-003", severity="Requirement for G08/G09", owner="02",
         summary="The released role/name scenario DSL supports 9 ops, roles {button, dialog, combobox, tab, treeitem, row, menuitem}, keys {Enter, Escape, Tab, Space, ArrowDown, ArrowUp} and attributes {aria-pressed, aria-selected, aria-expanded}. N07 sash, N08 filter, N09 input/draft and N10 sort cannot be expressed without new ops (fill), roles (separator, textbox/searchbox, columnheader, table) , keys (ArrowLeft/Right) and attributes (aria-valuenow, aria-sort).",
         replay="python3 -c \"import json;s=json.load(open('tools/design-governance/policy/scenarios.schema.json'));print([i['properties']['op']['const'] for i in s['properties']['scenarios']['items']['properties']['steps']['items']['oneOf']])\"",
         closes="Each added op/role/key/attribute is schema-validated with one passing and one failing test, and used by a registered journey."),
    dict(id="F-03-004", severity="BLOCKER for G01 in the 03 environment", owner="04 (freeze delivery) / planner",
         summary="The r5 full Git bundle (22,312,256 B) exceeds the 10 MB Drive-connector download limit available to 03, so 03 cannot rebuild the candidate commit/tree from r5 here. Any frozen kit > 10 MB has the same problem.",
         replay="Drive download of file 1s5FyED4fxDISB662z1lupTVjZjY_buLT through the connector → 'over Google's 10 MB limit'",
         closes="04 files the r5 bundle (and any kit > 10 MB) as ≤ 9 MB parts (e.g. split -b 9m) alongside the whole-file SHA-256; 03 reassembles and verifies e7461b1b… before cloning."),
    dict(id="F-03-005", severity="Inherited HOLD (blocks G12)", owner="02 (renderer/fixture); 03 review",
         summary="VISUAL.N13 in the governance pilot: mismatch ratios 0.022606 / 0.022533 / 0.022743 / 0.022826 (light-plus, dark-plus, hc-light, hc-dark) vs 0.001 allowance; archived fixture reports aria-required-children.",
         replay="cd tools/design-governance && npm run case -- VISUAL.N13 --as-of 2026-12-02",
         closes="All four themes ≤ 0.1% under a qualified renderer and no archived ARIA finding — or the 0013 report renders N13 as HOLD (not PASS, not omitted)."),
]

PREDICTED = ("HOLD", "Given current inputs: VISUAL.N13 is open (F-03-005) and must render as HOLD; F-03-001 blocks G06 if inherited. "
             "APPROVED requires the frozen stack to close both and pass G01–G13.")
