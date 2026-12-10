# Perfetto UI catalog entry, revision 2

Apply two scoped edits in the [existing catalog](https://docs.google.com/document/d/18sCXFEhfdviPyPFlL_eRiiIkV3xZF9f1dOPz_JKSV8E/edit) after independent acceptance and filing. Each link below uses the actual filed folder as its destination. Preserve the catalog's existing external links.

1. Section 3.5, Perfetto UI paragraph. Append the sentence “Selecting a slice opens Current Selection. Q toggles the tab drawer. See the documentation-only selection and detail reference.” Link only “documentation-only selection and detail reference” to the filed folder.
2. Section 5, row 22. Hyperlink the existing canonical Perfetto folder slug to that same folder. Append “Documentation-only. Live captures pending.” to the capture-description cell.

## Attribution and test boundary

The GUI guide describes choosing an example under New Trace. No trace was loaded. It documents Q toggling the drawer. Time range, scroll and focus after Q are unmeasured. The v57 blog discusses sidebar collapse in its query-results-grid paragraph. DOM focus after dismissal and layout at 320 CSS px are unmeasured. [UI Guide](https://perfetto.dev/docs/visualization/perfetto-ui) · [Perfetto v57](https://perfetto.dev/blog/perfetto-v57)

For GUI3's N12 MasterDetail, an active N09 editor consumes the first Escape and keeps detail open. With no active edit or child overlay, Escape returns focus to the invoking control. Test this at 1280 and 320 CSS px across four palettes, with selection ID 0, master scroll, filters and expansion preserved. Reopening must restore the same details. See the filed README for the proposed acceptance steps.
