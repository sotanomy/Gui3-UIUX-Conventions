// The Code-OSS service surface a GUI3 React view may use. Names and shapes follow vs/platform/*; a real fork passes its
// instantiation-service instances, the web mock host (mock-host.ts) passes standalone implementations.
import type { Event, IDisposable } from "./lifecycle.js";

export type ColorThemeKind = "light" | "dark" | "hcLight" | "hcDark";
export interface IColorTheme { readonly type: ColorThemeKind; readonly label: string; getColor(id: string): string | undefined }
export interface IThemeService { getColorTheme(): IColorTheme; readonly onDidColorThemeChange: Event<IColorTheme> }
export interface ICommandService { executeCommand<T = unknown>(id: string, ...args: unknown[]): Promise<T | undefined> }
export const StorageScope = Object.freeze({ APPLICATION: -1, PROFILE: 0, WORKSPACE: 1 } as const);
export type StorageScope = (typeof StorageScope)[keyof typeof StorageScope];
export interface IStorageService {
  get(key: string, scope: StorageScope, fallback?: string): string | undefined;
  store(key: string, value: string | number | boolean | undefined, scope: StorageScope): void;
  remove(key: string, scope: StorageScope): void;
  readonly onDidChangeValue: Event<{ key: string; scope: StorageScope }>;
}
export interface IContextKey<T> { set(value: T): void; reset(): void; get(): T | undefined }
export interface IContextKeyService {
  createKey<T>(key: string, defaultValue: T | undefined): IContextKey<T>;
  getContextKeyValue<T>(key: string): T | undefined;
}
export interface IKeybindingService { softDispatch?(event: KeyboardEvent, target: HTMLElement): unknown }

export interface ServiceAccessor {
  readonly commandService: ICommandService;
  readonly themeService: IThemeService;
  readonly storageService: IStorageService;
  readonly contextKeyService: IContextKeyService;
  readonly keybindingService?: IKeybindingService;
  readonly [service: string]: unknown;
}

export type ServiceId = keyof ServiceAccessor & string;
export type { IDisposable };
