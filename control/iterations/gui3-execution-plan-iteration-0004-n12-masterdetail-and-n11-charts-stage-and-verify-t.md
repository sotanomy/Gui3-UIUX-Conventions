# Iteration 0004 \| MasterDetail and the Charts SVG bridge

## Closed 30 November 2026 (ICT)

## Planner closeout · 30 November 2026

Iteration 0004 is complete. Independent QA issued both package decisions, and the filing owner verified the accepted delivery in Dev.  
N11 SVG bridge 5.6.1 was accepted for Dev. At 13:24 ICT, the filing owner verified the two filed HTML files in Chromium 158 across 16 offline runs. All four row and viewport combinations restored focus to the exact History button.  
N12 MasterDetail 0.1.0-alpha.1 remains on HOLD. Iteration 0005 carries the copied recipe’s keyboard, scroll and host styling repairs, the independent decision on the revised build, and the separate Canvas F-1c investigation. The Chart and Table M6 gates and M7 remain open.  
[N11 QA decision](../../dev/gui3-echarts-offline-bridge/5.6.1/svg-bridge-decision.md)   ·   [N12 QA decision](0004/executor-03/masterdetail-decision.md)   ·   [Filed-byte verification](0004/executor-04/gui3-iteration-0004-executor-04-verification-record.md)   ·   [Iteration 0005 plan](gui3-execution-plan-iteration-0005-n12-masterdetail-and-n11-charts-repair-the-recipe.md)

# Objective and starting point

