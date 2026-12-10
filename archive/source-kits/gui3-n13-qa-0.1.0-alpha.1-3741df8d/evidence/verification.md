# GUI3 N13 (@gui3/qa 0.1.0-alpha.1) · Conformance Execution Report

- **Generated**: `2026-11-28T19:35:00Z`
- **Smoke Suite Duration**: `4.14s` / `30s` budget (`PASS` — QA-REQ-005)
- **Standalone M4 Harness Status**: `PASS`
- **Full Native Code-OSS Host Certification**: `OPEN (Native Host Pending)` (QA-REQ-004)

## Execution Scope Delineation (QA-REQ-004)

| Execution Realm | Executed | Engine / Mechanism | Outcome | Scope Note |
| --- | --- | --- | --- | --- |
| Standalone Browser | Yes | HeadlessChrome/156.0.0.0 (linux x86_64) | PASS | 48 N03 combinations, WCAG 2.2 AA contrast/ARIA, 0px shift, offline .woff2 visual diff (0 HTTP requests) |
| Browser Secondary Window | Yes | window.open same-origin ownerDocument (Chromium multi-window) | PASS | Exercises multi-document ownerDocument portal, CSS scoping, and Escape focus restoration in browser realm; does not substitute for native Code-OSS Electron AuxiliaryWindow. |
| Native Code-OSS Host | No | Code-OSS 1.140.0 Electron | pending_native_host | Pending execution inside Code-OSS 1.140.0 Electron host (N15/N16) and secondary Firefox/WebKit CI runners. |

## Verified Package Tarballs

| Node | Package | Version | SHA-256 |
| --- | --- | --- | --- |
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
- **Pinned N02 Font Source**: [gui3-app-icon-atlas-v6.5.1-font.zip](https://drive.google.com/file/d/1bu9-yB0DveESimjPT86lUj1CEdOy1ivk/view?usp=drivesdk) and [gui3-app-icon-atlas-v6.5.1-source.zip](https://drive.google.com/file/d/1iE3YtXU5QgBHhM8FcItc82hc_ks8vnqh/view?usp=drivesdk) in [Previous releases](https://drive.google.com/drive/folders/1YhL4qpX_FcxeEbNZWU8jIKuucHyJsgm7)
- **Normative Specification**: [03. GUI3 Tooling, Patterns, QA & Gallery Delivery Specs (N12–N14)](https://docs.google.com/document/d/1Kw5XP4PkhjXp6WAR5Jo8RIqMqa_yu3vKW95zBo2e-Ww/edit?usp=drivesdk) and [next-packages.plan.json](https://drive.google.com/file/d/1-WesMsbiz5gysP1YjCRiOaXJOdJPvwg7/view?usp=drivesdk)

