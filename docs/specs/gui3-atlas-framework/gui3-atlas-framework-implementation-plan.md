# GUI3 Atlas Framework implementation and authoring plan

Use `@gui3/atlas-framework` to demonstrate a UI/UX convention through a working React interaction and inspect its states in a Code-OSS workbench. This development package supplies the Atlas shell, case navigation and inspection. Each consuming feature owns its specimen, data, draft, and commands.

## Sources and implementation

[GUI3 Latest Standard](https://drive.google.com/drive/folders/1s97RD0pDoPURMr7JSxC_NrBhMBsBHNbK) governs geometry, tokens, icon roles, and keyboard and focus behavior. Resolve versions against the [release index](https://docs.google.com/document/d/1xKIX2t1yx3wgr34WbGnBsCcKK0NG9AHIbiagnwojRg4/edit). Use the [UI Container Atlas](https://ui-container-atlas.duongtu.chatgpt.site/) to locate relevant container states. Follow [From Atlas reference to reviewable state](https://docs.google.com/document/d/1B6eXOHFS5xvsvrtl38uuxpQpdv3YROE6P-PfPBQwluI/edit) for evidence, authored choices, state transitions, and testable focus behavior.

Use `ConventionAtlas` to register grouped cases with stable IDs and route them to a live specimen, its React source, and contextual inspector. Choose `AtlasFrame` when the consuming workbench owns navigation or needs custom panes. Its slots are the title bar, activity bar, explorer, editor, inspector, and status bar. Attach the released GUI3 token stylesheet and framework styles. Use a compact desktop layout and accessible activity buttons. On narrow screens the explorer and inspector must remain reachable.

## Write a case

1. Identify the user, host region, container, selected part, state ID and intended result. Decide who owns the selected entity, committed data and working draft.
2. Record the specimen or source supporting each observed behavior. For a source-level claim, include the repository, commit, file and symbol. Identify controls, copy and interaction choices authored for GUI3.
3. Register the case through the public `AtlasCase` type. Supply its unique ID, group, title, convention, expected behavior, keyboard guidance, source and React renderer. Include the user action and case-specific references when applicable.
4. Record each transition with its initial values and focus, action, resulting data, visible state, and destination for keyboard focus. Give each state a stable ID, static page, and link to its live case.
5. Render the offline state pages using the casebook source. Exercise the live case with keyboard and pointer at its intended viewport, compare it with the static states, and record the actual environment and result. Static state pages complement live focus and interaction tests.

The first casebook exercises a register draft, a confirmation dialog, and anchored signal track settings. Open the [interactive framework](https://gui3-ux-core-atlas.duongtu.chatgpt.site/gui3-atlas-framework.html) or the [state casebook](https://gui3-ux-core-atlas.duongtu.chatgpt.site/atlas-casebook/index.html). See [Dev candidate 0.1.0-alpha.1](https://drive.google.com/drive/folders/1qHaDSSFZILDw5IK3OcPGs-yMz8cZ8Uil) for installable code, the source kit, registries, the portable review package and observed verification.
