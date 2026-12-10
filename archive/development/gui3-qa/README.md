# GUI3 N13 QA (`@gui3/qa`) · 0.1.0-alpha.1 Developer Kit

Dual-mode conformance harness, 48-profile token verifier, WCAG 2.2 AA contrast and ARIA validator, zero-shift geometry checker, offline N02 `.woff2` visual diff engine, and `QA-REQ-004` Honest Scope reporter built for [GUI3-UIUX-Convention-Dev](https://drive.google.com/drive/folders/1V2QR-DZICpkcZUn6XgkXxY4Qk_OlccWq).

| Entry | Purpose |
| --- | --- |
| `atlas/GUI3-N13-QA-Conformance-Atlas.html` | Offline interactive Conformance Atlas with live `ui.inspect` & `engine.execute`, 48-profile token runner, 64-pair WCAG contrast explorer, SplitPane/ribbon reflow fixture, and 960×540 WOFF2 visual baselines. |
| `packages/gui3-qa-0.1.0-alpha.1.tgz` | Installable `@gui3/qa` npm archive alongside aligned `N01` (`0.4.1`), `N03` (`0.4.0`), `N04` (`0.1.0`), `N05` (`0.1.0`), `N06` (`0.1.0-alpha.2`), and `N07` (`0.1.0-alpha.2`) tarballs. |
| `source/gui3-qa/` | Complete `N13` repository (`src/*.ts`, `src/fixtures.tsx`, `dist/*.js` + `.d.ts`, `bin/gui3-qa.mjs`, `fonts/custom-icons.woff2`, `tests/qa.test.mjs`). |
| `consumer/` | Clean offline visual & geometry fixture (`n13-offline-visual-fixture.html`) and Playwright + `axe-core` runner (`playwright-conformance.mjs`). |
| `plan/N13-qa-implementation-plan.md` | Normative Gate M4 traceability matrix and M5/N15 integration plan. |
| `evidence/` | Executed `HeadlessChrome/156.0.0.0` conformance report (`verification.md`, `conformance-report.json`), 48-mode results (`matrix-48.json`), contrast audit (`contrast-audit.json`), visual baseline PNGs + digests (`visual-baseline.json`), and N06/N07 harness checks (`n06-n07-harness.json`). |

## Install & Verify

```sh
npm install ./packages/gui3-tokens-0.4.0.tgz ./packages/gui3-ux-core-0.1.0.tgz ./packages/gui3-primitives-0.1.0-alpha.2.tgz ./packages/gui3-containers-0.1.0-alpha.2.tgz ./packages/gui3-qa-0.1.0-alpha.1.tgz

cd source/gui3-qa
npm run check
node bin/gui3-qa.mjs contrast --registry tests/fixtures/tokens.registry.json
```

## Upstream References

- [03. GUI3 Tooling, Patterns, QA & Gallery Delivery Specs (N12–N14)](https://docs.google.com/document/d/1Kw5XP4PkhjXp6WAR5Jo8RIqMqa_yu3vKW95zBo2e-Ww/edit?usp=drivesdk)
- [00. GUI3 Master Small-Repo Delivery Index](https://docs.google.com/document/d/1VWcmmd-CEQRXLwbeWdtt2qLfy_UHgTQbOfjpDrWNN0w/edit?usp=drivesdk)
- [17-Node Delivery Plan (`next-packages.plan.json`)](https://drive.google.com/file/d/1-WesMsbiz5gysP1YjCRiOaXJOdJPvwg7/view?usp=drivesdk)
- [Previous releases (N02 6.5.1 WOFF2 & Reviewer 0.4.2 baseline)](https://drive.google.com/drive/folders/1YhL4qpX_FcxeEbNZWU8jIKuucHyJsgm7)
