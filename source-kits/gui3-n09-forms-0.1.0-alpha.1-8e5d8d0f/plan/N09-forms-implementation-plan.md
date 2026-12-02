# N09 · GUI3 Forms (`@gui3/forms`)

Build dense two-column property inspectors (`--gui3-inspector-width`: `280px`), draft-retaining numeric and hexadecimal register fields, accessible `aria-live="polite"` validation summary banners with direct field focus jumps, dynamic array handlers, and declarative progressive JSON-Schema layout renderers on top of the Latest-Standard Wave 2/3 packages.

## Normative Dependencies & Latest-Standard Pins

| Contract | Pin in `@gui3/forms@0.1.0-alpha.1` | Role in N09 |
| --- | --- | --- |
| [N01 · `@gui3/standards`](https://drive.google.com/file/d/1f2TVV4jDlMYQJ-zJBsBxxFZm7mHfLKJ3/view?usp=drivesdk) | `0.4.1` (`5252fa9c…`) | Enforces Rules R1–R10 (flat readonly props, discriminated `onCommand` union, parent-owned container slots) and Ponytail `shortcut:` markers. |
| [N03 · `@gui3/tokens`](https://drive.google.com/file/d/1gKg0XQOK5X6SMjX5p8oDyusraSgGc0of/view?usp=drivesdk) | `0.4.0` (`328e1393…`) | Supplies `--gui3-inspector-width` (`280px`), `--gui3-font-mono`, density heights (`28`/`32`/`44px`), and the 4 standalone color profiles. |
| [N04 · `@gui3/lint`](https://drive.google.com/file/d/1xI9O7ENEfZ-75V7v742lxsAuXaUV0Xzb/view?usp=drivesdk) | `0.1.0` (`ef6cf2f4…`) | Enforces `.gui3-root` CSS scoping, zero raw `px`/`#hex`, registered N03 tokens, N06 primitive buttons (`gui3/primitive-button`), and `ownerDocument` portals. |
| [N05 · `@gui3/ux-core`](https://drive.google.com/file/d/1ScKcdfqAwNw7o3ixVykwdgzl1pvuV4kZ/view?usp=drivesdk) | `0.1.0` (`44d18fb9…`) | Supplies AuxiliaryWindow-safe `<Portal>` (`ownerDocument.body`) and `attachHoverIntent` for truncated label tooltips. |
| [N06 · `@gui3/primitives`](https://drive.google.com/file/d/1g1eupe4aeYnqnnFEL2NmbeAAuSt67nsF/view?usp=drivesdk) | `0.1.0-alpha.2` (`2fe4ae5f…`) | Supplies `Input`, `Select`, `Combobox`, `SegmentedButton`, `ToggleButton`, `Button`, `Badge`, and `CopyButton`. |
| [N07 · `@gui3/containers`](https://drive.google.com/file/d/14pEmh4rJcBEpr-IIuxAv6aAX4xBpUDZQ/view?usp=drivesdk) | `0.1.0-alpha.3` (`fe1a778c…`) | Supplies `CollapsibleSection`, `ScrollArea`, `SidebarViewFrame`, `SplitPane`, `Toolbar`, `Tabs`, `Card`, and `PreviewModal`. |

## Implementation Architecture

1. **Trust-boundary draft validation (`src/validation.ts`, `NumericField`, `HexAddressField` — `FRM-REQ-002`)**:
   - Keystrokes update live draft buffers without mutating committed values or reformatting under the operator's cursor.
   - `Enter` and `blur` validate at the trust boundary (`min`, `max`, `exclusiveMin`, `exclusiveMax`, exact decimal `step`, `integer`, `0x` prefix, `8`/`16`/`32`/`64`-bit width, and `1`/`2`/`4`/`8`-byte register alignment).
   - Invalid drafts remain editable in place while the last committed value survives intact; `Escape` reverts an uncommitted draft.
   - Numeric fields enforce `font-variant-numeric: tabular-nums`; hexadecimal register fields enforce `--gui3-font-mono` + `tabular-nums`.
2. **Bounded 2-column inspector rows & dual label exposure (`InspectorRow`, `PropertyInspector` — `FRM-REQ-001`)**:
   - Enforces `280px` (`--gui3-inspector-width`) two-column layout where long or localized labels elide cleanly without pushing interactive controls, units (`mV`, `ns`, `samples`), or row actions outside the inspector box (`0px` horizontal row overflow).
   - Exposes full unabbreviated label + description text via both **keyboard focus** and **pointer hover** inside an N05 `ownerDocument` `.gui3-root` `<Portal>` tooltip (`role="tooltip"`, `z-tooltip: 30`, `0px` layout shift).
3. **Accessible validation wireframe (`ValidationSummary` — `FRM-REQ-003`)**:
   - Inline errors link to controls via `aria-invalid="true"` and `aria-describedby`.
   - Form-wide issues aggregate inside a permanent `aria-live="polite"` region; activating any summary item calls `focusFieldById(ownerDocument, controlId)` to scroll, focus, and select the exact offending control in its owning window.
4. **Dynamic array handlers & progressive JSON-Schema (`ArrayField`, `SchemaForm`, `src/schema.ts` — `FRM-REQ-004`)**:
   - `ArrayField` manages ordered collections (`addItem`, `removeItem`, `moveItem`, `changeItem`) with `minItems`/`maxItems` bounds and deterministic focus recovery on item deletion.
   - `SchemaForm` renders progressive JSON Schema draft primitives (`string`, `number`, `integer`, `boolean`, `enum`, `hex-address`, `array`, and nested `object` `CollapsibleSection` groups) with per-subject draft isolation and explicit Ponytail `shortcut:` markers for deferred `$ref`/`allOf`/`oneOf` evaluators.

## Acceptance Fixtures & Recorded Standalone Evidence (`0.1.0-alpha.1`)

| Acceptance Scenario | Expected Observation | Chromium 156 Standalone Evidence |
| --- | --- | --- |
| Type invalid numeric (`9999`) & unaligned hex (`0x4000_0003`) in a `280px` inspector, then activate each summary error | Committed values (`128 mV`, `0x4000_0010`) survive; drafts stay editable; each summary button focuses its exact `<input>`; `Escape` reverts; `Enter` commits valid `256 mV`. | **PASS** (`chromium-acceptance.json`) |
| Render long localized & CSR register labels at `280px`; focus control via keyboard and hover label via pointer | Labels elide cleanly; controls, units, and reset actions fit inside `280px` (`0px` overflow); portal `role="tooltip"` exposes full text with `0px` header shift. | **PASS** (`6` truncated labels verified, `0px` shift) |
| Switch inspected subject `LANE-RX0` ↔ `LANE-RX1` while `LANE-RX0` holds uncommitted invalid drafts | `LANE-RX1` renders clean (`0` issues); returning to `LANE-RX0` restores its in-progress draft (`9999`). | **PASS** |
| Add and remove items in `ArrayField` | Focus recovers deterministically to surviving `Tap 3` `<input>` rather than `document.body`. | **PASS** |
| Sweep 48 N03 profiles (`4 themes × 3 densities × 2 rail × 2 tab`) & Secondary Browser Window (`window.open`) | `960 / 960` token assertions pass; contrast `>= 7.22:1`..`21:1`; secondary window `ownerDocument` focus jump isolated. | **PASS** (`4.81s` total smoke run, `0` HTTP requests) |

## Open Gate M5 Items

- Integrated `N08` (`@gui3/tree`) + `N09` (`@gui3/forms`) joint `MasterDetail` / `SettingsShell` run under the `N13` (`@gui3/qa`) harness.
- Native Code-OSS `1.140.0` Electron primary & `AuxiliaryWindow` host certification (`N15` / `N16`), assistive-technology screen-reader sessions, and approved visual baselines.

[Wave 2/3 Specification](https://docs.google.com/document/d/1VsO-Qi_RcsTjOqT8jtGMdYWPI3yXtrTf2CAI3Tm26cI/edit?usp=drivesdk) · [Delivery Plan JSON](https://drive.google.com/file/d/1-WesMsbiz5gysP1YjCRiOaXJOdJPvwg7/view?usp=drivesdk) · [Latest Standard Index](https://docs.google.com/document/d/1xKIX2t1yx3wgr34WbGnBsCcKK0NG9AHIbiagnwojRg4/edit?usp=drivesdk)
