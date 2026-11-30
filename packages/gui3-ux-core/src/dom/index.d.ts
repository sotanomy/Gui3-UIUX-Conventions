export interface Disposable { dispose(): void }
export interface PortalOptions { readonly tokensHref?: string }
export function createPortalHost(trigger: Element, options?: PortalOptions): Disposable & {readonly element: HTMLDivElement};
export type DismissReason = 'escape' | 'outside' | 'programmatic';
export interface OverlayOptions {
  readonly trigger: HTMLElement;
  readonly element: HTMLElement;
  readonly modal?: boolean;
  readonly onDismiss?: (reason: DismissReason) => void;
}
export function registerOverlay(options: OverlayOptions): Disposable & {dismiss(reason?: DismissReason): void};
export interface Point { readonly x: number; readonly y: number }
export type PanelBounds = Readonly<Pick<DOMRect, 'top'|'bottom'|'left'|'right'>>;
export function inSafeTriangle(origin: Point, point: Point, box: PanelBounds): boolean;
export interface HoverOptions {
  readonly getPanel: () => HTMLElement | null;
  readonly onOpen: () => void;
  readonly onClose: () => void;
  readonly openDelay?: number;
  readonly closeDelay?: number;
  readonly transitDelay?: number;
}
export function attachHoverIntent(trigger: HTMLElement, options: HoverOptions): Disposable & {open(): void; close(): void};
export interface RovingOptions {
  readonly selector?: string;
  readonly orientation?: 'horizontal' | 'vertical' | 'both';
  readonly loop?: boolean;
}
export function attachRovingFocus(container: HTMLElement, options?: RovingOptions): Disposable & {refresh(): void};
