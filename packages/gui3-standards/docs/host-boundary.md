# Host boundaries and the flat graph

| Node | Owns | Consumer path |
| --- | --- | --- |
| N01 · gui3-standards | View grammar, placement, release checks and the machine-readable workbench contract | Any engineer can review the documents. Conformance checks can read the JSON. |
| N02 · gui3-icons | Catalog IDs, glyph geometry, offline fonts and attribution | Use the published icon adapter, product icon contributions, or authorized offline assets as the surface requires. |
| N03 · gui3-tokens | Executable mapping from host colors and GUI3 geometry to CSS, registry and types | Import the packaged stylesheet once per host document or shadow root. Feature styles consume its semantic custom properties. |
| N05 / N06 / N07 | Input behaviors, primitives and containers | Reuse existing interaction implementations for focus, hover, commands, portals and split panes. |
| N15 / N16 | React bridge and Code-OSS fork | Host mounting, theming and lifecycle belong here. |

The starter graph makes N01 independent and lists N01 and N02 as the upstream contracts of N03. The HTML specimen in the N01 source archive is a development fixture built against a selected N03 stylesheet. It is outside the published N01 package and its runtime graph.

## Mount and dispose

The owning host creates one root per surface instance, including split and auxiliary windows. Scope feature CSS under `.gui3-root`. Install the scoped sheet in the shadow root when one is used. Place overlay portals in the mounting element’s `ownerDocument.body` through the bridge. A portal rendered outside the original root needs its own `.gui3-root` container with the same density, inherited theme scope and CSS available in that document. Reconcile theme changes and restore focus through the originating surface.

Use the host’s `IDisposable` ownership for React unmount, listeners and instance subscriptions. A detached split disposes only the resources it owns. Instance focus, selection, pinned state and viewport restoration have separate lifetimes from shared resource data. Run the native host check in an auxiliary window as well as the primary renderer.

The starter sets a greater-than-95% isolation target for fork changes under `src/vs/workbench/contrib/gui3/`. Keep the unavoidable wider edits small and document the host API or registration seam they reach. A feature package cannot import private workbench internals. Standalone packages continue to work through their public imports. [GUI3 fork plan](https://docs.google.com/document/d/1itbKbRSZm4dpidD0KA96j2fTMiSQoRgz32pQ7SIBNMc/edit)

## Release evidence

For M0, run the N00 strict graph validator, validate the N01 contract and review the grammar and reusable workflow. For M2, run N03’s deterministic build and tests, compare its geometry to N01, compare the referenced slots to the pinned N02 source, and test host-precedence and fallback rendering. The separate N04 lint implementation, N02 publication, target-host testing and project sign-off retain their own gate owners.
