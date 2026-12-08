export interface EChartsInitOpts {
  renderer?: 'canvas' | 'svg';
  devicePixelRatio?: number;
  width?: number;
  height?: number;
}
export interface EChartsType {
  getId(): string;
  getDom(): HTMLElement;
  getWidth(): number;
  getHeight(): number;
  isDisposed(): boolean;
  setOption(option: Record<string, unknown>, opts?: boolean | { notMerge?: boolean; lazyUpdate?: boolean; silent?: boolean; replaceMerge?: string | readonly string[] }): void;
  getOption(): Record<string, unknown>;
  /** Offline instrumentation (canvas only): markers painted by the last render. */
  getRenderedMarkers?(): Array<{ seriesIndex: number; x: number; y: number; radius: number; isolated: boolean }>;
  resize(opts?: { width?: number; height?: number }): void;
  dispatchAction(payload: Record<string, unknown>): void;
  on(eventName: string, handler: (params: Record<string, unknown>) => void): void;
  off(eventName: string, handler?: (params: Record<string, unknown>) => void): void;
  convertToPixel(finder: unknown, value: readonly [number, number] | readonly unknown[]): [number, number];
  convertFromPixel(finder: unknown, value: readonly [number, number]): [number, number];
  containPixel(finder: unknown, value: readonly [number, number]): boolean;
  dispose(): void;
}
export declare function init(dom: HTMLElement, theme?: string | object | null, opts?: EChartsInitOpts): EChartsType;
export declare function getInstanceByDom(dom: HTMLElement): EChartsType | undefined;
export declare function use(ext: unknown): void;
export declare function connect(group: string | readonly EChartsType[]): void;
export declare function disconnect(group: string): void;
export declare const version: string;
declare const _default: {
  init: typeof init;
  getInstanceByDom: typeof getInstanceByDom;
  use: typeof use;
  connect: typeof connect;
  disconnect: typeof disconnect;
  version: string;
};
export default _default;