Produce the first versioned @gui3/patterns MasterDetail Dev candidate and a separate correction for F-1 in the offline SVG bridge used with @gui3/charts. Each has its own QA decision and Dev filing. The following section preserves the original dispatch baseline.  
The [Iteration 0003 closeout](gui3-execution-plan-iteration-0003-complete-the-atlas-source-check-update-latest-stan.md) and [destination readback](0003/executor-04/Iteration-0003-destination-readback.json) establish the accepted [offline Atlas r1](../../dev/shared-decision-atlas-iteration-0002-r1-accepted-offline/GUI3-Atlas-Iteration-0002-r1-Offline.html), its [matching source](https://github.com/duongtu-codex/Gui3-UIUX-Conventions/releases/download/drive-import-2026-12-02/GUI3-Atlas-Iteration-0002-r1-Source.zip) and the [production Site v11](https://gui3-ux-core-atlas.duongtu.chatgpt.site/package-decision-atlas.html#decisions). Charts 0.1.0 is the approved release. Table 0.1.0-alpha.2 is a standalone Dev candidate. Both M6 gates remain open. M7 requires the full eight-recipe catalog and additional gate evidence.  
[This plan](gui3-execution-plan-iteration-0004-n12-masterdetail-and-n11-charts-stage-and-verify-t.md)   ·   [Iteration 0004 workspace](0004)   ·   [Shared context v1](../skills/01.-gui3-shared-prompt-context-v1-workbench-conventions-source-files-and-delivery-rul.md)   ·   [Master delivery index](../../latest-standard/gui3-plans-specs/00.-gui3-master-small-repo-delivery-index-foundation-specs-n00-n02-n04.md)   ·   [Latest Standard release index](../../latest-standard/00.-gui3-latest-standard-release-index.md)   ·   [Dev index](../../dev/00.-gui3-dev-package-and-atlas-index.md)

# Assignments and handoffs at dispatch

## 01   Gemini Carbon A   \|   Ready

Build the MasterDetail slice by composing public packed APIs. Use the Table selection identity, including numeric 0, with the specified split or drawer inspector. Preserve selection, expansion and scroll across layout, dock and density changes. Verify field-first Escape, the exact invoking control and its owning window. Keep Table’s standalone install and tests independent of Charts. Hand slot 03 the npm archive, copyable registry recipe, offline demo, rebuildable source, lock, checksums and producer test report.  
[01 prompt](0004/executor-01/iteration-0004-executor-01-gemini-carbon-a-build-the-n12-masterdetail-dev-candidate.md)   ·   [01 output folder](0004/executor-01)   ·   [N12 node](../../latest-standard/gui3-plans-specs/gui3-patterns/node.graph.json)   ·   [Patterns specification](../../latest-standard/gui3-plans-specs/gui3-wave-summary-rollups/03.-gui3-tooling-patterns-qa-gallery-delivery-specs-n12n14.md)   ·   [N10 Table alpha.2](https://github.com/duongtu-codex/Gui3-UIUX-Conventions/releases/download/drive-import-2026-12-02/gui3-table-0.1.0-alpha.2.tgz)   ·   [N09 Forms alpha.1](https://github.com/duongtu-codex/Gui3-UIUX-Conventions/releases/download/drive-import-2026-12-02/gui3-forms-0.1.0-alpha.1.tgz)   ·   [N07 Containers alpha.3](https://github.com/duongtu-codex/Gui3-UIUX-Conventions/releases/download/drive-import-2026-12-02/gui3-containers-0.1.0-alpha.3.tgz)   ·   [N06 Primitives alpha.2](https://github.com/duongtu-codex/Gui3-UIUX-Conventions/releases/download/drive-import-2026-12-02/gui3-primitives-0.1.0-alpha.2.tgz)   ·   [Perfetto r2 reference](https://github.com/duongtu-codex/Gui3-UIUX-Conventions/releases/download/drive-import-2026-12-02/perfetto-reference-bundle-r2.zip)

## 02   Gemini Carbon B   \|   Ready

Reproduce F-1 through the public chart path, identify which packed bridge owns it, then stage a newly versioned Dev correction. Cover isolated leading, interior and trailing finite values, a single zero, null gaps, contiguous lines and all-null data. Verify actual painted points and table values, plus the two shipped rows. Hand slot 03 the original and corrected evidence, candidate archive, exact runtime lock, fixture, source, commands and checksums. Preserve the released Charts 0.1.0 bytes.  
[02 prompt](0004/executor-02/iteration-0004-executor-02-gemini-carbon-b-restore-isolated-svg-samples-in-the-offlin.md)   ·   [02 output folder](0004/executor-02)   ·   [N11 node](../../latest-standard/gui3-plans-specs/gui3-charts/node.graph.json)   ·   [Engine specification](../../latest-standard/gui3-plans-specs/02.-gui3-independent-data-engines-delivery-specs-n10n11.md)   ·   [F-1 evidence](0001/executor-03/F-1-lone-sample-repro.md)   ·   [Charts 0.1.0 npm archive](https://github.com/duongtu-codex/Gui3-UIUX-Conventions/releases/download/drive-import-2026-12-02/gui3-charts-0.1.0.tgz)   ·   [Package source](https://github.com/duongtu-codex/Gui3-UIUX-Conventions/releases/download/drive-import-2026-12-02/gui3-charts-0.1.0-source.zip)   ·   [Developer kit](https://github.com/duongtu-codex/Gui3-UIUX-Conventions/releases/download/drive-import-2026-12-02/GUI3-N11-Charts-0.1.0-Developer-Kit.zip)   ·   [Charts registry](../../latest-standard/gui3-charts/charts.registry.json)

## 03   Opus 5.5   \|   Waiting for either frozen delivery

Issue separate ACCEPT or HOLD decisions for MasterDetail and the SVG bridge as each handoff arrives. Reinstall the exact archives into clean consumers. Verify archive identity, hashes, lock, registry and offline entry point. Independently replay browser focus and layout continuity for 01 and painted samples, gaps and data-table parity for 02\. Record Chromium and Firefox builds, fixtures, tested renderer and unsupported scopes. Give each decision immediately to slot 04 and the planner. Return failures to the producing slot with reproducible steps.  
[03 prompt](0004/executor-03/iteration-0004-executor-03-opus-5.5-independently-verify-both-frozen-candidates.md)   ·   [03 output folder](0004/executor-03)

## 04   GPT Sol 6.2   \|   Waiting for the corresponding QA decision

Own the shared indexes and accepted Dev filings. For each ACCEPT, file the exact reviewed bytes in a versioned folder under the manifest owner and link them from the Dev index. A factual Latest cross-reference may be clarified when the existing decision warrants it. Release pins, M6/M7 gates, live Site v11, access and earlier releases retain their current dispositions. A held lane stays with its producer while the other may advance.  
[04 prompt](0004/executor-04/iteration-0004-executor-04-gpt-sol-6.2-file-independently-accepted-dev-candidates.md)   ·   [04 output folder](0004/executor-04)   ·   [Dev filing destination](../../dev)   ·   [Latest Standard folder](../../latest-standard)

# Verification and closure

Each prompt begins with the pinned shared context and common package block. On retry, reopen the assigned folder, compare the newest handoff with the frozen IDs and hashes and resume the existing slot. Changed bytes return to 03\. Report the exact blocker, owner and next action on unavailable inputs. Record usage as unmeasured when provider telemetry is unavailable.  
Slot 04 reopens the final document revisions and links, downloads and hashes the filed artifacts, and checks each accepted demo’s offline route and focus return. The planner reconciles both decisions and the destination readback before recording completion. Review scope is limited to the tested candidate, renderer and host. Broader M6 and M7 evidence retains its existing status.
