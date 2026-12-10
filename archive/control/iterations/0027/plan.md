# Iteration 0027 · Consistent, expandable UI containers

In the capture workbench, a user can collapse the list of results or the inspector’s metadata and pick up where they left off. In the UI Container Atlas, an author can register another expandable section using the same interaction rules. The first delivery covers in-place disclosure in a sidebar and an inspector. [Design and evidence](../../../plans/container-consistency/design.md) · [Dispatch manifest](../../../plans/container-consistency/wave-01.json)

## Starting point

The standalone runtime uses `@gui3/containers@0.1.0-alpha.5`. Shared Tree, Table, Forms and Charts consumers use the alpha.3 compatibility source. The UI Container Atlas has its own version, 0.8.1. The completed census supplies examples of sidebar, inspector and dock ownership. All earlier milestones were closed when this plan was filed. [Baseline `6e0338f`](https://github.com/duongtu-codex/Gui3-UIUX-Conventions/commit/6e0338f378e39715d33698b0240b8aff52271d5b) · [Family index](../../../ideas/refs/container-families.md) · [Wave 2 closeout](https://github.com/duongtu-codex/Gui3-UIUX-Conventions/pull/128)

## Assignments

| Slot | First action and dependency | Deliverable and acceptance | Assignment |
| --- | --- | --- | --- |
| 01 · Interaction contract | Trace the selected capture, draft, focus and open state through the existing inspector and Atlas starter. Ready at dispatch. | An N07 state table and authoring rules map every interaction to an owner and an observable result. | [Prompt](prompts/01.md) · [Output](outputs/01.md) |
| 02 · Capture workbench | Open slot 01’s accepted contract, then exercise the filter, results and metadata through the packed N07 consumer. | The results list and inspector metadata disclose independently. Selection, drafts and the filter survive closing, including a parent-driven close with focus inside. | [Prompt](prompts/02.md) · [Output](outputs/02.md) |
| 03 · Atlas authoring | Open the same accepted contract and scaffold a Capture Properties specimen using `template:new`. | A registered example, discoverable in the workbench and offline catalog, demonstrates the contract. A second template can be added through the documented extension point. | [Prompt](prompts/03.md) · [Output](outputs/03.md) |
| 04 · Independent replay | Collect the accepted revisions and build inputs from slots 02 and 03. Open both resulting artifacts from disk. | A repeatable browser check and Dev report cover keyboard, pointer, focus, draft retention, scoped IDs, appearance and narrow layouts. | [Prompt](prompts/04.md) · [Output](outputs/04.md) |

Slot 01 releases 02 and 03 together. Both must reach acceptance before 04 runs. Each prompt and manifest entry lists its exclusive write paths. The slot owner returns the tested commit, work PR and numbered output to its own Issue. A peer checks the submitted head and records acceptance after merge.

## Dispatch and completion

The coordinator publishes the planning branch `plan/0027-container-consistency`, verifies this folder on `main` at the planning merge SHA and dispatches `container-consistency-0027` to **GUI3 Work Tracking**. The four numbered prompts use the `github-multiagent` queue. Each Issue receives permanent links to this plan, its prompt and its initial output at that SHA. The delivery view covers all four assignments. [Project 3](https://github.com/users/duongtu-codex/projects/3)

Planning is complete when the four Issues, dependency links, Project cards and worker handoff resolve to the published plan. Implementation is complete when the four outputs link to accepted work and the independent replay identifies the exact runtime package and Atlas build tested. The coordinator checks the receipts against the [success criteria](../../../plans/container-consistency/design.md#acceptance).
