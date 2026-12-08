// Browser entry: `index.html?registry=stub` loads the three stub components; any other value loads
// the integrated Workbench and Engineering records. v0.7.0 adds the actionable Title Bar and Status Bar,
// the command palette and the interactive Live/TSX preview.
import { createRouter, formatRoute, idKey, THEMES } from "./router.mjs";
import { renderResult } from "./render.mjs";
import { createSession, draftProblems } from "./live.mjs";
import { BAR_COMMANDS, createBarCommandRouter, matchKeybinding, renderBars, updateStatusBar } from "../pkg-src/bars/index.mjs";
import { openPalette } from "./palette.mjs";

const which = new URLSearchParams(window.location.search).get("registry") === "stub" ? "./stub-registry.mjs" : "./registry.mjs";
const { records } = await import(which);
const regions = { nav: document.getElementById("atlas-nav"), main: document.getElementById("atlas-main") };
const titleHost = document.getElementById("atlas-titlebar");
const statusHost = document.getElementById("atlas-statusbar");
const session = createSession();
let atlas = null;

function barState() {
  const result = atlas ? atlas.current() : null;
  const ok = result?.status === "ok";
  const component = ok ? idKey(result.component.id) : null;
  return {
    component,
    state: ok ? idKey(result.state.id) : null,
    selection: component !== null && session.selection.has(component) ? session.selection.get(component) : null,
    problems: draftProblems(session),
    theme: result?.route.theme ?? "light",
  };
}
const refreshStatus = () => updateStatusBar(document, statusHost, barState());
const hooks = { onSelect: refreshStatus, onDraft: refreshStatus, onTab: refreshStatus };

const commands = createBarCommandRouter({
  handlers: {
    "workbench.action.toggleSidebarVisibility": ({ trigger }) => {
      regions.nav.hidden = !regions.nav.hidden;
      titleHost.querySelector("[data-bar-item='toggle-nav']")?.setAttribute("aria-pressed", String(!regions.nav.hidden));
      void trigger;
    },
    "workbench.action.navigateBack": () => window.history.back(),
    "workbench.action.navigateForward": () => window.history.forward(),
    "workbench.action.showCommands": ({ trigger }) => openPalette(document, { commands: BAR_COMMANDS, router: commands, opener: trigger ?? document.activeElement }),
    "workbench.action.selectTheme": () => {
      const result = atlas.current();
      const theme = THEMES[(THEMES.indexOf(result.route.theme) + 1) % THEMES.length];
      if (result.status === "ok") atlas.navigate({ component: result.component.id, state: result.state.id, theme });
      else window.location.hash = theme === "light" ? "" : "#theme=" + theme;
    },
    "atlas.focusComponent": () => regions.main.focus(),
    "atlas.showDraftProblems": () => {
      const invalid = regions.main.querySelector("[aria-invalid='true']");
      (invalid ?? regions.main).focus();
    },
    "atlas.selectFirstEntity": () => {
      const result = atlas.current();
      if (result.status !== "ok") return;
      const key = idKey(result.component.id);
      session.selection.set(key, 0);
      session.active.set(key, 0);
      if (session.tab !== "live") session.tab = "live";
      renderResult(document, regions, records, result, { session, hooks });
      regions.main.querySelector("[data-entity-id='0']")?.focus();
      refreshStatus();
    },
  },
});

renderBars(document, { titleHost, statusHost, router: commands, state: barState() });
atlas = createRouter({ window, registry: records, render: result => { renderResult(document, regions, records, result, { session, hooks }); if (atlas) refreshStatus(); } });
refreshStatus();

document.addEventListener("keydown", event => {
  const id = matchKeybinding(event);
  if (id === null) return;
  event.preventDefault();
  commands.execute(id, { source: "keybinding", trigger: document.activeElement });
});

window.gui3Atlas = Object.assign(atlas, { commands, session, formatRoute, barState });
document.documentElement.dataset.atlasReady = "true";
