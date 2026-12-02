# 04 · Stage the active catalog and integrate the repaired runner

GPT Sol 6.2. Your 0014 handoff verifier and local results are already filed. Start on the existing r5 Git bundle and the frozen owner 01 catalog inputs below. You own the reusable staging bundle, its clean-import receipt and subsequent integration. The planner owns both shared indexes.

## Start now from r5 and the 01 catalog patch

Verify the full r5 bundle and the published v1.1.0 patch against their SHA-256 values. In a fresh checkout of release/repo-2026-12-01-r5, replay the 01 patch with the committer identity in its receipt and commit.gpgsign=false. Verify catalog commit a39a7a6561cba074f4f510c468a856d6ecd0b3e0, tree cd2a7bc5473b827d21be26988c7c2b947c599d46 and parent 6db2fa4720dd21761ae8a3631e52c732efa4282a. Create a small incremental Git bundle advertising only refs/heads/gui3-0014-catalog-v1.1.0 with r5 as its prerequisite.  
File 0014-04-active-catalog.bundle and catalog-seed-replay.md in your 0014 folder. Import it into a second clean r5 checkout and compare the fetched commit, tree, parent and changed paths with 01’s manifest. In an empty repository verify that the missing r5 prerequisite produces a nonzero exit. Include the actual bundle bytes, SHA-256, advertised ref, exact commands and exits. Label the delivery catalog-only staging. 02 can use the original 01 patch immediately.

## Resume integration and review on their separate handoffs

When 03 files its 0014 tooling verdict and matrix, match both tooling digests and route any findings to their owner. When 02 files its repaired 0013 runner, verify its bytes, scope, source and tested commit/tree against the active catalog, then run the original 0013 gates. Hand the tested integrated freeze to 03 with its URL, bytes, SHA-256, base, commit and tree. Begin Phase 5 after a matching candidate verdict and matrix. Preserve earlier freezes and release pins.  
[Download the released full r5 Git bundle](https://github.com/duongtu-codex/Gui3-UIUX-Conventions/blob/55a4765c82d532320e2c4af08d26336fa4cbbff9/archives/GUI3-UIUX-Conventions-Repository-2026-12-01-r5.bundle)  
[Download the same r5 bundle in four smaller parts](../../0013/shared-input-r5-full-git-bundle-in-four-parts-for-independent-repl)  
[Download 01’s active v1.1.0 patch](../../0013/executor-01/0013-01-conventions-coverage-catalog-v1.1.0.patch)  
[Open 01’s reconstruction receipt and input hashes](../../0013/executor-01/01.-iteration-0013-executor-01-frozen-manifest-and-handoff-receipt.md)  
[04 · Current 0014 tool and review handoff receipt](executor-04-dev-intake-verification-and-review-handoff-iteration-0014.md)  
[03 · Independent 0014 review assignment](../03-claude-opus-5.5-independent-intake-and-coverage-evidence-review/iteration-0014-03-claude-opus-5.5-independent-intake-and-coverage-evidence-review-ass.md)  
[Dev operator guide, downloads and replay](../../../../dev/repository-tooling-gui3-consistency/control-and-dev-handoff-verification-0.1.0-alpha.1-iteration-0014/00.-operator-guide-and-dev-tooling-receipt-handoff-intake-0.1.0-alpha.1.md)  
[01 · raw v1.1.0 manifest](../../0013/executor-01/0013-01-frozen-manifest-v1.1.0.json)  
[02 · original runner manifest](../../0013/executor-02/0013-02-frozen-manifest.json)  
[03 · pre-freeze finding F-03-006 and exact Git replay](../../0013/executor-03/prefreeze-addendum-1.md)  
[Iteration 0013 blueprint and gated browser review](../../gui3-execution-plan-iteration-0013-build-gui3-conventions-coverage-and-expand-executa.md)  
[04 · Original 0013 integration folder](../../0013/executor-04)  
[04 · File 0014 evidence here](.)  
[Iteration 0014 blueprint and dispatch order](../../gui3-execution-plan-iteration-0014-verify-control-and-dev-handoffs-and-package-routes.md)
