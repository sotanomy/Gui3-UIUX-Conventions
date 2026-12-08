// DOM rendering for the Title Bar and Status Bar. Text goes through textContent only.
// Each bar is a `role="toolbar"` with one tab stop: ArrowLeft/ArrowRight move between items, Home/End jump to
// the ends (WAI-ARIA toolbar pattern). Activating an item routes its command through the host router.
import { TITLE_BAR, STATUS_BAR, statusText } from "./commands.mjs";

function element(document, tag, attributes = {}, ...children) {
  const node = document.createElement(tag);
  for (const [name, value] of Object.entries(attributes)) node.setAttribute(name, value);
  for (const child of children) node.append(child);
  return node;
}

/** One tab stop per toolbar; arrows, Home and End move focus among enabled buttons. */
export function rovingToolbar(toolbar) {
  const items = () => [...toolbar.querySelectorAll("button:not([disabled])")];
  const settle = active => { for (const item of items()) item.tabIndex = item === active ? 0 : -1; };
  settle(items()[0]);
  toolbar.addEventListener("focusin", event => { if (items().includes(event.target)) settle(event.target); });
  toolbar.addEventListener("keydown", event => {
    const list = items();
    const at = list.indexOf(event.target);
    if (at < 0) return;
    const next = { ArrowRight: at + 1, ArrowLeft: at - 1, Home: 0, End: list.length - 1 }[event.key];
    if (next === undefined) return;
    event.preventDefault();
    const target = list[(next + list.length) % list.length];
    settle(target);
    target.focus();
  });
  return { items, settle };
}

function barButton(document, bar, item, router, text) {
  const button = element(document, "button", {
    type: "button",
    class: "atlas-bar-item",
    "data-bar-item": item.id,
    "data-command": item.command,
    "aria-label": item.label,
    title: item.label,
  }, text);
  if (item.popup) button.setAttribute("aria-haspopup", item.popup);
  if (item.pressed !== undefined) button.setAttribute("aria-pressed", String(item.pressed));
  button.addEventListener("click", () => router.execute(item.command, { source: `${bar.id}:${item.id}`, trigger: button }));
  return button;
}

/** Render both bars into `titleHost` and `statusHost`; returns the toolbars. */
export function renderBars(document, { titleHost, statusHost, router, state }) {
  const groups = bar => Object.fromEntries(["leading", "center", "trailing"].map(group => [group, element(document, "div", { class: `atlas-bar-group atlas-bar-${group}` })]));
  const title = element(document, "div", { role: TITLE_BAR.role, "aria-label": TITLE_BAR.label, class: "atlas-titlebar", "data-bar": TITLE_BAR.id });
  const titleGroups = groups(TITLE_BAR);
  for (const item of TITLE_BAR.items) titleGroups[item.group].append(barButton(document, TITLE_BAR, item, router, item.text));
  titleGroups.center.prepend(element(document, "span", { class: "atlas-bar-title", "data-part": "window-title" }, "GUI3 component atlas"));
  title.append(titleGroups.leading, titleGroups.center, titleGroups.trailing);
  titleHost.replaceChildren(title);

  const status = element(document, "div", { role: STATUS_BAR.role, "aria-label": STATUS_BAR.label, class: "atlas-statusbar", "data-bar": STATUS_BAR.id });
  const statusGroups = groups(STATUS_BAR);
  for (const item of STATUS_BAR.items) statusGroups[item.group].append(barButton(document, STATUS_BAR, item, router, statusText(item, state)));
  status.append(statusGroups.leading, statusGroups.trailing);
  statusHost.replaceChildren(status);
  // The visible status text is also announced politely, outside the toolbar.
  const live = element(document, "span", { class: "atlas-visually-hidden", "aria-live": "polite", "data-part": "status-announcer" });
  statusHost.append(live);
  return { title: rovingToolbar(title), status: rovingToolbar(status) };
}

/** Refresh the Status Bar text after a route, selection, draft or theme change. */
export function updateStatusBar(document, statusHost, state) {
  for (const item of STATUS_BAR.items) {
    const button = statusHost.querySelector(`[data-bar-item="${item.id}"]`);
    if (button) {
      const text = statusText(item, state);
      button.textContent = text;
      button.setAttribute("aria-label", `${item.label}: ${text}`);
    }
  }
  const live = statusHost.querySelector("[data-part='status-announcer']");
  if (live) live.textContent = statusText(STATUS_BAR.items.find(item => item.id === "selection"), state);
}
