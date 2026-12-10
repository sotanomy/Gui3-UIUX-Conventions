# N13 · GUI3 QA (`@gui3/qa`) Implementation & Gate M4 Plan

Provide dual-mode automated conformance verification across standalone headless browsers and the Code-OSS workbench host while strictly attributing each check to the environment where it actually ran.

## Dependencies & Baseline Pins

- **Specifications**: [03. GUI3 Tooling, Patterns, QA & Gallery Delivery Specs (N12–N14)](https://docs.google.com/document/d/1Kw5XP4PkhjXp6WAR5Jo8RIqMqa_yu3vKW95zBo2e-Ww/edit?usp=drivesdk) (`GUI3-SPEC-TOOLING-03`), [00. GUI3 Master Small-Repo Delivery Index](https://docs.google.com/document/d/1VWcmmd-CEQRXLwbeWdtt2qLfy_UHgTQbOfjpDrWNN0w/edit?usp=drivesdk), and [next-packages.plan.json](https://drive.google.com/file/d/1-WesMsbiz5gysP1YjCRiOaXJOdJPvwg7/view?usp=drivesdk).
- **Standards & Tokens**: [N01. gui3-standards 0.4.1](https://docs.google.com/document/d/1UEafUTq-jz0zLRmpVitMIPSH-Gcc5GqQMvdEgwY_JeM/edit?usp=drivesdk) ([workbench.json](https://drive.google.com/file/d/1KCUxokMjh1IIjHo2IMh0T6tcq5jnP1gc/view?usp=drivesdk)) and [N03. gui3-tokens 0.4.0](https://docs.google.com/document/d/1dpFdbsIZ-p-CmT51RNIjpWRs88HqjvKamzUwU4oojks/edit?usp=drivesdk) ([GUI3-Standards-and-Tokens-0.4.1.zip](https://drive.google.com/file/d/1TM2vGK56UnyTKcqvkqiFibh_h4ykASXG/view?usp=drivesdk)).
- **Offline Icon Assets (N02)**: [gui3-app-icon-atlas-v6.5.1-font.zip](https://drive.google.com/file/d/1bu9-yB0DveESimjPT86lUj1CEdOy1ivk/view?usp=drivesdk) and [gui3-app-icon-atlas-v6.5.1-source.zip](https://drive.google.com/file/d/1iE3YtXU5QgBHhM8FcItc82hc_ks8vnqh/view?usp=drivesdk) from [Previous releases](https://drive.google.com/drive/folders/1YhL4qpX_FcxeEbNZWU8jIKuucHyJsgm7) (artwork baseline `6.5.0`, integration findings in [workspace-icon-findings-v6.5.1.md](https://drive.google.com/file/d/1KdWFuRnZ5DbQ-NoxUNXu3qMP90RlwpeN/view?usp=drivesdk)).
- **Runtime & Dev Peers**: `@gui3/ux-core@0.1.0` and `@gui3/lint@0.1.0` ([GUI3-Lint-and-UX-Core-0.1.0.zip](https://drive.google.com/file/d/10gr9UbNoSxhfneV0oiuY60qiR47I9kFN/view?usp=drivesdk)), plus `@gui3/primitives@0.1.0-alpha.2` and M5 subject `@gui3/containers@0.1.0-alpha.2` ([GUI3-N06-Primitives-0.1.0-alpha.2.zip](https://drive.google.com/file/d/1i_4iu5JO0VovtSIU83Ltwlzx0cA0Kbk7/view?usp=drivesdk)).
- **Graph Manifest**: [N13 node.graph.json](https://drive.google.com/file/d/1570V-JglO2wgmBMEHXCElcmurFpfsXfx/view?usp=drivesdk) (`deliveryIndependent: true`, `links.runtime: ["N05", "N06"]`, `links.dev: ["N04"]`, `registry: null`).

## Normative Gate M4 Coverage (`@gui3/qa@0.1.0-alpha.1`)

| Requirement | Module / Hook | Verified Status |
| --- | --- | --- |
| `QA-REQ-001` Contrast & A11y | `@gui3/qa/contrast`, `@gui3/qa/a11y`, `@gui3/qa/browser` | **PASS (Standalone)**: 256/256 N03 registry checks (`>= 4.5:1` text, `>= 3.0:1` indicator) + live ARIA audits across 4 themes and 4 packed N01/N06/N07 surfaces. `PRM-REQ-004` disabled contrast (`2.17:1` light / `3.35:1` dark) tracked explicitly. |
| `QA-REQ-002` Geometry & Zero-Shift | `@gui3/qa/matrix`, `@gui3/qa/geometry` | **PASS (Standalone)**: 960/960 assertions across all 48 N03 combinations, `0.0px` popover header shift, `320×40px` compact ribbon, `736/735px` and `531/530px` reflow, and `170px..520px` SplitPane sash bounds. |
| `QA-REQ-003` Offline Visual Diff | `@gui3/qa/visual`, `fonts/custom-icons.woff2` | **PASS (Standalone)**: `0.0000%` pixel drift (`< 0.1%` gate) across Light+, Dark+, HC Light, and HC Dark (`960×540@1`) using local N02 WOFF2 font with `0` external HTTP requests. |
| `QA-REQ-004` Honest Scope Reporting | `@gui3/qa/report`, `bin/gui3-qa.mjs` | **PASS**: Explicitly separates standalone Chromium (`PASS`), browser `window.open` `ownerDocument` isolation (`PASS`), and native Code-OSS Electron host (`pending_native_host`). |
| `QA-REQ-005` Fast Feedback Budget | `bin/gui3-qa.mjs`, `@gui3/qa/report` | **PASS**: Full smoke conformance suite completed in `4.14s` (`< 30s` budget). |

## Next Steps Toward Gate M4 & M5 Sign-Off

1. Execute `@gui3/qa/browser` (`runAxeAudit` + `attachQaHarnessToPage`) across Playwright Firefox and WebKit CI runners alongside Chromium.
2. Connect `@gui3/qa/host` (`ui.inspect` and `engine.execute`) to the real [Code-OSS 1.140.0](https://github.com/microsoft/vscode/tree/07f806f999227108933c2e30515b26eecc1fda74) Electron `ICommandService` and `AuxiliaryWindow` adapters in [N15 (@gui3/codeoss-bridge)](https://docs.google.com/document/d/1SZf9w7er0mNISB_nAGbmoVDB1rvax0C5gKp_RFDtOrw/edit?usp=drivesdk).
3. Extend M5 harness subjects as [N07 Containers](https://drive.google.com/file/d/1QzllqXYlvZ79Q7Gq_vOYFpQXotaJV-Lt/view?usp=drivesdk) adds sections, tabs, drawers, pinned previews, and command palettes for N08 Tree and N09 Forms.
