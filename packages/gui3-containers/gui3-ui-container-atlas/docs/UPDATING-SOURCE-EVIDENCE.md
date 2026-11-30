# Updating source-traced UI

Use one independently editable module under `src/catalog/deep/<application>/` for each meaningful interaction surface. The existing workbench layout, inspector, brief and specimen renderers consume the typed contract.

1. Resolve the application's actual implementation repository and an immutable commit. Keep the commit SHA separate from each file's blob SHA. A repository README establishes a product feature; it does not establish focus management or pointer behavior.
2. Read the implementation file at that commit and follow its owner, callers and shared UI primitives. Record the symbol, exact path, inclusive line range and immutable URL in `details.sourceAnchors`. Record shared-framework revisions separately.
3. Describe observed behavior in `details.facts`, referencing the anchor IDs that support it. Mark a design inference as `inference`; mark an atlas-only example as `specimen`. A source-derived state model can still be an authored model rather than an upstream named state machine.
4. Decompose the surface into explicit `anatomy` controls. Use meaningful roles and parent-element IDs, rather than restricting every surface to four arbitrary children. Attach source references to the controls they describe.
5. Author the actual visual states and named transitions. Preserve distinctions between tooltips, interactive hover cards, context menus, host Quick Input, modeless windows and modal dialogs. Do not assume one application's backdrop, cancellation, focus trap or delay applies to another.
6. Choose the appropriate renderer in `src/components/specimens/transient/`. Static specimens show geometry and state appearance. `src/components/interaction-lab/` provides separate browser behavior fixtures with local-only actions. Update a shared renderer only when its consumers share the same contract.
7. Validate IDs, parent relationships and provenance with `npm run validate:deep`; run `npm run validate`, `npm run verify:specimens`, and the production build. Review the changed hover/menu/dialog in the browser with a pointer and keyboard. Re-test other consumers only when the shared behavior changed.
8. Run `npm run build` to regenerate the state HTML and both release archives. Preserve existing page IDs where a deeper contract replaces a baseline reference so old links continue working.

The Sources view is now a Source trace for detailed pages. It shows immutable revision IDs, facts and file/symbol/line links. The Behavior view shows the owner chain, state paths, dismissal/focus rules and source limitations. The same details are included in copied design text and exported briefs.

A private or unavailable UI implementation remains documentation-only. Similar-looking examples never inherit source evidence from another application. Native runtime verification, OS file-dialog internals and exact platform accessibility behavior require their own checks.
