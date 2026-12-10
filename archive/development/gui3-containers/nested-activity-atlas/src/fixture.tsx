import type {ActivityGroup} from "@gui3/containers";
import {Icon} from "./Icons.js";

export const groups: readonly ActivityGroup[] = [
  {id: "workspace", label: "Workspace", icon: <Icon name="repo" size={24}/>, views: [
    {id: "explorer", label: "Explorer", icon: <Icon name="files"/>, shortcut: "Ctrl+Shift+E"},
    {id: "search", label: "Search", icon: <Icon name="search"/>, shortcut: "Ctrl+Shift+F"},
    {id: "source-control", label: "Source Control", icon: <Icon name="source-control"/>, shortcut: "Ctrl+Shift+G"},
    {id: "extensions", label: "Extensions", icon: <Icon name="extensions"/>, shortcut: "Ctrl+Shift+X"},
    {id: "debug", label: "Run and Debug", icon: <Icon name="debug-alt"/>, shortcut: "Ctrl+Shift+D", defaultPinned: false},
  ]},
  {id: "analysis", label: "Analysis", icon: <Icon name="pulse" size={24}/>, views: [
    {id: "signals", label: "Signals", icon: <Icon name="graph-line"/>},
    {id: "events", label: "Events", icon: <Icon name="symbol-event"/>},
    {id: "bookmarks", label: "Bookmarks", icon: <Icon name="bookmark"/>},
    {id: "sessions", label: "Sessions", icon: <Icon name="history"/>, defaultPinned: false},
  ]},
];

export const signals = [
  {name:"rx_valid", width:1, domain:"rx_clk", role:"Data valid"},
  {name:"rx_data", width:32, domain:"rx_clk", role:"Received data"},
  {name:"rx_ready", width:1, domain:"rx_clk", role:"Sink ready"},
  {name:"irq_pending", width:8, domain:"sys_clk", role:"Interrupt flags"},
  {name:"frame_count", width:16, domain:"sys_clk", role:"Frame counter"},
];

export type FileName = "signals.ts"|"notes.md"|"workspace.json";
export const files: readonly FileName[] = ["signals.ts","notes.md","workspace.json"];
export const paths: Record<FileName,string> = {
  "signals.ts": "src / model", "notes.md": "docs", "workspace.json": "config",
};
export const signalCode = [
  "// Signal registry for the receive-path fixture.",
  'export type ClockDomain = "rx_clk" | "sys_clk";',
  "",
  "export interface SignalEntry {",
  "  name: string;",
  "  width: number;",
  "  domain: ClockDomain;",
  "}",
  "",
  "export const signals: SignalEntry[] = [",
  ...signals.map(s=>'  { name: "'+s.name+'", width: '+s.width+', domain: "'+s.domain+'" },'),
  "];",
];
export const workspaceCode = JSON.stringify({name:"trace-workbench", entry:"src/model/signals.ts", notes:"docs/notes.md", groups:groups.map(group=>group.id)},null,2).split("\n");
export const initialDraft = "# Trace notes\n\nReview the receive-path handshake.\n";
