# Executor 03 \| Independent static and browser review

## GUI3 Iteration 0011 · Claude Opus 5.5 · Independent reviewer

Prepare your own expected inventory and observable outcomes from the shipped r5 bytes. Start this preflight before the builders return. Own only the independent test evidence, verdict and matrix. Keep the test run read-only toward the frozen source.

File work in [your 03 output folder](.). The [planner’s blueprint](../../gui3-execution-plan-iteration-0011-package-conformance-verify-all-r5-packages-and-off.md) names all four writers and explains which handoffs unlock the next step. Use the [v7 development router](../../../skills/01.-gui3-shared-prompt-context-v7-engineering-constitution-and-task-routing.md) and [six-phase playbook](https://docs.google.com/document/d/1aEsfCouKDkaHEaaXWAYncI-CZZ-pc_S16BaSQ8Mti80/edit) for role and phase guidance. Follow the [Reviewer contract](https://docs.google.com/document/d/193qh_tfAw3YBYaBba45obBQc1UM8y1UqdGzK_vFffzA/edit) and [released UI standard](../../../../latest-standard/gui3-plans-specs/gui3-development-standard-rule-ownership-routed-checks-and-handoff.md).

[Download the full dispatch packet and verified r5 input inventory](https://github.com/duongtu-codex/Gui3-UIUX-Conventions/blob/55a4765c82d532320e2c4af08d26336fa4cbbff9/archives/GUI3-Iteration-0011-Prompts.zip).

# Starting revision

Verify the [r5 Git bundle](https://github.com/duongtu-codex/Gui3-UIUX-Conventions/blob/55a4765c82d532320e2c4af08d26336fa4cbbff9/archives/GUI3-UIUX-Conventions-Repository-2026-12-01-r5.bundle) against SHA-256 e7461b1b288b17b6f9ca171fa715b7a1de8dade3a0a621f80a0253f165b72d32. Clone it, check out release/repo-2026-12-01-r5, and verify commit 6db2fa4720dd21761ae8a3631e52c732efa4282a and tree a388390d65d9bb4f3720c91554321b701d8497e8. Open the root AGENTS.md, the package instructions and config/package-catalog.json. The [working suite](https://github.com/duongtu-codex/Gui3-UIUX-Conventions/blob/55a4765c82d532320e2c4af08d26336fa4cbbff9/archives/GUI3-Latest-Standard-Working-Release-2026-12-01-r5.zip) contains the shipped tarballs, versioned Atlases and compatibility consumer. The [Developer Starter](https://github.com/duongtu-codex/Gui3-UIUX-Conventions/blob/55a4765c82d532320e2c4af08d26336fa4cbbff9/archives/GUI3-UIUX-Developer-Starter-r5.zip) contains the offline React, lint and QA example.

Use released r5 as the common base. The [0010 F2 receipt](../../0010/executor-04/0010-04-integration-receipt.md) records a Dev HOLD. Its candidate-only constitution, generated catalogs and commands have their own owner and review.

# Phase 3 \| Static review of the freeze

Before reading the builders’ results, list the 13 selected identities and their versions, the standalone and shared N07 uses, held N12 and expected cases for tools/foundations. Preserve this expectation as a dated file. Include your own Tree → Forms and Table → Charts observations. The [package quality plan](../../../../latest-standard/gui3-plans-specs/05.-gui3-package-approval-quality-plan-working-builds-evidence-and-package-decisions.md) and [Distribution register](../../../00.-gui3-package-reconciliation-dev-and-latest-standard.xlsx) define the selection scope.

Open [04’s output folder](../executor-04) and resolve 0011-04-LATEST-FREEZE.md to its immutable receipt and ZIP. Verify the downloaded byte count and SHA-256, release base, staged commit, tree, dependency lock and both patches. Reconstruct the checkout from those inputs. An r5-only run is preflight. A new freeze requires a new matched verdict and matrix.

Run npm run conformance:full without a filter and compare the entire observed population with your expectation. Independently install representative archives, exercise public exports, rerun applicable registry generation twice and check Git drift. Inspect 02’s replay of package-guide controls and its stated availability on r5. In disposable copies prove that a missing required package, stale result, missing Firefox run and broken focus return each cause the full gate to fail. Restore and replay each control.

# Phase 4 \| Independent Playwright and visual checks

Run all required case/profile rows. Replay these flows independently in actual Chromium and Firefox with external requests blocked. Capture browser versions, console/page errors, external requests and the failed-attempt trace.

**Standalone N07 alpha.5.** Workspace → Search → Analysis → Workspace restores Search. Open and dismiss the chooser with Escape. Verify the exact opener regains visible focus. Measure the narrow pane.

**Shared N07 alpha.3.** Select ID 0 in Tree, edit the Forms draft, then submit an invalid collapsed field. Inspect field visibility, focus and draft identity. Open a chart from Table row 0, read a value, then close and verify focus returns to the same trigger. Attribute the result to the actual bridge and renderer.

**Async state and accessibility.** Observe loading, empty, recoverable error, retry, stale-with-retained-data and populated ID 0\. Exercise keyboard and pointer input. Verify the intentionally unnamed control triggers the expected axe finding. Measure compact geometry, readable truncation, scroll and clipped overlays at 320/360/520 px of allocated pane plus desktop. Cover light, dark and both high-contrast profiles according to the register.

Compare screenshots to an identified visual baseline with the same browser, font, viewport, theme and device scale. Same-build repeats prove repeatability only. A Storybook fixture can establish its isolated state. Exercise integrated focus and selection in the packed host. For a native Code-OSS or screen-reader claim, require the actual host/build, OS, window, assistive technology and observed result. Carry unavailable required checks as BLOCKED with owner and replay.

# Handoff to 04

File 0011-03-verdict.md and 0011-03-matrix.json with the identical freeze SHA-256, commit and tree. Report passed/required counts by population, actual commands/exits, linked evidence per row, owner and exact rerun. List checker defects separately from failures of the package under test. Issue APPROVED only when all required Phase 3–4 rows for the stated scope pass. Otherwise file HOLD with the smallest reproducible failure. Identify Phase 5 as 04’s next gate. Send both links to [04](../executor-04/gui3-iteration-0011-executor-04-gpt-sol-6.2-integration-and-audit-prompt.md). Use the four literal handoff headings Layers Touched:, Registry Items Reused / Added:, Verification Proof: and Overrides / Gaps / Follow-ups:. For each proof give the revision, exact command, literal exit code (for example exit 1), expected and observed result, and log. For each gap give the owner and exact replay.
