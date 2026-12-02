# Iteration 0003 · Perfetto reference review

**Decision B · ACCEPT for documentation-only r2.** The exact staged ZIP (6,368 bytes, SHA-256 `4800e95bfa39cb5310ae7668088fad03c4b86cf55f4853fdcc1143fe1d4963ec`) resolves the four attribution corrections recorded in the prior HOLD. The producer may file these bytes and link the real filed folder in the existing catalog. [Reviewed r2](https://drive.google.com/file/d/1fR-8GfPO_OokPiDI6R-oLLCX7QNNay6Y/view) · [Prior decision and corrections](https://drive.google.com/file/d/1hCiSnz0B8xbBTGfMZQtUjlZgJ0L9rReX/view)

On 30 November 2026 the reviewer independently downloaded r1 and r2 from Drive, verified ZIP integrity, inspected the four r2 members and checked the proposed wording against the cited guide and blog.

| Check | Resolution |
| --- | --- |
| R-1 | The reference attributes toggling the tab drawer to Q. Pan, zoom, selection, focus and scroll across that toggle are unverified. |
| R-2 | The collapsible sidebar statement is scoped to the v57 blog paragraph about the query-results grid. |
| R-3 | The example source is the New Trace section of the sidebar. The reference explicitly states that no trace was loaded. |
| R-4 | The exact DOM focus destination is undocumented in the cited guides and unmeasured in this reference. |
| A-3 | The proposed GUI3 interaction lets the N09 editor consume the first Escape while editing, then restores the exact master trigger once no child edit or overlay is active. This is a GUI3 acceptance proposal. |

Primary sources: [Perfetto UI guide, Loading a Trace, Track Event Selections and Showing/hiding the tab drawer](https://perfetto.dev/docs/visualization/perfetto-ui) · [v57 blog, UI query-results-grid paragraph](https://perfetto.dev/blog/perfetto-v57) · [UI Plugins, Selection Options](https://perfetto.dev/docs/contributing/ui-plugins).

| Member | Verified SHA-256 |
| --- | --- |
| README.md | `c30f9b563f49cbf37ca0db6e85dcf8b3c5d7fc952084e8d36a48861def232d49` |
| capture-manifest.json | `796867fd57361e436402e7937f3390f1eb3a7ac73158c392ace7985dbc77957a` |
| synthetic-master-detail-trace.json | `0372601f043550266cb80140dabb2202aa43c29b5c30b5b5e64be23afa45d389` |
| proposed-catalog-entry-r2.md | `68f7331d1c5c6462dc7dc976e3104c51faab71479cc17b57dabd68e03f0fcb15` |

The trace matches r1. The manifest records all four screenshot slots as omitted, zero screenshots, no loaded trace and unmeasured runtime geometry, palette and focus. File this entry with its documentation-only label and live captures pending. The producer owns the readback of the final files and both catalog links. This reference decision is separate from the Atlas release decision.
