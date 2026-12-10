# GUI3 Iteration 0010 · Executor 04 integration receipt · F2 HOLD
## Layers Touched:
Executor 02's four tooling and test files only. Parent F1 4f47d3a7872230fdb55c1ffc29e5dae421fce48a, tree 055674e6df9c4d505fac27b584cdbc6ad3526d5a. F2 9211088feec272a5383b0157c2b2ba9f5d6deee8, tree a86e0d1e3a6893fb5876123e75b0172c9fbf8757. R2 remains open. No independent F2 verdict.
## Registry Items Reused / Added:
The three existing catalogs regenerated twice with zero drift. No new registry entries.
## Verification Proof:
[Download the F2 kit](https://drive.google.com/uc?export=download&id=16_RihfvXIc_zsXSy4Q93ZYCCenNkARq5) · 6,659,344 bytes · SHA-256 f075c169386dad34b16a49ea4c04ce021911e0ce6bfec396e62f17451cf7005f. Download compared byte-for-byte. Archive integrity, full Git replay, fsck and Chromium on the downloaded kit each passed, exit 0.
[Owner handoff](https://docs.google.com/document/d/1RnENr1dtKysFbr7dUasioaSdu-hjiN3blJjDOQxe5F8/edit) · [patch](https://drive.google.com/file/d/1rp8gsTGRGcxUAsAPFXFtVzQ-uLhnf8wA/view) · 24,293 bytes · SHA-256 3833ab3a658733cb69a10cc7f66317912e0fadf6e779db710e22e9b9b4957356. Deterministic git am reproduced the declared parent, commit and tree. Earlier patch digests: 01 34246a70fd48b9eb031f472feb80a7e5cbc57bf3f109da1ed751309c54b59e68; 02 949d93c59340caecab7dbbba2e74189c4c981f64ea6216b89fec2ae97609ffa7.
Base release/repo-2026-12-01-r5 at 6db2fa4720dd21761ae8a3631e52c732efa4282a. Run python replay.py review-checkout for a complete offline checkout with r5 as the shallow boundary. For full ancestry, use the [r5 bundle](https://drive.google.com/file/d/1s5FyED4fxDISB662z1lupTVjZjY_buLT/view), SHA-256 e7461b1b288b17b6f9ca171fa715b7a1de8dade3a0a621f80a0253f165b72d32, then git fetch <F2-kit>/0010-combined.bundle HEAD and git checkout --detach FETCH_HEAD.
Clean npm run verify:all -- --base release/repo-2026-12-01-r5 passed 42 tooling/repository and 12 release tests. Fast, registry, substantive handoffs and Chromium passed. Empty handoff rejected, exit 1. Seven R1 faults failed with the required diagnostic and all three R1 positive controls passed. The 23 positive-control scenarios yielded 22 expected exits and one known mismatch (O4). H3n used an equivalent no-final-newline fixture; exact reviewer bytes were unavailable. Evidence and commands are in the kit.
## Overrides / Gaps / Follow-ups:
03 to review F2 and file a verdict and JSON matrix naming this digest, commit and tree. 01/planner to restore the ARCH-03 license-notice obligation or record a disposition. O4 remains reproducible on the original repair report, exit 1. 02/04 to align the gate and report convention; rerun npm run verify:handoff -- --file <report>. 03 owns exact H3n replay and independent retesting. Review F1 observations O1–O7 against F2. Native host and hosted CI evidence remain open.
[F1 freeze](https://docs.google.com/document/d/1DLSkdnNfbI5heqdAh9dpFef_TZTapb1V/edit) · [F1 verdict](https://drive.google.com/file/d/1cSQ2DLhYGPyzw1zy0PPbLWOf5zLmTxYL/view) · [F1 matrix](https://drive.google.com/file/d/1ZWqlMZDQTQZc9dVH1kledBfh8t-hZAx5/view) · [F1 post-verdict Phase 5 log](https://drive.google.com/file/d/1AwalbWJsdulI6PUN4o2dMc1P93Ftc8PP/view).

## Integration decision and Phase 5
F2 on HOLD. The F2 digest and review request were filed in [03's shared assignment](https://docs.google.com/document/d/1m2x6CKj6Gq4lR_TCcdIWGg7Is2BN2X13cNGnMXN8GmY/edit). [Current F2 frozen-input receipt](https://drive.google.com/file/d/1SBJw_fzZ9hkjDQqQE-MV4mG9kzNa3HQx/view).
F1 post-verdict Phase 5 tested merge-stack commit 4f47d3a7872230fdb55c1ffc29e5dae421fce48a. The command npm run verify:ci -- --event merge_group --base release/repo-2026-12-01-r5 ran locally, hosted=false, exit 0. No configured Git remote or connected repository under the project name was found. Hosted CI maintainer and 04 to supply the actual hosted PR and queue run IDs, exact tested stack and logs.
On F1 npm run audit:debt -- --json returned exit 0. Constitution 47 physical lines; zero active overrides, no owner or age entries, and zero new active suppressions. No introduced package dependencies or package export-map changes. extractOverrideLedger has no caller in the reviewed tree. 02 to assess reuse with O2. [Post-verdict audit and queue log filed against Dev](https://drive.google.com/file/d/1AwalbWJsdulI6PUN4o2dMc1P93Ftc8PP/view).
04 to repeat Phase 5 after 03 files its matching F2 decision. No approval filed. Prior freeze and receipt retained below.

---

## Historical F1 receipt
# GUI3 Iteration 0010 | Executor 04 integration receipt

Disposition: HOLD. The first combined review input was filed and delivered to 03. This is the current integration receipt, not a Phase 5 closeout or approval. No product pins, Container Atlas pins, shared release branches, or active workflow pointers were modified.

### F1 historical — Layers Touched

- Isolated staging branch staging/iteration-0010 over the pinned release/repo-2026-12-01-r5 (6db2fa4720dd21761ae8a3631e52c732efa4282a), through the pinned seed 023b086b73915784f7160205d923cc9ef05447c9, tree 3cd935547569b4db6481e92ef547ae9d613b7c38.
- 01 contributes 13 handbook and routing paths. 02 contributes 31 verification, CI, hook and test-fixture paths. The sets are disjoint, and both exact contributor commits were recovered as parents of the merge. 04 changed no contributor file.
- Combined Git commit 4f47d3a7872230fdb55c1ffc29e5dae421fce48a, tree 055674e6df9c4d505fac27b584cdbc6ad3526d5a. Reviewed change set from r5 covers 64 paths. No selected product source or package manifest changed.
- Filed evidence in the assigned 04 outputs and a HOLD marker with the [Dev candidate](https://docs.google.com/document/d/170fvnY-7K1SOmCpY39Rc3Vejg7RvtLJP/edit?usp=drivesdk&ouid=111787059483450456582&rtpof=true&sd=true). No approval filing made in the [planner blueprint](https://docs.google.com/document/d/1yDNCoA7x-JSY8MxFrWMdIQFipPUSjHd-5Dxu2J-LrVk/edit), [Dev index](https://docs.google.com/document/d/18cgn64caboUb2zu8BYadJYjww93FGFXfhaoQtLCZZSU/edit), or [Latest Standard developer workflow](https://docs.google.com/document/d/15W0xZJAdKRI3ohNMtbQ9pHqaV8rgDQzNDCRajaBQw18/edit).

### F1 historical — Registry Items Reused / Added

- Reused N07 NestedActivityBar from @gui3/containers, focus-ring / --gui3-focus-ring, and the QA bridge commands ui.inspect and engine.execute from packages/gui3-qa/src/host.ts. Registry items added: None.
- Identical bytes on both regenerations for command-registry.json, component-registry.json, and token-manifest.json. N07 native shortcut contribution remains a host concern, not a QA bridge feature.

### F1 historical — Verification Proof

**Actual handoffs and freeze**

| Executor | Verified handoff and patch | Recovered Git revision and SHA-256 |
|---|---|---|
| 01 | [Handoff](https://docs.google.com/document/d/1Afuu9rlmtfBlD-1QFpydJ-vq2okFeNIfwOGF9df4nX4/edit) · [48,257 B patch](https://drive.google.com/file/d/1EjB1fZml_Q2JGeMvM6Jkoi6jBzwkU0ed/view) | Commit 4b32bfed893c3e6141788f0241825cbca28e8308 · tree 7790d0e2399fdae1d1074938eb2df87e4903bd12 · SHA-256 34246a70fd48b9eb031f472feb80a7e5cbc57bf3f109da1ed751309c54b59e68 |
| 02 | [Handoff](https://drive.google.com/file/d/1gCfv09il0r65eABmhdiQ3RMAKwEmUx0J/view) · [740,392 B patch](https://drive.google.com/file/d/1iepkOzvZs0qkgXgAoksC42hwzpd512oV/view) | Commit f550584a4c861eef12ed40b6bc4eac68ee247bf0 · tree 732a9f6f1c06ba2f98fc0b36dd46a52aae151fbf · SHA-256 949d93c59340caecab7dbbba2e74189c4c981f64ea6216b89fec2ae97609ffa7 |
| 04 | [Frozen input](https://docs.google.com/document/d/1DLSkdnNfbI5heqdAh9dpFef_TZTapb1V/edit?usp=drivesdk&ouid=111787059483450456582&rtpof=true&sd=true) · [2,346,214 B combined review kit](https://drive.google.com/file/d/1RTDr1N2TqbDIgxqvrzfRQXCkYu_3NwyZ/view?usp=drivesdk) | Commit 4f47d3a7872230fdb55c1ffc29e5dae421fce48a · SHA-256 d4cce58be6b5f40098c71add06509ce92e1c6670e09f42aea3d381a3507569e4 |
| 03 | [Actual verdict](https://docs.google.com/document/d/1-ynRI-1hckushMFvXyv4Y9WzG5N35n9t/edit) · [actual matrix](https://drive.google.com/file/d/1NKeslQJpZnr-N92PIKWSPCeItakc_YV8/view) | CHANGES_REQUESTED for seed preflight only, tested SHA-256 628277aa5591b6f4291b82a19215b5e87f880bcdd380449c9ac60e422871a0cf. The matrix records combinedFreezeSha256 as null. No verdict or reviewed digest yet for F1. |

Both source patches were replayed separately onto the seed, and both patch hashes, Git parents, commits and trees matched. The kit uploaded to 04's assigned folder was downloaded again, checked against its exact byte count and SHA-256, compared byte-for-byte, and archive-tested with exit 0. [Executor 03's assignment](https://docs.google.com/document/d/1m2x6CKj6Gq4lR_TCcdIWGg7Is2BN2X13cNGnMXN8GmY/edit) has the receipt, digest and review request.

**Gate and queue evidence**

Revision 4f47d3a7872230fdb55c1ffc29e5dae421fce48a. Runtime Linux, Node.js 24.22.3, npm 11.19.1, Git 2.56.1 and HeadlessChrome 158.0.8127.0 via CHROMIUM_BIN. Proof logs are in the kit's evidence directory.

| Executed command or control | Exit | Observation |
|---|---:|---|
| npm run registry:build (twice) | 0, 0 | 3 catalogs, 0 updated both times. |
| npm run registry:check and git diff --exit-code -- .agent/generated | 0, 0 | No generated drift in clean Git checkout. |
| npm run verify:all -- --base release/repo-2026-12-01-r5 | 0 | 40/40 repository/consistency and 12/12 release-checker tests. No affected selected product package. |
| npm run verify:fast -- --base release/repo-2026-12-01-r5 | 0 | Fast gate passed on the base diff. |
| npm run verify:handoff -- --file [substantive 01, 02 and passing fixture] | 0, 0, 0 | All four sections populated in each report. |
| npm run verify:handoff -- --file tools/consistency/fixtures/handoff/empty-four-headings.md | 1, expected | All four empty sections were rejected. |
| npm run verify:ui -- --json-out [outside checkout] --screenshot-dir [outside checkout] | 0 | N07 Search retained across groups and Escape restored chooser focus. All five async outcomes, retry, stale retention and row ID 0 verified. No reported headless a11y violations or repeat-image pixel drift. |
| node verify-candidate.mjs and npm --prefix focused-source run verify:ui | 0, 0 | Fresh extraction independently runnable without installing npm dependencies. Verified 301 files, logical tree, both patches and fixture hashes. |
| git bundle verify [kit bundle], git fetch [kit bundle] HEAD and node verify-candidate.mjs --identity-only [full archive] | 0, 0, 0 | Pinned r5 clone advanced to the exact merge. All 2,163 full-source files matched. |
| node tools/consistency/check-guidelines.mjs on separate missing-link and missing-script package-playbook controls | 0, 0, both incorrect | Expected exit 1 with [path] and [command]. Corresponding real link and npm script controls both passed. See package-playbook-negative-control.log. |
| npm run verify:ci -- --event merge_group --base release/repo-2026-12-01-r5 | 0 | Local simulation only, hosted=false, 21,493 ms. Tested merge stack SHA 4f47d3a7872230fdb55c1ffc29e5dae421fce48a. No hosted event/run ID. Log: evidence/local-merge-group.log. |

The ambient Chromium wrapper could not launch. Inspection located a working Chromium executable, and the clean-checkout and compact-kit gates were rerun with CHROMIUM_BIN. No source or gate was changed. The N07 fixture digest is for the committed LF-normalized bytes. Provenance is in the frozen receipt and evidence/n07-provenance.log.

### F1 historical — Overrides / Gaps / Follow-ups

- Overrides authorized or added by integration: None. No suppression, export, or dependency cleanups were committed.
- Executor 02 owns the [blocking package-reference repair](https://docs.google.com/document/d/1pu160uXssN-wMtp1FpXU--SFQu90OXXu/edit?usp=drivesdk&ouid=111787059483450456582&rtpof=true&sd=true). Current checker omits nested package playbooks from reference validation. Return a patch and exact parent, tree and digest with both failing cases and passing controls. 04 then verifies, integrates, reruns and issues a new freeze.
- Executor 03 owns the decision and matrix on the exact freeze. The seed verdict cannot substitute. File matching outputs in [the assigned folder](https://drive.google.com/drive/folders/1gbqqWIh2jhr56LG8YxFCl7OmcNSUSU0M). A repaired freeze requires a fresh decision.
- Executor 04 owns Phase 5 after a matching independent verdict. Rehydrate the exact tested checkout, rerun the queue command and record its SHA, event, exit and log. Run npm run audit:debt -- --json and independently check active override age/owner, suppression drift and dependency/export debt. No Phase 5 decision check is claimed on an unreviewed input.
- Repository CI maintainer and Executor 04 own missing hosted evidence. No connected target or hosted queue run for the exact stack was identified. Record the actual event/run or leave this gap explicit. Headless Chromium does not satisfy native Code-OSS keyboard or cross-window focus checks.
- Coordinating planner and owning hosts retain the pre-existing native shortcut and wire-schema follow-ups. Scope or policy decision by 04: None.
