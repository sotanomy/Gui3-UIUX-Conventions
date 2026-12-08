// GUI3 v0.7.0 · Actionable Workbench Title Bar (35 CSS px) and Status Bar (22 CSS px).
//
// Bars hold data only: each item names a command id, and `createBarCommandRouter` routes it to the
// handler the host registered. Nothing here touches the DOM, so the same records drive the atlas shell,
// the GOV-COV-001 bars gate and the Node tests. Entity ids compare with ===; a numeric 0 is a real id.

export const TITLE_BAR_HEIGHT = 35;
export const STATUS_BAR_HEIGHT = 22;

/** Every command a bar item may route. `keybinding` uses the Code-OSS spelling. */
export const BAR_COMMANDS = Object.freeze([
  { id: "workbench.action.toggleSidebarVisibility", title: "Toggle Component List", keybinding: "Ctrl+B" },
  { id: "workbench.action.navigateBack", title: "Go Back", keybinding: "Alt+ArrowLeft" },
  { id: "workbench.action.navigateForward", title: "Go Forward", keybinding: "Alt+ArrowRight" },
  { id: "workbench.action.showCommands", title: "Show All Commands", keybinding: "Ctrl+Shift+P" },
  { id: "workbench.action.selectTheme", title: "Next Color Theme", keybinding: "Ctrl+K Ctrl+T" },
  { id: "atlas.focusComponent", title: "Focus Component", keybinding: "Ctrl+1" },
  { id: "atlas.showDraftProblems", title: "Show Draft Problems", keybinding: "Ctrl+Shift+M" },
  { id: "atlas.selectFirstEntity", title: "Select Entity 0", keybinding: "Ctrl+0" },
].map(Object.freeze));

/** Title Bar: leading navigation, centred title, trailing actions. `label` is the accessible name. */
export const TITLE_BAR = Object.freeze({
  id: "titlebar",
  height: TITLE_BAR_HEIGHT,
  token: "--gui3-title-bar-height",
  role: "toolbar",
  label: "Title bar",
  items: Object.freeze([
    { id: "toggle-nav", command: "workbench.action.toggleSidebarVisibility", label: "Toggle component list", text: "☰", group: "leading", pressed: true },
    { id: "back", command: "workbench.action.navigateBack", label: "Go back", text: "←", group: "leading" },
    { id: "forward", command: "workbench.action.navigateForward", label: "Go forward", text: "→", group: "leading" },
    { id: "palette", command: "workbench.action.showCommands", label: "Show all commands", text: "Commands", group: "center", popup: "dialog" },
    { id: "theme", command: "workbench.action.selectTheme", label: "Next color theme", text: "Theme", group: "trailing" },
  ].map(Object.freeze)),
});

/** Status Bar: `text(state)` items render live host state; `command` items are buttons. */
export const STATUS_BAR = Object.freeze({
  id: "statusbar",
  height: STATUS_BAR_HEIGHT,
  token: "--gui3-status-bar-height",
  role: "toolbar",
  label: "Status bar",
  items: Object.freeze([
    { id: "route", command: "atlas.focusComponent", label: "Focus component", group: "leading" },
    { id: "selection", command: "atlas.selectFirstEntity", label: "Selected entity", group: "leading" },
    { id: "problems", command: "atlas.showDraftProblems", label: "Draft problems", group: "trailing" },
    { id: "theme", command: "workbench.action.selectTheme", label: "Color theme", group: "trailing" },
  ].map(Object.freeze)),
});

export const BARS = Object.freeze([TITLE_BAR, STATUS_BAR]);

const THEME_NAMES = Object.freeze({ light: "GitHub Light Default", dark: "One Dark Pro", "hc-light": "High Contrast Light", "hc-dark": "High Contrast Dark" });

/** Visible status-bar text for a host state. `selection` may be the number 0, which is a real selection. */
export function statusText(item, state) {
  switch (item.id) {
    case "route": return state.component === null || state.component === undefined ? "Atlas home" : `${state.component} · ${state.state}`;
    case "selection": return state.selection === null || state.selection === undefined ? "No selection" : `Selected ${String(state.selection)}`;
    case "problems": return `Draft problems ${Number(state.problems ?? 0)}`;
    case "theme": return THEME_NAMES[state.theme] ?? String(state.theme);
    default: return item.label;
  }
}

export function themeName(theme) {
  return THEME_NAMES[theme] ?? String(theme);
}

/**
 * Routes bar commands to host handlers. `execute` returns true when a handler ran. The router keeps an
 * ordered log of `{command, source, at}` so hosts and tests can prove which item ran which command.
 */
