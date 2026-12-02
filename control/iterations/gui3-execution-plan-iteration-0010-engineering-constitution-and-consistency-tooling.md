# Iteration 0010 · Engineering constitution and consistency tooling

## Control execution plan · 1 December 2026 · One coordinating planner and four executors

Use this plan to dispatch four external sessions. Start with the two implementation prompts. The review and integration prompts each include work that can start on the seed and identify the exact input needed for a final decision.

# Four executor prompts

[four prompts, Phase 0 blueprint and Rule ID map](https://github.com/duongtu-codex/Gui3-UIUX-Conventions/blob/55a4765c82d532320e2c4af08d26336fa4cbbff9/archives/GUI3-Iteration-0010-Prompts.zip)  
[Executor 01 · Gemini Carbon A · Rule ownership and routing](0010/executor-01/gui3-iteration-0010-executor-01-gemini-carbon-a-rule-ownership-and-routing-prompt.md)  
[Executor 02 · Gemini Carbon B · Consistency tooling and CI](0010/executor-02/gui3-iteration-0010-executor-02-gemini-carbon-b-consistency-tooling-and-ci-prompt.md)  
[Executor 03 · Claude Opus 5.5 · Independent verification](0010/executor-03/gui3-iteration-0010-executor-03-claude-opus-5.5-independent-verification-prompt.md)  
[Executor 04 · GPT Sol 6.2 · Integration, audit and filing](0010/executor-04/gui3-iteration-0010-executor-04-gpt-sol-6.2-integration-audit-and-filing-prompt.md)  
[iteration workspace](0010)

# Iteration 0010 · Phase 0 blueprint

## Owner and dispatch

Codex in the coordinating conversation owns planning, scope changes and consolidation. Phase 0 is complete. The four external sessions execute the assignments below. 01 and 02 start together on identical input. 03 can run seed preflight immediately. 04 can prepare staging immediately.

## Verified input

The Git seed is 023b086b73915784f7160205d923cc9ef05447c9 (tree 3cd935547569b4db6481e92ef547ae9d613b7c38). Its parent release/repo-2026-12-01-r5 resolves to 6db2fa4720dd21761ae8a3631e52c732efa4282a. On 1 December 2026 the planner reran npm run verify:all \-- \--base release/repo-2026-12-01-r5 in the clean Linux checkout with Node 24.22.3 and npm 11.19.1. Exit 0, with 34 consistency/repository tests and 12 release-checker tests. This measures the seed.  
The seed has a 45-line constitution, 18 canonical GUI3 Rule IDs, five domain playbooks and three generated registries. Its role router contains Builder and Reviewer. The reference starter has 28 IDs. Use reference/gui3-reference-map.md in the prompt ZIP to resolve the mappings. GUI3 OUT-02 owns the handoff and GUI3 OUT-04 owns registry generation.

## Operating authority

Apply the six ranks in order: safety and security invariants, executable gates and code contracts, explicit task, role or handoff behavior, scoped domain playbook, then root defaults. Use the reference’s Phase 0–5 delivery process. The master map’s L0–L5 scale describes maturity. Preserve one definition per Rule ID. Direct same-rank conflicts, scope changes and proposed new policies to the coordinating planner through the constitution’s CONFLICT or GAP format.

## Fixed work and acceptance cases

1\. Executor 01 implements rule ownership and routes in AGENTS.md, CLAUDE.md, GEMINI.md, .agent/CONSTITUTION.md, .agent/INDEX.md, .agent/rules/, .agent/roles/ and applicable package AGENTS.md files. Add the missing Planner and Auditor routes. Keep the entrypoints short and all five playbooks additive. Prove the N07 lookup from the entrypoint and report the one canonical owner of each adopted rule.  
2\. Executor 02 implements gates in tools/consistency/, root package scripts, Git hooks and CI configuration. Generate .agent/generated/ from its package sources. Keep the existing gate entrypoints working. Demonstrate 149 lines passing and 150 failing with both final-newline variants, duplicate definitions failing while repeated references pass, stale catalogs and missing paths/commands failing, and empty versus substantive handoff fields. Record a positive control for each failure.  
3\. N07 is the cross-package example. Reuse NestedActivityBar from @gui3/containers, packages/gui3-containers/src/NestedActivityBar.tsx and src/nested-activity-state.ts. Follow COMPONENTS.md, UI\_TOKENS.md and MECHANISMS.md through .agent/INDEX.md. Use focus-ring / \--gui3-focus-ring. The seed’s commands ui.inspect and engine.execute belong to packages/gui3-qa/src/host.ts. Record native shortcut registration and the repo-wide wire schema as gaps if the assigned work would require them.  
4\. Browser evidence uses the vertical outer group rail and the horizontal inner view bar in development/gui3-containers/nested-activity-atlas/src/NestedActivityRecipe.tsx. Check per-group selection by returning to Workspace/Search from Analysis. Verify keyboard focus by opening “Choose Workspace view”, pressing Escape and checking that focus returns to the opener. Cover loading, empty, recoverable error and retry, stale and populated separately in an async fixture. Record browser version, actual outcomes, accessibility findings and visual evidence on the frozen build.  
5\. Executor 04 integrates the actual 01 and 02 patch receipts into one staging revision, runs the aggregate gate and freezes a small runnable kit with its commit, tree and SHA-256. Executor 03 issues the independent verdict on that exact kit. Repairs return to the owner, then 04 freezes again and 03 retests the changed candidate.  
6\. Executor 04 checks the exact review and merge-queue inputs, registry drift, overrides/suppressions, dependency or export debt and constitution size. Record local versus hosted evidence. On complete evidence, file the tooling decision and links in Control, Dev and the Latest workflow and return the integration receipt to the coordinating planner. On an open required gate, record HOLD with the owner and specific replay. Product release or Atlas changes require their own selection decision.

# Input downloads and replay

[seed Review Kit, 1.34 MB](https://github.com/duongtu-codex/Gui3-UIUX-Conventions/blob/55a4765c82d532320e2c4af08d26336fa4cbbff9/archives/GUI3-Consistency-0010-Review-Kit.zip) · 1,339,155 bytes · SHA-256 628277aa5591b6f4291b82a19215b5e87f880bcdd380449c9ac60e422871a0cf  
[complete seed source, 7.99 MB](https://github.com/duongtu-codex/Gui3-UIUX-Conventions/blob/55a4765c82d532320e2c4af08d26336fa4cbbff9/archives/GUI3-Consistency-0010-Source.zip) · 7,990,030 bytes · SHA-256 211911eb4d5691983412896f820de32f3d7a58401bb2ce270daefc921a51a8d2  
Extract the seed Review Kit and run node verify-candidate.mjs from its root. It hashes 272 included source files and tests 40 changed paths. Full-source mode checks all 2,139 tracked files. The kit also includes an incremental Git bundle for use with an existing r5 clone. Repository prerequisites are Node 22.13+, npm, Git 2.31+ and Python 3.9+. [offline N07 Container Atlas](https://github.com/duongtu-codex/Gui3-UIUX-Conventions/blob/55a4765c82d532320e2c4af08d26336fa4cbbff9/archives/00.-Container-Atlas---Download-for-review.zip) is an optional seed browser reference.

# Evidence and current status

Phase 0 is complete. Executor 01 and 02 implementation receipts, the combined freeze, the 03 decision and the 04 integration receipt are pending. The earlier replay of the seed in Git, the complete ZIP and the standalone Review Kit, plus the coordinator’s fault fixtures, are available inside the seed kit. [Iteration 0009 Opus decision on r5](0009/executor-03/GUI3-0009-03-final-release-verdict.md) applies to its release scope.  
Every executor files substantive Layers Touched, Registry Items Reused / Added, Verification Proof and Overrides / Gaps / Follow-ups. Include the exact input, command, exit and observation. A missing required check or a digest mismatch keeps the outcome on HOLD.

# References and filing

[React Consistency Guideline](https://drive.google.com/drive/folders/1zW6VrCoqtl6IlP9MZIIHjgwge-uXkN-A) · [six-phase delivery playbook](https://docs.google.com/document/d/1aEsfCouKDkaHEaaXWAYncI-CZZ-pc_S16BaSQ8Mti80/edit) · [reference constitution](https://docs.google.com/document/d/1niHlATQv3oqfnPUX5L9mYAnOGOHdABRdXEQFKsOWPJY/edit) · [master directory map](https://docs.google.com/document/d/1BcOLS8CRf7HJILVgeks7JHbKDDev809AIGBXzJTaRqg/edit)  
Reference role contracts · [Planner contract](https://docs.google.com/document/d/1_CPl_lktUPI9K5zuIdQRz5s5ONK9Uj8X1jSAjTZYVAM/edit) · [Builder contract](https://docs.google.com/document/d/1n3izbDHelYjv6Fou19uyMzOa95PVybaVnxiyAbSavAo/edit) · [Reviewer contract](https://docs.google.com/document/d/193qh_tfAw3YBYaBba45obBQc1UM8y1UqdGzK_vFffzA/edit) · [Auditor contract](https://docs.google.com/document/d/1ImuXaC5Jl0UUXAp1LEKV0rfYkx4ED99fgKTdnNnTQlM/edit)  
[original React starter ZIP](https://drive.google.com/file/d/1KSsDOLbchM8bV62IF4KnwfFDr_Q1mlEr/view) · 26,464 bytes · SHA-256 7fb6a6ac6277b187d44dc07d18a47ecac3317150ac52ffdbc2cae84df1427b22  
[GUI3 development router](../skills/01.-gui3-shared-prompt-context-v7-engineering-constitution-and-task-routing.md) · [Dev tooling](../../dev/repository-tooling-gui3-consistency) · [Latest Standard developer workflow](../../latest-standard/gui3-plans-specs/gui3-development-standard-rule-ownership-routed-checks-and-handoff.md) · [package filing contract](../skills/01.-gui3-shared-prompt-context-v6-workbench-conventions-and-selected-consumer-package.md)
