export interface ReviewStep {
  /** A live case or an owner entry with its integration acceptance criteria. */
  target: `case=${string}` | `package=N${string}`;
  link: string;
  check: string;
}

export interface ReviewJourney {
  id: string;
  title: string;
  outcome: string;
  owners: string[];
  steps: ReviewStep[];
}

export const journeys: ReviewJourney[] = [
  {
    id: "toolbar", title: "Fit signal commands into a narrow pane",
    outcome: "An operator can still identify and invoke the same action after a toolbar collapses to icons.",
    owners: ["N01", "N02", "N03", "N05", "N06", "N07"],
    steps: [
      {target:"case=host-responsive-toolbar", link:"Constrain the toolbar", check:"Invoke Inspect before and after narrowing the pane. Both commands inspect capture 0."},
      {target:"case=host-touch-target", link:"Measure the icon target", check:"Switch Compact, Comfortable and Touch. Check the measured target and activate the padding outside the glyph."},
      {target:"case=tooltip-focus", link:"Identify a command without a pointer", check:"Focus the command, read its description, then dismiss the hint with Escape."},
      {target:"package=N02", link:"Check icon distribution evidence", check:"Use the recorded N05 mapping. The separate N02 parity check compares typed names, glyphs and notices across distributions."},
    ],
  },
  {
    id:"property-edit", title:"Keep an inspector edit while data updates",
    outcome:"A new readback, selection change or pane resize must preserve the right field draft.",
    owners:["N05","N06","N07","N09"],
    steps:[
      {target:"case=fields-live-readback",link:"Edit during readback",check:"Type a draft and advance the live value. The operator's text survives until an explicit commit."},
      {target:"case=fields-entity-drafts",link:"Switch channels with unfinished edits",check:"Return to the original channel. Its alias remains attached to its identity."},
      {target:"case=host-split-inspector",link:"Resize the inspector",check:"Move the divider by keyboard with a lane draft in progress. Restore the previous lane and confirm its value."},
      {target:"package=N09",link:"Review the Forms acceptance case",check:"For the N09 integration, verify invalid-input recovery and focus in the planned 280 px property inspector."}
    ],
  },
  {
    id:"trace",title:"Inspect a trace across linked views",
    outcome:"Preview, committed playback, and synchronization each have a distinct owner and observable effect.",
    owners:["N06","N07","N11","N12"],
    steps:[
      {target:"case=wf-trace-seek",link:"Preview before seeking",check:"Focus 20 ms, cancel with Escape, then explicitly activate 20 ms. Only activation advances playback."},
      {target:"case=wf-sync-charts",link:"Link a cursor independently of span",check:"Change the cursor and the span. Only the selected dimensions propagate to the other plot."},
      {target:"case=wf-pinned-inspection",link:"Pin details while selection moves",check:"Pin Clock and select Data. The persistent inspector continues to show Clock until unpinned."},
      {target:"package=N11",link:"Review chart-engine acceptance",check:"Assess renderer performance and large data in the chart engine’s M6 evidence. These small synthetic fixtures exercise interaction semantics."}
    ],
  },
  {
    id:"records",title:"Edit a filtered table and act on checked rows",
    outcome:"An action applies to the checked set, while a draft stays with its own row.",
    owners:["N05","N06","N09","N10"],
    steps:[
      {target:"case=wf-filter-edit",link:"Rename a row outside its filter",check:"Rename Clock to Gate. Save, clear the filter, and confirm the edited row returns."},
      {target:"case=wf-selection-actions",link:"Compare bulk commands",check:"Select two signals. The toolbar and contextual menu use the same set. Clearing selection disables both."},
      {target:"package=N10",link:"Find the Table Atlas and N10 contract",check:"Use the released Table Atlas as the comparison fixture. Track the independent N10 engine and its M6 benchmark separately."},
    ],
  },
  {
    id:"tree",title:"Trace a cross-group transition and return",
    outcome:"A reviewer can identify a destination, the triggering event, and the path back to the origin.",
    owners:["N05","N06","N07","N08","N12"],
    steps:[
      {target:"case=wf-edge-return",link:"Follow and retrace a transition",check:"Follow Capture to Recover, continue to Verify, then return twice. Each step names its event and retains the visited origin."},
      {target:"case=wf-canvas-scope",link:"Change the inspector scope",check:"Select the face, the probe, then the empty canvas. Available actions track the current selection."},
      {target:"package=N08",link:"Review the tree-engine acceptance case",check:"For the N08 integration, exercise keyboard focus recovery in the 50,000-node tree. The small transition specimen does not measure virtualization."},
    ],
  },
  {
    id:"windows",title:"Open overlays in a secondary workbench window",
    outcome:"Closing one window's overlay must return focus within that document and preserve the other document's state.",
    owners:["N03","N05","N06","N13","N15","N16"],
    steps:[
      {target:"case=popover-documents",link:"Exercise two browser documents",check:"Open both stacks, dismiss one, and inspect where focus returns. Record the independent state of the other document."},
      {target:"case=host-token-portal",link:"Test a scoped theme override",check:"Open the popup after overriding the left pane's focus color. Its token follows the left pane while the sibling keeps its inherited value."},
      {target:"package=N15",link:"Review the native bridge handoff",check:"Repeat keyboard ownership, dismissal, disposal and focus checks in real primary and secondary Code-OSS windows."},
      {target:"package=N16",link:"Find the integrated fork target",check:"Record the exact native build before attaching host evidence. The iframe scenario supplies browser evidence only."}
    ],
  },
  {
    id:"delivery",title:"Qualify a new shared control for release",
    outcome:"A package consumer can trace a control to its owner, install known versions and distinguish browser checks from release approval.",
    owners:["N00","N01","N03","N04","N06","N13","N14"],
    steps:[
      {target:"package=N00",link:"Check the graph and declared ownership",check:"Confirm the package ID and runtime, peer and development edges before selecting an install recipe."},
      {target:"package=N04",link:"Check the shared lint rules",check:"Run the shipped lint gate on both the primitive library and the Atlas consumer source."},
      {target:"case=copy-retry",link:"Verify failure and recovery",check:"Refuse a clipboard write, retry successfully and check distinct feedback for each outcome."},
      {target:"package=N13",link:"Locate independent QA evidence",check:"Record package and browser versions with the result. Keep accessibility samples, native runs and human approvals separately identifiable."},
      {target:"package=N14",link:"Review the gallery handoff",check:"Use a stable case link and an expected result for gallery review. A runnable fixture does not promote a development candidate."}
    ],
  },
];
