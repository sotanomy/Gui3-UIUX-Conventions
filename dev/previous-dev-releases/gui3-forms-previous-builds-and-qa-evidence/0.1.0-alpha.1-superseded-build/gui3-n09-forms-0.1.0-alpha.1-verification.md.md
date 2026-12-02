# **GUI3 N09 (@gui3/forms 0.1.0-alpha.1) · Conformance & Acceptance Report**

* ## **Scope of this record and subsequent Dev review**

* The measurements below are the original standalone N09 alpha.1 run. The subsequent packed N08 and N09 replay in Chromium and Firefox verified register ID 0, the invalid draft and its committed value across tree navigation. The original Forms package leaves a collapsed inspector section closed when its error-summary link is activated. The separately packed source correction reopens the section and returns focus to the invalid field. M5 remains open.  
* [Download original and corrected joint demos, source and replay](https://github.com/duongtu-codex/Gui3-UIUX-Conventions/blob/55a4765c82d532320e2c4af08d26336fa4cbbff9/archives/GUI3-N08-N09-Dev-Compatibility-Review-2026-11-29.zip)   \|   [Current Dev plan](../../../next-packages.dev-plan.json)

* ## **Original standalone execution record**

* **Generated**: `2026-11-29T05:00:00Z`  
* **Smoke Suite Duration**: `4.79s` / `30.0s` budget (**PASS** — `QA-REQ-005`)  
* **Standalone M5 Candidate Harness Status**: **PASS** (`960 / 960` 48-mode assertions, `280px` inspector `0px` overflow, `0` external HTTP requests)  
* **Full Gate M5 Certification**: **OPEN** (Pending integrated `N08` Tree \+ `N09` Forms `N13` run and native Code-OSS `1.140.0` Electron host verification)

# **1\. Execution Scope Delineation (QA-REQ-004)**

| Execution Realm | Executed | Engine / Mechanism | Outcome | Scope Note |
| :---- | :---- | :---- | :---- | :---- |
| **Standalone Browser** | Yes | `HeadlessChrome/156.0.0.0` (`linux x86_64`) | **PASS** | 48 N03 combinations (`960/960`), `280px` `--gui3-inspector-width` (`0px` overflow), invalid numeric/hex draft retention, `aria-live="polite"` summary-to-field focus, WCAG 2.2 AA contrast (`7.22:1`–`21:1`), `0` HTTP requests |
| **Browser Secondary Window** | Yes | `window.open` same-origin `ownerDocument` | **PASS** | Exercises multi-document `ownerDocument` `focusFieldById` and `Portal` tooltip isolation without touching global `document`; does not substitute for native Code-OSS Electron `AuxiliaryWindow` |
| **Native Code-OSS Host & Joint M5** | No | Code-OSS `1.140.0` Electron \+ `N08`/`N13`/`N15` | `pending_m5_gate` | Integrated `N08` (`@gui3/tree`) \+ `N09` (`@gui3/forms`) `M5` harness run in `N13` and native Electron `AuxiliaryWindow` / `ICommandService` runs remain open |

# **2\. Normative Requirement Verification (FRM-REQ-001 – FRM-REQ-004)**

| Requirement | Specification Contract | Observed Evidence |
| :---- | :---- | :---- |
| **FRM-REQ-001** | `280px` 2-column label ellipsis without pushing values/units/actions out of bounds; full label exposed via keyboard focus & pointer hover | `inspectorWidth = 280px`, `maxRowOverflow = 0px`, `6` long labels truncated cleanly; `ownerDocument` `Portal` `role="tooltip"` verified on both keyboard focus and hover with `0px` header shift |
| **FRM-REQ-002** | `tabular-nums` on numeric fields, `--gui3-font-mono` on hex fields, validation at trust boundaries (`Enter` / `blur`), invalid draft retention | `9999` (`> 4096 mV`) and `0x4000_0003` (unaligned 4-byte CSR) retained in inputs while committed `128 mV` and `0x4000_0010` survived untouched; `Escape` revert & `Enter` commit (`256 mV`) verified |
| **FRM-REQ-003** | `aria-invalid="true"` \+ `aria-describedby` field errors; `aria-live="polite"` summary banner with direct field focus jumps | Summary banner announced `2` issues politely; activating issue 1 focused `#n09-ctrl-threshold`, activating issue 2 focused `#n09-ctrl-base-addr` |
| **FRM-REQ-004** | Progressive JSON Schema primitives (`string`, `number`, `integer`, `boolean`, `enum`, `array`, `object`); zero heavy expression runtime; `shortcut:` markers | `SchemaForm` verified across all primitive/nested/array widgets with draft retention & summary jump; `src/schema.ts` carries explicit Ponytail `shortcut:` annotations |

# **3\. Verified Package Tarballs (Latest-Standard Pins \+ N09 Candidate)**

| Node | Package | Version | SHA-256 | Source / Artifact Link |
| :---- | :---- | :---- | :---- | :---- |
| `N01` | `@gui3/standards` | `0.4.1` | `5252fa9c5cb109fc12344f560965e40b86a01f73251b55eabde0363f33b80a08` | [gui3-standards-0.4.1.tgz](https://github.com/duongtu-codex/Gui3-UIUX-Conventions/blob/55a4765c82d532320e2c4af08d26336fa4cbbff9/archives/gui3-standards-0.4.1.tgz) |
| `N03` | `@gui3/tokens` | `0.4.0` | `328e139353fd61fa409dc4b8a6f50907757dfbdd97a5a4d37181844cc7a4012d` | [gui3-tokens-0.4.0.tgz](https://github.com/duongtu-codex/Gui3-UIUX-Conventions/blob/55a4765c82d532320e2c4af08d26336fa4cbbff9/archives/gui3-tokens-0.4.0.tgz) |
| `N04` | `@gui3/lint` | `0.1.0` | `ef6cf2f4bd91dd9df81c686464a9ceaee6562a68daff0e891c7298948dd84d51` | [gui3-lint-0.1.0.tgz](https://github.com/duongtu-codex/Gui3-UIUX-Conventions/blob/55a4765c82d532320e2c4af08d26336fa4cbbff9/archives/gui3-lint-0.1.0.tgz) |
| `N05` | `@gui3/ux-core` | `0.1.0` | `44d18fb97ed60fcb12af62bdeb48f6a4c23636354561f7d74b7979c3cfea4fbf` | [gui3-ux-core-0.1.0.tgz](https://github.com/duongtu-codex/Gui3-UIUX-Conventions/blob/55a4765c82d532320e2c4af08d26336fa4cbbff9/archives/gui3-ux-core-0.1.0.tgz) |
| `N06` | `@gui3/primitives` | `0.1.0-alpha.2` | `2fe4ae5fa609c3d8458a6b1e31e2f8b1ecec86267cad1315ba171d4c45dfc428` | [gui3-primitives-0.1.0-alpha.2.tgz](https://github.com/duongtu-codex/Gui3-UIUX-Conventions/blob/55a4765c82d532320e2c4af08d26336fa4cbbff9/archives/gui3-primitives-0.1.0-alpha.2.tgz) |
| `N07` | `@gui3/containers` | `0.1.0-alpha.3` | `fe1a778ce27bfb9671024c8198c234ab943d6e3fd535aed3ca961522826d148e` | [gui3-containers-0.1.0-alpha.3.tgz](https://github.com/duongtu-codex/Gui3-UIUX-Conventions/blob/55a4765c82d532320e2c4af08d26336fa4cbbff9/archives/gui3-containers-0.1.0-alpha.3.tgz) |
| `N13` | `@gui3/qa` | `0.1.0-alpha.1` | `af1ad29b20490988d6d226d675640e63acfe9f10cdd325222975746991b1fbec` | [gui3-qa-0.1.0-alpha.1.tgz](https://github.com/duongtu-codex/Gui3-UIUX-Conventions/blob/55a4765c82d532320e2c4af08d26336fa4cbbff9/archives/gui3-qa-0.1.0-alpha.1.tgz) |
| **`N09`** | **`@gui3/forms`** | **`0.1.0-alpha.1`** | **`9e24713b09d6d05c4d2d8e119aa4a073c58be123f52673892b37def323d305b8`** | [gui3-forms-0.1.0-alpha.1.tgz](https://github.com/duongtu-codex/Gui3-UIUX-Conventions/blob/55a4765c82d532320e2c4af08d26336fa4cbbff9/archives/gui3-forms-0.1.0-alpha.1.tgz) |

# **4\. Companion Deliverables & Upstream Provenance**

* **Dev Package Folder**: [gui3-forms](../../../gui3-forms) in [GUI3-UIUX-Convention-Dev](../../..)  
* **Developer Candidate Kit**: [GUI3-N09-Forms-0.1.0-alpha.1.zip](https://github.com/duongtu-codex/Gui3-UIUX-Conventions/blob/55a4765c82d532320e2c4af08d26336fa4cbbff9/archives/GUI3-N09-Forms-0.1.0-alpha.1.zip) (`8e5d8d0fd1511c779c16ae19a7dac1e75bdf94b83abf4fcf54f128fe6d74563a`, `70` verified files in `SHA256SUMS.txt`)  
* **Offline Scenario & Conformance Atlas**: [GUI3-N09-Forms-Atlas.html](../../../release-mirrors/GUI3-N09-Forms-Atlas.html) (`0311b4ba6bc7819b8bd22cacda1a7fa328621f715828ced68350421a90016c33`)  
* **Source Archive & Implementation Plan**: [gui3-forms-0.1.0-alpha.1-source.zip](https://github.com/duongtu-codex/Gui3-UIUX-Conventions/blob/55a4765c82d532320e2c4af08d26336fa4cbbff9/archives/gui3-forms-0.1.0-alpha.1-source.zip) (`9d38b3f097c9a5fa015b2aa447a05dcf3957f0c1d4f65d940dc721db16646623`) · [N09-forms-implementation-plan.md](../../../gui3-forms/n09-forms-implementation-plan.md.md)  
* **Normative Specifications**: [GUI3-UIUX-Convention-Latest-Standard](../../../../latest-standard) · [00\. GUI3 Latest Standard – Release Index](../../../../latest-standard/00.-gui3-latest-standard-release-index.md) · [01\. GUI3 UX & UI Small-Repo Delivery Specs (N05–N09)](../../../../latest-standard/gui3-plans-specs/gui3-wave-summary-rollups/01.-gui3-ux-ui-small-repo-delivery-specs-n05n09.md) · [03\. GUI3 Tooling, Patterns, QA & Gallery Delivery Specs (N12–N14)](../../../../latest-standard/gui3-plans-specs/gui3-wave-summary-rollups/03.-gui3-tooling-patterns-qa-gallery-delivery-specs-n12n14.md) · [next-packages.plan.json](../../../../latest-standard/gui3-plans-specs/next-packages.plan.json) · [N09 node.graph.json](../../../../latest-standard/gui3-plans-specs/gui3-forms/node.graph.json)
