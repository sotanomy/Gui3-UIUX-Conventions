# GUI3 Design Governance 0.1.0-alpha.1
## Open first
This is a Dev tooling candidate based on GUI3 repository release r5. [Operator receipt](https://docs.google.com/document/d/1nacWU0cLGfHWEGn3Eur-Y9ScyFxCys7dZ6Vawh4H74I/edit) · [Four executor prompts and qualification plan](https://docs.google.com/document/d/1SV2uiAx0F6-MTKV3lIv_NZnrwmOo8k9tWKHIfOIbru4/edit) · [Six-layer design and experiments](https://docs.google.com/document/d/14te5pJbFNZwdvHMv2IgQXqzy1odAImPdt3LPTipAItE/edit).

- Open `evidence/visual-review.html` for the four original N13 screens, fresh captures and measured differences. Open `evidence/pilot/decision.json` for all nine controls. The included positive and negative test fixtures are marked in their control results.
- Source, JSON and DTCG DSLs, schemas, release data, configuration and npm lockfile are in `tools/design-governance/`. Four paste-ready assignments are in its `runbooks/` directory. The scoped Git bundle reconstructs the same source tree on the r5 base.
- Two clean Linux Git checkouts returned byte-identical pilot decisions. The disposition is HOLD. The N13 comparison exceeds the 0.1% budget in all four themes; the archived high-contrast-dark fixture also reports aria-required-children. Live CI/merge queue, native Windows/Code-OSS, screen reader and independent approval have separate owners. Open freeze.json for exact tool versions and digests.

## Verify bytes, then run
Compare the download SHA-256 with the [external receipt](https://docs.google.com/document/d/1nacWU0cLGfHWEGn3Eur-Y9ScyFxCys7dZ6Vawh4H74I/edit). In PowerShell use `Get-FileHash .\GUI3-Design-Governance-0.1.0-alpha.1.zip -Algorithm SHA256`. On Linux use `sha256sum GUI3-Design-Governance-0.1.0-alpha.1.zip`. After extraction, run the commands below from the kit root. The first command checks each listed member with Node's built-in crypto.

```sh
node verify-kit.mjs
cd tools/design-governance
npm ci --strict-peer-deps --no-audit --no-fund
npm run browsers
npm test
npm run static
npm run verify -- --as-of 2026-12-02
```

Use a new output path for each replay. The full pilot exits 1 while a required control is open. For the measured Linux run, Playwright used Chromium 158.0.8127.0 and Firefox 153.0. N13 used [Chrome for Testing headless shell 156.0.8078.80](https://storage.googleapis.com/chrome-for-testing-public/156.0.8078.80/linux64/chrome-headless-shell-linux64.zip), archive SHA-256 547dcd374e02961bf998f6046a267644f8502225c36bb78ca307dab32a0b3eb4. See tools/design-governance/README.md for executable overrides. The pixel comparison records the actual browser strings and screenshot hashes.

## Restore the exact Git checkout
Download the [full r5 Git bundle](https://drive.google.com/file/d/1s5FyED4fxDISB662z1lupTVjZjY_buLT/view) and verify SHA-256 e7461b1b288b17b6f9ca171fa715b7a1de8dade3a0a621f80a0253f165b72d32. Place it in the extracted kit root as r5.bundle. From the kit root run:

```sh
git clone r5.bundle review
git -C review bundle verify ../GUI3-Design-Governance-0.1.0-alpha.1.bundle
git -C review fetch ../GUI3-Design-Governance-0.1.0-alpha.1.bundle refs/heads/dev/design-governance-0.1.0-alpha.1
git -C review switch --detach FETCH_HEAD
git -C review rev-parse HEAD "HEAD^{tree}" "HEAD^"
cd review/tools/design-governance
```

Compare the three identities with freeze.json and run the same npm commands. Commit 80d6e765052c5da0b3d746c13ed4fe8ffe18391b. Tree a0bdde8d3e75a833e84b4b5ee9990cde52bc4d32. Parent r5 6db2fa4720dd21761ae8a3631e52c732efa4282a. Existing product and Container Atlas releases are independently versioned.
