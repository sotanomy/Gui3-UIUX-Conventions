// IContextKeyService keybinding firewall: while focus is inside a `.gui3-root`, the `gui3.focus` context key is true
// (so host keybindings can add `when: !gui3.focus`) and the keys the React tree owns stop at the root boundary.
import { DisposableStore, toDisposable, type IDisposable } from "./lifecycle.js";
import type { IContextKeyService } from "./services.js";

export const DEFAULT_OWNED_KEYS = Object.freeze(["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight", "Home", "End", "PageUp", "PageDown", "Enter", " ", "Escape", "Tab", "F2", "Delete"]);

/** A chord string ("ctrl+shift+p", "escape") for a KeyboardEvent, Code-OSS style. */
export function chordOf(event: Pick<KeyboardEvent, "key" | "ctrlKey" | "shiftKey" | "altKey" | "metaKey">): string {
  const key = event.key === " " ? "space" : event.key.toLowerCase();
  return [event.ctrlKey && "ctrl", event.shiftKey && "shift", event.altKey && "alt", event.metaKey && "meta", key].filter(Boolean).join("+");
}

export function installKeybindingFirewall(root: HTMLElement, contextKeys: IContextKeyService,
  { ownedKeys = DEFAULT_OWNED_KEYS, focusContextKey = "gui3.focus" }: { ownedKeys?: readonly string[]; focusContextKey?: string } = {}): IDisposable {
  const store = new DisposableStore();
  const key = contextKeys.createKey<boolean>(focusContextKey, false);
  const owned = new Set(ownedKeys);
  const onFocusIn = () => key.set(true);
  const onFocusOut = (event: FocusEvent) => { if (!root.contains(event.relatedTarget as Node | null)) key.set(false); };
  // Bubble phase: React handlers inside the root ran first; unmodified owned keys never reach the host dispatcher.
  const onKeyDown = (event: KeyboardEvent) => {
    const modified = event.ctrlKey || event.altKey || event.metaKey;
    if (!modified && owned.has(event.key)) event.stopPropagation();
  };
  root.addEventListener("focusin", onFocusIn);
  root.addEventListener("focusout", onFocusOut);
  root.addEventListener("keydown", onKeyDown);
  store.add(toDisposable(() => {
    root.removeEventListener("focusin", onFocusIn);
    root.removeEventListener("focusout", onFocusOut);
    root.removeEventListener("keydown", onKeyDown);
    key.reset();
  }));
  return store;
}
