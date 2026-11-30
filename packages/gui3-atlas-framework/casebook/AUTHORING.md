# Author a reviewable GUI3 case

Start with the user’s action and the visible change. Give the case a stable ID and group it by the task. Each state needs its own ID, initial values, action, expected data, and initial and ending focus. Use the same IDs in the interactive example, state record, and static HTML.

| Field | What to record |
| --- | --- |
| Target | User, host region, named container, inspectable part and stable state ID. |
| Evidence | Link the specific specimen, documentation, or source. State what it demonstrates and which behavior the GUI3 case authors chose. Include commit, file and symbol for source-level claims. |
| Presentation | Who owns the data, selection and draft, where the surface opens, what scrolls, and which token roles and icon apply. |
| Transition | Starting values and focus, pointer or keyboard action, visible and data effects, and focus destination. |
| Acceptance | Live case URL, matching script-free state page, width, theme, action and observed result. Record behavioral QA separately from the static render. |

1. Put the real React specimen in the consuming app. Assign stable part identifiers to inspectable elements. Keep the default entry interactive. Provide an optional initial-state prop so the same component can render a deterministic snapshot.
2. Register the live case using the package’s `AtlasCase` type. Give the renderer the real component, its source, instructions, keyboard behavior, and expected outcome.
3. Add the state records and source to the casebook build. Use a stable ID for each state rather than deriving IDs from array position. For larger cases, follow the track-settings example and keep part and state definitions in their own modules.
4. From the source kit’s `gui3-atlas-framework/` folder run `npm ci`, then `node casebook/build.mjs`. The script renders the actual components with React’s static renderer. Open `casebook/index.html` directly for the complete offline catalog. Each state also has an individually portable page in `casebook/pages/`. The static HTML displays the controls and state outcome. The linked live example accepts input.
5. Replay the state from its recorded starting conditions in the live workbench. Compare visible values, accessible names, focus recovery and data effect. Capture the actual environment before calling a behavior verified.

GUI3 Latest Standard supplies the implementation contract and release pins. The UI Container Atlas supplies design examples. A case-specific decision should identify its owner when upstream behavior cannot establish the claim.

[Design spec and authoring examples](https://docs.google.com/document/d/1B6eXOHFS5xvsvrtl38uuxpQpdv3YROE6P-PfPBQwluI/edit) · [Latest Standard](https://drive.google.com/drive/folders/1s97RD0pDoPURMr7JSxC_NrBhMBsBHNbK) · [UI Container Atlas](https://ui-container-atlas.duongtu.chatgpt.site)
