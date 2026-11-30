import type { ContainerNode } from "../../types";
import { element, state, zed } from "./contracts";
export const searchMultibuffer: ContainerNode = {
  id: "zed.search-multibuffer",
  app: "zed",
  title: "Search result multibuffer",
  group: "Editor navigation",
  pattern: "editor",
  evidence: "documented",
  description:
    "Project search collects excerpts from different files into a single editable surface. A divider or command opens an excerpt in its source file.",
  purpose:
    "Scan scattered references together and recover surrounding source when an excerpt needs more context.",
  states: [
    state(
      "matches",
      "Matching excerpts",
      "Search for sample_rate across the project.",
      "A shared result view contains excerpts grouped by their original file paths.",
      "The highlighted identifier appears in two different file sections.",
    ),
    state(
      "no-matches",
      "No matches",
      "Complete a search for a term absent from the project.",
      "The query remains visible and the result counter reads 0/0.",
      "There are no excerpt headers or stale match highlights.",
    ),
    state(
      "source-file",
      "Source file open",
      "Place a cursor in the excerpt and invoke editor: open excerpts, or click its divider.",
      "A file tab shows the original buffer with the corresponding line in context.",
      "The file title and additional surrounding lines replace the aggregated results.",
    ),
  ],
  elements: [
    element(
      "query",
      "Project search query",
      "searchbox",
      "Owns the query for this results view.",
      "Above the result editor.",
      "Single-line, horizontally constrained field.",
      "Change the query and submit the project search.",
    ),
    element(
      "counter",
      "Match position",
      "status",
      "Shows the current match index and result count.",
      "Alongside the query.",
      "Compact numeric status.",
      "Update after search and when moving among hits.",
    ),
    element(
      "file-divider",
      "Excerpt file divider",
      "button",
      "Identifies the source of a group of result lines.",
      "Above a file excerpt.",
      "Full-width file heading.",
      "Open the original source at the excerpt.",
    ),
    element(
      "excerpt",
      "Search excerpt",
      "region",
      "Shows matching source with contextual lines.",
      "Between successive file headings.",
      "Code rows with source line numbers.",
      "Edit underlying text or open its source file.",
    ),
    element(
      "file-tab",
      "Original file tab",
      "tab",
      "Identifies the file opened from the multibuffer.",
      "In the pane’s tab strip.",
      "One tab beside Project Search.",
      "Return to the other tab to see the collected excerpts.",
    ),
  ],
  contract: {
    placement: "An editor tab in the center pane.",
    sizing:
      "Both query and file dividers track the width of the results editor.",
    overflow: "One result viewport can scroll through file groups.",
    keyboard:
      "With multiple cursors, editor: open excerpts opens the source file under each cursor. Double-click navigation depends on the double_click_in_multibuffer setting. Atlas keyboard focus inspects a named region.",
    accessibility:
      "Keep the source path adjacent to each excerpt and announce a textual match count.",
    implementation:
      "The project search model creates anchored excerpts per buffer with configured context lines. The toolbar formats active position and result quantity.",
  },
  tokens: ["search.match", "editor.gutter", "file.heading"],
  related: ["zed.pane-group"],
  sources: [
    zed(
      "crates/search/src/project_search.rs",
      "718-734",
      "set_anchored_excerpts_for_path call",
      "Groups ranges by source buffer and passes the multibuffer context-line setting when building excerpts.",
    ),
    zed(
      "crates/search/src/project_search.rs",
      "3057-3087",
      "Project search toolbar rendering",
      "Derives the current one-based position and match count, with 0/0 as its empty display.",
    ),
    {
      title: "Zed · Multibuffers",
      url: "https://zed.dev/docs/multibuffers#navigating-to-the-source-file",
      note: "Project search results are editable excerpts. Opening an excerpt or clicking its divider navigates to source.",
    },
  ],
};
