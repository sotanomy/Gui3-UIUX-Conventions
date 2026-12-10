# Iteration 0010 · Phase 0 blueprint

## Owner and dispatch

Codex in the coordinating conversation owns planning, scope changes and consolidation. Phase 0 is complete. The four external sessions execute the assignments below. 01 and 02 start together on identical input. 03 can run seed preflight immediately. 04 can prepare staging immediately.

## Verified input

The Git seed is 023b086b73915784f7160205d923cc9ef05447c9 (tree 3cd935547569b4db6481e92ef547ae9d613b7c38). Its parent release/repo-2026-12-01-r5 resolves to 6db2fa4720dd21761ae8a3631e52c732efa4282a. On 1 December 2026 the planner reran npm run verify:all -- --base release/repo-2026-12-01-r5 in the clean Linux checkout with Node 24.22.3 and npm 11.19.1. Exit 0, with 34 consistency/repository tests and 12 release-checker tests. This measures the seed.

The seed has a 45-line constitution, 18 canonical GUI3 Rule IDs, five domain playbooks and three generated registries. Its role router contains Builder and Reviewer. The reference starter has 28 IDs. Use reference/gui3-reference-map.md in the prompt ZIP to resolve the mappings. GUI3 OUT-02 owns the handoff and GUI3 OUT-04 owns registry generation.

## Operating authority

Apply the six ranks in order: safety and security invariants, executable gates and code contracts, explicit task, role or handoff behavior, scoped domain playbook, then root defaults. Use the reference’s Phase 0–5 delivery process. The master map’s L0–L5 scale describes maturity. Preserve one definition per Rule ID. Direct same-rank conflicts, scope changes and proposed new policies to the coordinating planner through the constitution’s CONFLICT or GAP format.

## Fixed work and acceptance cases

1. Executor 01 implements rule ownership and routes in AGENTS.md, CLAUDE.md, GEMINI.md, .agent/CONSTITUTION.md, .agent/INDEX.md, .agent/rules/, .agent/roles/ and applicable package AGENTS.md files. Add the missing Planner and Auditor routes. Keep the entrypoints short and all five playbooks additive. Prove the N07 lookup from the entrypoint and report the one canonical owner of each adopted rule.

2. Executor 02 implements gates in tools/consistency/, root package scripts, Git hooks and CI configuration. Generate .agent/generated/ from its package sources. Keep the existing gate entrypoints working. Demonstrate 149 lines passing and 150 failing with both final-newline variants, duplicate definitions failing while repeated references pass, stale catalogs and missing paths/commands failing, and empty versus substantive handoff fields. Record a positive control for each failure.

3. N07 is the cross-package example. Reuse NestedActivityBar from @gui3/containers, packages/gui3-containers/src/NestedActivityBar.tsx and src/nested-activity-state.ts. Follow COMPONENTS.md, UI_TOKENS.md and MECHANISMS.md through .agent/INDEX.md. Use focus-ring / --gui3-focus-ring. The seed’s commands ui.inspect and engine.execute belong to packages/gui3-qa/src/host.ts. Record native shortcut registration and the repo-wide wire schema as gaps if the assigned work would require them.

4. Browser evidence uses the vertical outer group rail and the horizontal inner view bar in development/gui3-containers/nested-activity-atlas/src/NestedActivityRecipe.tsx. Check per-group selection by returning to Workspace/Search from Analysis. Verify keyboard focus by opening “Choose Workspace view”, pressing Escape and checking that focus returns to the opener. Cover loading, empty, recoverable error and retry, stale and populated separately in an async fixture. Record browser version, actual outcomes, accessibility findings and visual evidence on the frozen build.

5. Executor 04 integrates the actual 01 and 02 patch receipts into one staging revision, runs the aggregate gate and freezes a small runnable kit with its commit, tree and SHA-256. Executor 03 issues the independent verdict on that exact kit. Repairs return to the owner, then 04 freezes again and 03 retests the changed candidate.

6. Executor 04 checks the exact review and merge-queue inputs, registry drift, overrides/suppressions, dependency or export debt and constitution size. Record local versus hosted evidence. On complete evidence, file the tooling decision and links in Control, Dev and the Latest workflow and return the integration receipt to the coordinating planner. On an open required gate, record HOLD with the owner and specific replay. Product release or Atlas changes require their own selection decision.
