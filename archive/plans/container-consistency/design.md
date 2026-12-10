# Expandable sections in the GUI3 workbench

A reviewer filtering captures on a short sidebar should be able to fold the results, reopen them and continue with the same filter and selected capture. In the adjacent inspector, folding metadata should preserve a partially written review note. An Atlas author should be able to add a section with these behaviors using the existing template generator and registry. [Iteration and assignments](../../control/iterations/0027/plan.md) · [Project 3](https://github.com/users/duongtu-codex/projects/3)

## What already exists

| Input | What this wave builds on |
| --- | --- |
| [N07 node specification](../../plans-specs/gui3-containers/N07-containers-implementation-plan.md) and [CollapsibleSection](../../packages/gui3-containers/src/CollapsibleSection.tsx) | N07 owns layout and disclosure. The existing component supports `open`, `defaultOpen`, `onOpenChange` and adjacent actions. It retains the mounted body and has a focus-return path for a parent-driven close. |
| [Capture Explorer](../../development/gui3-containers/demo/src/CaptureExplorer.tsx) and [Capture Inspector](../../development/gui3-containers/demo/src/CaptureInspector.tsx) | The explorer owns its search text and receives selection from the feature. Its results occupy an always-visible scroll area. The inspector already uses the public section for metadata and keeps notes by capture ID. |
| [Packed-consumer checks](../../development/gui3-containers/qa/checks.mjs) | The existing Labels test reopens a draft after keyboard activation. Extend coverage to an externally closed focused body, independent sections, action isolation and a constrained header. |
| [Atlas authoring guide](../../packages/gui3-containers/gui3-ui-container-atlas/docs/AUTHORING-TEMPLATES.md) and [template registry](../../packages/gui3-containers/gui3-ui-container-atlas/src/templates/registry.ts) | The starter generates one disclosure. The registry feeds both the React workbench and the offline catalog. A named example with two sections will exercise registration, independent state and a retained draft. |
| [Container families](../../ideas/refs/container-families.md), [selection inspectors](../../ideas/refs/comparisons/selection-inspectors/README.md) and [docked tools](../../ideas/refs/comparisons/docked-and-detached-tools/README.md) | The two completed census waves supply evidence about who owns a pane, its subject and its child actions. Their comparisons inform the design. This wave delivers the convention, consumer and specimen. |

## Interaction decisions

The feature owns selected capture, search text and draft. N07 owns the trigger, body visibility and restoration of focus inside the trigger’s document. A caller may control the open value. Tree-row disclosure, tab selection, split resizing and pinned-preview promotion retain their respective N07 or feature contracts. A collapsed results group stays inside the allocated sidebar.

| User action | Observable result |
| --- | --- |
| Click the heading trigger or activate it with Enter or Space | The named button requests one toggle. `aria-expanded` agrees with the visible body and `aria-controls` resolves to that instance. A controlled caller can decline the request. |
| Close a section while its child has focus | Focus moves to that section’s trigger. Hidden descendants leave the tab sequence. Closing while focus is elsewhere leaves focus there. |
| Type a note, filter the list, fold both sections, then reopen one | Selection, note and filter retain their values. The other section keeps its open state. An adjacent heading action performs its own command. |
| Narrow the allocated pane or change appearance | The trigger and any adjacent action remain reachable at 320 CSS px. Long labels keep their accessible names. A focused control has a visible indicator in the owning surface’s themes. The collapsed chevron points toward inline end and the expanded chevron points down in LTR and RTL. |
| Register a further Atlas template | A new slug supplies its own state IDs, part IDs and React specimen through `template:new`. The workbench and static export discover it from the registry. Multiple rendered instances have distinct DOM IDs. |

Use the runtime’s scoped N03 tokens and N06 button. The Atlas uses its mapped Code-OSS theme roles and the existing **Try controls** and **Inspect parts** modes. In live mode, folding a region preserves its draft. A fixed state frame or compact thumbnail renders the selected state independently. [N07 package](../../packages/gui3-containers/README.md) · [Atlas authoring contract](../../packages/gui3-containers/gui3-ui-container-atlas/docs/AUTHORING-TEMPLATES.md)

## Implementation order

1. Publish the N07 convention and its verification matrix against the current source, packed fixture and accepted census evidence.
2. Apply it in the capture workbench and, in parallel, build the **Capture Properties** Atlas template and exercise the authoring path with a second slug.
3. After both work PRs merge, replay the packed consumer and built Atlas locally from disk. Record exact inputs and the observed differences between interactive and fixed-state surfaces.

The manifest uses the plugin’s `top-down` and `bottom-up` schemes. The delivery view on Project 3 includes all four assignments. The decisions, implementation and integration views filter that same set of Issues. [Manifest](wave-01.json) · [Planner revision](https://github.com/duongtu-codex/github-multiagent-plugin/tree/a093ee48d825f6a895a445bc27a516139891c923)

## Acceptance

- The N07 specification identifies the state owner, trigger semantics, focus destination, mounted-content behavior and geometry for each action above. Each rule names a consumer or Atlas check.
- The capture explorer and inspector pass the same applicable disclosure checks through public `@gui3/containers` imports. A filter, selection and edited note survive a close/reopen cycle. The existing resize, tab and overlay checks still pass.
- The template is findable through the registry, a direct state link and the offline export. Its two sections act independently. Generating another slug in a clean scratch copy extends the catalog through its template-local files and generated registry entries.
- An independent Dev replay identifies the tested commit, dependency versions, local package digest, browser, allocated width, theme and keyboard result. It covers a normal pane and a 320 px pane, LTR and RTL, the light, dark and two high-contrast profiles on both surfaces. The report identifies alpha.5 as the standalone release baseline and alpha.3 as the shared-host baseline. [Dev kit](../../development/gui3-containers/README.md) · [Package catalog](../../config/package-catalog.json)
