// DOM rendering for the atlas shell. Text goes through textContent only; nothing is parsed as HTML.
import { THEME_CLASS, formatRoute, idKey } from "./router.mjs";
import { renderPreview } from "./live.mjs";

function element(document, tag, attributes = {}, ...children) {
  const node = document.createElement(tag);
  for (const [name, value] of Object.entries(attributes)) node.setAttribute(name, value);
  for (const child of children) node.append(child);
  return node;
}

function definition(document, label, value) {
  return [element(document, "dt", {}, label), element(document, "dd", {}, value)];
}

export function applyTheme(document, theme) {
  const body = document.body;
  body.classList.remove(...Object.values(THEME_CLASS));
  body.classList.add("gui3-root", THEME_CLASS[theme]);
  body.dataset.theme = theme;
}

export function renderNav(document, nav, registry, result) {
  const theme = result.route.theme;
  const list = element(document, "ul");
  for (const item of registry) {
    const current = result.status === "ok" && idKey(result.component.id) === idKey(item.id);
    const link = element(document, "a", { href: formatRoute({ component: item.id, theme }) }, item.title);
    if (current) link.setAttribute("aria-current", "page");
    list.append(element(document, "li", {}, link));
  }
  nav.replaceChildren(element(document, "h2", { id: "atlas-nav-title" }, "Components"), list);
}

function renderComponent(document, main, result, live = null) {
  const { component, state, route } = result;
  const states = element(document, "ol", { class: "atlas-states" });
  for (const item of component.states) {
    const link = element(document, "a", { href: formatRoute({ component: component.id, state: item.id, theme: route.theme }) }, String(item.id));
    if (idKey(item.id) === idKey(state.id)) link.setAttribute("aria-current", "step");
    states.append(element(document, "li", {}, link));
  }
  const details = element(document, "dl", { class: "atlas-details" },
    ...definition(document, "Package", component.package),
    ...definition(document, "Export", component.exportName),
    ...definition(document, "Region", component.region),
    ...definition(document, "Selector", state.selector),
    ...definition(document, "Action", state.action),
    ...definition(document, "Expected", state.expected),
    ...definition(document, "Focus", `${state.focusBefore} → ${state.focusAfter}`),
  );
  // With a live session (the browser entry) the TSX usage sits behind the Live/TSX tabs; without one it is inline.
  const usage = live
    ? renderPreview(document, live.session, component, live.hooks)
    : element(document, "pre", { class: "atlas-tsx" }, element(document, "code", {}, component.tsx));
  const section = element(document, "section", {
    class: "atlas-component",
    "data-component": idKey(component.id),
    "data-state": idKey(state.id),
    "aria-labelledby": "atlas-title",
  },
    element(document, "h1", { id: "atlas-title" }, component.title),
    element(document, "p", { class: "atlas-state-line" }, "State ", element(document, "strong", { "data-part": "state-id" }, String(state.id))),
    element(document, "nav", { "aria-label": "States" }, states),
    details,
    usage,
  );
  main.replaceChildren(section);
}

function renderMessage(document, main, status, heading, text) {
  main.replaceChildren(element(document, "section", { class: "atlas-message", "data-status": status, "aria-labelledby": "atlas-title" },
    element(document, "h1", { id: "atlas-title" }, heading),
    element(document, "p", { role: status === "not-found" ? "alert" : "status" }, text),
  ));
}

export function renderResult(document, { nav, main }, registry, result, live = null) {
  applyTheme(document, result.route.theme);
  renderNav(document, nav, registry, result);
  if (result.status === "ok") return renderComponent(document, main, result, live);
  if (result.status === "not-found") {
    const what = result.missing === "component"
      ? `No component has id “${result.route.component}”.`
      : `${result.component.title} has no state “${result.route.state}”.`;
    return renderMessage(document, main, "not-found", "Not found", what + " Choose a component from the list.");
  }
  if (result.status === "container") return renderMessage(document, main, "container", "Container route", `#container=${result.route.container} is handled by the UI Container Atlas.`);
  if (result.status === "case") return renderMessage(document, main, "case", "Case route", `#case=${result.route.case} is handled by the Atlas Framework casebook.`);
  return renderMessage(document, main, "home", "GUI3 component atlas", `${registry.length} components. Choose one from the list.`);
}
