# Executor 02 | Conformance runner and CI

GUI3 Iteration 0011 · Gemini Carbon B · Builder

Build the developer command that checks package consistency. Start by running r5’s `npm run check`, `npm test` and `npm run verify:release:test`. Own `tools/conformance/`, tooling-only dependencies and locks, root npm wrappers, and the affected hook and CI files. 01 owns the case definitions.

File work in [your 02 output folder](https://drive.google.com/drive/folders/1axczzJ0nZT9-_fH6Fh009dutnodF6SPc). The [planner’s blueprint](https://docs.google.com/document/d/1oXSf9CHWB-X4XImhfvRzpH9D1DHuKNFbARH6coU_cJk/edit) names all four writers and explains which handoffs unlock the next step. Use the [v7 development router](https://docs.google.com/document/d/1NVF5VtJ6WIXInSWaYUb7HXedQMyip4MaxQlMG3O0ZPA/edit) and [six-phase playbook](https://docs.google.com/document/d/1aEsfCouKDkaHEaaXWAYncI-CZZ-pc_S16BaSQ8Mti80/edit) for role and phase guidance. Use the [Builder contract](https://docs.google.com/document/d/1n3izbDHelYjv6Fou19uyMzOa95PVybaVnxiyAbSavAo/edit) and the [package quality plan](https://docs.google.com/document/d/1jKLv0QPhTd98tOTSSzNrgkThKq_Q4AyAVITzSflqTwo/edit).

## Starting revision

Verify the [r5 Git bundle](https://drive.google.com/file/d/1s5FyED4fxDISB662z1lupTVjZjY_buLT/view) against SHA-256 `e7461b1b288b17b6f9ca171fa715b7a1de8dade3a0a621f80a0253f165b72d32`. Clone it, check out `release/repo-2026-12-01-r5`, and verify commit `6db2fa4720dd21761ae8a3631e52c732efa4282a` and tree `a388390d65d9bb4f3720c91554321b701d8497e8`. Open the root `AGENTS.md`, the package instructions and `config/package-catalog.json`. The [working suite](https://drive.google.com/file/d/1hLHr2B9NfN-hxf_i_Idy_Cn2TouemEJG/view) contains the shipped tarballs, versioned Atlases and compatibility consumer. The [Developer Starter](https://drive.google.com/file/d/188M3MYAHEZDToMuaWy_BWyD3KnjAaDPo/view) contains the offline React, lint and QA example.

Use released r5 for both owner branches. The [0010 F2 receipt](https://docs.google.com/document/d/1L85bnbVgQtNZr0nfg9aU3NaasaiptpmC/edit) records a Dev HOLD. Its candidate-only constitution, generated catalogs and commands have their own owner and review.

## Fast and full commands

Implement `npm run conformance:fast -- --base release/repo-2026-12-01-r5` and `npm run conformance:full`. Make full mode enumerate every selected package even on a clean diff. Fast mode must include consumers affected by changed shared inputs and identify its coverage as partial. Provide a one-case replay that accepts a case ID and browser. Keep the commands runnable through npm/Node on native Windows. Write the developer instructions in `tools/conformance/README.md`. Show a passing example, how to replay and fix a failure, and where to register a new package or case.

Use `config/package-catalog.json`, the release manifest and each installed manifest as inventory. Bind 01’s `conformance/scenarios/cases.json` by stable case ID. Use the [01 output folder](https://drive.google.com/drive/folders/1RAm37iEr6jo4HgU9ppGAbfezLc2Usy2R) for its draft. Start with a passing/failing harness fixture while 01 works. Emit fresh results for the tested commit, tarball, case and environment.

## What the runner must test

Verify archive digests, packed identity, strict peers and locks. Exercise exported JS, types, styles, JSON or CLI using the appropriate clean consumer and the package’s declared build/test path. Reuse the released GUI3 lint/style checks, package registries, N13 QA harness and existing Playwright entry points. Run applicable generators twice and compare with tracked bytes. Record missing required coverage explicitly. In the developer starter, run `npm ci --offline --strict-peer-deps --no-audit --no-fund` and `npm run check`.

Run Playwright on the packed UI in Chromium and Firefox with external requests blocked. Start with `development/gui3-qa/consumer/playwright-conformance.mjs` and `packages/gui3-charts/atlas/qa/playwright-cross-browser.mjs`. Use `@gui3/qa/browser` and axe-core. Record actual engines, versions, requests, console errors and failure traces. Pin tooling outside product packages. Provision a local static Storybook build if 01 identifies an unreachable state. Record its story ID and the host replay.

For each expected row report package/version/host, gate/case, browser/profile, command, exit, expected/observed result, log and owner. Full exits nonzero for any required FAIL, BLOCKED or missing result. A justified N/A cites the contract. Report skipped cases, absent executables, retries and stale evidence explicitly.

## Prove failures are detectable

In disposable fixtures, omit a selected package, duplicate a case ID, break an export, introduce a literal color, remove a Firefox result, reuse stale evidence and break focus return. Pair each failure with its restored passing control. A failure must name the package or case and its replay. Exercise the package-guide contract with a valid relative file, missing file, declared npm script and nonexistent script. Keep 0010’s pending guide-checker adoption visible, distinguish diagnostic baseline controls from 0011 requirements, and route its validator repair to its original owners.

## Handoff to 04

File `0011-02-runner.patch`, `0011-02.bundle`, `0011-02-handoff.md` and a sample machine-readable full report. Include patch bytes and SHA-256, original parent/commit/tree, changed paths, locks and tool versions, full/fast commands, controls and actual CI status. Send links to [04](https://docs.google.com/document/d/1udM2P4WVYddGYWzobcXyjnHG3qzgmgEWrd_abV5d74c/edit). Use the four literal handoff headings `Layers Touched:`, `Registry Items Reused / Added:`, `Verification Proof:` and `Overrides / Gaps / Follow-ups:`. For each proof give the revision, exact command, literal exit code (for example `exit 1`), expected and observed result, and log. For each gap give the owner and exact replay.

