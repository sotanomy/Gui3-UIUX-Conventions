# Executor 01 \| Package scenarios and coverage

## GUI3 Iteration 0011 · Gemini Carbon A · Builder

Give every selected r5 package a real acceptance case. Start by running npm run packages and reconciling its rows with the release manifest. Own conformance/scenarios/, including cases.json, the React/TypeScript fixtures and Playwright scenario files.

File work in [your 01 output folder](.). The [planner’s blueprint](../../gui3-execution-plan-iteration-0011-package-conformance-verify-all-r5-packages-and-off.md) names all four writers and explains which handoffs unlock the next step. Use the [v7 development router](../../../skills/01.-gui3-shared-prompt-context-v7-engineering-constitution-and-task-routing.md) and [six-phase playbook](https://docs.google.com/document/d/1aEsfCouKDkaHEaaXWAYncI-CZZ-pc_S16BaSQ8Mti80/edit) for role and phase guidance. Follow the [Builder contract](https://docs.google.com/document/d/1n3izbDHelYjv6Fou19uyMzOa95PVybaVnxiyAbSavAo/edit) and the [released UI development standard](../../../../latest-standard/gui3-plans-specs/gui3-development-standard-rule-ownership-routed-checks-and-handoff.md).

[Download the full dispatch packet and verified r5 input inventory](https://github.com/duongtu-codex/Gui3-UIUX-Conventions/blob/55a4765c82d532320e2c4af08d26336fa4cbbff9/archives/GUI3-Iteration-0011-Prompts.zip).

# Starting revision

Verify the [r5 Git bundle](https://github.com/duongtu-codex/Gui3-UIUX-Conventions/blob/55a4765c82d532320e2c4af08d26336fa4cbbff9/archives/GUI3-UIUX-Conventions-Repository-2026-12-01-r5.bundle) against SHA-256 e7461b1b288b17b6f9ca171fa715b7a1de8dade3a0a621f80a0253f165b72d32. Clone it, check out release/repo-2026-12-01-r5, and verify commit 6db2fa4720dd21761ae8a3631e52c732efa4282a and tree a388390d65d9bb4f3720c91554321b701d8497e8. Open the root AGENTS.md, the package instructions and config/package-catalog.json. The [working suite](https://github.com/duongtu-codex/Gui3-UIUX-Conventions/blob/55a4765c82d532320e2c4af08d26336fa4cbbff9/archives/GUI3-Latest-Standard-Working-Release-2026-12-01-r5.zip) contains the shipped tarballs, versioned Atlases and compatibility consumer. The [Developer Starter](https://github.com/duongtu-codex/Gui3-UIUX-Conventions/blob/55a4765c82d532320e2c4af08d26336fa4cbbff9/archives/GUI3-UIUX-Developer-Starter-r5.zip) contains the offline React, lint and QA example.

Use released r5 for both owner branches. The [0010 F2 receipt](../../0010/executor-04/0010-04-integration-receipt.md) records a Dev HOLD. Its candidate-only constitution, generated catalogs and commands have their own owner and review.

# Coverage contract with 02

Record all 13 selected npm identities with their packed version and tarball SHA-256. Link each dedicated offline Atlas, its digest and the release ZIP member. List the N07 alpha.3 compatibility profile, held N12 and additional Dev candidates in separate populations. Count the ECharts bridge as its own npm identity. Treat icon/design references as inputs to a real consumer. Reconcile against the [Distribution register](../../../00.-gui3-package-reconciliation-dev-and-latest-standard.xlsx) and [Dev index](../../../../dev/00.-gui3-dev-package-and-atlas-index.md).

For each case supply id, packages (name, version and host), gate, surface, entry, actions, expected, profiles and owner. Cite the source for each expectation and any inapplicable gate. Send the case list to 02 early. Keep stable IDs through the owner handoff.

# Minimum user actions

**Standards and Tokens.** Measure the compact tree row, interactive table row, field and toolbar at 100% zoom against [the geometry contract](../../../../latest-standard/gui3-standards/workbench.json). Switch theme and density while an item is selected. Assert focus visibility, selection and overflow. Use 320, 360, 520 CSS px of allocated pane and a desktop profile. Exercise the documented 530/735 px toolbar transitions where applicable.

**Lint, UX Core and Primitives.** Run good and faulty TSX/CSS through the packed lint rules. In a consumer, activate record ID 0 by keyboard, confirm one invocation, check the disabled action and its accessible name.

**Containers, Tree and Forms.** On standalone alpha.5, choose Workspace → Search → Analysis → Workspace. Search must be selected again. Open the view chooser, dismiss with Escape and check the exact focused opener. In the shared alpha.3 host select record 0, edit a draft, submit an invalid collapsed field, and check expansion, focus and draft identity. Exercise collapse over a focused tree descendant separately. [Standalone Container Atlas](https://github.com/duongtu-codex/Gui3-UIUX-Conventions/blob/55a4765c82d532320e2c4af08d26336fa4cbbff9/archives/00.-Container-Atlas---Download-for-review.zip)

**Table, Charts and ECharts bridge.** Open chart detail from table row 0 by keyboard. Read an accessible value, close with Escape and assert focus returns to the same trigger. Identify the renderer, data and bridge. Give scoped SVG and any separately declared Canvas operation distinct results.

**Atlas Framework and QA.** In the packed example switch preview → source → preview. With the released QA harness show a passing fixture, a deliberately unnamed control and a deliberate pixel change. Restore the fixture and capture the passing counterparts.

Cover loading, empty, error, retry, stale data during refresh and populated ID 0 on async surfaces. Distribute light, dark and both high-contrast profiles across named cases. Use built offline Atlases first. Add a small deterministic Storybook story only for a state the Atlas cannot reach, importing the same packed component. 02 owns its tooling and lock. Retain a packed-host case for cross-package behavior.

# Handoff to 02 and 04

File 0011-01-scenarios.patch, 0011-01.bundle, cases.json and 0011-01-handoff.md. Supply patch bytes/SHA-256, parent/commit/tree, changed paths, package counts and a failing/restored scenario with its replay. Send links to [02](../executor-02/gui3-iteration-0011-executor-02-gemini-carbon-b-conformance-runner-and-ci-prompt.md) and [04](../executor-04/gui3-iteration-0011-executor-04-gpt-sol-6.2-integration-and-audit-prompt.md). Use the four literal handoff headings Layers Touched:, Registry Items Reused / Added:, Verification Proof: and Overrides / Gaps / Follow-ups:. For each proof give the revision, exact command, literal exit code (for example exit 1), expected and observed result, and log. For each gap give the owner and exact replay.
