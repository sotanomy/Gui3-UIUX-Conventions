import type {
  ContainerNode,
  ElementSpec,
  Pattern,
  Source,
  UIState,
} from "./types";
export interface NodeSeed {
  id: string;
  app: string;
  title: string;
  group: string;
  pattern: Pattern;
  description: string;
  purpose: string;
  states: string[];
  elementNames: string[];
  sources: Source[];
  evidence?: "documented" | "curated";
  placement?: string;
  sizing?: string;
  overflow?: string;
  keyboard?: string;
  accessibility?: string;
  implementation?: string;
  tokens?: string[];
  related?: string[];
  code?: string;
  notes?: string[];
  parentId?: string;
  elementSpecs?: ElementSpec[];
  stateSpecs?: UIState[];
  details?: ContainerNode["details"];
}
type PatternRule = {
  placement: string;
  sizing: string;
  overflow: string;
  keyboard: string;
  accessibility: string;
  parts: [string, string, string, string];
  geometry: [string, string, string, string];
};
const rules: Record<Pattern, PatternRule> = {
  activity: {
    placement:
      "Persistent navigation rail at the window edge; content opens in the adjacent view host.",
    sizing:
      "Suggested specimen: 48 px rail, 24 px icon artwork, 48 px item pitch. Confirm dimensions against the chosen host revision.",
    overflow:
      "Keep global actions anchored; move excess navigation items into an accessible overflow menu.",
    keyboard:
      "Tab reaches the rail; arrow keys move among items; Enter or Space activates; preserve a visible focus indicator.",
    accessibility:
      "Name icon-only items; expose current selection and badge meaning without relying on color.",
    parts: ["tablist", "tab", "status", "button"],
    geometry: [
      "Suggested specimen: 48 px width; full allocated height",
      "Suggested specimen: 48 × 48 px hit region, centered 24 px icon",
      "Suggested specimen: compact 16 px badge, positioned within item bounds",
      "Suggested specimen: 32 × 32 px hit region",
    ],
  },
  sidebar: {
    placement:
      "Resizable side region beside the main content, below the workspace header.",
    sizing:
      "Suggested specimen: 240–320 px wide; parent layout owns the allocated width.",
    overflow:
      "Scroll the item list locally; keep search and section headers visible; truncate long labels with an accessible full name.",
    keyboard:
      "Tab to search and lists; arrow keys navigate; Enter opens the focused item; Escape closes an overlay sidebar.",
    accessibility:
      "Expose navigation landmarks, expanded state and selected item; restore focus when closing.",
    parts: ["navigation", "treeitem", "button", "button"],
    geometry: [
      "Suggested specimen: 280 px wide, full allocated height",
      "Suggested specimen: 28–32 px row height",
      "Suggested specimen: 28 px toolbar target",
      "Suggested specimen: 28 px target",
    ],
  },
  toolbar: {
    placement:
      "Above the content it controls, aligned to its parent container edge.",
    sizing:
      "Suggested specimen: 32–40 px high; 16 px command icons inside 28–32 px targets.",
    overflow:
      "Keep primary actions visible and move secondary actions into an overflow menu before wrapping.",
    keyboard:
      "Tab enters commands; arrows traverse a grouped toolbar; Enter or Space invokes the command; Escape dismisses menus.",
    accessibility:
      "Use named buttons; expose disabled state and pressed state for toggles; provide a keyboard route to hover-revealed commands.",
    parts: ["toolbar", "button", "button", "button"],
    geometry: [
      "Suggested specimen: full parent width; 36 px height",
      "Suggested specimen: 28 × 28 px target",
      "Suggested specimen: 28 × 28 px target",
      "Suggested specimen: 28 × 28 px target",
    ],
  },
  tabs: {
    placement:
      "At the leading edge of the content region whose document or panel it selects.",
    sizing:
      "Suggested specimen: 32–36 px strip; tab width follows content with a bounded maximum.",
    overflow:
      "Scroll or overflow the strip while keeping the active tab discoverable. Long labels truncate without losing accessible names.",
    keyboard:
      "Arrow keys select adjacent tabs; Home/End reach bounds; Tab enters the selected panel.",
    accessibility:
      "Use tablist/tab/tabpanel relationships and aria-selected; distinguish selection from keyboard focus.",
    parts: ["tablist", "tab", "button", "button"],
    geometry: [
      "Suggested specimen: full-width 36 px strip",
      "Suggested specimen: 110–180 px tab; 32 px high",
      "Suggested specimen: 24 × 24 px close target",
      "Suggested specimen: 28 × 28 px overflow target",
    ],
  },
  panel: {
    placement:
      "A docked supporting content region; its parent allocates position and resize behavior.",
    sizing:
      "Suggested specimen: minimum 240 px width and 160 px height; reflow within parent allocation.",
    overflow:
      "Keep the title and primary controls fixed; scroll the detail content locally.",
    keyboard:
      "Tab follows title actions then content; keep panel close and return-focus behavior predictable.",
    accessibility:
      "Label the region from its title; announce loading and errors locally without stealing focus.",
    parts: ["region", "heading", "button", "region"],
    geometry: [
      "Suggested specimen: minimum 240 × 160 px",
      "Suggested specimen: 32 px header",
      "Suggested specimen: 28 × 28 px toolbar target",
      "Suggested specimen: remaining panel area; local scroll",
    ],
  },
  status: {
    placement:
      "Along the lower window edge; separate global status from context-sensitive information.",
    sizing:
      "Suggested specimen: 22–26 px high; labels remain concise and readable.",
    overflow:
      "Hide lower priority information before essential status; preserve full values in accessible descriptions.",
    keyboard:
      "Make actionable status reachable by keyboard; focus and hover reveal the same explanation.",
    accessibility:
      "Separate status text from action buttons; use polite live updates for meaningful changes.",
    parts: ["status", "button", "status", "button"],
    geometry: [
      "Suggested specimen: full-width 24 px strip",
      "Suggested specimen: 24 px high content-fit item",
      "Suggested specimen: 24 px high content-fit item",
      "Suggested specimen: 24 × 24 px target",
    ],
  },
  menu: {
    placement:
      "Anchored to its invoking control or contextual target, constrained to the visible viewport.",
    sizing: "Suggested specimen: 220–280 px wide, 28–32 px menu rows.",
    overflow:
      "Flip at viewport edges; long command sets scroll inside the menu rather than outside the page.",
    keyboard:
      "Arrow keys navigate; Enter invokes; Right opens submenus; Escape closes and returns focus.",
    accessibility:
      "Expose menu/menuitem semantics and disabled states; keep destructive commands clearly named.",
    parts: ["menu", "menuitem", "menuitem", "menuitem"],
    geometry: [
      "Suggested specimen: 240 px minimum width",
      "Suggested specimen: 30 px row; 12 px horizontal padding",
      "Suggested specimen: 30 px row",
      "Suggested specimen: 30 px row with shortcut column",
    ],
  },
  quickpick: {
    placement:
      "Transient selection or search surface near the upper center of its owning workspace.",
    sizing:
      "Suggested specimen: 500–640 px wide, constrained to viewport width with 16 px margins.",
    overflow:
      "Scroll results locally; keep query input visible; show a clear no-results state.",
    keyboard:
      "Typing filters; arrows select; Enter accepts; Escape closes and restores the invoking focus.",
    accessibility:
      "Associate input and result list; announce result count; mark the active descendant and loading state.",
    parts: ["dialog", "combobox", "option", "button"],
    geometry: [
      "Suggested specimen: 580 px width with viewport cap",
      "Suggested specimen: 36 px input row",
      "Suggested specimen: 32–48 px result row",
      "Suggested specimen: 28 × 28 px clear/close target",
    ],
  },
  editor: {
    placement:
      "Inside the active document region, below document tabs and contextual actions.",
    sizing:
      "Suggested specimen: fills the allocated editor group; minimum 320 × 200 px.",
    overflow:
      "Scroll the document locally; preserve view position independently per document.",
    keyboard:
      "Content handles editing keys; Tab behavior follows editor context; provide commands to leave the editor region.",
    accessibility:
      "Expose document title, cursor/selection feedback and a keyboard-accessible alternative to visual-only affordances.",
    parts: ["region", "textbox", "toolbar", "status"],
    geometry: [
      "Suggested specimen: fill allocated editor group",
      "Suggested specimen: remaining document viewport",
      "Suggested specimen: 32 px action row",
      "Suggested specimen: 24 px context/status row",
    ],
  },
  chat: {
    placement:
      "Main conversation region between its header and anchored composer.",
    sizing:
      "Suggested specimen: readable text column up to 760 px, adapting to available width.",
    overflow:
      "Scroll messages locally; keep user-controlled reading position when new content arrives.",
    keyboard:
      "Tab reaches message actions; arrows navigate only within explicit lists; support a jump to latest content.",
    accessibility:
      "Label authors and timestamps; use polite announcements for new content; make hover actions focus-accessible.",
    parts: ["log", "article", "toolbar", "button"],
    geometry: [
      "Suggested specimen: full allocated conversation viewport",
      "Suggested specimen: content-fit message with 12–16 px spacing",
      "Suggested specimen: 28 px contextual action row",
      "Suggested specimen: 28 × 28 px action target",
    ],
  },
  composer: {
    placement:
      "At the lower edge of the conversation; input and submission controls belong to one form.",
    sizing:
      "Suggested specimen: minimum 80 px tall, grows to 200 px before local scrolling.",
    overflow:
      "Grow the input to a cap; then scroll input locally. Keep send/stop controls visible.",
    keyboard:
      "Enter/modified Enter behavior must be declared; Shift+Enter inserts a newline; Escape dismisses autocomplete.",
    accessibility:
      "Label the multiline input, attachments and send/stop control; explain disabled submission and announce errors.",
    parts: ["form", "textbox", "button", "button"],
    geometry: [
      "Suggested specimen: parent width; minimum 80 px height",
      "Suggested specimen: min 36 px; maximum 160 px input height",
      "Suggested specimen: 32 × 32 px attachment/tool target",
      "Suggested specimen: 32 × 32 px submit target",
    ],
  },
  thread: {
    placement:
      "Adjacent to the source conversation, or as a responsive focused thread surface.",
    sizing:
      "Suggested specimen: 320–420 px wide at desktop; use the full content width when narrow.",
    overflow:
      "Thread replies scroll separately; keep title and reply composer anchored.",
    keyboard:
      "Opening a thread moves focus to its heading or first actionable control; closing restores the originating message.",
    accessibility:
      "Associate thread with its parent message; label close and reply controls; announce replies politely.",
    parts: ["region", "article", "log", "textbox"],
    geometry: [
      "Suggested specimen: 360 px width; full parent height",
      "Suggested specimen: content-fit parent message",
      "Suggested specimen: remaining height; local scroll",
      "Suggested specimen: min 80 px reply input",
    ],
  },
  tree: {
    placement:
      "Within a navigation, scope, layer or signal panel; hierarchy is local to that host.",
    sizing:
      "Suggested specimen: 24–30 px rows, 16 px depth indentation; fill parent width.",
    overflow:
      "Scroll vertically; truncate long labels with full accessible names. Preserve hierarchy and selection during filtering.",
    keyboard:
      "Up/Down navigate; Right expands or enters children; Left collapses or returns to parent; Enter opens; Home/End reach bounds.",
    accessibility:
      "Expose tree/treeitem roles, level, selection and expanded state; disclosure and row action targets remain distinguishable.",
    parts: ["tree", "treeitem", "button", "button"],
    geometry: [
      "Suggested specimen: fill allocated tree panel",
      "Suggested specimen: 28 px row, 16 px indentation per level",
      "Suggested specimen: 20 × 24 px disclosure target",
      "Suggested specimen: 24 × 24 px inline action target",
    ],
  },
  canvas: {
    placement:
      "Central spatial editing viewport with tools outside the document content.",
    sizing:
      "Suggested specimen: fills its parent; viewport transform must not change document coordinates.",
    overflow:
      "Pan and zoom the spatial document inside a clipped viewport; keep toolbars fixed.",
    keyboard:
      "Provide zoom, pan, selection and escape commands; preserve a visible focus boundary around the canvas.",
    accessibility:
      "Offer a named document and alternative object/layer list; never make color or pointer-only dragging the sole editing route.",
    parts: ["region", "img", "toolbar", "status"],
    geometry: [
      "Suggested specimen: full allocated canvas",
      "Suggested specimen: document image fits at selected zoom",
      "Suggested specimen: 32 px contextual tool row",
      "Suggested specimen: 24 px zoom/coordinate feedback",
    ],
  },
  timeline: {
    placement:
      "Central time-aligned viewport beside a signal-name list, under its navigation toolbar.",
    sizing:
      "Suggested specimen: 28 px lane pitch; time ruler fixed above scrolling waveform rows.",
    overflow:
      "Synchronize signal and waveform vertical scrolling; pan/zoom time horizontally; preserve cursor time through zoom.",
    keyboard:
      "Expose time navigation commands and signal selection; provide precise timestamp entry alongside pointer placement.",
    accessibility:
      "Expose signal names and current values as text; distinguish markers by labels and line styles as well as color.",
    parts: ["region", "row", "slider", "toolbar"],
    geometry: [
      "Suggested specimen: fills waveform editor allocation",
      "Suggested specimen: 28 px lane; signal-name column 200 px",
      "Suggested specimen: full-height 1 px time marker with larger hit region",
      "Suggested specimen: 32 px time-navigation toolbar",
    ],
  },
  layers: {
    placement:
      "Docked panel beside the image canvas; layers are ordered according to document composition.",
    sizing: "Suggested specimen: 260 px panel width; 40–48 px preview rows.",
    overflow:
      "Scroll layer rows locally; keep blend, opacity and creation controls visible.",
    keyboard:
      "Arrow keys select layers; use distinct keyboard actions for visibility, rename and reorder.",
    accessibility:
      "Expose layer name, selection, visibility, lock and hierarchy; provide non-drag reorder commands.",
    parts: ["tree", "treeitem", "checkbox", "button"],
    geometry: [
      "Suggested specimen: 260 px wide panel",
      "Suggested specimen: 44 px layer row with thumbnail",
      "Suggested specimen: 24 × 24 px visibility control",
      "Suggested specimen: 28 × 28 px layer action",
    ],
  },
  dialog: {
    placement:
      "Modal or modeless surface owned by the invoking document or connection flow.",
    sizing: "Suggested specimen: 440–600 px wide; viewport-constrained height.",
    overflow:
      "Scroll the form body locally, keeping the title and final actions visible.",
    keyboard:
      "Set useful initial focus; Tab stays within a modal; Escape cancels where allowed; restore invoking focus.",
    accessibility:
      "Label title and description, identify required inputs, associate validation messages and distinguish primary/destructive actions.",
    parts: ["dialog", "textbox", "button", "button"],
    geometry: [
      "Suggested specimen: 520 px width; max viewport minus 32 px",
      "Suggested specimen: 36 px input rows",
      "Suggested specimen: minimum 80 × 32 px secondary action",
      "Suggested specimen: minimum 80 × 32 px primary action",
    ],
  },
  notification: {
    placement:
      "Within the owning surface, or a nonblocking notification stack near the window edge.",
    sizing: "Suggested specimen: 320–420 px wide, content-fit height.",
    overflow:
      "Wrap messages; bound the stack and keep actions reachable; do not obscure essential controls.",
    keyboard:
      "Actions and dismissal are reachable by Tab; notifications do not steal focus for routine feedback.",
    accessibility:
      "Use status or alert semantics according to urgency; provide meaningful action labels and sufficient reading time.",
    parts: ["status", "paragraph", "button", "button"],
    geometry: [
      "Suggested specimen: 360 px width; content-fit height",
      "Suggested specimen: wrapping message body",
      "Suggested specimen: 28 × 28 px dismiss target",
      "Suggested specimen: content-fit 28 px action",
    ],
  },
  terminal: {
    placement:
      "A dedicated terminal pane or transcript region within the workbench.",
    sizing:
      "Suggested specimen: fills parent allocation; monospace text remains legible at 14 px.",
    overflow:
      "Scroll terminal output locally; distinguish history browsing from auto-following current output.",
    keyboard:
      "Preserve terminal input keys; expose transcript navigation and focus-exit commands; links have keyboard alternatives.",
    accessibility:
      "Expose text transcript and prompt labels; announce progress with concise summaries rather than every output token.",
    parts: ["log", "textbox", "link", "status"],
    geometry: [
      "Suggested specimen: fill terminal panel",
      "Suggested specimen: content-width prompt line",
      "Suggested specimen: inline text link with visible focus",
      "Suggested specimen: 24 px terminal status row",
    ],
  },
  table: {
    placement: "Data or event region below its filter and scope controls.",
    sizing: "Suggested specimen: 28–36 px rows with stable labeled columns.",
    overflow:
      "Scroll data locally and keep headers visible; preserve useful key columns at narrow widths.",
    keyboard:
      "Tab reaches controls; declared grid navigation handles row/cell movement; Enter opens the selected record.",
    accessibility:
      "Use table or grid semantics appropriate to interaction; associate column headers and expose sorting and selection.",
    parts: ["table", "row", "columnheader", "button"],
    geometry: [
      "Suggested specimen: fill allocated data region",
      "Suggested specimen: 32 px row height",
      "Suggested specimen: 32 px sticky header",
      "Suggested specimen: 28 × 28 px row action",
    ],
  },
};
const label = (s: string) =>
  s
    .split("-")
    .map((x) => x[0]?.toUpperCase() + x.slice(1))
    .join(" ");
