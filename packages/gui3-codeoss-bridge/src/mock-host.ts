// Web mock Code-OSS host shim: standalone ICommandService / IThemeService / IStorageService / IContextKeyService so the
// same React views run on GitHub Pages and in tests exactly as they do inside the fork.
import { Emitter } from "./lifecycle.js";
import { StorageScope, type ColorThemeKind, type IColorTheme, type IContextKey, type ServiceAccessor } from "./services.js";

const LABELS: Record<ColorThemeKind, string> = { light: "GitHub Light Default", dark: "One Dark Pro", hcLight: "High Contrast Light", hcDark: "High Contrast Dark" };

export interface MockHost extends ServiceAccessor {
  setTheme(kind: ColorThemeKind): void;
  registerCommand(id: string, handler: (...args: unknown[]) => unknown): { dispose(): void };
  readonly executed: { id: string; args: unknown[] }[];
  readonly contextKeys: Map<string, unknown>;
}

export function createMockHost({ theme = "light" as ColorThemeKind, storage = new Map<string, string>() } = {}): MockHost {
  const themeChange = new Emitter<IColorTheme>();
  const storageChange = new Emitter<{ key: string; scope: StorageScope }>();
  const commands = new Map<string, (...args: unknown[]) => unknown>();
  const executed: { id: string; args: unknown[] }[] = [];
  const contextKeys = new Map<string, unknown>();
  let current: IColorTheme = { type: theme, label: LABELS[theme], getColor: () => undefined };
  const k = (key: string, scope: StorageScope) => `${scope}:${key}`;
  return {
    executed, contextKeys,
    setTheme(kind) { current = { type: kind, label: LABELS[kind], getColor: () => undefined }; themeChange.fire(current); },
    registerCommand(id, handler) { commands.set(id, handler); return { dispose: () => commands.delete(id) }; },
    commandService: { async executeCommand<T>(id: string, ...args: unknown[]) { executed.push({ id, args }); return (await commands.get(id)?.(...args)) as T | undefined; } },
    themeService: { getColorTheme: () => current, onDidColorThemeChange: themeChange.event },
    storageService: {
      get: (key, scope, fallback) => storage.get(k(key, scope)) ?? fallback,
      store: (key, value, scope) => { if (value === undefined) storage.delete(k(key, scope)); else storage.set(k(key, scope), String(value)); storageChange.fire({ key, scope }); },
      remove: (key, scope) => { storage.delete(k(key, scope)); storageChange.fire({ key, scope }); },
      onDidChangeValue: storageChange.event,
    },
    contextKeyService: {
      createKey<T>(key: string, defaultValue: T | undefined): IContextKey<T> {
        contextKeys.set(key, defaultValue);
        return { set: v => contextKeys.set(key, v), reset: () => contextKeys.set(key, defaultValue), get: () => contextKeys.get(key) as T | undefined };
      },
      getContextKeyValue: <T,>(key: string) => contextKeys.get(key) as T | undefined,
    },
  };
}
