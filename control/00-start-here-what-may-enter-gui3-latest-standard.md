# What may enter GUI3 Latest Standard

## Paired Latest Standard and Dev

[Latest Standard](../latest-standard) · [Release index](../latest-standard/00.-gui3-latest-standard-release-index.md)    \|    [Dev](../dev) · [Dev index](../dev/00.-gui3-dev-package-and-atlas-index.md)    \|    [Root sync](00.-gui3-package-reconciliation-dev-and-latest-standard.xlsx) · [Refresh procedure](00.-gui3-package-reconciliation-dev-and-latest-standard.xlsx)  
For each package, demo or routing change, record the Dev candidate and the selected Latest version or documented disposition in the same reconciliation. Check both owner paths, the package and dedicated demo digests, scope and decision evidence. Reopen both indexes and the register after filing. A Dev-only candidate, reference, hold or scoped host version stays labeled until its owner records a new decision.  
[Iteration 0018 plan and component coverage](iterations/gui3-execution-plan-iteration-0018-build-the-component-atlas-from-paired-latest-stand.md) · [Iteration handoffs and evidence](iterations/gui3-iteration-handoffs-status-and-evidence.md)

## Start here for package filing

Stage every new build in Dev. File it in Latest Standard only when the release owner selects that exact version for a named consumer use and records the independent evidence. Routine Dev updates end in Dev. Use the current filing rule for any new publication, including work resumed from an older iteration. [Current filing convention (v6)](skills/01.-gui3-shared-prompt-context-v6-workbench-conventions-and-selected-consumer-package.md)   ·   [Working selections](00.-gui3-package-reconciliation-dev-and-latest-standard.xlsx)

## Use the current handoff and package checks

For Iteration 0014, use the Dev operator guide to check packages, Atlas files and catalog-to-runner handoffs. The route snapshot binds each of the 13 selected installers to its own dedicated Atlas. Candidate tools and their independent reviews are filed in Dev.  
Launch all four Iteration 0014 executor prompts together. Each starts from a pinned input already available and files a distinct result in its own folder. For a convention change, record the GOV-COV-001 delta, stable cases, affected packages, fresh replay and the source revision of inherited results. Integration needs matching owner inputs. Candidate review needs the tested freeze, and the post-verdict audit needs the matching decision and matrix. Update a waiting record only when the input, action or verdict changes.  
[Dev operator guide, downloads and replay](../dev/repository-tooling-gui3-consistency/control-and-dev-handoff-verification-0.1.0-alpha.1-iteration-0014/00.-operator-guide-and-dev-tooling-receipt-handoff-intake-0.1.0-alpha.1.md)  
[Iteration 0014 blueprint and dispatch order](iterations/gui3-execution-plan-iteration-0014-verify-control-and-dev-handoffs-and-package-routes.md)  
[Four executor assignments and evidence folders](iterations/0014)

## Start a development iteration

