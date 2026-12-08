// ViewPane / EditorPane / AuxiliaryWindow adapters: the host calls render(container), layout(width, height) and dispose();
// the adapter owns one mountReactRoot() and re-renders with the measured content rectangle (735/530/320 px breakpoints).
import { createElement, type ComponentType } from "react";
import { DisposableStore, type IDisposable } from "./lifecycle.js";
import { mountReactRoot, type MountOptions } from "./react.js";
import type { ServiceAccessor } from "./services.js";

export const PANE_BREAKPOINTS = Object.freeze({ wide: 736, medium: 531, narrow: 320 });
export type PaneWidthClass = "wide" | "medium" | "narrow" | "minimum";

/** GUI3-LAW-004 pane classes: >735 wide, 531–735 medium, 320–530 narrow, <320 minimum. Measured on the pane, not the window. */
export function paneWidthClass(width: number): PaneWidthClass {
  if (width >= PANE_BREAKPOINTS.wide) return "wide";
  if (width >= PANE_BREAKPOINTS.medium) return "medium";
  if (width >= PANE_BREAKPOINTS.narrow) return "narrow";
  return "minimum";
}

export interface PaneProps { readonly width: number; readonly height: number; readonly widthClass: PaneWidthClass; readonly input?: unknown }

abstract class ReactPaneAdapter implements IDisposable {
  protected readonly store = new DisposableStore();
  private container: HTMLElement | null = null;
  private mounted: IDisposable | null = null;
  private size = { width: 0, height: 0 };
  protected input: unknown = undefined;
  constructor(readonly id: string, private readonly component: ComponentType<PaneProps>, protected readonly services: ServiceAccessor, private readonly options: MountOptions = {}) {}
  protected abstract readonly kind: "view" | "editor" | "auxiliary";
  render(container: HTMLElement): void {
    this.container = container;
    container.dataset.gui3Pane = this.kind;
    container.dataset.gui3PaneId = this.id;
    this.update();
  }
  layout(width: number, height: number): void { this.size = { width, height }; this.update(); }
  protected update(): void {
    if (!this.container) return;
    this.mounted?.dispose();
    const { width, height } = this.size;
    this.container.dataset.gui3WidthClass = paneWidthClass(width);
    this.mounted = mountReactRoot(this.container, createElement(this.component, { width, height, widthClass: paneWidthClass(width), input: this.input }), this.services, this.options);
  }
  dispose(): void { this.mounted?.dispose(); this.mounted = null; this.store.dispose(); }
}

export class ViewPaneAdapter extends ReactPaneAdapter { protected readonly kind = "view" as const }

export class EditorPaneAdapter extends ReactPaneAdapter {
  protected readonly kind = "editor" as const;
  /** EditorPane.setInput(): the resource the tab shows; re-renders the React tree with it. */
  setInput(input: unknown): void { this.input = input; this.update(); }
  clearInput(): void { this.input = undefined; this.update(); }
}

export class AuxiliaryWindowAdapter extends ReactPaneAdapter {
  protected readonly kind = "auxiliary" as const;
  /** Moves the same React tree into another window's container (Code-OSS auxiliary window), keeping the services. */
  moveTo(container: HTMLElement): void { this.render(container); }
}
