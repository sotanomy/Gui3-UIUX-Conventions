// v0.10.1 editor inputs of the single @gui3/workbench (GUI3-LAW-001/010): every legacy Pages sub-page is opened inside
// the editor group instead of as a breakout page.
//   Gui3DocEditorPane       prose and review pages: article HTML styled only with --gui3-* tokens, outline -> Inspector TOC
//   Gui3ReceiptEditorPane   raw JSON receipts and registries: summary, filterable grid of the main record list, raw JSON
//   Gui3SpecimenEditorPane  standalone atlases and reviewer apps: their markup, scoped CSS and scripts run in a shadow
//                           root inside the editor (no iframe, no second workbench chrome)
import { useEffect, useMemo, useRef, useState, type MouseEvent as ReactMouseEvent } from "react";
import { Badge, Input } from "@gui3/primitives";

export type ItemKind = "doc" | "specimen" | "receipt" | "package" | "uiux";
export interface ContentItem { id: string; kind: ItemKind; pkg: string; title: string; href: string; raw?: string; group?: string }
export interface OutlineEntry { level: number; id: string; text: string }
interface DocContent { title: string; html: string; outline: OutlineEntry[]; source?: string }
interface SpecimenContent { title: string; html: string; css: string; fonts: string; htmlAttrs: Record<string, string>; bodyAttrs: Record<string, string>; scripts: { name: string; code: string }[]; source?: string }

// Captured while workbench.js evaluates: the bundle root is the parent of /workbench/ on every route and sub-path.
const SCRIPT = typeof document !== "undefined" ? (document.currentScript as HTMLScriptElement | null) : null;
export const BASE_URL = SCRIPT?.src ? new URL("../", SCRIPT.src).href : new URL("./", typeof location !== "undefined" ? location.href : "http://localhost/").href;

export const CONTENT_INDEX: ContentItem[] = (() => {
  try { return JSON.parse(document.getElementById("gui3-content-index")?.textContent ?? "[]") as ContentItem[]; } catch { return []; }
})().filter(i => i && typeof i.id === "string");
export const itemKey = (id: string) => `item:${id}`;
export const isItemKey = (key: string) => key.startsWith("item:");
export const itemOf = (key: string) => (isItemKey(key) ? CONTENT_INDEX.find(i => i.id === key.slice(5)) : undefined);

