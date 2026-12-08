// The GUI3 workbench contribution. In the fork, workbench.common.main.ts imports this file (the single core seam) and
// `registerGui3Contribution` receives the real registries; tests and the web host pass in-memory registries.
import { EditorPaneAdapter, ViewPaneAdapter, type PaneProps, type ServiceAccessor, type IDisposable, DisposableStore } from "@gui3/codeoss-bridge";
import type { ComponentType } from "react";
import { GUI3_COMMANDS, GUI3_EDITOR_ID, GUI3_EXPLORER_VIEW_ID, GUI3_FOCUS_CONTEXT_KEY, GUI3_VIEW_CONTAINER_ID } from "../common/gui3.js";

export interface ViewContainerDescriptor { id: string; title: string; icon: string; order: number }
export interface ViewDescriptor { id: string; name: string; containerId: string; when?: string; create(services: ServiceAccessor): ViewPaneAdapter }
export interface EditorDescriptor { id: string; name: string; create(services: ServiceAccessor): EditorPaneAdapter }
export interface CommandDescriptor { id: string; title: string; keybinding?: string; when?: string; run(services: ServiceAccessor, ...args: unknown[]): unknown }

/** The subset of Code-OSS registries (ViewContainersRegistry, ViewsRegistry, EditorPaneRegistry, CommandsRegistry) GUI3 uses. */
export interface WorkbenchRegistrar {
  registerViewContainer(descriptor: ViewContainerDescriptor): IDisposable;
  registerView(descriptor: ViewDescriptor): IDisposable;
  registerEditorPane(descriptor: EditorDescriptor): IDisposable;
  registerCommand(descriptor: CommandDescriptor): IDisposable;
}

export interface Gui3Panes { explorer: ComponentType<PaneProps>; editor: ComponentType<PaneProps> }

export function registerGui3Contribution(registrar: WorkbenchRegistrar, panes: Gui3Panes): IDisposable {
  const store = new DisposableStore();
  store.add(registrar.registerViewContainer({ id: GUI3_VIEW_CONTAINER_ID, title: "GUI3", icon: "register-database", order: 7 }));
  store.add(registrar.registerView({ id: GUI3_EXPLORER_VIEW_ID, name: "GUI3 Packages", containerId: GUI3_VIEW_CONTAINER_ID,
    create: services => new ViewPaneAdapter(GUI3_EXPLORER_VIEW_ID, panes.explorer, services) }));
  store.add(registrar.registerEditorPane({ id: GUI3_EDITOR_ID, name: "GUI3 Specimen",
    create: services => new EditorPaneAdapter(GUI3_EDITOR_ID, panes.editor, services) }));
  store.add(registrar.registerCommand({ id: GUI3_COMMANDS.openPackage, title: "GUI3: Open Package",
    run: (services, pkg) => services.commandService.executeCommand("vscode.openWith", pkg, GUI3_EDITOR_ID) }));
  store.add(registrar.registerCommand({ id: GUI3_COMMANDS.focusExplorer, title: "GUI3: Focus Packages", keybinding: "ctrl+shift+g g",
    when: `!${GUI3_FOCUS_CONTEXT_KEY}`, run: services => services.commandService.executeCommand(`${GUI3_EXPLORER_VIEW_ID}.focus`) }));
  store.add(registrar.registerCommand({ id: GUI3_COMMANDS.showMatrix, title: "GUI3: Show 48-Profile Matrix",
    run: services => services.commandService.executeCommand("vscode.openWith", "gui3://matrix", GUI3_EDITOR_ID) }));
  return store;
}

/** In-memory registrar (web host and tests): records every contribution and lets callers dispose them. */
export function createMemoryRegistrar() {
  const entries = { containers: [] as ViewContainerDescriptor[], views: [] as ViewDescriptor[], editors: [] as EditorDescriptor[], commands: [] as CommandDescriptor[] };
  const add = <T,>(list: T[], item: T): IDisposable => { list.push(item); return { dispose: () => { const at = list.indexOf(item); if (at >= 0) list.splice(at, 1); } }; };
  const registrar: WorkbenchRegistrar = {
    registerViewContainer: d => add(entries.containers, d), registerView: d => add(entries.views, d),
    registerEditorPane: d => add(entries.editors, d), registerCommand: d => add(entries.commands, d),
  };
  return { registrar, entries };
}