const stateDetails: Record<string, [string, string, string]> = {
  default: [
    "Open the container with representative data.",
    "Show stable content with no transient overlay.",
    "All primary controls are visible and available.",
  ],
  hover: [
    "Place the pointer over an inspectable target.",
    "Reveal its local emphasis, tooltip or contextual actions.",
    "Hover information is also available through keyboard focus.",
  ],
  focused: [
    "Move keyboard focus onto the primary control.",
    "Show a visible focus ring without changing selection.",
    "The focused control can be operated without a pointer.",
  ],
  focus: [
    "Move keyboard focus onto the primary control.",
    "Show a visible focus ring without changing selection.",
    "The focused control can be operated without a pointer.",
  ],
  "keyboard-focus": [
    "Move keyboard focus into the container.",
    "Show focus at the currently navigable target.",
    "Focus and active selection remain visually distinct.",
  ],
  active: [
    "Activate the primary target.",
    "Persist the selected navigation or editing context.",
    "Selection remains until another target is activated.",
  ],
  selected: [
    "Select a visible item.",
    "Highlight the selected item and show its related content.",
    "Selection is conveyed semantically and beyond color.",
  ],
  empty: [
    "Remove or filter out all records.",
    "Show an explanation and the next useful action.",
    "The empty view preserves its title and recoverable controls.",
  ],
  loading: [
    "Start a data request with completion pending.",
    "Show local progress without fabricated content.",
    "Loading state is announced and can resolve to content or error.",
  ],
  error: [
    "Fail the requested data or operation.",
    "Show a specific local error and a recovery action.",
    "Existing user input survives and retry is reachable.",
  ],
  disabled: [
    "Make the action temporarily unavailable.",
    "Show a disabled control with a discoverable reason.",
    "The command cannot execute while unavailable.",
  ],
  expanded: [
    "Expand the disclosure or panel.",
    "Show child content with its hierarchy preserved.",
    "Expanded state is exposed to assistive technology.",
  ],
  collapsed: [
    "Collapse the disclosure or panel.",
    "Hide descendants while retaining the parent row.",
    "Focus returns to a surviving visible control.",
  ],
  overflow: [
    "Reduce available space below the preferred allocation.",
    "Keep primary controls visible and expose secondary items through overflow.",
    "No command becomes unreachable because of clipping.",
  ],
  narrow: [
    "Constrain the parent region width.",
    "Reflow content and local scrolling within the allocated region.",
    "The container does not force page-wide horizontal overflow.",
  ],
  open: [
    "Invoke the controlling action.",
    "Display the anchored surface in the available viewport.",
    "Focus enters predictably and Escape returns it to the invoker.",
  ],
  closed: [
    "Dismiss the transient surface.",
    "Keep its invocation control visible.",
    "The closed surface has no focusable hidden descendants.",
  ],
  "menu-open": [
    "Activate the menu trigger.",
    "Show the contextual command list beside the trigger.",
    "Keyboard navigation and dismissal remain available.",
  ],
  "overflow-open": [
    "Activate the overflow button.",
    "Display secondary commands in an anchored menu.",
    "The invoking control exposes its expanded state.",
  ],
  "tools-open": [
    "Open the composer tools control.",
    "Show available tools with clear selection and availability.",
    "Selecting a tool returns focus to the composer.",
  ],
  unread: [
    "Receive new content while another item is active.",
    "Show an unread indicator and meaningful count where available.",
    "Unread state has a textual accessible description.",
  ],
  badge: [
    "Update the navigation item with pending information.",
    "Show a compact labeled count or progress badge.",
    "The badge does not replace the navigation label or active indicator.",
  ],
  draft: [
    "Type content without submitting.",
    "Preserve the draft and expose valid submission controls.",
    "Changing focus does not discard entered content.",
  ],
  attachment: [
    "Attach representative source material.",
    "Show attachment identity, progress and remove control.",
    "Each attachment has an accessible name and removal action.",
  ],
  sending: [
    "Submit a valid draft.",
    "Show pending submission while preserving recoverable input.",
    "Duplicate submission is prevented and failure is recoverable.",
  ],
  streaming: [
    "Begin receiving incremental content.",
    "Append content without forcing the reader away from their chosen position.",
    "Stop controls and new content summaries remain available.",
  ],
  dragging: [
    "Begin reordering an item.",
    "Show the source and an unambiguous insertion target.",
    "An equivalent non-drag action exists.",
  ],
  zoomed: [
    "Change document or time scale.",
    "Show a new zoom level while preserving the inspection anchor.",
    "Zoom changes do not alter source data.",
  ],
  panned: [
    "Move the viewport across source content.",
    "Shift only the visible extent of the document.",
    "Cursor and selection retain source coordinates.",
  ],
  moving: [
    "Drag or precisely adjust the time marker.",
    "Update cursor time and dependent displayed values.",
    "A labeled exact time input provides an alternative.",
  ],
  snapped: [
    "Place the cursor near a transition.",
    "Align the cursor to the nearest applicable transition.",
    "The resulting timestamp is shown explicitly.",
  ],
  connecting: [
    "Submit connection details.",
    "Show local progress for the pending connection.",
    "Cancel and error recovery do not lose entered details.",
  ],
  connected: [
    "Complete the connection.",
    "Show the connected source and ready content.",
    "Status names the active source and permits disconnection.",
  ],
  pending: [
    "Reach an action that needs a decision.",
    "Show the requested action and bounded choices.",
    "No requested action executes before the user decision.",
  ],
  approved: [
    "Approve the stated action.",
    "Show the accepted choice and operation feedback.",
    "The recorded approval remains scoped to its described action.",
  ],
  denied: [
    "Deny the stated action.",
    "Show the declined choice and a way to continue.",
    "The denied action is not executed.",
  ],
};
Object.assign(stateDetails, {
  "active-tab": [
    "Select a tab.",
    "Expose the corresponding panel and active-tab indicator.",
    "Only the selected panel is presented as active.",
  ],
  "all-channels": [
    "Select the combined channel display.",
    "Show the red, green and blue distributions together.",
    "Each distribution remains distinguishable beyond color.",
  ],
  alternate: [
    "Place the alternate time marker.",
    "Show the alternate marker label and its timestamp.",
    "The alternate marker remains distinct from the main marker.",
  ],
  main: [
    "Select the main time marker.",
    "Show the main marker and current signal values.",
    "The current timestamp is labeled and precisely editable.",
  ],
  busy: [
    "Start an operation while keeping selection available.",
    "Show local busy feedback without replacing existing results.",
    "Completion or cancellation clears the busy state.",
  ],
  cached: [
    "Display the last computed histogram.",
    "Keep the cached distribution and identify its update status.",
    "Cached output is not presented as newly computed data.",
  ],
  cancelled: [
    "Cancel an in-progress or preview operation.",
    "Restore the last committed content and clear pending feedback.",
    "Cancelled changes do not become committed changes.",
  ],
  changed: [
    "Modify a local property.",
    "Show the edited value and a reset or commit route.",
    "Modified state is distinct from saved state.",
  ],
  complete: [
    "Finish the task.",
    "Show the task completion result.",
    "Completion is conveyed by text and not only a status color.",
  ],
  "command-completion": [
    "Type a command prefix.",
    "Show matching interactive commands beside the prompt.",
    "A chosen completion inserts only the intended command text.",
  ],
  compact: [
    "Reduce the panel to its compact display.",
    "Keep essential information while reducing secondary detail.",
    "Compact mode retains an accessible route to detailed information.",
  ],
  dense: [
    "Choose a denser activity display.",
    "Show more rows with shortened secondary metadata.",
    "Text remains readable and primary actions stay reachable.",
  ],
  detailed: [
    "Choose the detailed activity display.",
    "Show full event context and secondary metadata.",
    "The added detail stays associated with its activity item.",
  ],
  "context-hidden": [
    "Change context so a command does not apply.",
    "Remove the inapplicable command from the toolbar or menu.",
    "A hidden command does not remain keyboard-focusable.",
  ],
  dismissed: [
    "Dismiss the transient surface.",
    "Remove the overlay and retain the underlying context.",
    "Focus returns to the invoking or surviving control.",
  ],
  editing: [
    "Enter document or prompt editing.",
    "Show editable content and local editing controls.",
    "Draft edits remain recoverable until committed or cancelled.",
  ],
  filtered: [
    "Apply a local filter.",
    "Show only matching records while preserving context.",
    "The active filter can be cleared and the result count is explicit.",
  ],
  filtering: [
    "Type into the selection filter.",
    "Update the result list without moving query focus.",
    "The focused result stays valid when the list changes.",
  ],
  "flyout-open": [
    "Open a grouped tool flyout.",
    "Show related tools beside the invoking rail item.",
    "Selecting a tool closes the flyout and updates the active tool.",
  ],
  "focused-item": [
    "Move keyboard focus to a list item.",
    "Show the active descendant independently from selection.",
    "Enter operates the item that is visibly focused.",
  ],
  "focused-region": [
    "Move focus to a workbench region.",
    "Outline the focused region and preserve document selection.",
    "Region navigation has a documented focus exit route.",
  ],
  "focused-result": [
    "Navigate to a search result.",
    "Highlight the active search result and its context.",
    "Acceptance opens the visibly focused result.",
  ],
  "group-expanded": [
    "Expand a group row.",
    "Show its child layers or signals at the next hierarchy level.",
    "Group expansion does not change child selection or visibility.",
  ],
  hidden: [
    "Hide a layer or container.",
    "Remove its content from view while preserving its identity and recovery control.",
    "Hidden state is distinct from deletion and from locking.",
  ],
  "high-contrast": [
    "Enable a high-contrast theme.",
    "Use host foreground, border and focus tokens with distinct boundaries.",
    "Selection, focus and disabled states remain identifiable.",
  ],
  "history-search": [
    "Open interactive prompt-history search.",
    "Show previous requests matching the history query.",
    "Choosing history restores a draft without submitting it.",
  ],
  "hovered-item": [
    "Point to a menu item.",
    "Highlight the current command and expose its applicable submenu cue.",
    "Hover does not execute the command.",
  ],
  inactive: [
    "Activate another editor group.",
    "Keep the document visible with an inactive selection treatment.",
    "Inactive editor state does not discard document edits.",
  ],
  information: [
    "Post routine information.",
    "Show a concise nonblocking informational message.",
    "The message does not steal keyboard focus.",
  ],
  locked: [
    "Lock the selected layer.",
    "Show a lock indicator and disable applicable editing operations.",
    "Lock state remains distinct from layer visibility.",
  ],
  match: [
    "Find a matching waveform value.",
    "Show the matching time and highlight its occurrence.",
    "Next and previous match navigation preserve the query.",
  ],
  maximized: [
    "Maximize the supporting panel.",
    "Allocate more workbench space to the selected panel.",
    "The restore control returns the previous panel allocation.",
  ],
  "mention-open": [
    "Type the workspace reference trigger.",
    "Show matching files or resources beside the request input.",
    "Inserting a reference preserves the surrounding prompt.",
  ],
  modified: [
    "Change a setting from its default.",
    "Mark the setting as modified and expose reset.",
    "The current value and default value remain distinguishable.",
  ],
  moved: [
    "Move a View into another allowed host.",
    "Render the same View within the new parent allocation.",
    "Moving the View does not reset its owned data state.",
  ],
  "relocated-view": [
    "Relocate a View to the auxiliary sidebar.",
    "Show the existing View in its new sidebar allocation.",
    "The View identity and user selection survive relocation.",
  ],
  "multi-select": [
    "Enable selection of multiple results.",
    "Show checkable items and a clear confirmation action.",
    "Keyboard selection and selected count are explicit.",
  ],
  "multi-step": [
    "Advance through a short input flow.",
    "Show the current step title, progress and back action.",
    "Back navigation preserves already entered values.",
  ],
  "multiple-views": [
    "Add related Views to a container.",
    "Show independently titled View sections.",
    "Each section owns its expansion and local content state.",
  ],
  "no-results": [
    "Enter a query with no matches.",
    "Show the query, an empty result explanation and recovery route.",
    "The query remains editable and can be cleared.",
  ],
  "panel-hidden": [
    "Hide the supporting panel.",
    "Expand the editor allocation and retain a panel reopen command.",
    "Hidden panel content is not focusable.",
  ],
  preview: [
    "Enable a document or effect preview.",
    "Show the proposed result while retaining the commit decision.",
    "Preview is visibly distinct from committed output.",
  ],
  progress: [
    "Start a measurable operation.",
    "Show progress detail and a cancellation route where supported.",
    "Progress does not fabricate a percentage when none is known.",
  ],
  query: [
    "Enter a search or command query.",
    "Show the entered query and corresponding candidate context.",
    "Typing does not implicitly execute a result.",
  ],
  ready: [
    "Complete content initialization.",
    "Show the usable surface and clear initialization feedback.",
    "Primary actions operate only on the ready data context.",
  ],
  rejected: [
    "Reject a proposed change.",
    "Keep the original content and show the review decision.",
    "Rejected source changes are not applied.",
  ],
  renamed: [
    "Rename a visible signal.",
    "Show the display alias while retaining source identity.",
    "The alias does not change the original netlist path.",
  ],
  replying: [
    "Compose a reply within the thread.",
    "Keep the parent message visible and preserve the reply draft.",
    "Submission targets the open thread rather than the main conversation.",
  ],
  reset: [
    "Restore a setting to its default.",
    "Show the default value and clear modified-state treatment.",
    "Reset affects only the selected setting.",
  ],
  results: [
    "Complete a successful search.",
    "Show matching entries with enough context to identify each result.",
    "Result count and keyboard acceptance are available.",
  ],
  running: [
    "Begin a task.",
    "Show the active task and concise progress status.",
    "Task progress is distinguishable from completion and failure.",
  ],
  scrolling: [
    "Scroll through earlier transcript output.",
    "Preserve the inspected position while new output arrives.",
    "A jump-to-latest route remains available.",
  ],
  "search-filtered": [
    "Filter the settings list.",
    "Show matching settings while retaining their category context.",
    "Clearing the query restores the full settings navigation.",
  ],
  "selected-text": [
    "Select a span of document text.",
    "Highlight the range and expose context-scoped editing actions.",
    "Actions use the selected range and preserve surrounding text.",
  ],
  selection: [
    "Create a canvas selection.",
    "Show the selected region boundary and contextual editing controls.",
    "Selection is not confused with a committed image edit.",
  ],
  "sidebar-hidden": [
    "Hide the primary sidebar.",
    "Give its allocation to central content while retaining a reopen command.",
    "No hidden sidebar control remains in the tab sequence.",
  ],
  single: [
    "Use one waveform viewport.",
    "Show one time window with its own cursor context.",
    "The viewport fills the available allocation.",
  ],
  "single-group": [
    "Use one editor group.",
    "Show documents within one group allocation.",
    "The active document and tab identity remain explicit.",
  ],
  "single-view": [
    "Keep one View in its container.",
    "Show the View content with appropriately consolidated title actions.",
    "The container and View identities remain separate in implementation.",
  ],
  snapshot: [
    "Select an edit-history snapshot.",
    "Show the snapshot identity and related document state.",
    "Restoring a snapshot requires an explicit action.",
  ],
  split: [
    "Add a second waveform viewport.",
    "Show independently allocated waveform time windows.",
    "Each viewport keeps an explicit active context and time range.",
  ],
  "split-group": [
    "Split the editor region.",
    "Show two editor groups with a clear active-group boundary.",
    "Group resizing is owned by the parent layout.",
  ],
  "submenu-open": [
    "Open a submenu.",
    "Show related commands beside the parent menu item.",
    "Left or Escape returns to the parent menu without accidental activation.",
  ],
  "tab-selected": [
    "Select a panel tab.",
    "Display the selected supporting View.",
    "The tab exposes its selected state and labels its panel.",
  ],
  transform: [
    "Enter canvas transform mode.",
    "Show transform handles and an explicit commit or cancel route.",
    "Transform preview does not alter the source until committed.",
  ],
  unavailable: [
    "Request a command without supported data or build capability.",
    "Explain why the command cannot run in the present context.",
    "Unavailable commands cannot execute and retain a clear reason.",
  ],
  unselected: [
    "Select another navigation item.",
    "Remove active treatment while preserving the item identity.",
    "Inactive items stay reachable when they remain available.",
  ],
  "validation-error": [
    "Enter an invalid setting value.",
    "Show the invalid value and its local validation explanation.",
    "Invalid input is not saved until corrected.",
  ],
  visible: [
    "Show the auxiliary region.",
    "Render its current content in the allocated parent space.",
    "Reopening preserves the region-owned content state.",
  ],
  warning: [
    "Post a condition that needs attention.",
    "Show a concise warning with an appropriate next action.",
    "Warning urgency is conveyed by text and icon as well as color.",
  ],
  "window-open": [
    "Open a thread in a separate window.",
    "Show a focused thread surface with its conversation context.",
    "Window focus and close return behavior are explicit.",
  ],
  activated: [
    "Follow a referenced resource.",
    "Navigate to the target timestamp or instance path.",
    "The destination exposes the referenced source context.",
  ],
});
function makeState(id: string, title: string): UIState {
  const d = stateDetails[id] ?? [
    `Enter the ${label(id).toLowerCase()} condition.`,
    `Show the ${label(id).toLowerCase()} variant with representative content.`,
    `The variant keeps essential controls and context available.`,
  ];
  return {
    id,
    label: label(id),
    trigger: d[0],
    description: `${title}: ${d[1]}`,
    acceptance: d[2],
  };
}
function interactionFor(role: string, name: string, seed: NodeSeed): string {
  if (role === "status" || role === "heading" || role === "paragraph")
    return `Present ${name.toLowerCase()} as readable context; update it without unexpectedly moving focus.`;
  if (role === "textbox")
    return `Edit ${name.toLowerCase()} locally; preserve entered content until an explicit submit, apply or cancel action.`;
  if (role === "combobox")
    return `Typing filters ${seed.title.toLowerCase()} results; arrows navigate candidates and Enter accepts the focused candidate.`;
  if (role === "tab")
    return `Selecting ${name.toLowerCase()} switches its associated content; hover and focus alone do not switch context.`;
  if (role === "treeitem")
    return `Select ${name.toLowerCase()} independently from expansion; disclosure operates only the item's children.`;
  if (role === "slider")
    return `Move ${name.toLowerCase()} within source coordinates and update its labeled value; provide precise keyboard adjustment.`;
  if (role === "checkbox")
    return `Toggle ${name.toLowerCase()} without changing the current selection; expose its checked state.`;
  if (role === "link")
    return `Follow ${name.toLowerCase()} to its referenced resource; hover shows destination context and keyboard activation is equivalent.`;
  if (role === "row")
    return `Select ${name.toLowerCase()} and expose its related detail; pointer selection and keyboard selection agree.`;
  if (role === "button" || role === "menuitem")
    return `Invoke ${name.toLowerCase()} in the current ${seed.title.toLowerCase()} context; hover or focus may reveal explanation but never execute it.`;
  return `${seed.purpose} Keep interactions scoped to ${seed.title.toLowerCase()} and preserve its owned state during parent resizing.`;
}
export function createNode(seed: NodeSeed): ContainerNode {
  const r = rules[seed.pattern];
  const elements: ElementSpec[] =
    seed.elementSpecs ??
    seed.elementNames.slice(0, 4).map((name, i) => ({
      id: name
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/-$/, ""),
      name,
      role: r.parts[i],
      description:
        i === 0
          ? `${name} owns the primary ${seed.title.toLowerCase()} surface. ${seed.purpose}`
          : `${name} is a local part of ${seed.title}; its action stays scoped to this container.`,
      placement:
        i === 0
          ? (seed.placement ?? r.placement)
          : `Inside ${seed.title}, in its ${i === 1 ? "main content" : i === 2 ? "contextual control" : "secondary action"} region.`,
      geometry: r.geometry[i],
      interaction: interactionFor(r.parts[i], name, seed),
      keyboard: seed.keyboard ?? r.keyboard,
      accessibility: seed.accessibility ?? r.accessibility,
      tokens: seed.tokens ?? [
        `specimen.${seed.pattern}.background`,
        `specimen.${seed.pattern}.foreground`,
      ],
    }));
  if (seed.id === "codeoss.activity-bar") {
    Object.assign(elements[1], {
      icon: "graph-line",
      description:
        "A distinct monochrome navigation icon selects its named View Container. It opens the container in the sidebar; it does not directly launch an editor webview.",
      geometry:
        "Official icon guidance: centered monochrome 24 × 24 SVG artwork. Suggested specimen hit region: 48 × 48 px; rail allocation is host-owned.",
      extension:
        "contributes.viewsContainers.activitybar registers id, title and SVG icon path; contributes.views[containerId] declares hosted Views.",
      interaction:
        "Activate the icon to select its View Container. Preserve separate default, hover, active, keyboard-focus and badge fixtures.",
      accessibility:
        "Provide the View Container title as the accessible name and tooltip. Expose active selection and meaningful badge text independently.",
    });
    Object.assign(elements[2], {
      role: "status",
      description:
        "A compact count or progress indicator attached to the View Container icon.",
      interaction:
        "Update the badge from meaningful pending activity; the badge does not create a second navigation target.",
      accessibility:
        "Include a textual description of the count or progress; do not rely on badge color alone.",
    });
  }
  if (seed.id === "codeoss.editor-actions")
    elements[1].extension =
      "contributes.commands + contributes.menus['editor/title']; use group navigation for primary actions and a when clause for the relevant editor context.";
  if (seed.id === "codeoss.view-actions")
    elements[1].extension =
      "menus['view/title'] with group navigation; item actions use menus['view/item/context'] with group inline.";
  if (seed.id === "codeoss.status-bar")
    elements[1].extension =
      "window.createStatusBarItem; choose left alignment for global status and right alignment for contextual status.";
  return {
    id: seed.id,
    app: seed.app,
    title: seed.title,
    group: seed.group,
    pattern: seed.pattern,
    description: seed.description,
    purpose: seed.purpose,
    states: seed.stateSpecs ?? seed.states.map((s) => makeState(s, seed.title)),
    parentId: seed.parentId,
    details: seed.details,
    elements,
    sources: seed.sources,
    evidence: seed.evidence ?? "documented",
    contract: {
      placement: seed.placement ?? r.placement,
      sizing: seed.sizing ?? r.sizing,
      overflow: seed.overflow ?? r.overflow,
      keyboard: seed.keyboard ?? r.keyboard,
      accessibility: seed.accessibility ?? r.accessibility,
      implementation:
        seed.implementation ??
        `Reference specimen for ${seed.title}. Bind production data and commands through the owning application surface; validate platform behavior against the linked sources.${seed.notes?.length ? " " + seed.notes.join(" ") : ""}`,
    },
    tokens: seed.tokens ?? [
      `specimen.${seed.pattern}.background`,
      `specimen.${seed.pattern}.foreground`,
      `specimen.focusBorder`,
    ],
    related: seed.related,
    code: seed.code,
  };
}
