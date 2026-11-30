import { createNode } from "../helpers";
import { workbenchSeed } from "./codeoss/workbench";
import { activityBarSeed } from "./codeoss/activity-bar";
import { primarySidebarSeed } from "./codeoss/primary-sidebar";
import { secondarySidebarSeed } from "./codeoss/secondary-sidebar";
import { viewContainerSeed } from "./codeoss/view-container";
import { viewSeed } from "./codeoss/view";
import { treeViewSeed } from "./codeoss/tree-view";
import { viewActionsSeed } from "./codeoss/view-actions";
import { editorAreaSeed } from "./codeoss/editor-area";
import { editorActionsSeed } from "./codeoss/editor-actions";
import { panelSeed } from "./codeoss/panel";
import { statusBarSeed } from "./codeoss/status-bar";
import { quickPickSeed } from "./codeoss/quick-pick";
import { commandPaletteSeed } from "./codeoss/command-palette";
import { notificationSeed } from "./codeoss/notification";
import { contextMenuSeed } from "./codeoss/context-menu";
import { webviewSeed } from "./codeoss/webview";
import { settingsSeed } from "./codeoss/settings";
import { titleBarSeed } from "./codeoss/title-bar";
import { editorTabsSeed } from "./codeoss/editor-tabs";
import { breadcrumbsSeed } from "./codeoss/breadcrumbs";
import { terminalSeed } from "./codeoss/terminal";
import { outputSeed } from "./codeoss/output";
import { diffEditorSeed } from "./codeoss/diff-editor";
import { hoverCardSeed } from "./codeoss/hover-card";
import { findWidgetSeed } from "./codeoss/find-widget";
import { suggestWidgetSeed } from "./codeoss/suggest-widget";

// Preserve catalog order; each seed is independently editable.
const seeds = [
  workbenchSeed,
  activityBarSeed,
  primarySidebarSeed,
  secondarySidebarSeed,
  viewContainerSeed,
  viewSeed,
  treeViewSeed,
  viewActionsSeed,
  editorAreaSeed,
  editorActionsSeed,
  panelSeed,
  statusBarSeed,
  quickPickSeed,
  commandPaletteSeed,
  notificationSeed,
  contextMenuSeed,
  webviewSeed,
  settingsSeed,
  titleBarSeed,
  editorTabsSeed,
  breadcrumbsSeed,
  terminalSeed,
  outputSeed,
  diffEditorSeed,
  hoverCardSeed,
  findWidgetSeed,
  suggestWidgetSeed,
];

export const codeossContainers = seeds.map(createNode);
