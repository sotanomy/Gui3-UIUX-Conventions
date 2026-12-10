# GUI3 N13 (@gui3/qa 0.1.0-alpha.1) · Conformance Execution Report

- ### Scope update, 29 November 2026

- This execution record covers the original standalone fixture with N06 alpha.2 and N07 alpha.2. A later replay found an ARIA tablist error in that fixture and a source build error against packed N06 alpha.2. The review patches passed those checks. The screenshot still differed by 2.2606% against the 0.1% limit. N07 alpha.3 has separate browser evidence. M4 and M5 remain open for the outstanding visual and native-host checks.  
- [Compatibility review, source patches and replay results](https://github.com/duongtu-codex/Gui3-UIUX-Conventions/blob/55a4765c82d532320e2c4af08d26336fa4cbbff9/archives/GUI3-N13-N07-alpha.3-compatibility-review.zip)  \|  [Dev release index](../00.-gui3-dev-package-and-atlas-index.md)  
- **Generated**: `2026-11-28T19:35:00Z`  
- **Smoke Suite Duration**: `4.14s` / `30s` budget (`PASS` — QA-REQ-005)  
- **Standalone M4 Harness Status**: `PASS`  
- **Full Native Code-OSS Host Certification**: `OPEN (Native Host Pending)` (QA-REQ-004)

## Execution Scope Delineation (QA-REQ-004)

| Execution Realm | Executed | Engine / Mechanism | Outcome | Scope Note |
| :---- | :---- | :---- | :---- | :---- |
| Standalone Browser | Yes | HeadlessChrome/156.0.0.0 (linux x86\_64) | PASS | 48 N03 combinations, WCAG 2.2 AA contrast/ARIA, 0px shift, offline .woff2 visual diff (0 HTTP requests) |
| Browser Secondary Window | Yes | window.open same-origin ownerDocument (Chromium multi-window) | PASS | Exercises multi-document ownerDocument portal, CSS scoping, and Escape focus restoration in browser realm; does not substitute for native Code-OSS Electron AuxiliaryWindow. |
| Native Code-OSS Host | No | Code-OSS 1.140.0 Electron | pending\_native\_host | Pending execution inside Code-OSS 1.140.0 Electron host (N15/N16) and secondary Firefox/WebKit CI runners. |

## Verified Package Tarballs

| Node | Package | Version | SHA-256 |
| :---- | :---- | :---- | :---- |
| N01 | `@gui3/standards` | `0.4.1` | `5252fa9c5cb109fc12344f560965e40b86a01f73251b55eabde0363f33b80a08` |
| N03 | `@gui3/tokens` | `0.4.0` | `328e139353fd61fa409dc4b8a6f50907757dfbdd97a5a4d37181844cc7a4012d` |
| N04 | `@gui3/lint` | `0.1.0` | `ef6cf2f4bd91dd9df81c686464a9ceaee6562a68daff0e891c7298948dd84d51` |
| N05 | `@gui3/ux-core` | `0.1.0` | `44d18fb97ed60fcb12af62bdeb48f6a4c23636354561f7d74b7979c3cfea4fbf` |
| N06 | `@gui3/primitives` | `0.1.0-alpha.2` | `2fe4ae5fa609c3d8458a6b1e31e2f8b1ecec86267cad1315ba171d4c45dfc428` |
| N07 | `@gui3/containers` | `0.1.0-alpha.2` | `9e17c92f98f318bf72f9f8f580dbd3897435b8e1a7a278918c9daf14732ae254` |
| N13 | `@gui3/qa` | `0.1.0-alpha.1` | `af1ad29b20490988d6d226d675640e63acfe9f10cdd325222975746991b1fbec` |

## Open Policy & Downstream Items

- **PRM-REQ-004** (N06): Disabled text contrast on standalone editor-bg measures 2.17:1 (light) and 3.35:1 (dark) vs 4.54:1 (hc-light) and 8.53:1 (hc-dark); WCAG 2.2 SC 1.4.3 exempts inactive controls while Wave M3 policy reconciliation remains open.  
- **HOST-M4-NATIVE** (N13 / N15): Standalone Chromium and browser window.open isolation passed; native Code-OSS Electron AuxiliaryWindow and ICommandService workbench host runs remain open for M4/M5 gate sign-off.

## Companion Deliverables & Upstream Provenance

- **Offline Conformance Atlas**: `GUI3-N13-QA-Conformance-Atlas.html` (`6b7f4fd4f4e539b690a1d212173f18577e6b2faabd3baf4c95ab21f9b1aeec4d`)  
- **Pinned N02 Font Source**: [gui3-app-icon-atlas-v6.5.1-font.zip](https://github.com/duongtu-codex/Gui3-UIUX-Conventions/blob/55a4765c82d532320e2c4af08d26336fa4cbbff9/archives/gui3-app-icon-atlas-v6.5.1-font.zip) and [gui3-app-icon-atlas-v6.5.1-source.zip](https://github.com/duongtu-codex/Gui3-UIUX-Conventions/blob/55a4765c82d532320e2c4af08d26336fa4cbbff9/archives/gui3-app-icon-atlas-v6.5.1-source.zip) in [Previous releases](../previous-dev-releases/gui3-previous-releases)  
- **Normative Specification**: [03\. GUI3 Tooling, Patterns, QA & Gallery Delivery Specs (N12–N14)](../../latest-standard/gui3-plans-specs/gui3-wave-summary-rollups/03.-gui3-tooling-patterns-qa-gallery-delivery-specs-n12n14.md) and [next-packages.plan.json](../../latest-standard/gui3-plans-specs/next-packages.plan.json)
