# Executor 04 \| Integration and audit

## GUI3 Iteration 0011 · GPT Sol 6.2 · Integrator and Phase 5 auditor

Prepare a clean staging checkout now. Own the freeze history, compact review ZIP, integration receipt and the 0011 Dev evidence folder. The planner decides scope, 01 and 02 write their own patches, and 03 owns the independent verdict.

File work in [your 04 output folder](.). The [planner’s blueprint](../../gui3-execution-plan-iteration-0011-package-conformance-verify-all-r5-packages-and-off.md) names all four writers and explains which handoffs unlock the next step. Use the [v7 development router](../../../skills/01.-gui3-shared-prompt-context-v7-engineering-constitution-and-task-routing.md) and [six-phase playbook](https://docs.google.com/document/d/1aEsfCouKDkaHEaaXWAYncI-CZZ-pc_S16BaSQ8Mti80/edit) for role and phase guidance. Use the [Auditor contract](https://docs.google.com/document/d/1ImuXaC5Jl0UUXAp1LEKV0rfYkx4ED99fgKTdnNnTQlM/edit) for Phase 5\.

[Download the full dispatch packet and verified r5 input inventory](https://github.com/duongtu-codex/Gui3-UIUX-Conventions/blob/55a4765c82d532320e2c4af08d26336fa4cbbff9/archives/GUI3-Iteration-0011-Prompts.zip).

# Starting revision

Verify the [r5 Git bundle](https://github.com/duongtu-codex/Gui3-UIUX-Conventions/blob/55a4765c82d532320e2c4af08d26336fa4cbbff9/archives/GUI3-UIUX-Conventions-Repository-2026-12-01-r5.bundle) against SHA-256 e7461b1b288b17b6f9ca171fa715b7a1de8dade3a0a621f80a0253f165b72d32. Clone it, check out release/repo-2026-12-01-r5, and verify commit 6db2fa4720dd21761ae8a3631e52c732efa4282a and tree a388390d65d9bb4f3720c91554321b701d8497e8. Open the root AGENTS.md, the package instructions and config/package-catalog.json. The [working suite](https://github.com/duongtu-codex/Gui3-UIUX-Conventions/blob/55a4765c82d532320e2c4af08d26336fa4cbbff9/archives/GUI3-Latest-Standard-Working-Release-2026-12-01-r5.zip) contains the shipped tarballs, versioned Atlases and compatibility consumer. The [Developer Starter](https://github.com/duongtu-codex/Gui3-UIUX-Conventions/blob/55a4765c82d532320e2c4af08d26336fa4cbbff9/archives/GUI3-UIUX-Developer-Starter-r5.zip) contains the offline React, lint and QA example.

Use released r5 as the common base. The [0010 F2 receipt](../../0010/executor-04/0010-04-integration-receipt.md) records a Dev HOLD. Its candidate-only constitution, generated catalogs and commands have their own owner and review.

# Phases 1–2 \| Integrate only verified owner changes

Read the actual [01 outputs](../executor-01) and [02 outputs](../executor-02). For each owner obtain the patch, Git bundle and substantive handoff. Hash actual patch bytes, verify the bundle and its parent, commit and tree, list changed paths and reapply to a fresh base to reproduce the tree. Preserve both owner commits. Return overlapping or out-of-scope changes to their owner with the exact reproduction. Record the combined commit, tree and lock digest.

Run npm run packages, npm run check, npm test, npm run verify:release:test, npm run conformance:fast \-- \--base release/repo-2026-12-01-r5 and unfiltered npm run conformance:full on the combined checkout. Run applicable registry builds twice, compare both runs and tracked Git bytes, and check the positive/negative controls. Verify clean-consumer results by npm identity and both N07 profiles. Record each full failure and assign it to the checker or package owner.

# Phases 3–4 \| Freeze and send to 03

Build 0011-04-review-kit-F1.zip and smoke-test it in a fresh directory. Include an incremental Git bundle from released r5, owner patches or immutable references, lock digest, runnable commands, expected package/case counts, browser provisioning instructions and evidence locators. Verify reconstruction with the pinned r5 bundle. File 0011-04-freeze-F1.md with a direct download, bytes, SHA-256, base/parent, commit, tree, both patch hashes and exact commands/exits. Hash the uploaded download. Make 0011-04-LATEST-FREEZE.md point to that immutable receipt and notify [03](../executor-03/gui3-iteration-0011-executor-03-claude-opus-5.5-independent-static-and-browser-review.md).

Read both files in [03’s output folder](../executor-03). Match the verdict and JSON matrix to the latest download digest, commit and tree. Direct repairs back to their writer with case ID, command, actual/expected result and log. A repair produces F2 or later, fresh checks and fresh independent review. Retain each earlier kit and decision.

# Phase 5 \| Verify the reviewed stack and file the outcome

After the matching verdict and matrix arrive, audit that exact stack. Inspect the actual hosted PR and merge-queue runs. Record repo/run URL and ID, event, tested SHA/tree, command, exit or provider conclusion, and log. Label local event replays hosted=false. If the actual merge-group tree differs, record both identities, replay that stack and obtain review of the affected inputs.

Audit overrides (count, owner and age), suppressions since r5, unexplained baseline changes, dead dependencies and public exports, and physical constitution lines at the tested revision. Use the available executable audit on the pinned stack. If the candidate lacks a named 0010 command or constitution, identify the missing input, distinguish r5’s actual policy files and supply scoped equivalent evidence where available. Give every missing required hosted, native or audit row an owner and exact rerun.

File 0011-04-integration-receipt.md with the one-command developer replay, package/compatibility/held counts, 01/02 handoffs, freeze, matching verdict and matrix, hosted evidence and outstanding owners. Write the scoped decision and evidence links to [the 0011 Dev candidate](../../../../dev/repository-tooling-gui3-consistency/iteration-0011-package-conformance-dev-candidate-and-evidence) and return the receipt to the planner. Matching APPROVED and all required gates permit tooling approval for the recorded scope. Otherwise file HOLD. Product and Atlas selections stay with the release owner under the [release index](../../../../latest-standard/00.-gui3-latest-standard-release-index.md). Use the four literal handoff headings Layers Touched:, Registry Items Reused / Added:, Verification Proof: and Overrides / Gaps / Follow-ups:. For each proof give the revision, exact command, literal exit code (for example exit 1), expected and observed result, and log. For each gap give the owner and exact replay.
