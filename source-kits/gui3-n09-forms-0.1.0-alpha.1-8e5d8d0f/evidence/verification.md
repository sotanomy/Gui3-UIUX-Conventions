# GUI3 N09 (`@gui3/forms` `0.1.0-alpha.1`) · Conformance & Acceptance Report

- **Generated**: `2026-11-29T04:50:00Z`
- **Smoke Suite Duration**: `4.81s` / `30.0s` budget (**PASS** — `QA-REQ-005`)
- **Standalone M5 Candidate Harness Status**: **PASS** (`960 / 960` 48-mode assertions, `280px` inspector `0px` overflow, `0` external HTTP requests)
- **Full Gate M5 Certification**: **OPEN** (Pending integrated `N08` Tree + `N09` Forms `N13` run and native Code-OSS `1.140.0` Electron host verification)

## Execution Scope Delineation (`QA-REQ-004`)

| Execution Realm | Executed | Engine / Mechanism | Outcome | Scope Note |
| :--- | :--- | :--- | :--- | :--- |
| **Standalone Browser** | Yes | `HeadlessChrome/156.0.0.0` (`linux x86_64`) | **PASS** | 48 N03 modes (`960/960`), `280px` `--gui3-inspector-width` (`0px` overflow), invalid numeric/hex draft retention, `aria-live="polite"` summary-to-field focus, WCAG 2.2 AA contrast (`7.22:1`–`21:1`), `0` HTTP requests |
| **Browser Secondary Window** | Yes | `window.open` same-origin `ownerDocument` | **PASS** | Verified `ownerDocument` `focusFieldById` and `<Portal>` tooltip isolation without touching global `document`; does not substitute for native Electron `AuxiliaryWindow` |
| **Native Code-OSS Host & Joint M5** | No | Code-OSS `1.140.0` Electron + `N08`/`N13`/`N15` | `pending_m5_gate` | Integrated `N08` Tree + `N09` Forms `M5` run in `N13` and native Electron `AuxiliaryWindow` / `ICommandService` runs remain open |

## Normative Requirement Verification (`FRM-REQ-001` – `FRM-REQ-004`)

| Requirement | Specification Contract | Observed Evidence |
| :--- | :--- | :--- |
| **`FRM-REQ-001`** | `280px` 2-column label ellipsis without pushing values/units/actions out of bounds; full label exposed via keyboard focus & pointer hover | `inspectorWidth = 280px`, `maxRowOverflow = 0px`, `6` long labels truncated cleanly; `ownerDocument` `<Portal>` `role="tooltip"` verified on both keyboard focus and hover with `0px` header shift |
| **`FRM-REQ-002`** | `tabular-nums` on numeric fields, `--gui3-font-mono` on hex fields, validation at trust boundaries (`Enter` / `blur`), invalid draft retention | `9999` (`> 4096 mV`) and `0x4000_0003` (unaligned 4-byte CSR) retained in inputs while committed `128 mV` and `0x4000_0010` survived untouched; `Escape` revert & `Enter` commit (`256 mV`) verified |
| **`FRM-REQ-003`** | `aria-invalid="true"` + `aria-describedby` field errors; `aria-live="polite"` summary banner with direct field focus jumps | Summary banner announced `2` issues politely; activating issue 1 focused `#n09-ctrl-threshold`, activating issue 2 focused `#n09-ctrl-base-addr` |
| **`FRM-REQ-004`** | Progressive JSON Schema primitives (`string`, `number`, `integer`, `boolean`, `enum`, `array`, `object`); zero heavy expression runtime; `shortcut:` markers | `SchemaForm` verified across all primitive/nested/array widgets with draft retention & summary jump; `src/schema.ts` carries explicit Ponytail `shortcut:` annotations |

## Verified Package Tarballs (`Latest-Standard` Pins + `N09` Candidate)

| Node | Package | Version | SHA-256 |
| :--- | :--- | :--- | :--- |
| `N01` | `@gui3/standards` | `0.4.1` | `5252fa9c5cb109fc12344f560965e40b86a01f73251b55eabde0363f33b80a08` |
| `N03` | `@gui3/tokens` | `0.4.0` | `328e139353fd61fa409dc4b8a6f50907757dfbdd97a5a4d37181844cc7a4012d` |
| `N04` | `@gui3/lint` | `0.1.0` | `ef6cf2f4bd91dd9df81c686464a9ceaee6562a68daff0e891c7298948dd84d51` |
| `N05` | `@gui3/ux-core` | `0.1.0` | `44d18fb97ed60fcb12af62bdeb48f6a4c23636354561f7d74b7979c3cfea4fbf` |
| `N06` | `@gui3/primitives` | `0.1.0-alpha.2` | `2fe4ae5fa609c3d8458a6b1e31e2f8b1ecec86267cad1315ba171d4c45dfc428` |
| `N07` | `@gui3/containers` | `0.1.0-alpha.3` | `fe1a778ce27bfb9671024c8198c234ab943d6e3fd535aed3ca961522826d148e` |
| `N13` | `@gui3/qa` | `0.1.0-alpha.1` | `af1ad29b20490988d6d226d675640e63acfe9f10cdd325222975746991b1fbec` |
| **`N09`** | **`@gui3/forms`** | **`0.1.0-alpha.1`** | **`9e24713b09d6d05c4d2d8e119aa4a073c58be123f52673892b37def323d305b8`** |

- **Offline Scenario & Conformance Atlas (`GUI3-N09-Forms-Atlas.html`) SHA-256**: `0311b4ba6bc7819b8bd22cacda1a7fa328621f715828ced68350421a90016c33`
