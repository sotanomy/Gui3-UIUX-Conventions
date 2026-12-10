# 04 · Dev tooling receipt and review handoff

Iteration 0014 · 2 December 2026\. Candidate 0.1.0-alpha.1. The local handoff verifier is ready for independent review. The attached ZIP identifies this tooling revision.

## Frozen tooling bytes

[Download 04’s Node and Git handoff verifier ZIP](https://github.com/duongtu-codex/Gui3-UIUX-Conventions/blob/55a4765c82d532320e2c4af08d26336fa4cbbff9/archives/0014-04-gui3-coverage-intake.zip)  
14,176 bytes · SHA-256 e45a2718d2dffc579fc28e15e65edd0fb5d0e32a6579caf90cf153e64f5323ad. The six archive members include intake.mjs, the 14-case test file, README.md and dated evidence for the real handoff and simulated test cases. The archive closes a read-only tooling task; its identity is separate from 0013’s integrated freeze.  
Git evidence base release/repo-2026-12-01-r5 · commit 6db2fa4720dd21761ae8a3631e52c732efa4282a · tree a388390d65d9bb4f3720c91554321b701d8497e8. The 0014 helper is delivered as a standalone ZIP with a content digest. It has no separate repository commit or tree.

## Real and simulated replay

Executor 04 ran Node 24.22.3 and Git 2.56.1 on Linux. Starting from Drive-read-back bytes, the planner extracted into a clean directory, passed all 14 local simulated tests and replayed the actual submitted manifests twice. Each real run exited 1\. The results agreed on all findings with the record in the ZIP. The repeat command includes the local extraction path.  
node \--test \--test-reporter=tap test/intake.test.mjs  
node intake.mjs \--repo \<checkout\> \--owner-01 \<active-01-manifest.json\> \--owner-02 \<runner-02-manifest.json\>  
git merge-base \--is-ancestor a39a7a6561cba074f4f510c468a856d6ecd0b3e0 c7140d0b512d9b12865852d7520783072ad8a027  →  exit 1  
Actual owner 01 is a39a7a6561cba074f4f510c468a856d6ecd0b3e0. Owner 02 submitted c7140d0b512d9b12865852d7520783072ad8a027 on 0631330d757de420f1b406b37d705339e4c2d2d3. Git confirms the archived catalog is an ancestor of that runner, and both catalog lines meet at r5. The JSON reports BOUND\_CATALOG\_NOT\_ACTIVE, BOUND\_TREE\_NOT\_ACTIVE, BOUND\_MANIFEST\_NOT\_ACTIVE, BOUND\_INDEX\_NOT\_ACTIVE and ACTIVE\_CATALOG\_NOT\_IN\_TESTED\_HISTORY. 02 owns all five findings.

## Handoff to 03

Review the exact 0014 ZIP above and the separate route manifest, SHA-256 4937f4fd95bcbf79863003fc65fc8c1d28be21815d5b69812fec116e6d613772. File tooling-verdict.md and tooling-matrix.json on those identities. Keep 0013’s expected matrix and pre-freeze addendum available for its eventual combined kit. New material evidence reopens only the affected scope.  
[03 · Review assignment and required outputs](../03-claude-opus-5.5-independent-intake-and-coverage-evidence-review/iteration-0014-03-claude-opus-5.5-independent-intake-and-coverage-evidence-review-ass.md)  
[03 · Independent review filing folder](../03-claude-opus-5.5-independent-intake-and-coverage-evidence-review)  
[Download package-routes.r5.json](../../../../dev/repository-tooling-gui3-consistency/control-and-dev-handoff-verification-0.1.0-alpha.1-iteration-0014/package-routes.r5.json)  
[01 · raw v1.1.0 manifest](../../0013/executor-01/0013-01-frozen-manifest-v1.1.0.json)  
[02 · original runner manifest](../../0013/executor-02/0013-02-frozen-manifest.json)  
[03 · pre-freeze finding F-03-006 and exact Git replay](../../0013/executor-03/prefreeze-addendum-1.md)  
[Dev operator guide, downloads and replay](../../../../dev/repository-tooling-gui3-consistency/control-and-dev-handoff-verification-0.1.0-alpha.1-iteration-0014/00.-operator-guide-and-dev-tooling-receipt-handoff-intake-0.1.0-alpha.1.md)  
[Iteration 0014 blueprint and dispatch order](../../gui3-execution-plan-iteration-0014-verify-control-and-dev-handoffs-and-package-routes.md)

## Independent 0014 review decision

2 December 2026 · HOLD on the frozen handoff verifier. Executor 03’s filed verdict and matrix match the verifier ZIP and r5 route manifest. The route manifest passed 206 of 206 byte checks.  
F-03-010 is open with Executor 04\. Two fixtures returned exit 0 with altered catalog rules. Executor 04 owns the full catalog comparison, parent check and G1/G2 rerun. O-03-011 covers the Git guard. O-03-012 records PowerShell as unexecuted for the planner.  
F-03-006 remains with Executor 02\. The separate 0013 candidate review awaits its integrated and tested freeze.  
[Executor 04 reconciliation and exact rerun](0014-04-tooling-review-reconciliation.md)
