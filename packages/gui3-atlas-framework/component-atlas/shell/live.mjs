// v0.7.0 · Interactive Live preview for each Component Atlas specimen.
//
// The Live tab is a DOM model of the specimen contract (Code-OSS keyboard and focus behavior on the specimen's
// entities 0, 1 and 2), and the TSX tab shows the copyable usage. Session state (selected entity, drafts, active
// tab) lives in `session`, outside the DOM, so a Live -> TSX -> Live switch or a route change re-renders without
// losing an invalid draft. Entity ids are numbers; 0 is a real id and is never tested by truthiness.
import { idKey } from "./router.mjs";

const FIELDS = Object.freeze({
  "numeric-field": { label: "Gain (dB)", initial: "-6", hint: "-60 to 12 dB", validate: numeric({ min: -60, max: 12, unit: "dB" }) },
  "hex-address-field": { label: "Base address", initial: "0x4000_0000", hint: "32-bit, 0x prefix", validate: hexAddress },
  "array-field": { label: "Channel ids", initial: "0, 1, 2", hint: "comma-separated integers 0 to 15", validate: integerList(0, 15) },
  "property-inspector": { label: "Sample rate (Hz)", initial: "48000", hint: "8000 to 192000 Hz", validate: numeric({ min: 8000, max: 192000, unit: "Hz", integer: true }) },
});

const NOUNS = Object.freeze({ tree: "Node", "data-grid": "Row", "line-chart": "Series", heatmap: "Cell", tabs: "Tab", combobox: "Option", "command-palette": "Command", "array-field": "Item" });

export const DRAFT_COMPONENTS = Object.freeze(Object.keys(FIELDS));
export const ENTITY_IDS = Object.freeze([0, 1, 2]);

function numeric({ min, max, unit, integer = false }) {
  return raw => {
    const text = raw.trim();
    if (!text) return `Enter a value in ${unit}.`;
    if (!(integer ? /^[+-]?\d+$/ : /^[+-]?(?:\d+\.?\d*|\.\d+)$/).test(text)) return integer ? `Enter a whole number of ${unit}.` : `Enter a valid number in ${unit}.`;
    const value = Number(text);
    if (value < min || value > max) return `Use ${min}–${max} ${unit}.`;
    return null;
  };
}

function hexAddress(raw) {
  const text = raw.trim();
  if (!/^0[xX]/.test(text)) return "Prefix the address with 0x (for example 0x4000_0000).";
  const body = text.slice(2).replaceAll("_", "");
  if (!body || !/^[0-9a-fA-F]+$/.test(body)) return "Use hexadecimal digits 0–9 and A–F.";
  if (BigInt("0x" + body) > 0xFFFFFFFFn) return "The address exceeds the 32-bit range (max 0xFFFFFFFF).";
  return null;
}

function integerList(min, max) {
  return raw => {
    const parts = raw.split(",").map(part => part.trim());
    if (parts.some(part => !/^\d+$/.test(part))) return "Separate whole numbers with commas.";
    if (parts.some(part => Number(part) < min || Number(part) > max)) return `Use ids ${min} to ${max}.`;
    return null;
  };
}

export function createSession() {
  return { tab: "live", drafts: new Map(), selection: new Map(), active: new Map(), popover: null };
}

/** Number of retained drafts that currently fail validation. */
export function draftProblems(session) {
  let count = 0;
  for (const draft of session.drafts.values()) if (draft.message !== null) count += 1;
  return count;
}

export function draftFor(session, componentId) {
  const key = idKey(componentId);
  const field = FIELDS[key];
  if (!field) return null;
  if (!session.drafts.has(key)) session.drafts.set(key, { raw: field.initial, message: null });
  return session.drafts.get(key);
}

function element(document, tag, attributes = {}, ...children) {
  const node = document.createElement(tag);
  for (const [name, value] of Object.entries(attributes)) if (value !== null && value !== undefined) node.setAttribute(name, value);
  for (const child of children) node.append(child);
  return node;
}

/** The Live/TSX tab pair. Manual activation: arrows move focus, Enter/Space/click select. */
function renderTabs(document, session, onChange) {
  const list = element(document, "div", { role: "tablist", "aria-label": "Preview", class: "atlas-tabs" });
  const tabs = ["live", "tsx"].map(id => {
    const tab = element(document, "button", {
      type: "button", role: "tab", id: `atlas-tab-${id}`, "aria-controls": `atlas-panel-${id}`,
      "aria-selected": String(session.tab === id), tabindex: session.tab === id ? "0" : "-1", "data-tab": id,
    }, id === "live" ? "Live" : "TSX");
    tab.addEventListener("click", () => onChange(id));
    return tab;
  });
  list.addEventListener("keydown", event => {
    const at = tabs.indexOf(event.target);
    if (at < 0) return;
    if (event.key === "Enter" || event.key === " ") { event.preventDefault(); onChange(event.target.dataset.tab); return; }
    const next = { ArrowRight: at + 1, ArrowLeft: at - 1, Home: 0, End: tabs.length - 1 }[event.key];
    if (next === undefined) return;
    event.preventDefault();
    const target = tabs[(next + tabs.length) % tabs.length];
    for (const tab of tabs) tab.tabIndex = tab === target ? 0 : -1;
    target.focus();
  });
  list.append(...tabs);
  return list;
}

