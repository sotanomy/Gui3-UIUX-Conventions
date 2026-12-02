# GUI3 Iteration 0007

## Verify the contents of Latest Standard before a release

Independent QA accepted the integrated checker for local Git adoption. It passed all 28 acceptance cases on Linux, including clean r4 and individually corrupted copies. The strict offline shared-host replay also passed. Windows execution is unverified.

Open the [integrated Git bundle](https://github.com/duongtu-codex/Gui3-UIUX-Conventions/blob/55a4765c82d532320e2c4af08d26336fa4cbbff9/archives/GUI3-0007-integrated-release-checker.bundle) and [operator guide](0007/executor-04/GUI3-0007-04-operator-guide.md) to review the candidate. The [final QA verdict](0007/executor-03/GUI3-0007-03-final-acceptance.md) and [test matrix](0007/executor-03/GUI3-0007-03-final-acceptance-matrix.json) record independent acceptance. The published working download remains r4. Filing the corrected selection and dated Drive inventory needed to repeat the full r4 rehearsal awaits the owner’s authorization.

Start from the [four published r4 files](../../latest-standard/releases). Build one read-only command that tells a release owner whether a proposed delivery contains exactly the selected working software and its matching Git source. Its output should identify the exact file to remove, restore or correct before anything is published.

# Why this iteration

The r4 working ZIP passed its [release checks](../00.-gui3-package-reconciliation-dev-and-latest-standard.xlsx). When run against those same bytes, the older script tools/gui3-release/r3/verification/check-package-atlases.py exits 1 because it expects verification/offline-entry-checks.json. That QA report belongs in Dev. The [filing rule](../00-start-here-what-may-enter-gui3-latest-standard.md) already says which files can enter Latest. This iteration makes that rule testable from a local checkout.

Iteration 0005 still owns the held MasterDetail recipe and Charts Canvas F-1c. Iteration 0006 owns developer navigation, including the pending Dev bridge move and its index wording. At planning time all eight output folders held assignment Docs only. Some navigation changes are visible in Latest. Reopen the slots and verify any active session before dispatch. [0005 workspace](0005)   [0006 workspace](0006)

# Baseline and scope

Use r4 tag release/repo-2026-11-30-r4, commit e380dee70a7cf0b79faef1154e102bcf8c19345c and tree 20d8a05f2785d3a21c32559a1b9d2b5430042c0b. The runtime ZIP is 95,767,377 bytes. Extract it and open START-HERE.html. The four release files are the runtime ZIP, repository ZIP, Git bundle and the three-entry checksum receipt. [Runtime ZIP](https://github.com/duongtu-codex/Gui3-UIUX-Conventions/blob/55a4765c82d532320e2c4af08d26336fa4cbbff9/archives/GUI3-Latest-Standard-Working-Release-2026-11-30-r4.zip)   [Repository ZIP](https://github.com/duongtu-codex/Gui3-UIUX-Conventions/blob/55a4765c82d532320e2c4af08d26336fa4cbbff9/archives/GUI3-UIUX-Conventions-Repository-2026-11-30-r4.zip)   [Git bundle](https://github.com/duongtu-codex/Gui3-UIUX-Conventions/blob/55a4765c82d532320e2c4af08d26336fa4cbbff9/archives/GUI3-UIUX-Conventions-Repository-2026-11-30-r4.bundle)   [SHA-256 file](../../dev/previous-dev-releases/gui3-previous-releases/GUI3-Latest-Standard-2026-11-30-r4.sha256)

Identify all 13 selected npm packages and their 13 dedicated demos. Five packages have formal pins. Standalone Containers uses alpha.4. The shared Charts, Tree, Table and Forms host uses alpha.3. The optional full UI Container reference site is an external download. Its interactive HTML and editable source are local. The release includes 98 manifest-listed files plus the manifest and internal checksum file. [Distribution](../00.-gui3-package-reconciliation-dev-and-latest-standard.xlsx)   [Demo Atlases](../00.-gui3-package-reconciliation-dev-and-latest-standard.xlsx)

One [Charts folder](../../latest-standard/gui3-charts) owns the nested [offline bridge folder](../../latest-standard/gui3-charts/gui3-echarts-offline-bridge) on Drive. Count @gui3/charts and @gui3/echarts-offline-bridge separately. ZIP and Git paths are resolved from their manifests. The accepted r4 ZIP contains packages/gui3-echarts-offline-bridge/. An identical parent name across Drive, ZIP and Git is unnecessary.

All working changes and evidence belong in the [0007 workspace](0007). Release downloads, package pins, shared indexes and Site stay under their current owners. The outcome of this iteration is a reviewed repository candidate with a rehearsal record. A release owner can make a later adoption decision.

# Four copy-ready assignments

## 01 · Gemini Carbon A — Freeze the approved inventory

Own the machine-readable selection and its provenance. Build the expected inventory from the signed-off r4 receipt, Distribution, Demo Atlases and the registered Drive folders. Cross-check the known-good r4 bytes. Classify the release instructions, package/demo pairs, adopted references, compatibility assets and the optional external export. Freeze the rule file and a separately captured read-only listing of the applicable Drive parents.

Hand off selection-r4.json, drive-inventory.json and the evidence crosswalk to 02, 03 and 04\. [Open full prompt](0007/executor-01/gui3-iteration-0007-executor-01-gemini-carbon-a-specify-the-approved-r4-inventory.md)   [Open slot output folder](0007/executor-01)

## 02 · Gemini Carbon B — Build a local, read-only verifier

Own the verifier implementation on a working branch from the r4 tag. Reuse the existing repository exporter’s ZIP/tree checks, the package catalog and the strict-consumer replay where relevant. Keep the historical r3 verifier usable with r3. Supply one documented command with a concise result and a machine-readable report.

Hand off verifier patch or branch bundle, usage and a candidate report to 03 and 04\. [Open full prompt](0007/executor-02/gui3-iteration-0007-executor-02-gemini-carbon-b-build-the-offline-release-checker.md)   [Open slot output folder](0007/executor-02)

## 03 · Opus 5.5 — Independently test the known release and broken copies

Own the independent test fixtures and scoped verdict. Start from fresh downloads and copies you control. Exercise one known-good release and one change per failing case. Verify failure reasons so a generic outer checksum mismatch cannot mask a broken content check.

Hand off test fixtures, matrix, commands and independent verdict to 04 and planner. [Open full prompt](0007/executor-03/gui3-iteration-0007-executor-03-opus-5.5-test-clean-and-contaminated-releases.md)   [Open slot output folder](0007/executor-03)

## 04 · GPT Sol 6.2 — Integrate the checked candidate and rehearse filing

Own the integrated repository candidate and the final rehearsal record. Combine the reviewed inputs on a staging branch from r4. Reopen the actual Drive destinations read-only, then compare them with the rehearsal output. Write the candidate handoff and evidence to your slot in Control.

Hand off integrated Git candidate, operator guide and read-only rehearsal record to 03 for final replay, then planner. [Open full prompt](0007/executor-04/gui3-iteration-0007-executor-04-gpt-sol-6.2-integrate-the-checker-and-rehearse-the-re.md)   [Open slot output folder](0007/executor-04)

# Dispatch and handoff

01 and 02 can start in parallel when their slots are free. 02 reproduces the old command and builds against a miniature fixture while 01 freezes the selection. 03 can prepare independent failure cases in parallel. Its acceptance run waits for the exact 01 input hashes and 02 revision.

04 is the sole integrator. It begins after 03 has reviewed the frozen inputs. It returns the integrated commit to 03 for the final replay. The planner closes 0007 only after the final commit, verdict and readback point to the same inputs. A failed case returns to its owner in the same slot.

Allow at most four active executors across GUI3. A prompt in a folder records an assignment. Check the actual session claim before starting a new one. A busy slot queues this work. Resume by reopening the existing slot folder and reading its latest handoff.

# What counts as done

1\. Known-good r4 passes from a fresh local checkout with the independently frozen selection, actual downloaded bytes and a dated Drive listing. The checker validates the full member set, tarball identities and hashes, all dedicated demo entries, the allowed compatibility dependency and the four-file delivery. It runs offline. A live folder observation carries its own timestamp.

2\. Controlled copies fail individually for an extra QA file, an unapproved file with an ordinary name, a missing demo, a held package, a misplaced or duplicated Drive bridge, modified package bytes, a different source tree and a stale release-folder file or incorrect checksum. Each failure reports the specific path, identity or parent. At least one case has internally consistent modified hashes and a test receipt, so the test exercises the independent selection.

3\. The repository ZIP and the offline bundle clone resolve to the recorded tree. Existing root checks and strict shared-host replay pass on their supported inputs. The operator guide includes copyable Windows PowerShell and POSIX commands and states which environments were actually tested.

4\. 03 records its independent verdict against 04’s final revision. 04 files the command, input hashes, pass/fail report, Drive readback and any outstanding owner/action in its Control folder. A missing input or material mismatch is recorded as HOLD. No r5 release is scheduled by this plan.

# Standing instructions

[Shared execution context v6](../skills/01.-gui3-shared-prompt-context-v6-workbench-conventions-and-selected-consumer-package.md)   [Latest release index](../../latest-standard/00.-gui3-latest-standard-release-index.md)   [Git download and update guide](../00.-gui3-source-repository-downloads-and-local-git-update.md)   [Dev index](../../dev/00.-gui3-dev-package-and-atlas-index.md)   [Package approval quality plan](../../latest-standard/gui3-plans-specs/05.-gui3-package-approval-quality-plan-working-builds-evidence-and-package-decisions.md)   [Ideas and adopted references catalog](../../ideas/refs/00.-gui3-ui-ux-reference-apps-master-catalog-refs-apps-convention.md)
