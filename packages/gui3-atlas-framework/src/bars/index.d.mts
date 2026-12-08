export declare const TITLE_BAR_HEIGHT: 35;
export declare const STATUS_BAR_HEIGHT: 22;
export interface BarCommand { readonly id: string; readonly title: string; readonly keybinding?: string }
export interface BarItem { readonly id: string; readonly command: string; readonly label: string; readonly text?: string; readonly group: "leading" | "center" | "trailing"; readonly popup?: "dialog" | "menu"; readonly pressed?: boolean }
export interface Bar { readonly id: "titlebar" | "statusbar"; readonly height: number; readonly token: string; readonly role: "toolbar"; readonly label: string; readonly items: readonly BarItem[] }
export interface BarState { readonly component: string | null; readonly state: string | null; readonly selection: number | null; readonly problems: number; readonly theme: string }
export interface BarViolation { readonly rule: "BAR-GEO-001" | "BAR-CMD-001" | "BAR-A11Y-001" | "BAR-KEY-001" | "BAR-ID0-001"; readonly message: string }
export interface BarCommandContext { readonly source?: string; readonly trigger?: Element }
export interface BarCommandRouter {
  register(id: string, handler: (context: BarCommandContext) => void): () => boolean;
  has(id: string): boolean;
  execute(id: string, context?: BarCommandContext): boolean;
  keybindings(): { command: string; key: string }[];
  log(): { command: string; source: string; at: number }[];
  commands(): BarCommand[];
}
export declare const BAR_COMMANDS: readonly BarCommand[];
export declare const TITLE_BAR: Bar;
export declare const STATUS_BAR: Bar;
export declare const BARS: readonly Bar[];
export declare function statusText(item: BarItem, state: Partial<BarState>): string;
export declare function themeName(theme: string): string;
export declare function createBarCommandRouter(options?: { commands?: readonly BarCommand[]; handlers?: Record<string, (context: BarCommandContext) => void> }): BarCommandRouter;
export declare function matchKeybinding(event: { key: string; ctrlKey?: boolean; shiftKey?: boolean; altKey?: boolean; metaKey?: boolean }, commands?: readonly BarCommand[]): string | null;
export declare function barViolations(options?: { bars?: readonly Bar[]; commands?: readonly BarCommand[]; contract?: unknown }): BarViolation[];
export interface Toolbar { items(): HTMLButtonElement[]; settle(active: HTMLButtonElement | undefined): void }
export declare function rovingToolbar(toolbar: HTMLElement): Toolbar;
export declare function renderBars(document: Document, options: { titleHost: HTMLElement; statusHost: HTMLElement; router: BarCommandRouter; state: BarState }): { title: Toolbar; status: Toolbar };
export declare function updateStatusBar(document: Document, statusHost: HTMLElement, state: BarState): void;
