# Working on @gui3/containers

N07 implements [COMP-03] for the sidebar, split pane and action toolbar. Selection, application commands and host chrome stay with the consuming feature.

- Start with the affected component in `src/`. Keep sash geometry and gesture handling in `pane-model.ts` and `split-controller.ts`.
- Resolve [UI-01] and [UI-02] through N03, shared interactions through N05, and buttons through N06. The canonical graph edges are recorded in `node.graph.json`.
- When a public export changes, update its declaration source, `registry/containers.registry.json`, the README's consumer example and the focused regression test together.
- Install the local GUI3 tarballs as described in the README. Run `npm run check` before packing. Browser and host evidence belong to the relevant M5 acceptance record.
