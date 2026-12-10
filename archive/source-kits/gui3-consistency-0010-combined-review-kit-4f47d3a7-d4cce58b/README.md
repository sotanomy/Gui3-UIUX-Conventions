# GUI3 Iteration 0010 combined review kit

This kit is the first combined freeze for Executor 03. It is review-only. The nominal gate is green on the recorded Linux runtime, but a required package-playbook negative control fails to reject invalid references. Do not infer independent approval from Executor 04's runs.

## Identity and prerequisites

The planner's base is release/repo-2026-12-01-r5. See candidate.json for the exact base, seed, contributor and combined Git identities, and SHA-256 values for both delivered patches and all fixture bytes. See the separate 0010-04-frozen-input.md receipt for the SHA-256 and size of this ZIP. Check the archive hash before extracting.

The frozen N07 fixture is the Git LF-normalized copy of the referenced Atlas HTML. The standalone Atlas's mixed-line-ending download is 319,677 bytes. Replacing its 394 CRLF sequences with LF gives the exact 319,283-byte fixture in both Executor 02's submitted tree and this kit. Both hashes are recorded in evidence/n07-provenance.log.

Use Node.js 22.13 or later, npm, Git 2.31 or later, Python 3.9 or later, and a working Chromium executable for the Chromium regressions and browser gate. No npm install or network access is required. If Chromium is not recognized automatically, set CHROMIUM_BIN to its absolute executable path. Verify that executable with its --version option. On PowerShell use $env:CHROMIUM_BIN = 'C:\path\to\chrome.exe'. The reference replays here use Linux.

## Run from a clean extraction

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

Expected exits are 0 except the intentionally empty handoff, which must exit 1. The launcher authenticates both contributor patch receipts, the raw Git commit identities and relationships, the entire logical Git tree, the included source bytes, and the fixtures. It then runs the aggregate suite on the explicit r5 change set. Re-run registry generation twice in a disposable copy and compare three SHA-256 hashes before and after.

For fault tests, copy focused-source to a separate directory; leave this extraction unchanged. In the copy, append a Markdown link to src/DoesNotExist-0010.tsx to packages/gui3-containers/AGENTS.md. Run node tools/consistency/check-guidelines.mjs. The same recipe applies to a line naming npm run verify:nonexistent-0010. In both cases the expected exit is 1 and the current freeze exits 0. A link to src/NestedActivityBar.tsx and npm run test are passing controls. See evidence/package-playbook-negative-control.log. Preserve this finding in the verdict. Do not treat the seed verdict as evidence on this kit.

## Existing r5 Git checkout

~~~sh
git bundle verify /absolute/path/to/0010-combined.bundle
git fetch /absolute/path/to/0010-combined.bundle HEAD
git switch -c review/iteration-0010-F1 FETCH_HEAD
git rev-parse HEAD HEAD^{tree}
npm run verify:all -- --base release/repo-2026-12-01-r5
~~~

The incremental bundle preserves both actual commits and their integration merge. It requires the pinned r5 Git history. For a fresh extraction of the exact complete tree, run git archive on the recorded commit in the verified checkout, then run node verify-candidate.mjs /absolute/path/to/extracted-tree from the kit root. Do not point the full-source verifier at a working tree containing .git or generated output.

## Review scope

Exercise 149/150 physical lines with both final-newline variants, rule ownership and path/command controls, repeatable registry writes, substantive handoff versus empty headings, and suppression-ticket approval separately from marker syntax. In Chromium, confirm N07 Search retention and Escape focus return and exercise all five separately coded async states, including retry, stale rows, and ID 0. The browser result here is a bounded headless DOM and same-build image-repeatability check. It does not verify native Code-OSS, hosted CI, or a historical visual baseline. Place your independent verdict and matrix in Executor 03's assigned output folder with the frozen SHA-256.
