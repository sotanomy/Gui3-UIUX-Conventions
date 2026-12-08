// React side of the bridge: mountReactRoot(), the service context and the use*Service hooks.
import { createContext, createElement, useContext, useEffect, useState, type ReactNode } from "react";
import { createRoot, type Root } from "react-dom/client";
import { DisposableStore, toDisposable, type IDisposable } from "./lifecycle.js";
import { installKeybindingFirewall } from "./firewall.js";
import type { IColorTheme, ICommandService, IStorageService, IThemeService, ServiceAccessor, ServiceId } from "./services.js";

const ServiceContext = createContext<ServiceAccessor | null>(null);

export const GUI3_ROOT_CLASS = "gui3-root" as const;
export const THEME_CLASS: Record<IColorTheme["type"], string> = Object.freeze({ light: "gui3-theme-light", dark: "gui3-theme-dark", hcLight: "gui3-theme-hc-light", hcDark: "gui3-theme-hc-dark" });

export interface MountOptions {
  /** Keys the React tree owns while focus is inside it; the host keybinding service never sees them (IContextKeyService firewall). */
  readonly ownedKeys?: readonly string[];
  /** Context key set to true while focus is inside the root. Default `gui3.focus`. */
  readonly focusContextKey?: string;
}

/**
 * Mounts `element` into `container` with a `.gui3-root` boundary, the host services in context, the host theme class
 * mirrored onto the root and the keybinding firewall installed. Disposing unmounts React and removes every listener.
 */
export function mountReactRoot(container: HTMLElement, element: ReactNode, services: ServiceAccessor, options: MountOptions = {}): IDisposable {
  const store = new DisposableStore();
  container.classList.add(GUI3_ROOT_CLASS);
  const applyTheme = (theme: IColorTheme) => {
    for (const cls of Object.values(THEME_CLASS)) container.classList.remove(cls);
    container.classList.add(THEME_CLASS[theme.type]);
    container.dataset.gui3Theme = theme.type;
  };
  applyTheme(services.themeService.getColorTheme());
  store.add(services.themeService.onDidColorThemeChange(applyTheme));
  store.add(installKeybindingFirewall(container, services.contextKeyService, options));
  const root: Root = createRoot(container);
  root.render(createElement(ServiceContext.Provider, { value: services }, element));
  store.add(toDisposable(() => {
    root.unmount();
    container.classList.remove(GUI3_ROOT_CLASS, ...Object.values(THEME_CLASS));
    delete container.dataset.gui3Theme;
  }));
  return store;
}

export function ServiceProvider({ services, children }: { services: ServiceAccessor; children?: ReactNode }) {
  return createElement(ServiceContext.Provider, { value: services }, children);
}

export function useService<K extends ServiceId>(id: K): ServiceAccessor[K] {
  const services = useContext(ServiceContext);
  if (!services) throw new Error("useService() needs mountReactRoot() or <ServiceProvider>");
  const service = services[id];
  if (service === undefined) throw new Error(`service ${id} is not provided by the host`);
  return service;
}

export const useCommandService = (): ICommandService => useService("commandService");
export const useStorageService = (): IStorageService => useService("storageService");

/** Current host color theme; re-renders on onDidColorThemeChange. */
export function useThemeService(): { service: IThemeService; theme: IColorTheme } {
  const service = useService("themeService");
  const [theme, setTheme] = useState(() => service.getColorTheme());
  useEffect(() => { const sub = service.onDidColorThemeChange(setTheme); return () => sub.dispose(); }, [service]);
  return { service, theme };
}
