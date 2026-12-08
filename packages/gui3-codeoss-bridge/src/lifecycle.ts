// Code-OSS-compatible disposables (vs/base/common/lifecycle): the bridge hands every resource back as an IDisposable.
export interface IDisposable { dispose(): void }

export function toDisposable(fn: () => void): IDisposable {
  let done = false;
  return { dispose() { if (!done) { done = true; fn(); } } };
}

export class DisposableStore implements IDisposable {
  private readonly items = new Set<IDisposable>();
  private disposed = false;
  get isDisposed(): boolean { return this.disposed; }
  add<T extends IDisposable>(item: T): T {
    if (this.disposed) { item.dispose(); return item; }
    this.items.add(item);
    return item;
  }
  dispose(): void {
    if (this.disposed) return;
    this.disposed = true;
    const errors: unknown[] = [];
    for (const item of [...this.items].reverse()) { try { item.dispose(); } catch (error) { errors.push(error); } }
    this.items.clear();
    if (errors.length) throw errors[0];
  }
}

export interface Event<T> { (listener: (value: T) => void): IDisposable }

export class Emitter<T> implements IDisposable {
  private readonly listeners = new Set<(value: T) => void>();
  readonly event: Event<T> = listener => { this.listeners.add(listener); return toDisposable(() => this.listeners.delete(listener)); };
  fire(value: T): void { for (const listener of [...this.listeners]) listener(value); }
  dispose(): void { this.listeners.clear(); }
}