export function createBarCommandRouter({ commands = BAR_COMMANDS, handlers = {} } = {}) {
  const known = new Map(commands.map(command => [command.id, command]));
  const table = new Map();
  const log = [];
  const router = {
    register(id, handler) {
      if (!known.has(id)) throw new Error(`unknown bar command ${id}`);
      if (typeof handler !== "function") throw new TypeError(`handler for ${id} is not a function`);
      table.set(id, handler);
      return () => table.delete(id);
    },
    has: id => table.has(id),
    execute(id, context = {}) {
      const handler = table.get(id);
      if (!handler) return false;
      log.push({ command: id, source: context.source ?? "api", at: log.length });
      handler(context);
      return true;
    },
    keybindings: () => commands.filter(command => command.keybinding).map(command => ({ command: command.id, key: command.keybinding })),
    log: () => log.slice(),
    commands: () => commands.slice(),
  };
  for (const [id, handler] of Object.entries(handlers)) router.register(id, handler);
  return router;
}

/** Match a KeyboardEvent-like object to a single-chord keybinding ("Ctrl+Shift+P"). */
export function matchKeybinding(event, commands = BAR_COMMANDS) {
  for (const command of commands) {
    const chord = command.keybinding;
    if (!chord || chord.includes(" ")) continue;
    const parts = chord.split("+");
    const key = parts.pop();
    const want = { ctrl: parts.includes("Ctrl"), shift: parts.includes("Shift"), alt: parts.includes("Alt"), meta: parts.includes("Meta") };
    const same = Boolean(event.ctrlKey) === want.ctrl && Boolean(event.shiftKey) === want.shift && Boolean(event.altKey) === want.alt && Boolean(event.metaKey) === want.meta;
    if (same && String(event.key).toLowerCase() === key.toLowerCase()) return command.id;
  }
  return null;
}

/**
 * Structural checks shared by the GOV-COV-001 bars gate and the tests. Returns `{rule, message}` items.
 *   BAR-GEO-001  title bar 35 px and status bar 22 px, bound to their tokens
 *   BAR-CMD-001  every item routes a known command and every command id is unique
 *   BAR-A11Y-001 every bar and item has a nonblank accessible name; item ids are unique per bar
 *   BAR-KEY-001  keybindings are unique
 *   BAR-ID0-001  the selection text renders entity 0 as a selection, never as "No selection"
 */
export function barViolations({ bars = BARS, commands = BAR_COMMANDS, contract = null } = {}) {
  const out = [];
  const add = (rule, message) => out.push({ rule, message });
  const expected = { titlebar: [TITLE_BAR_HEIGHT, "--gui3-title-bar-height"], statusbar: [STATUS_BAR_HEIGHT, "--gui3-status-bar-height"] };
  const ids = new Set();
  for (const command of commands) {
    if (ids.has(command.id)) add("BAR-CMD-001", `duplicate command ${command.id}`);
    ids.add(command.id);
  }
  const keys = new Map();
  for (const command of commands) {
    if (!command.keybinding) continue;
    if (keys.has(command.keybinding)) add("BAR-KEY-001", `${command.keybinding} is bound to ${keys.get(command.keybinding)} and ${command.id}`);
    keys.set(command.keybinding, command.id);
  }
  for (const bar of bars) {
    const [height, token] = expected[bar.id] ?? [];
    if (bar.height !== height || bar.token !== token) add("BAR-GEO-001", `${bar.id} is ${bar.height}px via ${bar.token}; expected ${height}px via ${token}`);
    if (contract) {
      const spec = contract.bars?.find(item => item.id === bar.id);
      if (!spec) add("BAR-GEO-001", `${bar.id} is missing from the contract`);
      else if (spec.height !== bar.height) add("BAR-GEO-001", `${bar.id} contract height ${spec.height} differs from ${bar.height}`);
    }
    if (!String(bar.label ?? "").trim()) add("BAR-A11Y-001", `${bar.id} has no accessible name`);
    const itemIds = new Set();
    for (const item of bar.items) {
      if (itemIds.has(item.id)) add("BAR-A11Y-001", `${bar.id}/${item.id} is duplicated`);
      itemIds.add(item.id);
      if (!String(item.label ?? "").trim()) add("BAR-A11Y-001", `${bar.id}/${item.id} has no accessible name`);
      if (!ids.has(item.command)) add("BAR-CMD-001", `${bar.id}/${item.id} routes unknown command ${item.command}`);
    }
  }
  const status = bars.find(bar => bar.id === "statusbar");
  const selection = status?.items.find(item => item.id === "selection");
  const render = status?.statusText ?? statusText;
  if (!selection) add("BAR-ID0-001", "the status bar has no selection item");
  else if (render(selection, { selection: 0 }) !== "Selected 0") add("BAR-ID0-001", `entity 0 renders as "${render(selection, { selection: 0 })}"`);
  return out;
}
