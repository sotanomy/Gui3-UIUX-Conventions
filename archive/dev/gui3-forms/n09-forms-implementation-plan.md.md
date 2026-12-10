# N09 · GUI3 Forms (`@gui3/forms`)

Build dense two-column property inspectors (`--gui3-inspector-width`: `280px`), draft-retaining numeric and hexadecimal register fields, accessible `aria-live="polite"` validation summary banners with direct field focus jumps, dynamic array handlers, and declarative progressive JSON-Schema layout renderers on top of the [GUI3-UIUX-Convention-Latest-Standard](../../latest-standard) Wave 2 and Wave 3 packages.

## 1\. Normative Dependencies & Latest-Standard Pins

1. 

| Contract | Pin in `@gui3/forms@0.1.0-alpha.1` | Role in N09 |
| :---- | :---- | :---- |
| [N01 · `@gui3/standards`](https://github.com/duongtu-codex/Gui3-UIUX-Conventions/blob/55a4765c82d532320e2c4af08d26336fa4cbbff9/archives/gui3-standards-0.4.1.tgz) | `0.4.1` (`5252fa9c5cb109fc12344f560965e40b86a01f73251b55eabde0363f33b80a08`) | Enforces portable React prop grammar Rules R1–R10, parent-owned container slots, and Ponytail `shortcut:` annotations per [N01 Standards Spec](../../latest-standard/gui3-plans-specs/gui3-wave-summary-rollups/n01.-gui3-standards-sota-high-quality-performance-ponytail-spec.md). |
| [N03 · `@gui3/tokens`](https://github.com/duongtu-codex/Gui3-UIUX-Conventions/blob/55a4765c82d532320e2c4af08d26336fa4cbbff9/archives/gui3-tokens-0.4.0.tgz) | `0.4.0` (`328e139353fd61fa409dc4b8a6f50907757dfbdd97a5a4d37181844cc7a4012d`) | Supplies `--gui3-inspector-width` (`280px`), `--gui3-font-mono`, density heights (`28`/`32`/`44px`), and the 4 standalone color profiles. |
| [N04 · `@gui3/lint`](https://github.com/duongtu-codex/Gui3-UIUX-Conventions/blob/55a4765c82d532320e2c4af08d26336fa4cbbff9/archives/gui3-lint-0.1.0.tgz) | `0.1.0` (`ef6cf2f4bd91dd9df81c686464a9ceaee6562a68daff0e891c7298948dd84d51`) | Enforces `.gui3-root` CSS scoping, zero raw `px`/`#hex`, registered N03 tokens, N06 primitive buttons (`gui3/primitive-button`), and `ownerDocument` portals. |
| [N05 · `@gui3/ux-core`](https://github.com/duongtu-codex/Gui3-UIUX-Conventions/blob/55a4765c82d532320e2c4af08d26336fa4cbbff9/archives/gui3-ux-core-0.1.0.tgz) | `0.1.0` (`44d18fb97ed60fcb12af62bdeb48f6a4c23636354561f7d74b7979c3cfea4fbf`) | Supplies AuxiliaryWindow-safe `Portal` (`ownerDocument.body`) and `attachHoverIntent` for truncated label tooltips. |
| [N06 · `@gui3/primitives`](https://github.com/duongtu-codex/Gui3-UIUX-Conventions/blob/55a4765c82d532320e2c4af08d26336fa4cbbff9/archives/gui3-primitives-0.1.0-alpha.2.tgz) | `0.1.0-alpha.2` (`2fe4ae5fa609c3d8458a6b1e31e2f8b1ecec86267cad1315ba171d4c45dfc428`) | Supplies `Input`, `Select`, `Combobox`, `SegmentedButton`, `ToggleButton`, `Button`, `Badge`, and `CopyButton`. |
| [N07 · `@gui3/containers`](https://github.com/duongtu-codex/Gui3-UIUX-Conventions/blob/55a4765c82d532320e2c4af08d26336fa4cbbff9/archives/gui3-containers-0.1.0-alpha.3.tgz) | `0.1.0-alpha.3` (`fe1a778ce27bfb9671024c8198c234ab943d6e3fd535aed3ca961522826d148e`) | Supplies `CollapsibleSection`, `ScrollArea`, `SidebarViewFrame`, `SplitPane`, `Toolbar`, `Tabs`, `Card`, and `PreviewModal`. |

## 2\. Implementation Architecture (FRM-REQ-001 – FRM-REQ-004)

2. **Bounded 2-column inspector rows & dual label exposure (`InspectorRow`, `PropertyInspector` — `FRM-REQ-001`)**:  
   - Enforces a `280px` (`--gui3-inspector-width`) two-column layout where long or localized field labels elide cleanly without pushing interactive controls, units (`mV`, `ns`, `samples`), or row actions outside the viewport (`0px` horizontal row overflow).  
   - Exposes the full unabbreviated label and description via both **keyboard focus** and **pointer hover** inside an N05 `ownerDocument` `.gui3-root` `Portal` tooltip (`role="tooltip"`, `z-tooltip: 30`, `0px` layout shift).  
3. **Trust-boundary draft validation (`validation.ts`, `NumericField`, `HexAddressField` — `FRM-REQ-002`)**:  
   - Keystrokes update live draft buffers without mutating committed values or reformatting under the operator's cursor.  
   - `Enter` and `blur` validate at the trust boundary (`min`, `max`, `exclusiveMin`, `exclusiveMax`, exact decimal `step`, `integer`, `0x` prefix, `8`/`16`/`32`/`64`\-bit width, and `1`/`2`/`4`/`8`\-byte register alignment).  
4. Invalid drafts remain editable in place while the previous committed value survives intact; `Escape` reverts uncommitted drafts.  
   - Numeric controls enforce `font-variant-numeric: tabular-nums`; hexadecimal register controls enforce `--gui3-font-mono` \+ `tabular-nums`.  
5. **Accessible validation wireframe (`ValidationSummary` — `FRM-REQ-003`)**:  
   - Inline errors link to controls via `aria-invalid="true"` and `aria-describedby`.  
   - Form-wide issues aggregate in a permanent aria-live="polite" region. A summary item must reveal its field, focus it in its owning window and preserve the invalid draft. Alpha.1 focuses visible targets. In the packed Chromium and Firefox handoff, activating an error inside a collapsed section left the section closed and focus on the summary button.  
6. **Dynamic array handlers & progressive JSON-Schema (`ArrayField`, `SchemaForm`, `schema.ts` — `FRM-REQ-004`)**:  
   - `ArrayField` manages ordered collections (`addItem`, `removeItem`, `moveItem`, `changeItem`) with `minItems`/`maxItems` bounds and deterministic focus recovery on item deletion.  
   - `SchemaForm` renders progressive JSON Schema draft primitives (`string`, `number`, `integer`, `boolean`, `enum`, `hex-address`, `array`, and nested `object` `CollapsibleSection` groups) with per-subject draft isolation and explicit Ponytail `shortcut:` markers for deferred `$ref`/`allOf`/`oneOf` evaluators.

## 3\. Original standalone fixture results

- 

| Acceptance Scenario | Expected Observation | Original Chromium 156 report |
| :---- | :---- | :---- |
| Type invalid numeric (`9999`) & unaligned hex (`0x4000_0003`) in a `280px` inspector, then activate each summary error with its section expanded | Committed values (`128 mV`, `0x4000_0010`) survive; drafts stay editable; each summary button focuses its exact input; `Escape` reverts; `Enter` commits valid `256 mV`. | **PASS** |
| Render long localized & CSR register labels at `280px`; focus control via keyboard and hover label via pointer | Labels elide cleanly; controls, units, and reset actions fit inside `280px` (`0px` overflow); portal `role="tooltip"` exposes full text with `0px` header shift. | **PASS** (`6` truncated labels, `0px` shift) |
| Switch inspected subject `LANE-RX0` ↔ `LANE-RX1` while `LANE-RX0` holds uncommitted invalid drafts | `LANE-RX1` renders clean (`0` issues); returning to `LANE-RX0` restores its in-progress draft (`9999`). | **PASS** |
| Add and remove items in `ArrayField` | Focus recovers deterministically to surviving `Tap 3` `input` rather than `document.body`. | **PASS** |
| Sweep 48 N03 profiles (`4 themes × 3 densities × 2 rail × 2 tab`) & Secondary Browser Window (`window.open`) | `960 / 960` token assertions pass; contrast `7.22:1`–`21:1`; secondary window `ownerDocument` focus jump isolated. | **PASS** (`4.79s` smoke run, `0` HTTP requests) |

## 4\. Published Dev candidate deliverables

- Package Folder in Dev: [gui3-forms](.) in [GUI3-UIUX-Convention-Dev](..)  
- Installable Tarball: [gui3-forms-0.1.0-alpha.1.tgz](https://github.com/duongtu-codex/Gui3-UIUX-Conventions/blob/55a4765c82d532320e2c4af08d26336fa4cbbff9/archives/gui3-forms-0.1.0-alpha.1.tgz) (`9e24713b09d6d05c4d2d8e119aa4a073c58be123f52673892b37def323d305b8`)  
- Source Archive: [gui3-forms-0.1.0-alpha.1-source.zip](https://github.com/duongtu-codex/Gui3-UIUX-Conventions/blob/55a4765c82d532320e2c4af08d26336fa4cbbff9/archives/gui3-forms-0.1.0-alpha.1-source.zip) (`9d38b3f097c9a5fa015b2aa447a05dcf3957f0c1d4f65d940dc721db16646623`)  
- Developer Candidate Kit: [GUI3-N09-Forms-0.1.0-alpha.1.zip](https://github.com/duongtu-codex/Gui3-UIUX-Conventions/blob/55a4765c82d532320e2c4af08d26336fa4cbbff9/archives/GUI3-N09-Forms-0.1.0-alpha.1.zip) (`8e5d8d0fd1511c779c16ae19a7dac1e75bdf94b83abf4fcf54f128fe6d74563a`)

- Normative References: [01\. UX & UI Specs (N05–N09)](../../latest-standard/gui3-plans-specs/gui3-wave-summary-rollups/01.-gui3-ux-ui-small-repo-delivery-specs-n05n09.md) · [next-packages.plan.json](../../latest-standard/gui3-plans-specs/next-packages.plan.json) · [N09 node.graph.json](../../latest-standard/gui3-plans-specs/gui3-forms/node.graph.json) · [00\. GUI3 Latest Standard – Release Index](../../latest-standard/00.-gui3-latest-standard-release-index.md)

- ## Independent source and packed integration review

- The clean N09 source passed strict TypeScript, GUI3 lint and six package tests. Repacking changed 17 emitted JavaScript or declaration files. The published kit omits the original dependency lock. In the packed N08 and N09 joint run, register ID 0 retained its invalid draft and committed value after tree collapse, reopen and selection away and back. Visible summary targets received focus in Chromium 158 and Firefox 146\. In both browsers the published N09 package failed to reveal a target in a collapsed section. A separate review patch opened the target and restored focus. Repackage that fix and rerun the workflow before promotion. M5 also requires manual accessibility and real Code-OSS host evidence.  
- [Dev package plan and current review evidence](../next-packages.dev-plan.json)  \|  [Download the packed review and source correction](https://github.com/duongtu-codex/Gui3-UIUX-Conventions/blob/55a4765c82d532320e2c4af08d26336fa4cbbff9/archives/GUI3-N08-N09-Dev-Compatibility-Review-2026-11-29.zip)
