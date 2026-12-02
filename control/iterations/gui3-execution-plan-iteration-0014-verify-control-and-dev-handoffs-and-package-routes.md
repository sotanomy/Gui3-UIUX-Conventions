# Verify Control and Dev handoffs and package routes

GUI3 · Iteration 0014 · Planner blueprint and dispatch · 2 December 2026

## Outcome and current decision

Give package owners a reliable route from a GUI3 convention to its Dev installer, its dedicated Atlas and its tests. Give the integrator an executable answer when a runner refers to the wrong catalog. This work extends GOV-COV-001, the r5 release catalog, the reconciliation register and the existing 0013 handoff formats.  
Dev tooling is ready for independent review. On the published owner inputs, 04 reproduced F-03-006. Owner 02 must rebuild the runner on the final 01 catalog. Full 0013 integration, its independent verdict and its post-verdict hosted audit remain pending.  
[Dev operator guide, downloads and replay](../../dev/repository-tooling-gui3-consistency/control-and-dev-handoff-verification-0.1.0-alpha.1-iteration-0014/00.-operator-guide-and-dev-tooling-receipt-handoff-intake-0.1.0-alpha.1.md)  
[Read the 04 filing and 03 review handoff](0014/04-gpt-sol-6.2-git-intake-dev-toolkit-and-integration/executor-04-dev-intake-verification-and-review-handoff-iteration-0014.md)  
[Copy the four executor prompts](0014/GUI3-Iteration-0014-Four-Executor-Prompts.md)

## Start all four sessions together

01 uses the filed r5 routes, convention delta and active catalog to deliver route-delta.json and replay.md. At the same time, 02 repairs its runner on the already frozen v1.1.0 catalog, runs the required browser and contract tests and files the replacement in its 0013 folder. Each has the inputs it needs today.  
03 reviews the already published 0014 verifier ZIP and route manifest and files tooling-verdict.md plus tooling-matrix.json. In parallel, 04 uses the released r5 bundle and the filed 01 patch to deliver a small Git bundle containing the active catalog and a clean-import receipt. 02 can start directly from the published 01 patch. All four slots write to their own folders.  
04 already filed the 0014 verifier and its local results. The new catalog bundle is staging support. For 0013, 02’s matching repaired runner unlocks integration by 04\. Only 04’s tested integrated freeze unlocks 03’s full candidate review. The matching verdict and matrix unlock the post-verdict audit. The planner owns the Control and Dev index edits.  
[01 · Gemini Carbon A · Reconcile routes and convention changes](0014/01-gemini-carbon-a-package-routes-and-changes-in-convention-covera/iteration-0014-01-gemini-carbon-a-package-routes-and-changes-in-convention-coverage-a.md)  
[02 · Gemini Carbon B · Repair 0013 runner and replay the binding](0014/02-gemini-carbon-b-runner-repair-and-binding-replay/iteration-0014-02-gemini-carbon-b-runner-repair-and-binding-replay-assignment.md)  
[03 · Claude Opus 5.5 · Review the frozen 0014 tool](0014/03-claude-opus-5.5-independent-intake-and-coverage-evidence-review/iteration-0014-03-claude-opus-5.5-independent-intake-and-coverage-evidence-review-ass.md)  
[04 · GPT Sol 6.2 · Intake, integration and receipt](0014/04-gpt-sol-6.2-git-intake-dev-toolkit-and-integration/iteration-0014-04-gpt-sol-6.2-git-intake-dev-toolkit-and-integration-assignment.md)  
[Open the four executor filing folders](0014)

## Evidence already available

All 13 npm tarballs were downloaded from their registered Dev file IDs. Embedded package.json names and versions matched the selected r5 catalog. The 13 dedicated Atlas files matched the registered Dev hashes and release ZIP members as well. The release contained 105 unique paths. The route verification passed 57 checks against the original ZIP and 26 Dev files. The substituted and missing Charts Atlas controls each returned exit 1\.  
04’s verifier passed 14 local synthetic tests on Linux. Its positive handoff is simulated. Against the real 0013 manifests and Git history, the recorded runner returned exit 1\. Its own catalog commit, tree, manifest SHA-256 and index SHA-256 all differ from active v1.1.0, which is also missing from its ancestry.  
[Download package-routes.r5.json](../../dev/repository-tooling-gui3-consistency/control-and-dev-handoff-verification-0.1.0-alpha.1-iteration-0014/package-routes.r5.json)  
[Download verify-package-routes.py](../../dev/repository-tooling-gui3-consistency/control-and-dev-handoff-verification-0.1.0-alpha.1-iteration-0014/verify-package-routes.py)  
[Open the four route replay results](../../dev/repository-tooling-gui3-consistency/control-and-dev-handoff-verification-0.1.0-alpha.1-iteration-0014/package-route-replay.r5.json)  
[Download 04’s Node and Git handoff verifier ZIP](https://github.com/duongtu-codex/Gui3-UIUX-Conventions/blob/55a4765c82d532320e2c4af08d26336fa4cbbff9/archives/0014-04-gui3-coverage-intake.zip)  
[01 · active 0013 catalog and replay receipt](0013/executor-01/01.-iteration-0013-executor-01-frozen-manifest-and-handoff-receipt.md)  
[02 · original runner manifest](0013/executor-02/0013-02-frozen-manifest.json)  
[03 · pre-freeze finding F-03-006 and exact Git replay](0013/executor-03/prefreeze-addendum-1.md)

## Incremental coverage rule and acceptance

Every added, changed or retired convention requires a GOV-COV-001 delta keyed by stable rule ID, affected consumers, case IDs, expected outcomes and source revision. Include the owner and rerun command. 01 files the mapping, 02 runs the affected controls on the candidate, 04 also runs the required full freeze gates, and 03 independently attributes its verdict to the same frozen bytes. A missing required mapping or browser, an unresolved required accessibility or visual result, or a stale verdict keeps the candidate on HOLD.  
For 0014 record the independent tooling verdict and matrix against both tool and route digests. For 0013, preserve existing product and Container Atlas pins. Any change to those pins requires its own scoped release decision. Local checks and fixtures carry their actual environments. Record hosted evidence against the tested commit and event.  
[Control reconciliation register · Distribution and Demo Atlases](../00.-gui3-package-reconciliation-dev-and-latest-standard.xlsx)  
[Iteration 0013 blueprint and gated browser review](gui3-execution-plan-iteration-0013-build-gui3-conventions-coverage-and-expand-executa.md)  
[Control entry point](../00-start-here-what-may-enter-gui3-latest-standard.md)  
[Dev package and Atlas index](../../dev/00.-gui3-dev-package-and-atlas-index.md)
