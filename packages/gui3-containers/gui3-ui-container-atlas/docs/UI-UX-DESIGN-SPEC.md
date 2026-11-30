# Writing a UI/UX design spec

A reviewer should be able to open the named state, perform the action and tell whether the intended user outcome occurred. Write one decision per container state. Give each decision an owner when several panels share the same component.

In the React workbench, open **Workspace → Spec references** to compare apps. Open a container, select its state and choose **Design spec** to author the proposal. The baseline identifies the existing specimen. Use **Design intent**, **Interaction decision** and **Acceptance criteria** for the proposed change. Attach the references that informed it. Download the Markdown for review or handoff. Drafts are stored per container and state in the current browser.

## From observation to a component

| Stage | What to record | What a reviewer can check |
| --- | --- | --- |
| Evidence | Name the app, exact container, relevant state and source. For code, include revision, path and symbol. For product documentation, link the specific page. A comparison matrix row gives the starting point for research. | Can someone recover the same evidence? Label an inference, historical reference or original atlas example explicitly. |
| Wireframe | Walk from the workspace through the parent region to the target. Identify siblings that must stay visible, the interaction's anchor, overflow owner and reading order. | At a constrained split width, can the reviewer identify the same trigger, target and exit? |
| Behavior | Name the initial data and state, initiating input, visible delta and final state. Give focus entry, keyboard exit, pointer dismissal, and the owner of transient and committed data. | Do the result, focus and stored value all follow the decision? A hover hint, context menu and blocking dialog can have different answers. |
| React ownership | The parent allocates space and chooses the active child. The child renders its content and reports user intent. Specify which component owns selection or committed values when siblings must agree. | Can the same child render in a narrow pane or another theme without reading a sibling's DOM or choosing workspace dimensions? |
| Review | Give the exact state or part, reported behavior, desired behavior and a repeatable acceptance check. Record the outcome against the same state after revision. | A second reviewer can replay the interaction using keyboard and pointer and match the result to the report. |

For hover, specify the target, focus equivalent and dismissal rule. For a context menu, identify its owning row or object, keyboard invocation, selected command target and return focus. For a modal, describe the work it blocks, initial focus, Tab boundary, cancel/commit paths and return destination. Associate a feedback item with the displayed container, state, part owner and part ID. These identifiers distinguish two instances of a shared control.

## Worked example · Anchored track settings

**Request** — “I want to change the vertical scale on Analog A and see the effect without losing my place in the waveform.” Open **Anchored track settings → Validation error → Design spec**. The workbench fragment is `#container=atlas-templates.track-settings&state=invalid&tab=specification`.

**Evidence** — In the **App Atlas** sheet, row **2** identifies Rive's inspector and row **15** identifies Foxglove's panel layout. Rive's inspector follows the current selection. Foxglove lets people configure a selected visualization panel. Together these examples motivate identifying which object will receive an edit. The compact form below is an original atlas design. [Comparison matrix](https://docs.google.com/spreadsheets/d/1RdXbJLGGZLwDdz_ipEVXVGdB-c29dV8Va_RrOVJVRCI/edit) · [Rive Inspector](https://rive.app/docs/editor/interface-overview/inspector) · [Foxglove panels](https://docs.foxglove.dev/docs/visualization/panels)

**Layout decision** — The signal workspace allocates the oscilloscope region. Analog A's header owns its label, committed scale and trailing settings button. The waveform is the header's sibling. The button's wrapper anchors a nonmodal form inside the track. The specimen aligns the form's right edge with the trigger and uses a 5 px gap and a width of `min(208px, 75cqw)`. The catalog's 240 px preferred maximum is a design constraint. Use the Codicon `settings-gear`, accessible name “Track settings”, and the selected Code-OSS theme's editor-widget foreground, background and border. [Layout contract](../src/templates/track-settings/metadata.ts) · [Theme and geometry](../src/templates/shared.css)

**Interaction decision** — The fixture owns the committed scale, form visibility, draft text and validation flag. In a multi-track implementation, key the committed scale by track ID. Opening the form copies that track's committed value into the draft. Apply can write to the track. Cancellation discards the edit when the form is reopened.

| From and action | Visible result and data | Focus |
| --- | --- | --- |
| `closed`, activate Track settings by click, Enter or Space | `open`. Vertical scale displays the committed value and unit. The trigger reports expanded. | Vertical scale input. Tab can leave the form. |
| `open`, type 0 and Apply | `invalid`. The readout stays at 20 mV/div. The input references “Enter a whole number from 1 to 100.” | The input is marked invalid and receives focus. |
| `invalid`, replace 0 with 36 and Apply | `closed`. The readout becomes 36 mV/div and the waveform redraws. | Track settings trigger. |
| `open` or `invalid`, Escape | `closed`. The committed value survives. Reopening reloads it. | Track settings trigger. |
| `open` or `invalid`, press outside | `closed`. The committed value survives. | The pointer target follows its ordinary focus behavior. |

Inspect the parts `trigger`, `scale`, `panel`, `field`, `apply` and `error`. Use **Try controls** for actual focus and data transitions. The static HTML state pages provide deterministic visual examples. [State definitions](../src/templates/track-settings/states.ts) · [Inspectable parts](../src/templates/track-settings/parts.ts) · [React behavior](../src/templates/track-settings/Specimen.tsx)

