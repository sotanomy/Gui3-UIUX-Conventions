// GOV-COV-001 checker for the authentic Component Atlas: collects DOM facts for one route in a real browser page and
// reports rule ids. The same `violations(facts)` runs on live facts and on deliberate-fault edits (qa/faults/*.mjs).
export const GEOMETRY = Object.freeze({ titlebar: 35, activitybar: 48, explorer: 320, inspector: 280, statusbar: 22, tabs: 35 });
export const PLACEHOLDER = /\b(Row|Series|Item) 0\b/;

/** Runs inside the page: geometry, hooks, text and a per-component probe of the real package DOM. */
function collect(arg) {
  const { id, state } = arg;
  const box = selector => { const r = document.querySelector(selector)?.getBoundingClientRect(); return r ? [Math.round(r.width), Math.round(r.height)] : null; };
  const root = document.querySelector('[data-part="live-preview"]');
  const q = selector => (root ? [...root.querySelectorAll(selector)] : []);
  const text = element => (element?.textContent ?? "").trim();
  const flag = selector => root?.querySelector(selector)?.getAttribute("aria-invalid") ?? null;
  const active = document.activeElement;
  const probes = {
    "icon-button": () => ({ buttons: q("button[aria-label]").length, icons: q("button svg").length, disabled: q("button[disabled]").length, focused: active?.getAttribute("aria-label") ?? null }),
    "toggle-button": () => ({ pressed: q("button[aria-pressed]")[0]?.getAttribute("aria-pressed") ?? null }),
    "split-button": () => ({ expanded: q('[aria-haspopup="menu"]')[0]?.getAttribute("aria-expanded") ?? null, log: text(root.querySelector("[data-part=command-log]")) }),
    combobox: () => ({ expanded: q('input[role="combobox"]')[0]?.getAttribute("aria-expanded") ?? null, value: q('input[role="combobox"]')[0]?.value ?? null,
      options: [...document.querySelectorAll("[role=listbox]:not([data-part=entities]) [role=option]")].map(o => ({ text: text(o), disabled: o.getAttribute("aria-disabled") })) }),
    tooltip: () => ({ tooltips: document.querySelectorAll('[role="tooltip"]').length, described: q("button[aria-describedby]").length }),
    popover: () => ({ dialogs: document.querySelectorAll('[role="dialog"][aria-label="Editor settings"]').length, triggerFocused: active?.getAttribute("aria-haspopup") === "dialog" && active?.getAttribute("aria-label") === "Editor settings" }),
    tabs: () => ({ tabs: q('[role="tab"]').length, selected: q('[role="tab"]').findIndex(t => t.getAttribute("aria-selected") === "true"), focused: q('[role="tab"]').indexOf(active), panel: text(q('[role="tabpanel"]')[0]).length }),
    "command-palette": () => ({ dialogs: document.querySelectorAll("dialog[open]").length, options: document.querySelectorAll("dialog[open] [role=option]").length, log: text(root.querySelector("[data-part=command-log]")), invokerFocused: text(active) === "Open command palette" }),
    tree: () => ({ items: q('[role="treeitem"]').length, selected: q('[role="treeitem"][aria-selected="true"]').map(t => t.dataset.nodeId) }),
    "numeric-field": () => ({ value: q("#decision-threshold")[0]?.value ?? null, invalid: flag("#decision-threshold"), error: text(q("#decision-threshold-error")[0]) }),
    "hex-address-field": () => ({ inputs: q("input").length, ctrl: q("#reg-ctrl")[0]?.value ?? null, invalid: flag("#reg-ctrl"), invalidCount: q('input[aria-invalid="true"]').length, error: text(q("#reg-ctrl-error")[0]) }),
    "array-field": () => ({ items: q('ol[aria-label="Layer masks"] li').length, values: q('ol[aria-label="Layer masks"] input').map(i => i.value) }),
    "property-inspector": () => ({ value: q("#shot-focal-length")[0]?.value ?? null, invalid: flag("#shot-focal-length"), summary: q("button, a").some(b => /Focal length/.test(text(b))) }),
    "data-grid": () => {
      const first = q("tr[data-row-id] td[role=gridcell]").slice(0, 8);
      const rows = q("tr[data-row-id]");
      return { gridcellColumns: [...new Set(first.map(c => c.dataset.columnId).filter(Boolean))], rowHeight: Math.round(rows[0]?.getBoundingClientRect().height ?? 0), toolbarHeight: Math.round(q(".gt-toolbar")[0]?.getBoundingClientRect().height ?? 0),
        selected: q("tr[aria-selected=true]").map(r => r.dataset.rowId), names: q("td[data-column-id=name]").map(text), firstRowId: rows[0]?.dataset.rowId ?? null };
    },
    "line-chart": () => ({ svgPaths: q("svg path").length, canvases: q("canvas").length, plots: q('[role="group"][aria-label$="plot area"]').length, empty: q("[role=status]").filter(s => /No data/.test(text(s))).length, rails: ["1V8_IO", "3V3_AUX", "5V0_USB"].filter(r => text(root).includes(r)).length }),
    heatmap: () => ({ marks: q("svg rect, svg path, canvas").length, matrix: q('[role="group"][aria-label$="matrix area"]').length, sampled: /(\d+) of (\d+) cells sampled/.exec(text(root))?.slice(1, 3).map(Number) ?? null }),
  };
  return {
    id, state,
    frames: document.querySelectorAll(".g3af-frame").length,
    geometry: { titlebar: box(".g3af-titlebar")?.[1], activitybar: box(".g3af-activitybar")?.[0], explorer: box(".g3af-explorer")?.[0], inspector: box(".g3af-inspector")?.[0], statusbar: box(".g3af-statusbar")?.[1], tabs: box(".g3af-tabs")?.[1] },
    hooks: { previewId: root?.dataset.componentId ?? null, previewState: root?.dataset.state ?? null, ready: document.documentElement.dataset.atlasReady === "true" },
    text: document.body.innerText,
    status: document.querySelector("[data-bar-item=problems]")?.textContent ?? null,
    specimen: root && probes[id] ? probes[id]() : null,
  };
}
export const collectFacts = (page, id, state) => page.evaluate(collect, { id, state });

