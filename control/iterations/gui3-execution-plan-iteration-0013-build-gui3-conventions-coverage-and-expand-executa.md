# Build gui3-conventions-coverage

## Iteration 0013 • Planner blueprint • 2 December 2026

Current dispatch after reviewer addendum 1, 2 December 2026\. 01 delivered catalog v1.1.0 (a39a7a65). 02 delivered runner c7140d0b on the superseded v1.0.0 catalog (0631330d). 02 owns repair F-03-006. 03 has completed pre-freeze work and closed the r5 download issue. 04 still owes the first integrated kit. The independent candidate verdict is pending.  
[02 assignment with the current repair](0013/executor-02/00.-iteration-0013-executor-02-assignment-and-handoff.md)  
[03 addendum 1 with the exact ancestry replay](0013/executor-03/prefreeze-addendum-1.md)  
[Copy the four executor prompts](0013/GUI3-Iteration-0013-Four-Executor-Prompts.md)  
[Latest Standard coverage folder and operator guide](../../latest-standard/gui3-conventions-coverage/00.-gui3-conventions-coverage-run-the-tests-and-develop-new-cases.md)  
[Download the r5 reference tests](https://github.com/duongtu-codex/Gui3-UIUX-Conventions/blob/55a4765c82d532320e2c4af08d26336fa4cbbff9/archives/GUI3-Conventions-Coverage-r5-Reference-Tests.zip)  
Reference kit SHA-256 2bb1f687b3495205bc041f20f4689f7b23026c52a2feed6b6ae70089555666ae • 3,563,152 bytes. A clean extraction passed 56 Node cases, seven distinct Container Atlas journeys in two engines, and four scoped axe scans. The separate 17-case incremental replay passed. The six-layer pilot still has a VISUAL.N13 HOLD.

## Planner reference evidence

The four changed Latest Standard entries were mapped by stable identity. The complete mapping returned MAPPED, exit 0\. Omitting the new guide returned HOLD, exit 1\. Changing one byte in the extracted reference also failed the integrity check. Replay commands, JSON and scope are in the attached evidence.  
[Download reference results and GOV-COV-001 delta](https://github.com/duongtu-codex/Gui3-UIUX-Conventions/blob/55a4765c82d532320e2c4af08d26336fa4cbbff9/archives/GUI3-Iteration-0013-Reference-Replay-Evidence.zip)

## Current owner and next handoff

02 is the active repair owner. Its runner changes apply cleanly to v1.1.0 in a read-only applicability test. The planner independently reproduced the submitted ancestry mismatch in a clean clone: git merge-base \--is-ancestor a39a7a6561cba074f4f510c468a856d6ecd0b3e0 c7140d0b512d9b12865852d7520783072ad8a027 returned 1\. The same check against catalog v1.0.0 returned 0\. 02 must publish a replacement whose actual source and fresh test results match 01’s active catalog.

## Dispatch order and required handoffs

1\. 01 publishes the interface in its output folder. Include the versioned schema, stable case and finding IDs, one real passing/faulty pair with expected outcomes, and a downloadable Git ref or patch with its commit and SHA-256. 02 can now bind the runner while 01 finishes the inventory. A complete catalog can satisfy this first handoff as well.  
2\. 01 freezes the complete catalog and fixtures. Identify all 13 package pairs, at least 12 UI journeys, the catalog commit, tree and manifest or patch SHA-256. 02 exercises that revision against packed inputs and files its scoped runner patch and replay receipt naming the exact catalog it consumed. 01 can release the catalog using schema and fixture validation independently of 02’s runner.  
3\. 04 integrates when both final owner handoffs exist and 02’s receipt matches 01’s final catalog. Verify the actual bytes, Git parents, trees and paths. Apply the catalog first and then the runner according to recorded ancestry. Run pre-review gates on the assembled revision, smoke-test a clean extraction and publish the kit URL, commit, tree, bytes and SHA-256 for 03\.  
4\. 04 owns the review notification. Once the integrated kit passes its pre-review gates and clean-extraction smoke test, put a single handoff in the shared assignment for 03 with the kit URL, byte count, SHA-256, base, commit and tree. 03 is parked until that new identity arrives. Its existing baseline checks, expected matrix and addendum are complete. 03 then independently verifies that freeze and files verdict.md and matrix.json on the same identity.  
5\. 04 resumes on the matching verdict and matrix. Run Phase 5 after the verdict, check the actual hosted event and tested SHA, run the debt audit, then file the planner receipt. A review HOLD stays open through diagnostics. Promotion requires APPROVED and every required gate.  
If a handoff is absent, identify the owner and missing artifact and continue work with released inputs. An interface change requires 02 to reconcile and replay affected cases. A changed final catalog requires a fresh 02 receipt. A change to reviewed kit bytes or Git revision requires a new 04 freeze and a new 03 verdict/matrix. Preserve previous evidence.  
F-03-004 is closed for 03\. It verified all four r5 parts, the reassembled SHA-256 and the tag commit/tree. 04 must also make its eventual integrated 0013 kit retrievable in 03’s environment, using the whole-kit digest and appropriately sized parts if needed.  
[Pre-freeze expected matrix filed by 03](0013/executor-03/expected-matrix.pre-freeze.md)  
[r5 full Git bundle in four individually downloadable parts](0013/shared-input-r5-full-git-bundle-in-four-parts-for-independent-repl)  
[r5 working release with packed package Atlases](https://github.com/duongtu-codex/Gui3-UIUX-Conventions/blob/55a4765c82d532320e2c4af08d26336fa4cbbff9/archives/GUI3-Latest-Standard-Working-Release-2026-12-01-r5.zip)  
[0010 integration receipt for the developer gate provider](0010/executor-04/0010-04-integration-receipt.md)

## Minimum case inventory

Discover the 13 selected r5 package identities from config/package-catalog.json. Require at least one passing and one deliberate-fault contract case per selected identity, at least 26 cases today. Give each pair an expected assertion and finding ID. Track all five formal pins, standalone Containers alpha.5, the recorded host compatibility copy alpha.3, and the distinct Charts bridge relationship. Use the package version and recorded host receipt for dependency selection. An isolated standalone alpha.5 change selects the standalone Containers cases. A change to the packed alpha.3 compatibility copy also selects Charts, Tree, Table and Forms. Use the full profile and give the reason when an edge cannot be resolved.  
Require at least 12 distinct UI journeys across six surfaces, two per surface, each replayed in both Chromium and Firefox. The numerator counts unique case IDs once. Browser/OS/theme/viewport executions are additional dimensions. Report eligible and executed counts, PASS, FAIL, HOLD, SKIP and explicit manual-only requirements by package and layer. A skipped required profile blocks acceptance.  
N06 Primitives • Operate a combobox entirely from the keyboard, including Escape. Open and dismiss a popover and observe the exact element receiving focus.  
N07 Containers • Restore the selected nested Activity Bar view on return to Workspace. Operate the split sash using the keyboard and verify toolbar behavior at a released breakpoint and at 320 pixels.  
N08 Tree • Collapse an active subtree and inspect focus and retained selection including ID zero. Filter and clear a tree, checking that user expansion and projected sibling order survive.  
N09 Forms • Use a published invalid-input flow and verify the message and focus following repair. Exercise the published draft/reset or cancel behavior and assert the resulting visible value.  
N10 Table • Exercise sorting or filtering on the table’s supported ID/value types including zero. Exercise a multi-row action and its selection outcome. If the published packed host offers a chart dialog, assert return to the opener.  
N11 Charts • Verify a supported data-boundary or gap against the actual rendered example. Exercise the real bridge or accessible data view in its packed host, preserving its distinct npm identity.  
Select supported interactions from the owning contracts and Atlas. If an example is unavailable, record the exact version and replace the example with another documented observable behavior for that surface. File missing required product behavior as a gap with a named owner.

## How coverage grows with a new convention

Implement GOV-COV-001 using the existing incremental checker. Compare previous and proposed Git and Drive snapshots, including new nested files, and compare old and new registers. Map affected rule IDs, checks, observed facts and downstream consumers. Exercise an unchanged input, a transitive consumer, an unrelated package, unknown scope, a missing mapping and retirement of one assertion under an unchanged case ID. Use a full run for unknown impact. Record the prior evidence and an explicit retirement decision.  
Use versioned JSON and its existing JSON Schema for policy. Use the existing role/name scenario DSL and its adapter for browser actions. Add a new operation only with schema validation and pass/fault tests. Keep product-facing Playwright scenarios on React/TSX packed consumers and their individual Atlas examples. A static inventory or screenshots alone cannot satisfy interaction or focus checks.

## Evidence and decision

Contract output identifies the stable rule, package, case, expected and observed outcome, and finding. Every gate receipt records the candidate and input hashes, command, environment, event, exit and artifact. A deliberate fault must reach its intended finding. 03 can issue its independent review verdict before the post-verdict audit. 04 matches both reviewer files to the freeze and supplies the hosted and debt results for the tooling decision.  
During 04’s initial staging, compare required commands with the checked-out package manifests and locate any accepted prerequisite by ref and digest. Released r5 exposes packages, check, test, package, verify:release and verify:release:test. Registry, handoff, verify:all, verify:fast, verify:ui and audit:debt require their owning tooling. Record a missing provider against the affected gate with owner and exact next replay. Continue unrelated work. A failed required review or final gate keeps the tooling decision on HOLD. Preserve product and Container Atlas pins.  
[Executor 01 • Gemini Carbon A • Rule and case catalog • full assignment](0013/executor-01/00.-iteration-0013-executor-01-assignment-and-handoff.md)  
[01 output and handoff](0013/executor-01)  
[Executor 02 • Gemini Carbon B • Runner and packed UI tests • full assignment](0013/executor-02/00.-iteration-0013-executor-02-assignment-and-handoff.md)  
[02 output and handoff](0013/executor-02)  
[Executor 03 • Claude Opus 5.5 • Independent QA • full assignment](0013/executor-03/00.-iteration-0013-executor-03-assignment-and-handoff.md)  
[03 output and handoff](0013/executor-03)  
[Executor 04 • GPT Sol 6.2 • Integration, hosted gates and receipt • full assignment](0013/executor-04/00.-iteration-0013-executor-04-assignment-and-handoff.md)  
[04 output and handoff](0013/executor-04)

## Inputs and working boundary

Use the assigned slot as an executor. The planner coordinates the four handoffs. Continue Iteration 0013 in its own Dev workspace. Preserve 0010 freezes and 0011/0012 ownership and evidence. Work against the r5 selected package catalog and the immutable inputs below. Where a prior Dev feature is needed, identify its exact digest and decision.  
[Latest Standard coverage folder](../../latest-standard/gui3-conventions-coverage)  
[GOV-COV-001 • incremental coverage rule](../../latest-standard/gui3-plans-specs/gui3-development-standard-rule-ownership-routed-checks-and-handoff.md)  
[r5 repository full Git bundle](https://github.com/duongtu-codex/Gui3-UIUX-Conventions/blob/55a4765c82d532320e2c4af08d26336fa4cbbff9/archives/GUI3-UIUX-Conventions-Repository-2026-12-01-r5.bundle)  
Full bundle SHA-256 e7461b1b288b17b6f9ca171fa715b7a1de8dade3a0a621f80a0253f165b72d32. Tag release/repo-2026-12-01-r5. Commit 6db2fa4720dd21761ae8a3631e52c732efa4282a. Tree a388390d65d9bb4f3720c91554321b701d8497e8.  
[Incremental coverage checker • 17 regression tests](https://github.com/duongtu-codex/Gui3-UIUX-Conventions/blob/55a4765c82d532320e2c4af08d26336fa4cbbff9/archives/GUI3-Incremental-Coverage-0.1.0-alpha.1.zip)  
ZIP SHA-256 d3d18387931742563e846724951b50cd72ccfa4d9914f933d60ed4838e313da5. Run node replay.mjs at the extracted kit root.  
[Six-layer governance pilot • existing schemas and adapters](https://github.com/duongtu-codex/Gui3-UIUX-Conventions/blob/55a4765c82d532320e2c4af08d26336fa4cbbff9/archives/GUI3-Design-Governance-0.1.0-alpha.1.zip)  
ZIP SHA-256 1de3af5ae115a5df02eee869c42170e5e564d3e855e99d19034fdc2f619e406d. Inspect policy/scenarios.json, controls, profiles, package bindings and the Playwright adapter. The pilot has an open VISUAL.N13 finding.  
[Iteration 0011 • conformance](gui3-execution-plan-iteration-0011-package-conformance-verify-all-r5-packages-and-off.md)  
[Iteration 0012 • governance qualification](gui3-execution-plan-iteration-0012-design-system-governance-qualify-the-six-layer-pip.md)  
[Scoped Dev candidate and evidence](../../dev/repository-tooling-gui3-consistency/gui3-conventions-coverage/0.1.0-alpha.1-iteration-0013-coverage-development)  
[Four executor folders](0013)