**Review example** — A reviewer assessing `atlas-templates.track-settings / invalid / field` starts from 20, submits 0 and checks the inline error, input focus and unchanged header. Then they press Escape, reopen, enter 36 and apply. The expected final readout is 36 and focus returns to Track settings. Repeat in Light+ and Dark+. At a narrow split width and 200% zoom, check that the unit and message remain legible and Apply is reachable. Record the actual dimensions and outcome for any clipping. These are acceptance checks for a review.

## Blank handoff

| Field | Fill in |
| --- | --- |
| Target | App / container ID / starting state / part owner and part ID |
| Design intent | Who is trying to do what, and which context do they need to retain? |
| Evidence | Product observation, source location and scope of any inference |
| Regions | Parent allocation, sibling context, anchor or layer, overflow owner |
| Interaction decision | Trigger → visible change → destination state. Input modes, focus, dismissal, data commit/cancel |
| Presentation | Named icon, semantic tokens, constrained-size behavior, accessible name and announcements |
| Acceptance | Given a concrete value and starting state, when the action occurs, then verify UI, focus and stored data |
| Review | Reviewer, state link, observed issue, requested change, result and status |

## Extend and build

Keep a template's metadata, state definitions, inspectable parts and React renderer in separate source files. Use the [template authoring guide](AUTHORING-TEMPLATES.md) for scaffolding and registration. Edit the source, then regenerate the workbench and static pages from the project root.

```sh
npm ci
npm run check
npm run validate
npm run verify:specimens
npm run build
npm run verify:release
```

Use `npm run dev` for live review. After a build, open `dist/html/pages/atlas-templates.track-settings/invalid.html` for Light+ or `dist/html/dark/pages/atlas-templates.track-settings/invalid.html` for Dark+. The downloaded standalone HTML contains the interactive workbench. [Build and verification guide](VERIFICATION.md)

## v0.8.0 — Writing an evidence-backed interaction state

Begin with the smallest state change a reviewer can recognize. Record the matrix row, product, version or documentation date, container, stable state ID and inspectable part. For combined products, name the editor that owns the interaction. Identify whether each claim comes from a manual section, pinned editor implementation, inspected test or direct browser observation. Record the commit, file, symbol and line range for an implementation claim. Give reconstructed specimens and proposed design decisions their own labels.

### Linear — two ways to leave the same composer

Row 18. Give the composer an unfinished title. Press Escape or activate its close button. The confirmation offers to save the issue as a draft. Accepting saves the content across clients and makes it accessible from Drafts. Navigating elsewhere hides the composer and retains a temporary, client-local draft that clears on restart, logout or reset. The manual leaves initial and return focus, backdrop click and Escape inside the confirmation unspecified. Record each as unknown. [Linear draft manual](https://linear.app/docs/creating-issues#drafts). [Reconstructed confirmation](https://ui-container-atlas.duongtu.chatgpt.site/#container=linear.interaction&state=draft-prompt&tab=preview). [Saved-draft state](https://ui-container-atlas.duongtu.chatgpt.site/#container=linear.interaction&state=saved-draft&tab=preview).

### Excalidraw — closing a menu before committing an action

Row 10. Select two shapes and open their context menu. The popover takes focus unless a descendant already has it. Tab wraps through its controls. Activating Group selection closes the menu and focuses the editor container before the action executes. The selected shapes then share the group ID. An outside pointerdown requests dismissal without invoking grouping. The context-menu test checks the IDs on both elements. The selected-menu Escape path remains unverified. [Menu action](https://github.com/excalidraw/excalidraw/blob/eaa7fa32a6645ae9da57eda548e838d0e2a024a1/packages/excalidraw/components/ContextMenu.tsx#L99-L116). [Focus on close](https://github.com/excalidraw/excalidraw/blob/eaa7fa32a6645ae9da57eda548e838d0e2a024a1/packages/excalidraw/components/App.tsx#L2622-L2635). [Popover keyboard handling](https://github.com/excalidraw/excalidraw/blob/eaa7fa32a6645ae9da57eda548e838d0e2a024a1/packages/excalidraw/components/Popover.tsx#L44-L85). [Outside pointer handling](https://github.com/excalidraw/excalidraw/blob/eaa7fa32a6645ae9da57eda548e838d0e2a024a1/packages/excalidraw/components/Popover.tsx#L138-L151). [Group membership assertion](https://github.com/excalidraw/excalidraw/blob/eaa7fa32a6645ae9da57eda548e838d0e2a024a1/packages/excalidraw/tests/contextmenu.test.tsx#L544-L567). [Reconstructed grouped selection](https://ui-container-atlas.duongtu.chatgpt.site/#container=excalidraw.interaction&state=group-selected&tab=preview).

### Use the evidence to write the acceptance check

Start with concrete data and a state link. Name the owning region, the control or pointer anchor, and the transient layer. Give commit, cancel, Escape, outside press and navigation distinct rows whenever their effects differ. For each path, specify the resulting visible state, focus destination and retained or discarded data. Cite the source beside the claim it establishes. Where a product leaves a field unknown, a new design can choose a behavior and label that choice as a proposal.

Example proposal for a new issue editor: after a deliberate Save draft, restore keyboard focus to Create issue. To verify it, start with an unfinished title, save, inspect the active element, then reopen the saved draft and compare the title. Record the observed browser, viewport, theme and outcome. A static state export can verify labels and layout. A browser check is needed to establish focus movement and data transitions. [Open the Linear Design spec](https://ui-container-atlas.duongtu.chatgpt.site/#container=linear.interaction&state=draft-prompt&tab=specification).
