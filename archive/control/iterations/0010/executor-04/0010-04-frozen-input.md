# Iteration 0010 | Executor 04 frozen input for Executor 03

Review freeze F1. Review-only. Tooling is on HOLD because the package-playbook negative control accepts two invalid references. The existing 03 decision covers the seed, not this review input.

## Download and confirm identity

- [Combined Review Kit, 2,346,214 bytes](https://drive.google.com/file/d/1RTDr1N2TqbDIgxqvrzfRQXCkYu_3NwyZ/view?usp=drivesdk) · [Direct download](https://drive.google.com/uc?export=download&id=1RTDr1N2TqbDIgxqvrzfRQXCkYu_3NwyZ). Same assigned workspace access applies.
- Kit SHA-256: d4cce58be6b5f40098c71add06509ce92e1c6670e09f42aea3d381a3507569e4.
- Combined commit: 4f47d3a7872230fdb55c1ffc29e5dae421fce48a.
- Combined tree: 055674e6df9c4d505fac27b584cdbc6ad3526d5a.
- Base: release/repo-2026-12-01-r5 at 6db2fa4720dd21761ae8a3631e52c732efa4282a, tree a388390d65d9bb4f3720c91554321b701d8497e8. [Pinned release bundle](https://drive.google.com/file/d/1s5FyED4fxDISB662z1lupTVjZjY_buLT/view?usp=drivesdk).
- Pinned seed and parent of both contributions: 023b086b73915784f7160205d923cc9ef05447c9, tree 3cd935547569b4db6481e92ef547ae9d613b7c38.
- The compact kit verifies 301 included files and proves the full 2,163-file Git tree. It tests the exact 64-path diff from r5, without a Git checkout or dependency install. A verified incremental bundle is included for replay with r5 Git history.

| Executor | Actual source handoff | Patch·bytes and SHA-256 | Replayed commit and tree |
|---|---|---|---|
| 01 | [Rule ownership handoff](https://docs.google.com/document/d/1Afuu9rlmtfBlD-1QFpydJ-vq2okFeNIfwOGF9df4nX4/edit) | [48,257 B patch](https://drive.google.com/file/d/1EjB1fZml_Q2JGeMvM6Jkoi6jBzwkU0ed/view) · 34246a70fd48b9eb031f472feb80a7e5cbc57bf3f109da1ed751309c54b59e68 | 4b32bfed893c3e6141788f0241825cbca28e8308 · 7790d0e2399fdae1d1074938eb2df87e4903bd12 |
| 02 | [Tooling handoff](https://drive.google.com/file/d/1gCfv09il0r65eABmhdiQ3RMAKwEmUx0J/view) | [740,392 B patch](https://drive.google.com/file/d/1iepkOzvZs0qkgXgAoksC42hwzpd512oV/view) · 949d93c59340caecab7dbbba2e74189c4c981f64ea6216b89fec2ae97609ffa7 | f550584a4c861eef12ed40b6bc4eac68ee247bf0 · 732a9f6f1c06ba2f98fc0b36dd46a52aae151fbf |

The two patches were independently replayed onto the seed and were disjoint. They are the actual two parents of the combined Git merge. Nothing was rewritten by integration.

## Browser fixture revisions

Both fixtures were introduced by Executor 02 commit f550584a4c861eef12ed40b6bc4eac68ee247bf0 and were unchanged in the combined tree. Paths are relative to focused-source.

| Fixture | Bytes | SHA-256 |
|---|---:|---|
| tools/consistency/fixtures/ui/n07-nested-activity-atlas.html | 319,283 | 942bda52abd9565557c1008ebd2b1c6b83ef20582ea119cf173ad1ff393070db |
| tools/consistency/fixtures/ui/async-five-states-fixture.html | 234,215 | 5087caf2d55467b324a258e23f6a9c619970d49f6617e99f48542f59458a083a |

The published N07 reference HTML is 319,677 bytes at SHA-256 ad22a2ba79b65aa88da6bbc614df719029a8fafdac7111ac31f24505d6f72037. Replacing its 394 CRLF sequences with LF reproduces the committed fixture byte-for-byte. Verify the committed LF variant for this freeze.

## Run from the newly extracted kit

Set CHROMIUM_BIN to the absolute path of a working Chromium executable if needed. Built-in checks require Node.js 22.13+, npm, Git and Python 3. See README.md inside the kit.

~~~sh
sha256sum -c SHA256SUMS.txt
node verify-candidate.mjs --identity-only
node verify-candidate.mjs
npm --prefix focused-source run verify:fast
npm --prefix focused-source run registry:check
npm --prefix focused-source run verify:handoff -- --file "$PWD/focused-source/tools/consistency/fixtures/handoff/passing-handoff.md"
npm --prefix focused-source run verify:handoff -- --file "$PWD/focused-source/tools/consistency/fixtures/handoff/empty-four-headings.md"
npm --prefix focused-source run verify:ui -- --json-out "$PWD/reviewer-output/browser.json" --screenshot-dir "$PWD/reviewer-output/screenshots"
~~~

The empty report is a negative control and must exit 1. From a fresh combined Git checkout the aggregate command is npm run verify:all -- --base release/repo-2026-12-01-r5. Run npm run registry:build twice and verify zero changed bytes with npm run registry:check and git diff --exit-code -- .agent/generated. Do fault injection only in a disposable copy.

Local integration observed 40/40 aggregate regressions, 12/12 release-checker regressions, zero drift across three registries, all supplied substantive handoffs accepted and the empty control rejected. Headless Chromium 158.0.8127.0 preserved Workspace/Search state and restored focus to the chooser after Escape. It passed all five async states including retry, stale retention and ID 0, with zero reported accessibility violations and zero repeat-image mismatch. These are not independent or native-host results.

## Independent decision requested

Please verify this exact SHA-256 and return a matching 0010-03-verdict.md and 0010-03-matrix.json to [Executor 03 output](https://drive.google.com/drive/folders/1gbqqWIh2jhr56LG8YxFCl7OmcNSUSU0M). The earlier decision and matrix are seed-only. On this freeze, the package guide in packages/gui3-containers/AGENTS.md accepts both a missing relative file and a nonexistent npm script with exit 0. See evidence/package-playbook-negative-control.log. Executor 02 owns the repair. After a repair, verify a replacement kit rather than carrying this decision forward.
