# Iteration 0012 \| Qualify GUI3 design-system governance

## Entry and scope

The planner owns decisions. Four executors own scoped implementation, independent review and filing. This is a follow-on to the active 0011 assignments. The alpha is independently runnable on r5 in tools/design-governance/. Begin read-only inventory and pilot replay now. Integrating shared 0011 runner or case work requires its immutable handoff. [0011 assignments](gui3-execution-plan-iteration-0011-package-conformance-verify-all-r5-packages-and-off.md) · [Dev candidate](../../dev/repository-tooling-gui3-consistency/design-system-governance-0.1.0-alpha.1-runnable-pilot) · [Latest developer standard](../../latest-standard/gui3-plans-specs/gui3-development-standard-rule-ownership-routed-checks-and-handoff.md)

## Phase 0 \| Pin the starting material

04 verifies r5, kit byte count and SHA-256, Git commit and tree, locked package inputs, native and browser profiles and the independent expected case list. Record observed scope for each package. 01 pairs the affected end-user action or interface contract with its stable rule ID.

## Phase 1 \| Put policy and scenario changes under review

01 extends DTCG aliases, package coverage and the JSON policy/scenario language. Submit expected output and one deliberately broken fixture per rule. 02 reuses the released JS/TS tooling and adds a small adapter only when an existing check cannot produce the required observation. 01 and 02 can author separate scopes in parallel.  
Apply [GOV-COV-001](../../latest-standard/gui3-plans-specs/gui3-development-standard-rule-ownership-routed-checks-and-handoff.md) to each owner handoff. 01 compares the previous and proposed rule and case registers. 02 runs the changed cases and their deliberate faults. 03 reviews the affected behavior and any retirement. 04 files the difference and the full required result on the candidate before a tooling decision. Use the [Dev coverage checker](../../dev/repository-tooling-gui3-consistency/incremental-convention-coverage-dev-checker-0.1.0-alpha.1) for inventory comparison and case routing.

## Phase 2 \| Exercise real consumers

02 runs the static profile and an installed offline consumer. 03 independently exercises the approved wireframe or design intent and the affected keyboard, focus, pointer, narrow layout, theme and accessibility behavior after freeze. Extend N07 nested navigation, N10 table selection to chart dialog and N11 Charts bridge next. Native auxiliary-window focus and screen-reader announcements are separate human/host trials.

## Phase 3 \| Freeze and independently replay

04 hashes the patch bytes, checks ownership, parent, commit, tree and paths, runs all gates from two clean checkouts with the same as-of day and hands a compact kit to 03\. 03 returns a human verdict, verdict.json, matrix.json and their original logs against that exact kit and revision. A missing or duplicate case, stale digest, empty evidence, unapproved baseline, or changed tree keeps the decision on HOLD.

## Phase 4 \| Qualify hosted enforcement

02 proposes the immutable workflow and stable job. 04 checks the live provider and branch ruleset for both pull\_request and merge\_group in the intended repo. Record observed head SHA and tree, event, run ID and attempt, tested navigation/command, conclusion, exit, artifact and log. A queue-generated SHA must share the reviewed tree and have verified ancestry. If integration changes the tree, freeze it again for 03\.

## Phase 5 \| Audit and decide

After 03 files its matching decision, 04 runs the existing npm run audit:debt \-- \--json when present on the accepted stack. Verify override count with owner, age and expiry, suppression drift, dead files/dependencies/exports and the physical line count of the root Constitution. Retain commands, raw logs and exact SHA. The pilot’s small Knip fixture and simulated negative controls are identified individually. The planner records a tooling decision in the blueprint, Dev index and Latest developer workflow only after the applicable gates. Keep product releases, the standalone Container Atlas and compatibility copies at their release decisions.

## Work orders and outputs

01 · Gemini Carbon A — package inventory, rule and DTCG owners, successful and failing case data. [Executor 01 output and prompt](0012/executor-01)  
02 · Gemini Carbon B — runtime adapters, browser replay, renderer investigation, workflow proposal and scoped change. [Executor 02 output and prompt](0012/executor-02)  
03 · Claude Opus 5.5 — independent matrix, logs, native/human outcomes, four-baseline decision and verdict. [Executor 03 output and prompt](0012/executor-03)  
04 · GPT Sol 6.2 — commit/kit freeze, hosted qualification, Phase 5 and integration receipt. [Executor 04 output and prompt](0012/executor-04)

## First qualification issue

03 owns the visual-baseline decision and 02 owns the renderer and archived fixture investigation. Replay npm run case \-- VISUAL.N13 \--as-of 2026-12-02. Review all four original PNGs, local captures, engine strings and archived ARIA finding before expanding enforcement. [Operator findings](../../dev/repository-tooling-gui3-consistency/design-system-governance-0.1.0-alpha.1-runnable-pilot/gui3-design-system-governance-0.1.0-alpha.1-operator-guide-and-verification.md) · [Architecture and experiments](../../ideas/refs/design-system-governance-tools-policy-languages-and-evidence/gui3-design-system-governance-six-layers-reuse-decisions-and-experiments.md)
