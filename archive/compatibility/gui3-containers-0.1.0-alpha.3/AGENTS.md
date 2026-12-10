# Working on @gui3/containers

N07 owns the layout and sizing of a feature's child slots, including its sidebar, split pane and action toolbar. Keep selection, application commands and host chrome in the consuming feature.

- Start with the affected component in `src/`. Keep sash geometry and gesture handling in `pane-model.ts` and `split-controller.ts`.
- Use N03 tokens in scoped CSS, N05 for shared interaction mechanics and N06 for buttons. The canonical graph edges are recorded in `node.graph.json`.
- When a public export changes, update its declaration source, `registry/containers.registry.json`, the README's consumer example and the focused regression test together.
- Install the local GUI3 tarballs as described in the README. Run `npm run check` before packing. Browser and host evidence belong to the relevant M5 acceptance record.
