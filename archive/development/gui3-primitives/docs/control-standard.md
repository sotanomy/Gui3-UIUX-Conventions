# N06 unified control standard

Use this standard when placing GUI3 controls in a toolbar, sidebar, editor, inspector or touch layout. A control keeps its meaning and keyboard model wherever it appears. The host can change its data, allocation and presentation as the user selects an object, docks a pane or switches input device.

The implementation target is `@gui3/primitives` 0.1.0-alpha.2. N01 Workbench Standards 0.4.1 defines the geometry. N03 Tokens 0.4.0 supplies the styles. N05 UX Core 0.1.0 supplies shared press, icon and owner-document mechanics. Use the [Wave specification](https://docs.google.com/document/d/1VsO-Qi_RcsTjOqT8jtGMdYWPI3yXtrTf2CAI3Tm26cI/edit?usp=drivesdk), [released workbench geometry](https://drive.google.com/file/d/1KCUxokMjh1IIjHo2IMh0T6tcq5jnP1gc/view?usp=drivesdk) and [public registry](../registry/primitives.registry.json) for traceability.

## Who may change what

| Decision | Owner | Example |
| --- | --- | --- |
| Semantics, activation keys, accessible relationships, suppression of unavailable actions, local focus and dismissal | N06 with N05 mechanisms | An icon button has an accessible name and emits one press. Escape closes the frontmost popup for its document. |
| Theme roles, pressed and focus treatment, optical glyph and hit-target geometry, timing | N03 and N01, resolved at the mounted root | A host color override updates a focused control in place. The root can use comfortable density in a dark editor. |
| Label, target, options, current value, validation, permission, pending work and consequences of a command | Feature controller and surface adapter | Pin targets the ID of the inspected signal. A completion for a previous target cannot change the newly selected signal. |
| Pane allocation, toolbar composition, overflow, docking, persistent previews, route and shortcut scope | N07 and the workbench host | Narrowing a pane can move a secondary action into More. Its accessible name, target and handler follow it. |
| Repeatable checks, browser/host record and regression approval | N13 and host integrator | Record the package version, actual control size, input sequence and resulting focus separately for each host. |

Pass flat readonly props and a typed callback. Keep entity identity stable through reorder, filtering, label changes and density changes. Numeric ID `0`, an empty edit and a missing value each have their own meaning. Repeated instances share a model key and have **unique DOM IDs** for labels, ARIA references and popup relationships. [GUI3 portable React standard](https://docs.google.com/document/d/1Q1isHmvnO0DWUsIUczr6DSvU8DF23mhtl_Kv3SX9P5o/edit)

## Choose a control

| Control | Public input and behavior | State and activation |
| --- | --- | --- |
| Button | `onCommand`, optional `entityId`, `variant`, `disabled`, `pending` | Enter, Space or pointer emits one `press`. Use visible verb text. Default button type is `button`. |
| IconButton | Button behavior plus typed `icon` and required nonblank `aria-label` | Provide the operation and target, e.g. “Locate pinned signal”. The focus indicator surrounds the hit target. |
| CloseButton | Button behavior with a close glyph and required nonblank `aria-label` | Name the object being closed. The owner determines the resulting open state and focus destination. |
| ToggleButton | `pressed` and `onCommand` | A press requests a change. The parent supplies `pressed` on the next render. Keep the accessible action name stable across both states. |
| ButtonGroup | `aria-label` or `aria-labelledby` and children | A named group preserves its children's Tab order. Choose this for independent actions. |
| CopyButton | `text`, optional `writeText`, `onCommand` and label content | Complete the write before reporting `copied`. A failed write yields `copyError`. Suppress repeated activation while pending. |
| SegmentedButton | Named group, `options`, controlled numeric or null `value`, `onCommand` | Left/Right and Home/End move focus among enabled segments. Enter/Space emits `select` with `itemId`. Render the selected value from the caller. |
| DropdownButton | `label`, `items`, `onCommand` | Enter/Space or Down opens at the first enabled item. Up opens at the last. Choosing an enabled item emits `menu` with its stable `itemId`. Escape dismisses. |
| SplitButton | `label`, `menuLabel`, `items`, `onCommand` | Give the default action and alternate menu two named, independently operable buttons. The primary emits `press`. A menu choice emits `menu`. |
| Input | Native label, `value` or `defaultValue`, optional `onCommand` and `entityId` | `change.value` is a string, including an empty edit. The controller validates a numeric field before applying it. |
| Select | Label, native option children, `value` or `defaultValue`, optional `onCommand` | Native single-choice keyboard behavior. `change.value` is the selected option's string value. Choose this for a short fixed set. |
| Combobox | Named editable input, `options`, `value` or `defaultValue`, optional `onQueryChange`, `filterOption`, `emptyText` and `onCommand` | Typing updates the query. Up/Down navigates enabled choices. Enter or a click emits `change.value` for the chosen option. Tab or Escape closes without committing a highlighted candidate. |
| Tooltip | `triggerLabel`, string `children`, optional `renderTrigger`, `openDelay`, `closeDelay` and `onCommand` | Pointer hover or keyboard focus reveals a description. Escape dismisses. Keep the action's own name available while closed. |
| HoverCard | `triggerLabel`, panel `label`, `children`, optional `open` / `defaultOpen`, `onOpenChange`, `renderTrigger`, `openDelay`, `closeDelay` | Hover previews. Click, Enter or Space opens the nonmodal dialog for interaction. Moving from trigger to preview keeps the card open. |
| Popover | `triggerLabel`, panel `label`, `children`, optional `open` / `defaultOpen`, `onOpenChange` and `renderTrigger` | Explicit activation opens the panel. Escape dismisses the top layer and returns focus to its connected trigger. |
| Badge | Inline text content | Passive label such as “Pinned” or a count. A parent that announces changes supplies an appropriate status region. |
| Kbd | Keyboard text as children | Describes a key the host actually supports. Shortcut registration and routing belong to the shell. |
| Skeleton | Optional `className` | Motion-free decorative placeholder. The region reports its own loading status and busy state. |

For `Input` and `Select`, provide a native label or an accessible name. Never rely on placeholder text as the only label. A `ButtonGroup` represents neighboring commands. A segmented selector represents one current value. A dropdown contains commands, while a combobox offers data choices. A tooltip supplies brief text. Choose an interactive surface for links, fields and buttons. [WAI menu button](https://www.w3.org/WAI/ARIA/apg/patterns/menu-button/) · [WAI combobox](https://www.w3.org/WAI/ARIA/apg/patterns/combobox/)

## Command and state contract

The public `onCommand` on each primitive accepts its own discriminated payload. Adapt that payload to the host action at the feature boundary. Do not interpret the displayed text as an identifier. One physical activation may cause a command, a React render, an announcement and an undo record. Count it once at the domain handler.

| Command type | Fields in addition to optional numeric `entityId` | Used by |
| --- | --- | --- |
| `press` | None | Button, IconButton, CloseButton, ToggleButton, SplitButton primary and the optional Tooltip trigger action |
| `change` | `value: string` | Input emits an edit, Select and Combobox emit an accepted value |
| `select` | `itemId: number` | SegmentedButton requests one option |
| `menu` | `itemId: number` | DropdownButton and SplitButton secondary choose an action |
| `copied` or `copyError` | Failure includes `error: unknown` | CopyButton reports the settled result |

In a menu or segmented control, each item has `id: number`, `label: string` and optional `disabled`. A combobox option instead has a unique string `value`, display `label` and optional `disabled`. Pass `onQueryChange` to observe the search string and `onCommand` to observe an accepted choice. For remote options, cancel stale requests or check their request ID before replacing the current results. Use `filterOption` if the server has already filtered the slice. The caller controls the size of that slice. The component renders supplied matches in the DOM.

| Transition | Where its state lives | Effect outside the control |
| --- | --- | --- |
| Focus, hover, matching query and active candidate | Current interactive instance | May expose supplemental information. Arrowing through a candidate list must preserve the last committed selection. |
| Draft text change | Parent for a controlled field, native input for an uncontrolled field | Updates an edit buffer. The feature chooses its validation and commit point. |
| Choice or toggle activated | Parent-owned selection, keyed by entity | Update the selected value once. A pinned inspector can keep watching its own subject while the active selection changes. |
| Apply, run, seek or other action | Feature controller | Validate against the identified target, commit and report success or failure. Include this transition in undo history when the operation supports undo. |
| Live readback / refresh | Subscription or data controller | Update the readout without overwriting a dirty edit. Keep pending status and failure associated with the initiating operation and entity. |
| Cancel or dismiss | Local layer plus feature draft policy | Discard the transient search/highlight. A host that previews an edit restores the prior applied state when its edit is cancelled. |

For asynchronous operations, accept the action against a specific entity and revision. On completion, check that context before changing the visible inspector. Disable or mark the action pending while an additional write would duplicate it. For a bulk action, snapshot the affected IDs at invocation. If the target disappears while editing, the host resolves the edit, announces the change and focuses the nearest surviving logical target. The control must never silently apply a draft for the old object to the new one.

### Resolving overlapping states

1. **Availability gates activation.** A disabled native button suppresses input. A pending N05 pressable remains in the tab sequence by default, exposes busy/unavailable state and suppresses another press. Read-only text fields can remain focusable and selectable. Put an unavailable action's reason in readable adjacent text if the user needs it.
2. **Focus stays visible independently.** A focused, pressed button shows both states. Within a combobox, DOM focus stays on the input and `aria-activedescendant` identifies the navigated option. Home and End retain their text-editing behavior. The user can reach all interactive operations without hover.
3. **Selection and applied state can coexist.** Mark the draft using its control's semantics. Label an applied or pinned value in the owning view. A severity message describes an operation or value and does not determine the control's selection.
4. **Validation survives decorative changes.** Associate specific validation text with the field, expose `aria-invalid` and name the correction. A warning may allow Apply. A blocking error preserves the last applied value. Keep the focus ring visible over the error border.
5. **Color and motion are secondary cues.** Keep non-color information such as a status word, structure, check mark or outline. Forced colors must retain meaningful outlines and reduced motion must resolve supported transitions to zero. Avoid putting continually changing samples in a live region. Announce a command result once.

## Theme, geometry and overflow

Import `@gui3/tokens/tokens.css` before `@gui3/primitives/styles.css` in each consuming document. Mount the feature under `.gui3-root`. Styles consume semantic `--gui3-*` roles. Each defined `--vscode-*` alias overrides the corresponding standalone fallback. The package uses the paired selection foreground/background, focus, disabled and surface roles. Let the host select `light`, `dark`, `hc-light`, `hc-dark` or its `auto` policy. Keep density independent of theme. [Released N03 tokens](https://drive.google.com/file/d/18M5OEM2feYjb0q6vYFs1rwJ7tyaJI1Hg/view?usp=drivesdk)

| CSS pixels at 100% | Compact | Comfortable | Touch |
| --- | ---: | ---: | ---: |
| Text control or input height | 28 | 32 | 44 |
| Minimum square action target | 24 | 32 | 44 |
| N07 toolbar outer height | 40 | 44 | 52 |

The 12/16 px figures describe optical glyphs. Measure the actionable element for target size. Set density via the host's `data-gui3-density`. Reserve space for focus and recurring row actions. Zoom, long localization strings or larger host fonts may require more space. At constrained widths the parent shortens an optional label or moves secondary actions to a reachable menu. Keep a full accessible name on an icon-only action. For the compact table toolbar, apply N01's 735/530 px breakpoints to the pane's inline width. A narrow sidebar in a wide monitor must follow the sidebar allocation. The toolbar owns those breakpoints. If it implements roving focus, give the embedded field or composite first use of its editing and navigation keys. Test Tab entry, arrows and Escape at the boundary.

Attach an overlay to the trigger's `ownerDocument` through N05. Use that document's viewport for positioning, events and focus. Import the package styles in each independent document. A detached window may have its own theme, direction, dimensions and overlay stack. A custom `renderTrigger` must forward the supplied button ref, accessible name, ARIA state and event handlers to one focusable button. Enter, Space and a touch tap use that same trigger. Reposition an open panel when its anchor moves or the document resizes. Keep the header and row positions stable. Where the menu would extend past the viewport, constrain and scroll the panel. Preserve pointer travel from a hover target to its content. Text explanations must also be reachable by keyboard, and touch-only users need an explicit action where the content is required. N03 places popovers at 10 and tooltips at 30 in the local stacking context. A native host modal has its own top-layer rules. [N05 UX Core](https://drive.google.com/file/d/1ScKcdfqAwNw7o3ixVykwdgzl1pvuV4kZ/view?usp=drivesdk) · [WCAG hover or focus](https://www.w3.org/WAI/WCAG22/Understanding/content-on-hover-or-focus.html)

## Composing the same command in two surfaces

A compact toolbar and a detached inspector can receive the same feature action and target. The feature keeps command eligibility and the accessible label together. Use an entity ID captured from the rendered instance, including zero. This example uses existing public imports.

```tsx
import {Button, IconButton} from "@gui3/primitives";

type InspectAction = (id: number) => void;
type InspectProps = Readonly<{
  signalId: number;
  signalName: string;
  compact: boolean;
  available: boolean;
  inspect: InspectAction;
}>;

export function InspectSignalAction(props: InspectProps) {
  const label = "Inspect " + props.signalName;
  const run = () => props.inspect(props.signalId);
  if (props.compact) {
    return <IconButton icon="inspect" aria-label={label}
      entityId={props.signalId} disabled={!props.available} onCommand={run} />;
  }
  return <Button entityId={props.signalId} disabled={!props.available}
    onCommand={run}>{label}</Button>;
}
```

If a responsive parent swaps the button element while it holds keyboard focus, restore focus to the replacement or a named overflow trigger. Prefer one persistent element when only its visible label changes. The newly mounted control must receive the same value, action and target.

| Consumer | Controller-owned data | Composition and recovery |
| --- | --- | --- |
| N07 sidebar and pinned preview | `selectedId`, `pinnedId`, `inspectedId = pinnedId ?? selectedId` | Title, fields and Locate all use `inspectedId`. Change selection while pinned, then unpin. Check both the displayed subject and the ID sent by Locate. |
| Engineering inspector, sample count | Current sample count, raw draft string, readback, validity, in-flight write | Label the Input with units. Show a readable reason for disabled Apply. Typing an empty draft preserves the current value. If a valid update is pending, another Apply cannot start it again. |
| Trace view with a picker | Selected track ID, candidate search, committed playback time | Opening a search can identify candidates. Escape preserves the track and playback time. Choosing an entry selects its track. Seeking can remain a separate explicit host action. |
| Row action in a split pane | Selected IDs, row being inspected, allowed commands | Scope the action to its named row or displayed selection count. The same operation may appear in a toolbar or menu. If a refresh removes the row while its popup is open, close it and focus the nearest surviving row or empty-state control. |

## Extending N06

Compose existing controls for another skin, pane, domain or data source. Add an export when the user interaction requires new public semantics, such as a bounded range control with continuous input and a defined commit. Record the role, accessible name, value owner, keyboard model, change boundary, disabled/pending behavior, placement and focus recovery. Pick stable IDs for dynamic options and specify how an empty list, disabled item or removed target behaves. A feature-specific action can remain a small typed wrapper.

Keep independently importable ESM entries, declarations and one CSS surface. Ship an additive registry entry with `intent`, `semanticRole`, `valueOwner`, `keyboardModel` and `changeBoundary`. Test the root export, the component subpath, type declarations and a clean packed consumer. Preserve earlier command payloads and native form behavior through additive releases. Consult the [application reference](application-reference.md) for design precedents, then use the Wave contract and local host constraints for the actual acceptance criteria.

## N13 acceptance and release evidence

These are acceptance cases. The release verification report records the checks actually executed and their environments.

| Exercise | Pass condition |
| --- | --- |
| Identical command in two hosts | Toolbar and inspector invoke the action once with the same ID through pointer and keyboard. ID zero survives. Pending and unavailable commands produce no additional write. |
| Choice exploration | Change candidates, filter to zero results, change the option list, then Escape. Only explicit acceptance changes the selected value. Keyboard edits and IME composition remain usable. |
| Controls under mutation | Reorder options or rows, refresh a live value, change theme/density and resize the container. Preserve valid focus, stable labels, checked state and any unrelated draft. |
| Keyboard and touch | Reach primary and secondary SplitButton zones, disclose supplementary content from the keyboard, use the hover bridge without an accidental dismissal, then repeat the essential action on a coarse pointer. |
| Runtime themes | Measure controls at all 12 profile/density pairs. Verify a host color override, forced colors, reduced motion, long labels and 200% zoom. Review selected plus focused, disabled, pending, error and empty states on their actual surfaces. |
| Nested layers, two documents | Open nested interactive layers in a second document. The first Escape closes the child, the second the parent. Each focus return targets that document. The first document's layer and the header position are stable. |
| Runtime delivery | Pack and cold-install. Check all public entries, SSR imports, consumer types, CSS delivery and tree-shaking. Run N04. Save functional and visual-regression evidence by supported profile/density and run the target Code-OSS fixture before M3 sign-off. |

**Open contrast decision.** N03's released disabled text on the standalone editor background measures 2.17:1 in light and 3.35:1 in dark. The high-contrast profiles measure 4.54:1 and 8.53:1. PRM-REQ-004 sets a project target of 4.5:1 in every state. WCAG's text-contrast criterion exempts inactive controls. Preserve the released token, expose a readable explanation where relevant and record the actual adjacent colors. N01/N03 or the Wave owner must resolve the policy and repeat the affected measurements. Automated accessibility scans alone cannot close this issue. [Wave specification](https://docs.google.com/document/d/1VsO-Qi_RcsTjOqT8jtGMdYWPI3yXtrTf2CAI3Tm26cI/edit?usp=drivesdk) · [WCAG text contrast](https://www.w3.org/WAI/WCAG22/Understanding/contrast-minimum) · [WCAG non-text contrast](https://www.w3.org/WAI/WCAG22/Understanding/non-text-contrast)

M3 also needs the target Code-OSS host evidence and the N02 distribution/adapter comparison required by MI-2. Keep browser checks, human assistive-technology review and native host runs identifiable in the release evidence.
