# Iteration 0002 \| Finish the shared Atlas and reconcile its three workspaces

## Execution plan • 30 November 2026 • Prepared for dispatch

A reviewer should be able to open the stable Charts Atlas and the Table chart-detail host from the shared chooser, verify which bytes and renderer were tested, and distinguish a released package from a Dev example or a reference capture. The critical path starts at staging. The package and host have already been delivered.

# What carries forward from Iteration 0001

The [Release input lock](0001/executor-01/release-inputs.json) and [Host HTML](0001/executor-02/host-offline.html) are ready. QA r2 independently preflighted the host on Chromium and Firefox with the bundled bridge. Across 75 dismissals Escape returned focus to the invoking History button. The rehearsal passed 62/62 checks on a modified [v11 chooser](../../dev/GUI3-Dev-Package-Decision-Atlas-N11-alpha.1.html). The [Staging handoff](0001/executor-04/staged-handoff.md) contains no frozen chooser, source pair or Site output, and QA’s decision covers no candidate revision. Site v11 remains live under its custom access policy. See the [Iteration 0001 closeout](gui3-execution-plan-iteration-0001-n10-and-n11-verify-charts-0.1.0-in-the-shared-atla.md).  
Stable inputs by SHA-256  
Charts 0.1.0 archive     c549f18e24f04291b8a01a5378e7f377bbba4244adce6e1fe1bb89c9b45c925c  
[Stable chart demo](../../latest-standard/gui3-charts/GUI3-Charts-Atlas-0.1.0.html)     67be13b8b0ce627792349a787274d5df0d6f60cb03b1e5c66c1ac5074fe0a1b4  
[Stable chart registry](../../latest-standard/gui3-charts/charts.registry.json)     bd73b796780c4c731bf16ce045a3a0b6d11b6385e8bc7798313ac9ce23807674  
[Host HTML](0001/executor-02/host-offline.html)     9aa76f319b0c7299bf63421b12a029e9739d7dce645c4eaf8af8d6d562626ff7  
F-1 affects an isolated valid sample in the bridge SVG plot. The table still exposes the value. The shipped fixture has two adjacent valid samples after the gap and passes. Keep this scope visible beside the host or its linked evidence. The [F-1 reproducer](0001/executor-03/F-1-lone-sample-repro.md), upstream archive replay, stale package documentation labels and kit lock discrepancy stay traceable. Preserve both M6 gate decisions. Standalone Table alpha.2 remains independent of Charts.

# Destination changes and completion criteria

## [Dev workspace](../../dev) — versioned integration and replay

