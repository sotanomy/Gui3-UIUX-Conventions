// GUI3 v0.6.0 · Task E · Component Atlas router over the 16 public-export specimens and their 50 states.
//
// `#component=<id>&state=<id>` routes are reload, Back and Forward safe: the router renders from
// `window.location.hash` on load and on every `hashchange`, and writes routes only through `location.hash`.
// `#container=...` (UI Container Atlas) and `#case=...` (casebook) routes still parse and resolve to their own owners,
// so existing links keep working. Ids are compared with ===; a numeric 0 is a real id.
import { parseRoute, formatRoute, resolve, validateRegistry, idKey, THEMES, THEME_CLASS } from "../../component-atlas/shell/router.mjs";
import { workbenchSpecimens } from "../specimens/workbench/index.mjs";
import { engineeringSpecimens } from "../specimens/engineering/index.mjs";

export { parseRoute, formatRoute, idKey, THEMES, THEME_CLASS };

const PAIRED_ROOTS = {
  latestStandard: "archive/latest-standard/gui3-plans-specs/",
  dev: "archive/dev/",
};

/** Paired `Latest Standard` / `Dev` metadata for a package, as repository-relative directories. */
export function pairedMetadata(packageName) {
  const dir = "gui3-" + packageName.replace(/^@gui3\//, "");
  return { package: packageName, latestStandard: PAIRED_ROOTS.latestStandard + dir + "/", dev: PAIRED_ROOTS.dev + dir + "/" };
}

export const atlasRegistry = Object.freeze([...workbenchSpecimens, ...engineeringSpecimens].map(specimen => Object.freeze({
  ...specimen,
  paired: pairedMetadata(specimen.package),
  routes: specimen.states.map(state => formatRoute({ component: specimen.id, state: state.id })),
})));

export const ATLAS_TOTALS = Object.freeze({
  components: atlasRegistry.length,
  states: atlasRegistry.reduce((n, item) => n + item.states.length, 0),
});

export function resolveAtlasRoute(hash, registry = atlasRegistry) {
  return resolve(registry, parseRoute(hash));
}

export function validateAtlasRegistry(registry = atlasRegistry) {
  return validateRegistry(registry);
}

/**
 * Bind the atlas to a window. `render(result)` receives the resolved route on load and after every hash change
 * (Back and Forward included). `navigate()` pushes a history entry through `location.hash`.
 */
export function createAtlasRouter({ window, render, registry = atlasRegistry }) {
  const update = () => render(resolve(registry, parseRoute(window.location.hash)));
  window.addEventListener("hashchange", update);
  update();
  return {
    navigate(target) { window.location.hash = formatRoute(target); },
    current: () => resolve(registry, parseRoute(window.location.hash)),
    dispose: () => window.removeEventListener("hashchange", update),
  };
}
