
# GUI3 design-system governance
Version 0.1.0-alpha.1 · Dev candidate · r5 · Node 24.x · four executor roles

This pilot runs the existing GUI3 tokens, lint configurations, QA harness, Atlas and register-inspector fixture through one declarative control pack. The 13-package inventory and the pilot behavior coverage have separate denominators. Open `policy/package-coverage.json` to see which packages have direct checks and which scenario to add next.

## Run on a workstation
Extract the kit and enter its source directory. From an r5 Git checkout, the included incremental bundle can first reconstruct the frozen commit. See START-HERE.md at the top level of the kit.

```sh
cd tools/design-governance
npm ci --strict-peer-deps --no-audit --no-fund
npm run browsers
npm test
npm run static
npm run verify
```

Use the commands above in native PowerShell, Command Prompt or a POSIX terminal with Node 24. Node packages and browsers require one-time provisioning. Browser scenarios run against local files with HTTP disabled. For a populated npm cache, use `npm ci --offline --strict-peer-deps --no-audit --no-fund`. Provision host OS browser dependencies separately where required. This delivery was exercised on Linux. A native Windows and Code-OSS replay belongs to the qualification plan.

```sh
npm run plan -- --role 01
npm run case -- UI.WORKBENCH.CHROMIUM --as-of 2026-12-02
npm run case -- VISUAL.N13 --as-of 2026-12-02
npm run verify -- --as-of 2026-12-02 --out results/review-01
```

Each run gets a new directory under results, or an explicit new `--out` path. Inspect decision.json, decision.sha256 and each control's result.json. Browser folders add Playwright traces, actual PNGs and axe results. Open a local trace with `npx --no-install playwright show-trace <trace.zip>`. Exit 0 means the requested scope passed. Exit 1 means a control failed or was blocked. Exit 2 means invalid or unverified inputs or an operator error. A single case or static profile never qualifies as a full-pilot report. Reuse an explicit UTC policy date for comparisons; traces may contain timing and local paths.

## What to edit
- Tokens — the shipped DTCG sources in assets/tokens are frozen. Add consumer aliases in policy/tokens. Style Dictionary builds twice. Typed mappings and the published GUI3 Stylelint rule protect the CSS/TSX boundary.
- Control language — policy/controls.json declares an ID, owner, phase layer, source, profile, adapter and a JSON Schema assertion over observed facts. Ajv validates the manifest and every result. Add new IDs to the independently reviewed policy/required.json and pair them with a deliberate fault. Reuse an adapter when its measurements already exist.
- Browser scenario language — policy/scenarios.json uses ARIA roles and accessible names, typed actions and named observations. Its schema supports select, click, focus, press, key, wait, checkAttribute, checkFocus and checkVisible. Use a pinned local HTML asset, stable labels and user-visible outcomes. Both engines replay the same file. Use the native Playwright adapter for a new operation and add its schema and negative test together.
- Dependencies and package identities — assets/release.lock.json records actual bytes, source path, release identity and SHA-256. PKG.IDENTITY opens the npm archives. The selected standalone Containers and four compatibility hosts are distinct. policy/package-coverage.json contains a proposed next story for each selected package.
- Debt — policy/debt.json accepts exact Knip fingerprints with issue, owner and expiry day. New, expired, ownerless and retired entries are actionable. The shipped Knip check covers a small consumer and its deliberately orphaned file and unused export. Repository-wide debt audit remains part of the owning iteration.
- Delegation — `npm run plan -- --role 01` through `04` prints the ownership, inputs and exact replays. runbooks/ contains the four work orders and their filing destinations.

## Browser and visual evidence
Playwright normally resolves its installed Chromium and Firefox. For a provisioned executable, set GUI3_CHROMIUM_BIN or GUI3_FIREFOX_BIN. Use GUI3_VISUAL_CHROMIUM_BIN for N13 only. A native PowerShell example is `$env:GUI3_VISUAL_CHROMIUM_BIN = 'C:\Tools\Chromium\chrome.exe'`. The archived N13 reference records a Linux user agent, 960 × 540 at DPR 1 and a maximum mismatched pixel ratio of 0.001. Compare all four shipped PNGs, capture a deliberately altered view, and keep the comparison JSON. Installing the same browser major alone does not reproduce fonts, binary, platform and pixels. The independent reviewer owns any new baseline. Human design intent, assistive technology and native Electron interactions require separate evidence.

## Independent adoption
Use a clean Git checkout for a qualifying report. A standalone extracted source folder also runs but does not establish a Git tree. 04 freezes a kit and local report. 03 independently files verdict.json and matrix.json in its assigned folder. Both include slot, commit, tree, kitSha256, inputSha256 and reportSha256. The verdict adds decision. Each matrix row adds id, status, log and sha256 for real nonempty evidence below the matrix directory. 04 verifies delivery provenance from the shared assignment and checks the downloaded bytes. These structures authenticate content identity; folder permissions and the review assignment establish authorship.

```sh
npm run adoption -- --kit KIT.zip --report evidence/pilot/decision.json --verdict review/verdict.json --matrix review/matrix.json --repo OWNER/REPO --pr-run PR_ID --queue-run QUEUE_ID
```

The adoption command reads actual GitHub Actions run records and provider-hashed artifacts. Private repos use a provisioned GH_TOKEN with read access to the repo and Actions. It compares event, workflow path, completed conclusion, attempt, candidate, tree and all nine facts. A queue-generated SHA must descend from the reviewed commit and have the identical tree. A different tree requires a new freeze and review. The command prints HOLD on missing evidence, or READY_FOR_OWNER_DECISION when these checks pass. The planner records the actual tooling decision after the project’s required native, accessibility and Phase 5 gates. Review order, approved workflow/ruleset configuration, timestamps and independently held credentials are verified by the planner.

## CI and additional integrations
config/ci/design-governance.yml is a proposed GitHub Actions job for pull_request and merge_group. After review move it to .github/workflows/design-governance.yml and select its stable job name in the target repository ruleset. Update the owner-approved visual runner profile before requiring the job. Register 0011's accepted conformance command when it becomes available. config/lefthook.sample.yml shows optional local feedback. The lockfile, policies, evidence and replay commands are portable. Third-party services are optional.

[Operator receipt](https://docs.google.com/document/d/1nacWU0cLGfHWEGn3Eur-Y9ScyFxCys7dZ6Vawh4H74I/edit) · [Iteration 0012](https://docs.google.com/document/d/1SV2uiAx0F6-MTKV3lIv_NZnrwmOo8k9tWKHIfOIbru4/edit) · [Design and experiments](https://docs.google.com/document/d/14te5pJbFNZwdvHMv2IgQXqzy1odAImPdt3LPTipAItE/edit)
