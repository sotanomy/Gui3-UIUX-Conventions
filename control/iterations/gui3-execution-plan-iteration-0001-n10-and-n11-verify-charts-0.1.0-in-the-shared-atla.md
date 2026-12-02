# Iteration 0001 \| Charts 0.1.0 in the shared Atlas

## GUI3 execution plan • Prepared 29 November 2026 • Awaiting dispatch

Make the released chart package reviewable from the shared decision Atlas. A reviewer should be able to choose Charts 0.1.0, open a signal’s History cell in Table alpha.2, read the chart for that row and press Escape to resume at its original button. The output is one versioned integration and a reproducible test record.

# Why this iteration comes next

Latest Standard pins @gui3/charts 0.1.0. The shared Site, version 11, still opens Charts alpha.1. Its Chromium 156 and Firefox 146 results cover the alpha.1 bridge integration. The standalone table route demonstrates Table alpha.1, while the separate chart-detail example uses Table alpha.2. A stable-version route needs its own evidence. See the [Latest Standard index](../../latest-standard/00.-gui3-latest-standard-release-index.md), [Dev index](../../dev/00.-gui3-dev-package-and-atlas-index.md) and [Version 11 replay evidence](https://gui3-ux-core-atlas.duongtu.chatgpt.site/n11-integration-evidence.json).  
Use @gui3/standards 0.4.1, @gui3/tokens 0.4.0, @gui3/lint and @gui3/ux-core 0.1.0, N06 alpha.2 and N07 alpha.3. Keep chart composition in the host. N10 and N11 ship independently. Preserve row ID 0, parent-owned layout, the trigger’s window, the four supported palettes and existing routes.

# Dispatch order and ownership

The numbered iterations root was empty when this plan was allocated. Slots 01 and 02 can begin together after dispatch. Slot 02 binds the verified release after 01\. Slot 04 assembles a staged chooser after 01 and 02\. Slot 03 reviews that staged revision. Slot 04 owns any later publication. The planner owns consolidation and the final readback.

## 01  Gemini Carbon A — Verify the released Charts archive and renderer  \|  Ready

Lock the released archive, exported registry and demo to the published hashes. Smoke-test a clean consumer and record the exact chart runtime. Outputs are the input lock, six-recipe schema check and separately labelled upstream/bridge replay results.  
[Executor 01 prompt](0001/executor-01/iteration-0001-executor-01-prompt-gemini-carbon-a-verify-the-released-charts-archive.md)   \|   [Executor 01 output folder](0001/executor-01)

## 02  Gemini Carbon B — Build the N10 chart-detail fixture  \|  Ready

Rebuild a standalone Table alpha.2 consumer without N11 installed. Then prepare the two-row host fixture with Charts 0.1.0 through chartDetail. Outputs are the isolated Table result, offline host, source and lockfile.  
[Executor 02 prompt](0001/executor-02/iteration-0001-executor-02-prompt-gemini-carbon-b-build-the-n10-chart-detail-fixture.md)   \|   [Executor 02 output folder](0001/executor-02)

## 03  Opus 5.5 — Verify offline routes and keyboard return  \|  Waiting

Independently replay the stable candidate from the package directory and decision route, exercise both rows in Chromium and Firefox, inspect exact focus return and regress the historical routes. Output is a per-browser result and publish/hold decision.  
[Executor 03 prompt](0001/executor-03/iteration-0001-executor-03-prompt-opus-5.5-verify-offline-routes-and-keyboard-return.md)   \|   [Executor 03 output folder](0001/executor-03)

## 04  GPT Sol 6.2 — Stage the shared Atlas and verify publication  \|  Waiting

Stage version-labelled stable routes in the existing chooser. Give slot 03 the offline and hosted builds before review. If publication is authorized at execution, file the new versioned chooser and source, publish to the existing Site, update the [Dev index](../../dev/00.-gui3-dev-package-and-atlas-index.md) and read back each destination.  
[Executor 04 prompt](0001/executor-04/iteration-0001-executor-04-prompt-gpt-sol-6.2-stage-the-shared-atlas-and-verify-publi.md)   \|   [Executor 04 output folder](0001/executor-04)

# Acceptance and stop conditions

1\. Identity. Match the packed package name/version and SHA-256, confirm stable registry and schema, and resolve all six chart recipes. The published 0.1.0 tarball SHA-256 is c549f18e24f04291b8a01a5378e7f377bbba4244adce6e1fe1bb89c9b45c925c. Record actual runtime and peer versions.  
2\. Integration. In Chromium and Firefox, keyboard activation from each new entry opens the stable demo. The separate Table alpha.2 host plots the selected row’s actual series, including zero and missing samples. For both rows, Escape returns focus to the same invoking button in the same document.  
3\. Compatibility. Load the portable HTML with external networking blocked. Record external requests and page errors, with zero expected. Reload direct routes. Reopen the historical Table alpha.1 and Charts alpha.1 demos and host. Independently run Table alpha.2 without N11 installed. Check narrow layout and palette/focus changes.  
4\. Publication readback. Confirm Site route targets, custom audience, [Dev index](../../dev/00.-gui3-dev-package-and-atlas-index.md) links and downloadable HTML/source bytes match the reviewed version. Record actual live and offline links. Stop for identity, dependency, routing, focus, access or unreviewed-revision failures. Resume from verified outputs in the same folders.

# Gate boundaries and next decision

M6-Charts remains open. Track upstream ECharts 5.6.0 separately from the bundled bridge. Physical 60 Hz GPU cadence, approved visual comparison, native Code-OSS windows and manual screen-reader evidence need their own runs. A bridge-only result is publishable as a labelled bridge example after the routing and focus checks pass.  
M6-Table remains open. The alpha.2 report records misses on scrolling and 2,000-row queries, and a 38,684-byte Tier 1 gzip bundle against a 15,000-byte budget. Capture regressions here. Track performance remediation as a separate Table change.  
After a successful stable host replay, use its public API fixture to scope N12 MasterDetail. Add selection, expansion and scroll preservation across layout and density changes before treating it as a reusable pattern. N12 implementation and an M7 decision belong to a later iteration.

# Working locations and direct inputs

[Iteration workspace](0001)   \|   [Iterations root](.)   \|   [Shared execution context v1](../skills/01.-gui3-shared-prompt-context-v1-workbench-conventions-source-files-and-delivery-rul.md)  
[Latest Standard index](../../latest-standard/00.-gui3-latest-standard-release-index.md)   \|   [Dev index](../../dev/00.-gui3-dev-package-and-atlas-index.md)   \|   [Engine specification](../../latest-standard/gui3-plans-specs/02.-gui3-independent-data-engines-delivery-specs-n10n11.md)   \|   [N10 node manifest](../../latest-standard/gui3-plans-specs/gui3-table/node.graph.json)   \|   [N11 node manifest](../../latest-standard/gui3-plans-specs/gui3-charts/node.graph.json)  
[N11 release tarball](https://github.com/duongtu-codex/Gui3-UIUX-Conventions/blob/55a4765c82d532320e2c4af08d26336fa4cbbff9/archives/gui3-charts-0.1.0.tgz)   \|   [N11 registry](../../dev/gui3-charts/0.1.0/charts.registry.json)   \|   [N11 offline Atlas](../../dev/gui3-charts/0.1.0/GUI3-Charts-Atlas-0.1.0.html)   \|   [N11 kit](https://github.com/duongtu-codex/Gui3-UIUX-Conventions/blob/55a4765c82d532320e2c4af08d26336fa4cbbff9/archives/GUI3-N11-Charts-0.1.0-Developer-Kit.zip)   \|   [N11 lock](../../dev/gui3-charts/0.1.0/tested-dependency-lock.json)   \|   [N11 checksums](../../dev/gui3-charts/0.1.0/SHA256SUMS.txt)   \|   [M6-Charts gate](../../dev/gui3-charts/0.1.0/M6-Charts.json)  
[N10 alpha.2 tarball](https://github.com/duongtu-codex/Gui3-UIUX-Conventions/blob/55a4765c82d532320e2c4af08d26336fa4cbbff9/archives/gui3-table-0.1.0-alpha.2.tgz)   \|   [N10 alpha.2 kit](https://github.com/duongtu-codex/Gui3-UIUX-Conventions/blob/55a4765c82d532320e2c4af08d26336fa4cbbff9/archives/GUI3-N10-Table-0.1.0-alpha.2-Developer-Kit.zip)   \|   [N10 alpha.2 report](../../dev/gui3-table/0.1.0-alpha.2/N10-Table-Verification-0.1.0-alpha.2.html)  
[Historical offline chooser](../../dev/GUI3-Dev-Package-Decision-Atlas-N11-alpha.1.html)   \|   [Chooser source and integration tests](https://github.com/duongtu-codex/Gui3-UIUX-Conventions/blob/55a4765c82d532320e2c4af08d26336fa4cbbff9/archives/GUI3-Dev-Package-Decision-Atlas-N11-alpha.1-Source.zip)   \|   [Current decision](https://gui3-ux-core-atlas.duongtu.chatgpt.site/package-decision-atlas.html#decision=chart-data)   \|   [Historical host](https://gui3-ux-core-atlas.duongtu.chatgpt.site/n10-n11-chart-detail.html)   \|   [Version 11 replay evidence](https://gui3-ux-core-atlas.duongtu.chatgpt.site/n11-integration-evidence.json)  
[Shared Dev destination](../../dev)   \|   [N12 pattern specification](../../latest-standard/gui3-plans-specs/gui3-wave-summary-rollups/03.-gui3-tooling-patterns-qa-gallery-delivery-specs-n12n14.md)  
Publication authority. This request prepares the plan and its executor workspaces. Execution and production publication await dispatch. Slot 04 is the sole shared writer during execution. The planner records the final links and outstanding evidence here.

# Planner closeout for Iteration 0001

Evidence cutoff: 29 November 2026, 17:37 UTC. Decision: HOLD publication. Version 11 remains live with the historical alpha.1 routes. Slots 01 and 02 delivered the stable inputs. Slot 03 completed preflight. Slot 04 reconciled v11 and has yet to freeze a candidate. The stable chooser, matching source, staged Site output, acceptance on those bytes and publication readback carry forward to Iteration 0002\.

## 01  Released Charts archive and renderer

The observed results verify @gui3/charts 0.1.0 against the Latest Standard archive, registry and demo. Six exports and six recipes passed on the offline bridge. The kit root lock contains a stale SHA-512 for the bridge. Reuse the verified release-inputs record and the clean offline consumer lock. The upstream Apache ECharts 5.6.0 replay exited 2 because the official ECharts, zrender and tslib archives were unavailable.  
[01 handoff](0001/executor-01/executor-01-handoff.md.md)  \|  [Verified release inputs](0001/executor-01/release-inputs.json)  \|  [Observed results](0001/executor-01/observed-results.json)

## 02  Table host and evidence correction

The N10 alpha.2 chartDetail host uses the public N11 0.1.0 LineChart with React 19.2.0 and the SVG offline bridge. Its 488,725-byte HTML rebuilt byte for byte (SHA-256 9aa76f319b0c7299bf63421b12a029e9739d7dce645c4eaf8af8d6d562626ff7). Row 0’s fixture has two multi-point segments around a null. Its passing replay covers this fixture shape. F-1 still reproduces for an isolated valid sample beside a gap.  
The standalone machine result supersedes the 02 handoff’s size and workload claims. The complete Tier 1 consumer measured 38,720 gzip bytes including TanStack, against a 15,000-byte budget. The alpha.2 release report measured 38,684. The benchmark uses 100,000 rows. The 2,000-row query p95 measurements were 33.9 ms for filter, 24.6 ms for search and 17.0 ms for sort against a 16 ms limit. Standalone N10 retained eight recipes and zero N11 dependencies.  
[02 handoff](0001/executor-02/executor-02-handoff.md.md)  \|  [Host results](0001/executor-02/host-verification-results.json)  \|  [Standalone machine result](0001/executor-02/standalone-table-results.json)  \|  [N10 alpha.2 report](../../dev/gui3-table/0.1.0-alpha.2/N10-Table-Verification-0.1.0-alpha.2.html)

## 03 and 04  Acceptance and publication

Slot 03’s r2 preflight recorded 15 direct-host runs, 60 row checks and 75 exact Escape focus returns across Chromium headless shell, full Chromium headless and Firefox. The payload-swap rehearsal passed 62 checks in each configuration. The staged revision field is null. F-2 tracks stale alpha.1 wording in the packed README and notices. Slot 04’s earlier waiting-for-inputs note is historical: the verified inputs are now available for staging.  
[03 r2 decision](0001/executor-03/publish-hold-recommendation.md)  \|  [Independent replay](0001/executor-03/integration-replay.json)  \|  [F-1 reproducer](0001/executor-03/F-1-lone-sample-repro.md)  \|  [04 handoff](0001/executor-04/staged-handoff.md)  \|  [Live v11 decision page](https://gui3-ux-core-atlas.duongtu.chatgpt.site/package-decision-atlas.html#decision=chart-data)

## Transfer at dispatch

Upon dispatch of Iteration 0002, its staging owner takes over the open shared-Atlas work. Its independent reviewer owns acceptance on the frozen revision. Its designated single publisher owns authorized publication and live readback. Iteration 0001 closes with the recorded hold. Stable package verification and historical v11 evidence remain available for reuse. M6-Table and M6-Charts remain open.
