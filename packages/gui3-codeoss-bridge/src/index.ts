// @gui3/codeoss-bridge 0.1.0 · N15: run GUI3 React views inside the Code-OSS 1.140.0 workbench (or the web mock host).
export { DisposableStore, Emitter, toDisposable } from "./lifecycle.js";
export type { Event, IDisposable } from "./lifecycle.js";
export { StorageScope } from "./services.js";
export type { ColorThemeKind, IColorTheme, ICommandService, IContextKey, IContextKeyService, IStorageService, IThemeService, ServiceAccessor, ServiceId } from "./services.js";
export { GUI3_ROOT_CLASS, THEME_CLASS, ServiceProvider, mountReactRoot, useCommandService, useService, useStorageService, useThemeService } from "./react.js";
export type { MountOptions } from "./react.js";
export { DEFAULT_OWNED_KEYS, chordOf, installKeybindingFirewall } from "./firewall.js";
export { AuxiliaryWindowAdapter, EditorPaneAdapter, PANE_BREAKPOINTS, ViewPaneAdapter, paneWidthClass } from "./adapters.js";
export type { PaneProps, PaneWidthClass } from "./adapters.js";
export { gui3Scope, scopeCss } from "./scope-css.js";
export { createMockHost } from "./mock-host.js";
export type { MockHost } from "./mock-host.js";
export const CODE_OSS_BASELINE = "1.140.0" as const;