/** A single-select listbox over entities 0, 1, 2 with roving focus (ArrowUp/Down, Home, End, Enter, Space). */
function renderEntities(document, session, component, onSelect) {
  const key = idKey(component.id);
  const noun = NOUNS[key] ?? "Item";
  const selected = session.selection.has(key) ? session.selection.get(key) : null;
  const active = session.active.has(key) ? session.active.get(key) : (selected ?? ENTITY_IDS[0]);
  const list = element(document, "ul", { role: "listbox", "aria-label": `${component.title} entities`, class: "atlas-entities", "data-part": "entities" });
  const options = ENTITY_IDS.map(id => {
    const option = element(document, "li", {
      role: "option", id: `atlas-entity-${key}-${id}`, "data-entity-id": String(id),
      "aria-selected": String(selected === id), tabindex: active === id ? "0" : "-1",
    }, `${noun} ${id}`);
    option.addEventListener("click", () => onSelect(id, option));
    return option;
  });
  list.addEventListener("keydown", event => {
    const at = options.indexOf(event.target);
    if (at < 0) return;
    if (event.key === "Enter" || event.key === " ") { event.preventDefault(); onSelect(ENTITY_IDS[at], event.target); return; }
    const next = { ArrowDown: Math.min(at + 1, options.length - 1), ArrowUp: Math.max(at - 1, 0), Home: 0, End: options.length - 1 }[event.key];
    if (next === undefined) return;
    event.preventDefault();
    for (const option of options) option.tabIndex = option === options[next] ? 0 : -1;
    session.active.set(key, ENTITY_IDS[next]);
    options[next].focus();
  });
  list.append(...options);
  return list;
}

function renderDraft(document, session, component, onDraft) {
  const key = idKey(component.id);
  const field = FIELDS[key];
  const draft = draftFor(session, key);
  const input = element(document, "input", {
    type: "text", id: `atlas-draft-${key}`, class: "atlas-draft", "data-part": "draft", spellcheck: "false", autocomplete: "off",
    "aria-describedby": `atlas-draft-${key}-hint atlas-draft-${key}-message`, "aria-invalid": String(draft.message !== null),
  });
  input.value = draft.raw;
  const message = element(document, "p", { id: `atlas-draft-${key}-message`, class: "atlas-draft-message", "data-part": "draft-message", role: "alert" });
  message.textContent = draft.message ?? "";
  message.hidden = draft.message === null;
  input.addEventListener("input", () => {
    draft.raw = input.value;
    draft.message = field.validate(input.value);
    input.setAttribute("aria-invalid", String(draft.message !== null));
    message.textContent = draft.message ?? "";
    message.hidden = draft.message === null;
    onDraft();
  });
  return element(document, "div", { class: "atlas-field" },
    element(document, "label", { for: input.id }, field.label),
    input,
    element(document, "p", { id: `atlas-draft-${key}-hint`, class: "atlas-draft-hint" }, field.hint),
    message);
}

/** Non-modal details popover; Escape or Close returns focus to the exact trigger. */
function renderPopover(document, session, component) {
  const key = idKey(component.id);
  const trigger = element(document, "button", { type: "button", class: "atlas-action", "data-part": "popover-trigger", "aria-haspopup": "dialog", "aria-expanded": "false", "aria-controls": `atlas-popover-${key}` }, "Show details");
  const close = element(document, "button", { type: "button", class: "atlas-action", "data-part": "popover-close" }, "Close");
  const surface = element(document, "div", { role: "dialog", id: `atlas-popover-${key}`, "aria-labelledby": `atlas-popover-${key}-title`, class: "atlas-popover", "data-part": "popover" },
    element(document, "h2", { id: `atlas-popover-${key}-title` }, `${component.title} details`),
    element(document, "p", {}, `${component.package} · ${component.exportName}`),
    close);
  surface.hidden = true;
  const open = () => { surface.hidden = false; trigger.setAttribute("aria-expanded", "true"); session.popover = { trigger }; close.focus(); };
  const dismiss = () => { surface.hidden = true; trigger.setAttribute("aria-expanded", "false"); session.popover = null; trigger.focus(); };
  trigger.addEventListener("click", () => (surface.hidden ? open() : dismiss()));
  close.addEventListener("click", dismiss);
  surface.addEventListener("keydown", event => { if (event.key === "Escape") { event.preventDefault(); event.stopPropagation(); dismiss(); } });
  return element(document, "div", { class: "atlas-popover-host" }, trigger, surface);
}

/** Tabs plus the active panel. `hooks.onSelect(id)`, `hooks.onDraft()`, `hooks.onTab(id)` notify the host. */
export function renderPreview(document, session, component, hooks) {
  const key = idKey(component.id);
  const container = element(document, "div", { class: "atlas-preview", "data-preview": key });
  const paint = () => {
    const tabs = renderTabs(document, session, id => { session.tab = id; paint(); hooks.onTab?.(id); container.querySelector(`#atlas-tab-${id}`).focus(); });
    const live = element(document, "div", { role: "tabpanel", id: "atlas-panel-live", "aria-labelledby": "atlas-tab-live", class: "atlas-panel", "data-panel": "live" });
    const tsx = element(document, "div", { role: "tabpanel", id: "atlas-panel-tsx", "aria-labelledby": "atlas-tab-tsx", class: "atlas-panel", "data-panel": "tsx", tabindex: "0" },
      element(document, "pre", { class: "atlas-tsx" }, element(document, "code", {}, component.tsx)));
    if (session.tab === "live") {
      const select = (id, target) => {
        session.selection.set(key, id);
        session.active.set(key, id);
        paint();
        hooks.onSelect?.(id);
        container.querySelector(`[data-entity-id="${id}"]`)?.focus();
        void target;
      };
      live.append(renderEntities(document, session, component, select));
      if (FIELDS[key]) live.append(renderDraft(document, session, component, () => hooks.onDraft?.()));
      live.append(renderPopover(document, session, component));
      tsx.hidden = true;
    } else {
      live.hidden = true;
    }
    container.replaceChildren(tabs, live, tsx);
  };
  paint();
  return container;
}
