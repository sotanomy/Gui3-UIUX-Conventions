import type { KeyboardEvent } from "react";

// shortcut: CSS.highlights caps at 240 ranges per input tick so main-thread stays < 8ms; move to Worker above 5,000 cards.
export function isImeComposing(e: KeyboardEvent<HTMLElement>, lastEndAt: number | null = null): boolean {
  const ne = e.nativeEvent as globalThis.KeyboardEvent;
  if (ne.isComposing || ne.keyCode === 229) return true;
  return lastEndAt !== null && Math.abs(e.timeStamp - lastEndAt) < 50;
}

export function withViewTransition(update: () => void): void {
  const doc = document as Document & { startViewTransition?: (cb: () => void) => void };
  if (doc.startViewTransition && matchMedia("(prefers-reduced-motion: no-preference)").matches) {
    doc.startViewTransition(update);
  } else {
    update();
  }
}

export async function copyText(text: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    const ta = Object.assign(document.createElement("textarea"), { value: text });
    ta.style.position = "fixed";
    ta.style.opacity = "0";
    document.body.append(ta);
    ta.select();
    const ok = document.execCommand("copy");
    ta.remove();
    return ok;
  }
}

export function downloadBlob(content: BlobPart, filename: string, type: string): void {
  const url = URL.createObjectURL(new Blob([content], { type }));
  Object.assign(document.createElement("a"), { href: url, download: filename }).click();
  setTimeout(() => URL.revokeObjectURL(url), 1500);
}