/** Rule ids that the facts violate. `expect` encodes what each route state must show in the real package DOM. */
export function violations(facts) {
  const out = new Set();
  const { id, state, specimen: s, geometry: g } = facts;
  for (const [part, px] of Object.entries(GEOMETRY)) if (g[part] !== px) out.add("SPEC-GEO-001");
  if (facts.frames !== 1 || facts.hooks.previewId !== id || facts.hooks.previewState !== state || !facts.hooks.ready) out.add("SPEC-HOOK-001");
  if (PLACEHOLDER.test(facts.text)) out.add("SPEC-PLACEHOLDER-001");
  if (facts.entityZero && (facts.entityZero.status !== "Selected 0" || facts.entityZero.ariaSelected !== "true" || facts.entityZero.selection !== 0)) out.add("SPEC-ID0-001");
  if (facts.entityId && facts.entityId.log && !/"entityId":0\b/.test(facts.entityId.log)) out.add("SPEC-ID0-001");
  if (facts.retention && facts.retention.some(step => step.invalid !== "true")) out.add("SPEC-DRAFT-001");
  if (!s) { out.add("SPEC-DOM-001"); return [...out]; }
  const bad = ok => { if (!ok) out.add("SPEC-DOM-001"); };
  switch (id) {
    case "icon-button": bad(s.buttons >= 3 && s.icons === s.buttons && s.disabled === (state === "disabled" ? s.buttons : 0) && (state !== "focused" || s.focused === "Copy file path")); break;
    case "toggle-button": bad(s.pressed === (state === "on" ? "true" : "false")); break;
    case "split-button": bad(s.expanded === (state === "menu-open" ? "true" : "false") && (state !== "chosen" || /Run without debugging/.test(s.log))); break;
    case "combobox": bad(state === "closed" ? s.expanded === "false" && s.options.length === 0
      : state === "filtered" ? s.expanded === "true" && s.options.length >= 1 && s.options.length < 7
      : state === "empty" ? s.expanded === "true" && s.options.length === 1 && s.options[0].disabled === "true"
      : s.expanded === "false" && /^(JavaScript|JSON)$/.test(s.value)); break;
    case "tooltip": bad(s.described >= 1 && s.tooltips === (state === "focused-visible" ? 1 : 0)); break;
    case "popover": bad(s.dialogs === (state === "open" ? 1 : 0) && (state !== "returned" || s.triggerFocused)); break;
    case "tabs": bad(s.tabs === 3 && s.panel > 0 && s.selected === (state === "second-active" ? 1 : 0) && (state !== "second-focused" || s.focused === 1)); break;
    case "command-palette": bad(state === "open" ? s.dialogs === 1 && s.options === 6 : state === "filtered" ? s.dialogs === 1 && s.options === 1
      : s.dialogs === 0 && s.invokerFocused && (state === "invoked") === /view\.toggleSidebar/.test(s.log)); break;
    case "tree": bad(s.items === (state === "collapsed" ? 2 : 6) && (state === "child-selected" ? s.selected.join() === "0" : s.selected.length === 0)); break;
    case "numeric-field": bad(state === "invalid-draft" ? s.value === "150" && s.invalid === "true" && /Use 0–100/.test(s.error) : s.invalid === null && s.value === (state === "valid" ? "42.5" : "87.5")); break;
    case "hex-address-field": bad(s.inputs === 4 && (state === "invalid-draft" ? s.invalid === "true" && s.ctrl === "0x4G" && s.invalidCount === 1 && /hexadecimal/.test(s.error) : s.invalidCount === 0 && (state !== "committed" || s.ctrl === "0x5A"))); break;
    case "array-field": bad(s.items === { initial: 3, added: 4, removed: 3 }[state] && s.values.length === s.items && (state !== "removed" || !s.values.includes("Luma"))); break;
    case "property-inspector": bad(state === "invalid" ? s.invalid === "true" && s.summary && s.value === "4" : s.invalid === null && !s.summary && s.value === (state === "clean" ? "35" : "50")); break;
    case "data-grid": bad(s.gridcellColumns.length > 1 && s.rowHeight === 32 && s.toolbarHeight === 40 && s.selected.join() === (state === "initial" ? "" : "0,2")
      && (state !== "sorted" || (s.firstRowId === "0" && s.names.join() === [...s.names].sort().join()))); break;
    case "line-chart": bad(s.rails === (state === "empty" ? 0 : 3) && (state === "empty" ? s.empty === 2 && s.plots === 0 : s.svgPaths > 0 && s.canvases >= 1 && s.plots === 2)); break;
    case "heatmap": bad(s.marks > 0 && s.matrix === 1 && s.sampled?.join() === (state === "sparse" ? "16,24" : "24,24")); break;
    default: bad(false);
  }
  return [...out];
}
