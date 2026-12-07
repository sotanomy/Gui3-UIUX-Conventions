// Stable `#component=<id>&state=<id>` routing for the GUI3 component atlas.
//
// Route values are strings. A registry id may be a number or a string, so ids are compared as
// `idKey(id) === value`. A numeric id `0` is a real id: presence is tested with
// `URLSearchParams.has` and lookups with `===`, never with truthiness.

export const THEMES = Object.freeze(["light", "dark", "hc-light", "hc-dark"]);

// Body classes that @gui3/tokens maps to each theme profile.
export const THEME_CLASS = Object.freeze({
  light: "vscode-light",
  dark: "vscode-dark",
  "hc-light": "vscode-high-contrast-light",
  "hc-dark": "vscode-high-contrast",
});

export function idKey(id) {
  return typeof id === "number" ? String(id) : id;
}

export function parseRoute(hash) {
  const params = new URLSearchParams(String(hash ?? "").replace(/^#/, ""));
  const requested = params.get("theme");
  const theme = THEMES.includes(requested) ? requested : "light";
  if (params.has("component")) {
    return { kind: "component", component: params.get("component"), state: params.has("state") ? params.get("state") : null, theme };
  }
  // `#container=` and `#case=` belong to the UI Container Atlas and the casebook. They parse here so
  // a shared link never breaks the page; the shell reports where each one is handled.
  if (params.has("container")) return { kind: "container", container: params.get("container"), theme };
  if (params.has("case")) return { kind: "case", case: params.get("case"), state: params.has("state") ? params.get("state") : null, theme };
  return { kind: "home", theme };
}

export function formatRoute({ component, state = null, theme = "light" }) {
  const params = new URLSearchParams();
  params.set("component", idKey(component));
  if (state !== null && state !== undefined) params.set("state", idKey(state));
  if (theme !== "light") params.set("theme", theme);
  return "#" + params.toString();
}

export function resolve(registry, route) {
  if (route.kind !== "component") return { status: route.kind, route };
  const component = registry.find(item => idKey(item.id) === route.component);
  if (component === undefined) return { status: "not-found", missing: "component", route };
  if (route.state === null) return { status: "ok", route, component, state: component.states[0] };
  const state = component.states.find(item => idKey(item.id) === route.state);
  if (state === undefined) return { status: "not-found", missing: "state", route, component };
  return { status: "ok", route, component, state };
}

// Render on load (a reload restores the route) and on every hash change (Back and Forward included).
export function createRouter({ window, registry, render }) {
  const update = () => render(resolve(registry, parseRoute(window.location.hash)));
  window.addEventListener("hashchange", update);
  update();
  return {
    navigate(target) {
      window.location.hash = formatRoute(target);
    },
    current: () => resolve(registry, parseRoute(window.location.hash)),
    dispose: () => window.removeEventListener("hashchange", update),
  };
}

export function validateRegistry(registry) {
  const problems = [];
  const components = new Set();
  for (const item of registry) {
    const key = idKey(item.id);
    if (typeof key !== "string" || key === "") problems.push(`component id ${JSON.stringify(item.id)} is not a string or number`);
    else if (components.has(key)) problems.push(`duplicate component id ${key}`);
    components.add(key);
    const states = new Set();
    for (const state of item.states ?? []) {
      const stateKey = idKey(state.id);
      if (states.has(stateKey)) problems.push(`duplicate state ${key}/${stateKey}`);
      states.add(stateKey);
    }
    if (states.size === 0) problems.push(`component ${key} has no states`);
  }
  return problems;
}
