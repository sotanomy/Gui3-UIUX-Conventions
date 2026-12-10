# Iteration 0011 \| Package conformance and offline workbench scenarios

## Planner’s Phase 0 blueprint · 1 December 2026 · One planner and four executor slots

Give a developer one full command that shows which released GUI3 package, rule or user action failed, and how to replay it. Add a fast command for affected packages and their consumers. The candidate must demonstrate that a missing package, browser or required result prevents a passing full run.

[Download the four prompts, case inventory and baseline logs](https://github.com/duongtu-codex/Gui3-UIUX-Conventions/blob/55a4765c82d532320e2c4af08d26336fa4cbbff9/archives/GUI3-Iteration-0011-Prompts.zip). The ZIP is 31,664 bytes, SHA-256 6735498ca845da989eef4add2f7d402fe5bb6ce4c4b0740a904851f2c3bc2484.

# Four assignments and their handoffs

**01 · Gemini Carbon A · Package scenarios.** Start on r5. Own the coverage register, React fixtures and Playwright cases in conformance/scenarios/. Send stable IDs to 02 early. File the scoped patch, commit bundle and receipt for 04\. [01 assignment](0011/executor-01/gui3-iteration-0011-executor-01-gemini-carbon-a-package-scenarios-and-coverage-prompt.md) · [01 outputs](0011/executor-01)

**02 · Gemini Carbon B · Conformance runner.** Start alongside 01 using a small harness fixture. Own tools/conformance/, root scripts, tooling locks, hooks and CI integration. Deliver the fast/full commands, developer instructions, machine-readable report and failing/restored controls to 04\. [02 assignment](0011/executor-02/gui3-iteration-0011-executor-02-gemini-carbon-b-conformance-runner-and-ci-prompt.md) · [02 outputs](0011/executor-02)

**03 · Claude Opus 5.5 · Independent review.** Prepare an independent expectation from released inputs now. After 04 freezes the combination, replay the full suite and packed browser flows in Chromium and Firefox. Return a verdict and JSON matrix naming the same archive digest, commit and tree. [03 assignment](0011/executor-03/gui3-iteration-0011-executor-03-claude-opus-5.5-independent-static-and-browser-review.md) · [03 outputs](0011/executor-03)

**04 · GPT Sol 6.2 · Integration and audit.** Prepare staging now. Verify 01 and 02’s Git objects and patch bytes, integrate their scoped work and give 03 a compact, tested freeze. After the matching independent return, inspect hosted runs and audit the tested stack. Return the Dev receipt to the planner. [04 assignment](0011/executor-04/gui3-iteration-0011-executor-04-gpt-sol-6.2-integration-and-audit-prompt.md) · [04 outputs](0011/executor-04)

The planner owns scope and consolidation outside the four slots. Continue any actionable 0010 repair or review in its existing slot and folder. Use separate 0011 worktrees during handoff waits. Each shared write target has one owner. [Iteration workspace](0011) · [0011 Dev candidate and evidence](../../dev/repository-tooling-gui3-consistency/iteration-0011-package-conformance-dev-candidate-and-evidence)

# Frozen input and work already checked

Clone the [full r5 Git bundle](https://github.com/duongtu-codex/Gui3-UIUX-Conventions/blob/55a4765c82d532320e2c4af08d26336fa4cbbff9/archives/GUI3-UIUX-Conventions-Repository-2026-12-01-r5.bundle) (22,312,256 bytes, SHA-256 e7461b1b288b17b6f9ca171fa715b7a1de8dade3a0a621f80a0253f165b72d32). Check out release/repo-2026-12-01-r5, commit 6db2fa4720dd21761ae8a3631e52c732efa4282a, tree a388390d65d9bb4f3720c91554321b701d8497e8. r5 provides the root and package AGENTS.md files. Use the [v7 router](../skills/01.-gui3-shared-prompt-context-v7-engineering-constitution-and-task-routing.md) and [six-phase playbook](https://docs.google.com/document/d/1aEsfCouKDkaHEaaXWAYncI-CZZ-pc_S16BaSQ8Mti80/edit) for task routing. The packet pins the planning source revisions and r5 policy-file hash in phase0/r5-inputs.json. [Reference constitution](https://docs.google.com/document/d/1niHlATQv3oqfnPUX5L9mYAnOGOHdABRdXEQFKsOWPJY/edit)

The [working r5 ZIP](https://github.com/duongtu-codex/Gui3-UIUX-Conventions/blob/55a4765c82d532320e2c4af08d26336fa4cbbff9/archives/GUI3-Latest-Standard-Working-Release-2026-12-01-r5.zip) contains 13 selected npm packages and 13 dedicated offline Atlas entries. During planning, their actual tarball identities, archive digests and HTML digests matched the release manifest. The separately checked Containers alpha.3 compatibility tarball serves shared Charts, Tree, Table and Forms. Standalone N07 uses alpha.5. Five packages have formal pins. Held N12 Patterns alpha.1 has its own record and owner. [Distribution register](../00.-gui3-package-reconciliation-dev-and-latest-standard.xlsx) · [Release index](../../latest-standard/00.-gui3-latest-standard-release-index.md) · [N12 decision](0004/executor-03/masterdetail-decision.md)

A clean Linux checkout passed npm run packages, npm run check, npm test (5 tests) and npm run verify:release:test (12 tests). Node 24.22.3, npm 11.19.1. The [Developer Starter](https://github.com/duongtu-codex/Gui3-UIUX-Conventions/blob/55a4765c82d532320e2c4af08d26336fa4cbbff9/archives/GUI3-UIUX-Developer-Starter-r5.zip) passed the offline strict-peer install and npm run check. These results establish the released baseline. The 0011 implementation and browser results are pending.

Iteration 0010 F2 remains on HOLD at commit 9211088feec272a5383b0157c2b2ba9f5d6deee8. Its latest filed reviewer pair covers F1. F2’s package-guide repair passed local controls and still needs matching review and Phase 5\. 0011 starts on released r5. A later change of base requires a planner decision, a new freeze and fresh evidence. [0010 receipt](0010/executor-04/0010-04-integration-receipt.md)

# Acceptance from the developer’s workstation to the merge queue

**Phases 0–2 · Inventory and local checks.** Derive the expected population from the catalog and packed manifests. Bind a stable case to each selected package, including a real command or consumer for tooling/foundations. Verify archive hashes, public exports, strict peers, affected consumers and applicable registry generation twice with clean Git drift. Run failing controls and their restored counterparts. Freeze expected exclusions before review.

**Phase 3 · Clean checkout.** Run npm run conformance:fast \-- \--base release/repo-2026-12-01-r5 and unfiltered npm run conformance:full. These are 0011 deliverables. Full mode on a clean diff must account for all 13 packages plus the compatibility profile. Missing/stale/duplicate cases, failed gates, skipped required profiles or unavailable required tools must result in a nonzero exit. Each result names its package, case, expected/actual observation, command, exit, evidence and next owner.

**Phase 4 · Real browsers.** Reuse Playwright and @gui3/qa/browser with axe-core on the actual packed offline entry points. Exercise N07 remembered selection and Escape focus return, Tree-to-Forms draft/error focus and Table-to-Chart keyboard readout on ID 0\. Check async state transitions, compact geometry, designated themes and keyboard/focus behavior. Test Chromium and Firefox. Use Storybook only for a justified isolated state without a reachable Atlas fixture. Attribute each visual baseline to the reviewed browser/profile. Record native Code-OSS, assistive technology and physical-display claims against their actual environment. [Released UI standard](../../latest-standard/gui3-plans-specs/gui3-development-standard-rule-ownership-routed-checks-and-handoff.md) · [Package quality plan](../../latest-standard/gui3-plans-specs/05.-gui3-package-approval-quality-plan-working-builds-evidence-and-package-decisions.md)

**Phase 5 · Audited decision.** 04 checks the matching freeze, the actual hosted PR/merge-group event and the tested SHA. Record run URL, command, exit/conclusion and log. Mark local replays explicitly. Audit overrides, age and owner, new suppressions, dependency/export debt and applicable physical constitution lines. Give a separate result for checker correctness and package conformance. For each required failure file HOLD, owner and exact rerun. Matching APPROVED plus every required gate passing permits a scoped tooling decision in Dev. Product release and Atlas selection remain separate release decisions.

# Filing and readback

01 and 02 file only in their assigned folders. 04 is the sole writer to the 0011 Dev evidence folder and freeze pointer. 03 returns both review files in its own folder. A repair goes back to its author. Preserve prior freezes and require the new digest on both review files. The planner verifies the final receipt against the linked outputs and records closure.

Use [Control](..) for assignments, the [Dev index](../../dev/00.-gui3-dev-package-and-atlas-index.md) for candidates, the [reference catalog](../../ideas/refs/00.-gui3-ui-ux-reference-apps-master-catalog-refs-apps-convention.md) for precedents and [Latest Standard](../../latest-standard) for released selections.