/** Bundle-relative href (with query) of the current location, e.g. `table-atlas/x.html` or `standards/?open=id`. */
export function currentHref(): string {
  const path = decodeURIComponent(location.pathname);
  const base = decodeURIComponent(new URL(BASE_URL).pathname);
  const rel = path.startsWith(base) ? path.slice(base.length) : path.replace(/^\//, "");
  return rel.replace(/(^|\/)index\.html$/, "$1") + location.search;
}

/** The item a bundle-relative href opens (exact href, then `<dir>index.html`, then `?open=<id>`), or undefined. */
export function itemForHref(href: string): ContentItem | undefined {
  const [path, query = ""] = href.split("?");
  const exact = CONTENT_INDEX.find(i => i.href === href || i.href === path + (query ? `?${query}` : ""));
  if (exact) return exact;
  const open = new URLSearchParams(query).get("open") ?? new URLSearchParams(query).get("doc");
  if (open) {
    const hit = CONTENT_INDEX.find(i => i.id === open || i.id.endsWith(`-${open}`) && i.href.split("?")[0] === path);
    if (hit) return hit;
  }
  return CONTENT_INDEX.find(i => i.href === path || i.href === `${path}index.html` || i.href === path.replace(/index\.html$/, ""));
}

const cache = new Map<string, Promise<unknown>>();
export function loadJson<T>(rel: string): Promise<T> {
  if (!cache.has(rel)) cache.set(rel, fetch(new URL(rel, BASE_URL)).then(r => { if (!r.ok) throw new Error(`${r.status} ${rel}`); return r.json(); }));
  return cache.get(rel) as Promise<T>;
}
function useContent<T>(rel: string | null): { data: T | null; error: string | null } {
  const [state, setState] = useState<{ data: T | null; error: string | null }>({ data: null, error: null });
  useEffect(() => {
    if (rel === null) return;
    let live = true;
    setState({ data: null, error: null });
    loadJson<T>(rel).then(data => { if (live) setState({ data, error: null }); }, (e: Error) => { if (live) setState({ data: null, error: e.message }); });
    return () => { live = false; };
  }, [rel]);
  return state;
}

/** Follow in-workbench links: an href that names a content item (or a package route) opens it as a tab. */
function interceptLinks(event: ReactMouseEvent<HTMLElement>, from: string, openHref: (href: string) => boolean) {
  const a = (event.target as HTMLElement).closest?.("a[href]") as HTMLAnchorElement | null;
  if (!a || event.ctrlKey || event.metaKey || event.shiftKey || event.button !== 0) return;
  const raw = a.getAttribute("href") ?? "";
  if (raw.startsWith("#")) {
    event.preventDefault();
    const target = (event.currentTarget as HTMLElement).querySelector(`[id="${CSS.escape(decodeURIComponent(raw.slice(1)))}"]`);
    target?.scrollIntoView({ block: "start" });
    return;
  }
  const url = new URL(raw, new URL(from, BASE_URL));
  if (url.origin !== new URL(BASE_URL).origin) { a.target = "_blank"; a.rel = "noopener"; return; }
  const base = new URL(BASE_URL).pathname;
  if (!url.pathname.startsWith(base)) return;
  const href = decodeURIComponent(url.pathname.slice(base.length)) + url.search;
  if (openHref(href)) event.preventDefault();
}

export function Gui3DocEditorPane({ item, onOutline, openHref }: { item: ContentItem; onOutline: (o: OutlineEntry[]) => void; openHref: (href: string) => boolean }) {
  const { data, error } = useContent<DocContent>(`content/${item.id}.json`);
  useEffect(() => { onOutline(data?.outline ?? []); }, [data, onOutline]);
  if (error) return <p className="g3wb-pad" role="alert">This document could not be loaded ({error}).</p>;
  if (!data) return <p className="g3wb-pad" aria-busy="true">Opening {item.title}…</p>;
  return (
    <article className="g3doc" data-doc={item.id} aria-label={data.title} onClick={e => interceptLinks(e, item.href, openHref)}>
      {data.source ? <p className="g3doc-source"><Badge>doc</Badge> <code>{data.source}</code></p> : null}
      <div className="g3doc-body" dangerouslySetInnerHTML={{ __html: data.html.replaceAll("{{gui3-base}}", BASE_URL) }} />
    </article>
  );
}

type Row = Record<string, unknown>;
const cell = (v: unknown) => (v === null || v === undefined ? "" : typeof v === "object" ? JSON.stringify(v).slice(0, 160) : String(v));
/** The largest array of objects in a receipt (depth <= 3): the record list the grid shows. */
function recordList(json: unknown): { path: string; rows: Row[] } {
  let best = { path: "", rows: [] as Row[] };
  const visit = (v: unknown, path: string, depth: number) => {
    if (Array.isArray(v)) {
      const rows = v.filter(x => x && typeof x === "object" && !Array.isArray(x)) as Row[];
      if (rows.length > best.rows.length) best = { path, rows };
      return;
    }
    if (v && typeof v === "object" && depth < 3) for (const [k, x] of Object.entries(v)) visit(x, path ? `${path}.${k}` : k, depth + 1);
  };
  visit(json, "", 0);
  return best;
}

export function Gui3ReceiptEditorPane({ item }: { item: ContentItem }) {
  const { data, error } = useContent<unknown>(item.raw ?? null);
  const [filter, setFilter] = useState("");
  const list = useMemo(() => (data ? recordList(data) : { path: "", rows: [] }), [data]);
  const columns = useMemo(() => [...new Set(list.rows.slice(0, 50).flatMap(r => Object.keys(r)))].slice(0, 8), [list]);
  const q = filter.trim().toLowerCase();
  const rows = q ? list.rows.filter(r => columns.some(c => cell(r[c]).toLowerCase().includes(q))) : list.rows;
  const engines = useMemo(() => {
    const text = data ? JSON.stringify(data) : "";
    return ["chromium", "firefox"].map(e => ({ engine: e, mentions: (text.match(new RegExp(`"${e}"`, "gi")) ?? []).length }));
  }, [data]);
  if (error) return <p className="g3wb-pad" role="alert">This receipt could not be loaded ({error}).</p>;
  if (!data) return <p className="g3wb-pad" aria-busy="true">Opening {item.title}…</p>;
  const scalars = data && typeof data === "object" && !Array.isArray(data) ? Object.entries(data as Row).filter(([, v]) => v === null || typeof v !== "object").slice(0, 16) : [];
  return (
    <section className="g3receipt" data-receipt={item.id} aria-label={item.title}>
      <p className="g3wb-lede"><Badge>receipt</Badge> <code>{item.raw}</code> · served raw for tooling at <a href={new URL(item.raw ?? "", BASE_URL).href}>{item.raw}</a></p>
      {scalars.length > 0 && <dl className="g3wb-facts">{scalars.map(([k, v]) => <div key={k} className="g3receipt-fact"><dt>{k}</dt><dd><code>{cell(v)}</code></dd></div>)}</dl>}
      <p className="g3receipt-engines" data-part="engine-summary">{engines.map(e => <span key={e.engine}><Badge>{e.engine}</Badge> {e.mentions} entries </span>)}</p>
      {list.rows.length > 0 && <>
        <h2 className="g3wb-h2">{list.path || "records"} · {rows.length} of {list.rows.length}</h2>
        <Input type="search" aria-label="Filter records" placeholder="Filter records" value={filter} onCommand={c => setFilter(c.value)} />
        <div className="g3receipt-grid" role="region" aria-label="Records" tabIndex={0}>
          <table className="g3wb-table"><thead><tr>{columns.map(c => <th key={c} scope="col">{c}</th>)}</tr></thead>
            <tbody>{rows.slice(0, 500).map((r, at) => <tr key={at}>{columns.map(c => <td key={c}><code>{cell(r[c])}</code></td>)}</tr>)}</tbody></table>
        </div>
      </>}
      <details className="g3wb-details"><summary>Raw JSON</summary><pre className="g3wb-code g3receipt-raw">{JSON.stringify(data, null, 2).slice(0, 200_000)}</pre></details>
    </section>
  );
}

// ---------------------------------------------------------------------------------------------------------------
// Specimen runtime. A standalone atlas expects to own `document`; it gets a document facade whose queries, body,
// documentElement and listeners resolve inside its shadow root, and whose DOMContentLoaded/load fire at once.
// The specimen's scripts run once per page load; its live DOM is parked (not destroyed) while another tab is active.
let running: { id: string; host: HTMLElement } | null = null;
export const runningSpecimen = () => running?.id ?? null;

function facade(root: ShadowRoot, htmlEl: HTMLElement, bodyEl: HTMLElement, headEl: HTMLElement) {
  const ready = new Set(["DOMContentLoaded", "readystatechange", "load"]);
  const inShadow = (event: Event) => event.composedPath().includes(root);
  const wrapped = new WeakMap<EventListenerOrEventListenerObject, EventListener>();
  const docListen = (type: string, fn: EventListenerOrEventListenerObject | null, opts?: boolean | AddEventListenerOptions) => {
    if (!fn) return;
    if (ready.has(type)) { queueMicrotask(() => (typeof fn === "function" ? fn.call(doc, new Event(type)) : fn.handleEvent(new Event(type)))); return; }
    root.addEventListener(type, fn, opts);
    if (/^key|^focus|^pointer(?:up|move)|^mouse(?:up|move)|^touch|^paste|^copy|^selectionchange/.test(type)) {
      const outer: EventListener = event => { if (!inShadow(event)) (typeof fn === "function" ? fn.call(doc, event) : fn.handleEvent(event)); };
      wrapped.set(fn, outer);
      document.addEventListener(type, outer, opts);
    }
  };
  const docUnlisten = (type: string, fn: EventListenerOrEventListenerObject | null, opts?: boolean | EventListenerOptions) => {
    if (!fn) return;
    root.removeEventListener(type, fn, opts);
    const outer = wrapped.get(fn);
    if (outer) document.removeEventListener(type, outer, opts);
  };
  const own: Record<PropertyKey, unknown> = {
    getElementById: (id: string) => root.getElementById(id),
    querySelector: (s: string) => (/^\s*(?:html|:root)\s*$/i.test(s) ? htmlEl : /^\s*body\s*$/i.test(s) ? bodyEl : root.querySelector(s)),
    querySelectorAll: (s: string) => root.querySelectorAll(s),
    getElementsByClassName: (s: string) => htmlEl.getElementsByClassName(s),
    getElementsByTagName: (s: string) => (/^body$/i.test(s) ? [bodyEl] : /^html$/i.test(s) ? [htmlEl] : /^head$/i.test(s) ? [headEl] : htmlEl.getElementsByTagName(s)),
    getElementsByName: (s: string) => root.querySelectorAll(`[name="${CSS.escape(s)}"]`),
    elementFromPoint: (x: number, y: number) => root.elementFromPoint(x, y),
    elementsFromPoint: (x: number, y: number) => root.elementsFromPoint(x, y),
    addEventListener: docListen, removeEventListener: docUnlisten,
    dispatchEvent: (e: Event) => root.dispatchEvent(e),
    body: bodyEl, documentElement: htmlEl, head: headEl, readyState: "complete",
    get activeElement() { return root.activeElement ?? document.activeElement; },
    get title() { return document.title; }, set title(_v: string) { /* the workbench owns the window title */ },
  };
  const doc: Document = new Proxy(document, {
    get(target, key) {
      if (key in own) return Reflect.get(own, key);
      const value = Reflect.get(target, key, target);
      return typeof value === "function" ? value.bind(target) : value;
    },
    set(target, key, value) {
      if (typeof key === "string" && /^on[a-z]+$/.test(key)) { docListen(key.slice(2), value); return true; }
      if (key === "title") return true;
      return Reflect.set(target, key, value);
    },
  });
  const METHODS = new Set(["addEventListener", "removeEventListener", "setTimeout", "setInterval", "clearTimeout", "clearInterval", "requestAnimationFrame",
    "cancelAnimationFrame", "getComputedStyle", "matchMedia", "open", "scrollTo", "scrollBy", "dispatchEvent", "fetch", "queueMicrotask", "postMessage",
    "getSelection", "structuredClone", "atob", "btoa", "requestIdleCallback", "cancelIdleCallback", "alert", "confirm", "prompt", "print", "focus", "blur"]);
  const win: Window = new Proxy(window, {
    get(target, key) {
      if (key === "document") return doc;
      if (key === "addEventListener") return (type: string, fn: EventListener, opts?: boolean | AddEventListenerOptions) => (ready.has(type) ? docListen(type, fn) : window.addEventListener(type, fn, opts));
      if (key === "innerHeight") return Math.round(htmlEl.getBoundingClientRect().height) || window.innerHeight;
      if (key === "innerWidth") return Math.round(htmlEl.getBoundingClientRect().width) || window.innerWidth;
      const value = Reflect.get(target, key);
      return typeof value === "function" && METHODS.has(String(key)) ? value.bind(target) : value;
    },
    set(target, key, value) {
      if (key === "onload" || key === "onDOMContentLoaded") { if (typeof value === "function") docListen("load", value); return true; }
      return Reflect.set(target, key, value);
    },
  });
  return { doc, win };
}

function mountSpecimen(id: string, content: SpecimenContent): HTMLElement {
  const host = document.createElement("div");
  host.className = "g3sp-host";
  host.dataset.specimen = id;
  const root = host.attachShadow({ mode: "open" });
  const style = document.createElement("style");
  style.textContent = `:host{display:block;position:relative;height:100%;overflow:hidden;transform:translateZ(0);contain:layout paint}
.g3sp-html{display:block;height:100%;overflow:auto;position:relative}.g3sp-head{display:none}.g3sp-body{display:block;margin:8px;min-height:calc(100% - 16px)}\n${content.css}`;
  const htmlEl = document.createElement("div"), headEl = document.createElement("div"), bodyEl = document.createElement("div");
  for (const [k, v] of Object.entries(content.htmlAttrs ?? {})) if (/^(?:id|class|data-[\w-]+|lang|dir|style)$/.test(k)) htmlEl.setAttribute(k, v);
  for (const [k, v] of Object.entries(content.bodyAttrs ?? {})) if (/^(?:id|class|data-[\w-]+|dir|style)$/.test(k)) bodyEl.setAttribute(k, v);
  htmlEl.classList.add("g3sp-html");
  headEl.className = "g3sp-head";
  bodyEl.classList.add("g3sp-body");
  bodyEl.innerHTML = content.html.replaceAll("{{gui3-base}}", BASE_URL);
  htmlEl.append(headEl, bodyEl);
  root.append(style, htmlEl);
  if (content.fonts && !document.querySelector(`style[data-g3sp-fonts="${id}"]`)) {
    const fonts = document.createElement("style");
    fonts.dataset.g3spFonts = id;
    fonts.textContent = content.fonts;
    document.head.append(fonts);
  }
  const size = () => { host.style.setProperty("--g3sp-vh", `${host.clientHeight || window.innerHeight}px`); host.style.setProperty("--g3sp-vw", `${host.clientWidth || window.innerWidth}px`); };
  new ResizeObserver(size).observe(host);
  size();
  const { doc, win } = facade(root, htmlEl, bodyEl, headEl);
  const slot = `__g3sp_${id.replace(/\W/g, "_")}`;
  Object.assign(window as unknown as Record<string, unknown>, { [slot]: { doc, win } });
  // All of a page's classic scripts share one function scope (as they shared one global scope), with `document` and
  // `window` bound to the facade. A script error is reported but does not take the workbench down.
  const body = content.scripts.map(s => `/* ${s.name.replace(/\*\//g, "")} */\n${s.code}`).join("\n;\n");
  const script = document.createElement("script");
  script.dataset.specimen = id;
  script.textContent = `(function(document, window){\n${body}\n}).call(globalThis.${slot}.win, globalThis.${slot}.doc, globalThis.${slot}.win);`;
  return Object.assign(host, { g3run: () => { document.body.append(script); } });
}

export function Gui3SpecimenEditorPane({ item, onNavigate }: { item: ContentItem; onNavigate: (item: ContentItem) => void }) {
  const ref = useRef<HTMLDivElement>(null);
  const foreign = running !== null && running.id !== item.id;
  const { data, error } = useContent<SpecimenContent>(foreign ? null : `content/${item.id}.json`);
  useEffect(() => { if (foreign) onNavigate(item); }, [foreign, item, onNavigate]);
  useEffect(() => {
    const slot = ref.current;
    if (!slot || !data || foreign) return;
    if (!running) {
      const host = mountSpecimen(item.id, data);
      running = { id: item.id, host };
      slot.append(host);
      (host as HTMLElement & { g3run: () => void }).g3run();
    } else slot.append(running.host);
    const host = running.host;
    return () => { document.getElementById("g3sp-parking")?.append(host); };
  }, [data, foreign, item.id]);
  if (foreign) return <p className="g3wb-pad" aria-busy="true">Opening {item.title} in its own document…</p>;
  if (error) return <p className="g3wb-pad" role="alert">This specimen could not be loaded ({error}).</p>;
  return (
    <div className="g3sp-pane" data-specimen-pane={item.id} aria-label={item.title} role="region">
      {!data && <p className="g3wb-pad" aria-busy="true">Opening {item.title}…</p>}
      <div ref={ref} className="g3sp-slot" />
    </div>
  );
}