Use 1–4 executor prompts per iteration. Launch all selected prompts together. Each starts from an available, pinned input and files a useful first result in its own output folder without waiting for a peer. Later handoffs can gate integration, independent review or publication. Open the scoped repository instructions and record the executable checks. Current development router v7 • [https\://docs.google.com/document/d/1NVF5VtJ6WIXInSWaYUb7HXedQMyip4MaxQlMG3O0ZPA/edit](skills/01.-gui3-shared-prompt-context-v7-engineering-constitution-and-task-routing.md)  
Iteration 0010 is on HOLD at F2. Executor 02’s package-guide repair passed local controls. Executor 03’s F1 verdict and matrix do not cover F2. Keep the candidate in Dev pending matching independent review and Phase 5 evidence. [Phase 0 blueprint](iterations/gui3-execution-plan-iteration-0010-engineering-constitution-and-consistency-tooling.md) \| [Dev candidate](../dev/repository-tooling-gui3-consistency/0010-combined-candidate-HOLD.md) \| [Integration receipt](iterations/0010/executor-04/0010-04-integration-receipt.md)

# Choose the destination

Develop or review a build → [Dev package index](../dev/00.-gui3-dev-package-and-atlas-index.md). Keep candidates, raw QA, failure reproductions, patches and review kits with their version. Superseded releases and snapshots belong in [Dev history](../dev/previous-dev-releases).  
Install or use a package → [Latest Standard release index](../latest-standard/00.-gui3-latest-standard-release-index.md). Working release r5 contains 13 packages. Use [Developer Starter r5](https://github.com/duongtu-codex/Gui3-UIUX-Conventions/blob/55a4765c82d532320e2c4af08d26336fa4cbbff9/archives/GUI3-UIUX-Developer-Starter-r5.zip) for offline UI development. N07 uses Containers [alpha.5 standalone](../latest-standard/gui3-containers/0.1.0-alpha.5) and [alpha.3 in shared](../latest-standard/gui3-containers/n07-containers-shared-workbench-compatibility-guide-0.1.0-alpha.3.md) Charts, Tree, Table and Forms workbenches. File the selected tarball, its working demo and assets, current editable source, and the instructions or dependency files required for the selected use. Keep current normative specifications and adopted design references at their registered locations.  
Update a local checkout → [Repository downloads and Git instructions](00.-gui3-source-repository-downloads-and-local-git-update.md). Use the [r5 repository ZIP](https://github.com/duongtu-codex/Gui3-UIUX-Conventions/blob/55a4765c82d532320e2c4af08d26336fa4cbbff9/archives/GUI3-UIUX-Conventions-Repository-2026-12-01-r5.zip) or [cloneable r5 Git bundle](https://github.com/duongtu-codex/Gui3-UIUX-Conventions/blob/55a4765c82d532320e2c4af08d26336fa4cbbff9/archives/GUI3-UIUX-Conventions-Repository-2026-12-01-r5.bundle). The r3 source kit visible in Control is an earlier migration handoff.

# Check before and after filing

1\. Select the version. In the [Distribution register](00.-gui3-package-reconciliation-dev-and-latest-standard.xlsx), identify the package, version, SHA-256, supported consumer task, evidence and selection owner. A newer Dev candidate stays in Dev until selected. A working alpha can qualify for its recorded scope.  
2\. List the allowed contents. In the assignment or filing handoff, identify each consumer file to add or retain, its purpose and the expected parent folder ID. Include any required compatibility version or registered companion. Compare this list with what is already in Drive. Resolve unexplained files and any package that appears twice in the same root before writing.  
3\. Verify the actual destination. Reopen the parent by ID, list its contents, compare with the allowed files, and open the tarball and demo links. Check published checksums against the files a consumer can download. Mark the filing complete only after this readback. Record a mismatch as HOLD with the item and owner.  
Example. A chart developer starts at [gui3-charts](../latest-standard/gui3-charts). The [offline demo and QA runtime](../latest-standard/gui3-charts/gui3-echarts-offline-bridge) lives under Charts at its existing Drive ID. Inventory counts both npm identities. The bridge’s raw verification runs belong in Dev.

# Instructions for agents

[Plan an iteration](skills/00.-gui3-planner-prompt-build-a-source-linked-execution-plan-and-assign-up-to-four-ex.md)   ·   [Execute an assignment](skills/02.-gui3-executor-prompt-claim-one-assignment-verify-its-output-and-hand-off-evidence.md)   ·   [Verify a Dev candidate](skills/gui3-build-and-verify-versioned-dev-candidates/SKILL.md)   ·   [File a selected release](skills/gui3-maintain-latest-standard-and-release-pins/SKILL.md)  
When a standing rule changes, review both operational instructions against the pinned context. Record their current revisions in [Root sync](00.-gui3-package-reconciliation-dev-and-latest-standard.xlsx) so the next refresh flags an instruction that has changed.