Start from the [v11 chooser](../../dev/GUI3-Dev-Package-Decision-Atlas-N11-alpha.1.html) and [v11 source](https://github.com/duongtu-codex/Gui3-UIUX-Conventions/blob/55a4765c82d532320e2c4af08d26336fa4cbbff9/archives/GUI3-Dev-Package-Decision-Atlas-N11-alpha.1-Source.zip) linked in the [Dev index](../../dev/00.-gui3-dev-package-and-atlas-index.md). Slot 04 stages a new version-labelled portable chooser, matching source ZIP, Site files and route manifest. Slot 03 accepts those exact bytes. After dispatch for Drive publication, add the versioned HTML/source/evidence and update the Dev index. Keep historical Drive IDs, associate each result with the package and renderer tested, and reopen every changed link.

## [Latest Standard](../../latest-standard) — distinguish the release from the chooser

The [Release index](../../latest-standard/00.-gui3-latest-standard-release-index.md) points to an older N10-only chooser/source pair. Preserve that pair as a labelled historical download. Identify the standalone released N11 0.1.0, the current accepted shared offline chooser and the actual live version separately. Slot 04 may link an accepted Dev chooser as a Dev integration example. Both M6 gates remain open. No package version change is required for an index-only correction.

## [Reference workspace](../../ideas) — one inspectable interaction

The [Reference catalog](../../ideas/refs/00.-gui3-ui-ux-reference-apps-master-catalog-refs-apps-convention.md) describes 39 apps; the [Reference apps folder](../../ideas/refs/apps) had no direct children at review. Slot 02 prepares one catalog-compliant Perfetto bundle showing selection → detail → return at full and narrow widths. Record what was observed and the provenance of every capture. Slot 03 reviews the bundle independently. Slot 02 then files it under refs/apps, links it from the existing catalog entry and verifies the link. Its single N12 MasterDetail takeaway is input for future design work.

# Four assignments and dispatch order

Dispatch slots 01, 02 and 04 together. Slot 04 can stage immediately from the inherited files. Slot 03 begins reference review when slot 02 is ready and starts browser acceptance when slot 04 posts its frozen revision. The planner owns cross-slot reconciliation. At dispatch the unfinished 0001 staging/QA responsibilities transfer here.

## 01  Gemini Carbon A — Reconcile release evidence   \|   Ready

Own the machine-to-summary reconciliation and proposed Dev/Latest edits. Correct the 5,526-byte/50k narrative against the 38,720-byte/100k machine record, distinguish prior measurements and record provenance of the original versus fresh lock. Deliver the evidence ledger and a proposed link diff.  
[Slot 01 prompt](0002/executor-01/iteration-0002-executor-01-gemini-carbon-a-reconcile-release-and-dev-evidence.md)   \|   [Slot 01 folder](0002/executor-01)

## 02  Gemini Carbon B — Document a reference interaction   \|   Ready

Own the reference folder and catalog entry. Send the proposed bundle and catalog wording to slot 03 before filing. A reference-only finding can complete independently of the integration.  
[Slot 02 prompt](0002/executor-02/iteration-0002-executor-02-gemini-carbon-b-capture-masterdetail-reference-evidence.md)   \|   [Slot 02 folder](0002/executor-02)

## 03  Opus 5.5 — Independently review the frozen revision   \|   Waiting on review inputs

Use [QA harness v2](https://github.com/duongtu-codex/Gui3-UIUX-Conventions/blob/55a4765c82d532320e2c4af08d26336fa4cbbff9/archives/harness-source-v2.zip) and the [Test matrix](0001/executor-03/test-matrix.md). Issue separate hash-bound decisions for the frozen Atlas revision and reference bundle. Verify rows 0 and 1, SVG and accessible values, focus return, routes, four palettes and offline behavior in Chromium and Firefox.  
[Slot 03 prompt](0002/executor-03/iteration-0002-executor-03-opus-5.5-verify-frozen-routes-and-review-destination-chang.md)   \|   [Slot 03 folder](0002/executor-03)

## 04  GPT Sol 6.2 — Stage the Atlas and reconcile destinations   \|   Ready

Own staging, Dev and Latest index writes and any authorized Site deployment. Supply exact stage URLs before requesting QA. On acceptance, download published files, verify hashes, scope and access, then hand the planner a destination-by-destination readback.  
[Slot 04 prompt](0002/executor-04/iteration-0002-executor-04-gpt-sol-6.2-freeze-the-atlas-publish-and-verify-destinatio.md)   \|   [Slot 04 folder](0002/executor-04)

# Release decision and recovery

Staging is ready now. A failed hash, route, focus, shipped-fixture or access check holds the affected publication. Repair only the owning artifact, issue the new revision and replay affected checks. Preflight and rehearsal are valid evidence for their own inputs. A QA acceptance must identify the frozen source, HTML, host and Site output hashes. Use the same folders on retry and reconcile already-filed IDs before writing again.  
This request authorizes the audit, control-rule updates and this plan. On dispatch for the three Drive updates, each writer can carry out the specified folder/index changes under the stated acceptance conditions. Deploying to the live Site requires a dispatch that includes Site publication. If it is staging-only or Drive-only, report the actual live version and complete the authorized subset. Keep approved-release, accepted-offline and live statuses independently visible.  
Planner closeout records the final Dev HTML/source/replay links, exact [Release index](../../latest-standard/00.-gui3-latest-standard-release-index.md) entries, reference catalog link, actual live version and access policy, and unresolved issues. Defer N12 package implementation and any new engine release until separately scoped.

# Source files and workflow rules

[Iteration 0002 workspace](0002)   \|   [Iteration 0001 closeout](gui3-execution-plan-iteration-0001-n10-and-n11-verify-charts-0.1.0-in-the-shared-atla.md)   \|   [QA r2 decision](0001/executor-03/publish-hold-recommendation.md)   \|   [QA replay](0001/executor-03/integration-replay.json)   \|   [Staging handoff](0001/executor-04/staged-handoff.md)  
[Release input lock](0001/executor-01/release-inputs.json)   \|   [Charts observations](0001/executor-01/observed-results.json)   \|   [Table machine results](0001/executor-02/standalone-table-results.json)   \|   [Host HTML](0001/executor-02/host-offline.html)   \|   [Host source](https://github.com/duongtu-codex/Gui3-UIUX-Conventions/blob/55a4765c82d532320e2c4af08d26336fa4cbbff9/archives/host-source.zip)   \|   [F-1 reproducer](0001/executor-03/F-1-lone-sample-repro.md)  
[Dev workspace](../../dev)   \|   [Dev index](../../dev/00.-gui3-dev-package-and-atlas-index.md)   \|   [Latest Standard](../../latest-standard)   \|   [Release index](../../latest-standard/00.-gui3-latest-standard-release-index.md)   \|   [Reference workspace](../../ideas)   \|   [Reference catalog](../../ideas/refs/00.-gui3-ui-ux-reference-apps-master-catalog-refs-apps-convention.md)   \|   [Reference apps folder](../../ideas/refs/apps)  
[Older Latest chooser](../../dev/gui3-table/0.1.0-alpha.1/GUI3-Dev-Package-Decision-Atlas-N10-0.1.0-alpha.1.html)   \|   [Older Latest source](https://github.com/duongtu-codex/Gui3-UIUX-Conventions/blob/55a4765c82d532320e2c4af08d26336fa4cbbff9/archives/GUI3-Dev-Package-Decision-Atlas-N10-0.1.0-alpha.1-Source.zip)   \|   [v11 chooser](../../dev/GUI3-Dev-Package-Decision-Atlas-N11-alpha.1.html)   \|   [v11 source](https://github.com/duongtu-codex/Gui3-UIUX-Conventions/blob/55a4765c82d532320e2c4af08d26336fa4cbbff9/archives/GUI3-Dev-Package-Decision-Atlas-N11-alpha.1-Source.zip)   \|   [Existing decision page](https://gui3-ux-core-atlas.duongtu.chatgpt.site/package-decision-atlas.html#decision=chart-data)  
[N10/N11 spec](../../latest-standard/gui3-plans-specs/02.-gui3-independent-data-engines-delivery-specs-n10n11.md)   \|   [N12 spec](../../latest-standard/gui3-plans-specs/gui3-wave-summary-rollups/03.-gui3-tooling-patterns-qa-gallery-delivery-specs-n12n14.md)   \|   [N12 node](../../latest-standard/gui3-plans-specs/gui3-patterns/node.graph.json)   \|   [Shared context v1](../skills/01.-gui3-shared-prompt-context-v1-workbench-conventions-source-files-and-delivery-rul.md)   \|   [Planner rules](../skills/00.-gui3-planner-prompt-build-a-source-linked-execution-plan-and-assign-up-to-four-ex.md)   \|   [Executor rules](../skills/02.-gui3-executor-prompt-claim-one-assignment-verify-its-output-and-hand-off-evidence.md)   \|   [Candidate verification rules](../skills/gui3-build-and-verify-versioned-dev-candidates/SKILL.md)   \|   [Release and index rules](../skills/gui3-maintain-latest-standard-and-release-pins/SKILL.md)

# Planner closeout — 30 November 2026

Iteration 0002 froze Atlas r1 and completed the staged browser replay. At transfer to Iteration 0003, the reviewer held Atlas acceptance for an independent check of the large source archive and held the Perfetto reference for four attribution corrections. The original decisions and staged files remain accessible.  
[Atlas decision A](0003/executor-03/atlas-r1-acceptance.md) now accepts the four frozen r1 artifacts. The independent reviewer verified the complete 27,106,214-byte source ZIP and both packaged copies of the 7,649,156-byte chooser. This closes the identity check and carries forward the 70/70 offline checks, 138 exact offline Escape returns and 30 exact staged-hosted Escape returns on the shipped fixture and bridge.  
[Reference decision B](0003/executor-03/perfetto-r2-acceptance.md) accepts the corrected documentation-only r2. Its attribution corrections are complete. Live interaction, screenshot evidence and runtime measurements remain outstanding. Iteration 0003 owns destination reconciliation and readback. Site v11 remains the live baseline; M6-Table and M6-Charts remain open.  
[Iteration 0003 plan](gui3-execution-plan-iteration-0003-complete-the-atlas-source-check-update-latest-stan.md)   \|   Atlas decision A   \|   Reference decision B   \|   [Accepted Dev folder](../../dev/shared-decision-atlas-iteration-0002-r1-accepted-offline)
