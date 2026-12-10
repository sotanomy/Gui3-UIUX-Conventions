# GUI3 incremental convention coverage
Dev checker 0.1.0-alpha.1 · 2 December 2026 · Node.js 24 · Git for source comparisons

When a convention changes, use this tool to find its affected rules, cases and consumers. The normative rule is [GOV-COV-001 in Latest Standard](https://docs.google.com/document/d/15W0xZJAdKRI3ohNMtbQ9pHqaV8rgDQzNDCRajaBQw18/edit#heading=h.hv5lyv6szre2). The [0012 qualification plan](https://docs.google.com/document/d/1SV2uiAx0F6-MTKV3lIv_NZnrwmOo8k9tWKHIfOIbru4/edit) assigns the four roles. The checker reads the existing controls, scenarios, profiles, package coverage and peer catalog from the [governance pilot](https://drive.google.com/file/d/1fkkCEQ64oQFwAA6a-kp-cLPbTVBAYSqg/view).

## Try the filed change
Extract the ZIP. Open a terminal in the directory containing this README and run:

```sh
node replay.mjs
```

No npm install or network access is required for this replay. It runs the regression tests, regenerates the two actual reports, compares their bytes and demonstrates HOLD with one required mapping removed. Git must be on PATH for the committed TSX example. The sample was executed on Linux. The commands use Node APIs and are written as single lines for native PowerShell as well.

The live inventory contained 126 files across 41 descendant folders. Two existing Documents changed. The development standard defines the requirement. The release index links readers to it. The baseline governance kit contributed 13 selected package identities, 9 controls and 2 browser scenarios. Its SHA-256 and the five copied file digests are in samples/r5-pilot-registry/provenance.json. This register is a working pilot input. The wider pipeline still has an N13 HOLD.

## Run on a new development change
1. Use the previous approved source and coverage register as the base. Create a separate Dev handoff for the proposed convention. Keep the previous inventory, decisions and evidence addressable. For a Git change, identify the approved ancestor and the proposed commit.
2. Capture the current Latest Standard tree, including its newly added folders and documents. Use the same account and access scope for both inventories. An existing read-only Google Drive access token may be supplied in the GUI3_DRIVE_READ_TOKEN environment variable. A connected executor may instead export the same inventory format. Live HTTP capture walks all owned folders, follows every result page and requires two matching scans before writing the file. Standard exports use stable Drive IDs, parent, file name, MIME type and last-modified time for files. Retain the exact source document revision or binary SHA separately in the coverage handoff. External shortcut targets require an explicit source identity if their contents affect the convention.
3. Compare the old and proposed registers. Point --base-kit and --head-kit to the respective tools/design-governance directories, or equivalent read-only copies of the five inputs listed in provenance.json. Use all three Git flags for implementation work. Without them, the report covers Drive metadata and the two registers only. The source mode reads actual committed blob identities, modes and paths. Uncommitted edits require a Dev commit for replay.
4. 01 assigns every changed row to its stable rule IDs. Reuse a case when it already covers the new behavior. Name the successful example, the deliberately broken example and the affected packages. A UI change also names a browser control and a scenario. A documentation-only change records an explicit reason for the classification. Copy the two digests from the difference into the handoff. Use samples/decisions.json as the example.
5. 02 executes the listed checks and deliberate faults. 03 independently reviews the evidence and any retirement. 04 records the candidate commit/tree or document revision, kit and policy hashes, runtime, exact commands, exits and logs. At promotion, run the complete governing suite and applicable host and accessibility checks. At each release or scheduled governance audit, reconcile the whole inventory, resolve stale exceptions and assign gaps. A changed denominator stays visible in registryCounts.

```sh
node coverage-delta.mjs capture --out latest-next.json
node coverage-delta.mjs diff --base approved.json --head latest-next.json --base-kit old/tools/design-governance --head-kit next/tools/design-governance --git-repo repo --git-base APPROVED_SHA --git-head CANDIDATE_SHA --out change.json
node coverage-delta.mjs check --base approved.json --head latest-next.json --base-kit old/tools/design-governance --head-kit next/tools/design-governance --git-repo repo --git-base APPROVED_SHA --git-head CANDIDATE_SHA --decisions handoff.json --out routing.json
```

For a Drive-only proposal, omit all three Git flags. The --out option creates a new file exclusively. Without it the command prints JSON on stdout. Keep newly generated files in a new run folder.

## Handoff fields
Each handoff has schema (1), base, head and rows. Each row uses the key from the difference, stable rules, owner, reason and disposition. Drive edits carry sourceRevision.before and sourceRevision.after as applicable. Release owners verify those references against the authoritative source.

| Disposition | Fields and effect |
|---|---|
| cover | Provide surface (ui or non-ui), packages, checks, cases, expected and fault. Use * for unknown or shared scope. UI needs a known browser control and a registered user scenario. |
| editorial | Scope this to folder metadata or an edit to an existing document. Record noBehaviorChange. The reviewer confirms that the edit preserves the expected behavior. A new convention gets a coverage mapping. |
| retired | Preserve the prior key and evidence. Provide reviewer, decisionRef and successor or retirementReason. Approval and reviewer identity are checked independently. |

The comparison recognizes additions, changed items and retirements for package records, compatibility entries, held packages, package bindings, control IDs, required-profile memberships, required assertions, case IDs and observed facts. A renamed Drive file keeps its ID. A Git path move appears as the old path retiring and the new path entering, while public rule and case IDs can carry forward. Reverse peer dependencies are calculated across both registers. Unmapped consumers select a full run. A missing mapping blocks the handoff.

## Interpret an exit
0 for diff or capture means the comparison or inventory was produced. For check, 0 means MAPPED or NO_CHANGE. A mapped report gives commands to run. It supplies no PASS evidence for those commands. Exit 1 means a complete comparison found missing or invalid mappings. Exit 2 identifies an unusable input, stale comparison, duplicate key or run error. Historical PASS, FAIL and HOLD receipts keep their original scope and revision.

Capture and comparison are read-only. The sample's Drive inventory and source revisions came from the connected project account. Its Git mutation and negative fixtures are deliberately local. The downloaded checker has no installed hosted trigger. Use it at the existing change and release gates. [Google Drive listing API](https://developers.google.com/workspace/drive/api/reference/rest/v3/files/list)
