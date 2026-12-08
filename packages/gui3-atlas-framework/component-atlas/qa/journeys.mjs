// v0.7.0 · The five interactive DOM journeys, driven through real browser input (Playwright mouse and
// keyboard) against the served atlas shell. Engine-agnostic: the same functions run in Chromium and Firefox,
// from tests/interactive-dom-journeys.test.mjs and from tools/qa/run-two-engine-uiux-and-screenshots.mjs.
// Each journey returns { id, status: "PASS" | "FAIL", checks, failures[] } instead of throwing, so a
// receipt records every verdict.
import { records } from "../shell/registry.mjs";
import { formatRoute, idKey } from "../shell/router.mjs";

export const JOURNEY_IDS = Object.freeze([
  "numeric_id_zero_selection",
  "invalid_draft_retention_across_tabs",
  "keyboard_roving_and_arrow_navigation",
  "escape_dismissal_focus_return",
  "url_hash_reload_and_history_persistence",
]);

// Real @gui3/forms fields: the draft input, its package-rendered error and a value that corrects it.
export const DRAFT_CASES = Object.freeze([
  { component: "numeric-field", control: "decision-threshold", invalid: "180", valid: "87.5", message: /Use 0–100 %/ },
  { component: "hex-address-field", control: "reg-ctrl", invalid: "0xZZ", valid: "0x5A", message: /hexadecimal digits/ },
  { component: "property-inspector", control: "shot-focal-length", invalid: "2", valid: "50", message: /Use 8–1200 mm/ },
]);

// The first state of a route that opens a modal palette is replayed on load; the last state of every record is quiet.
const quiet = record => formatRoute({ component: record.id, state: record.states.at(-1).id });

function recorder(id) {
  const result = { id, status: "PASS", checks: 0, failures: [] };
  const check = (ok, message) => {
    result.checks += 1;
    if (!ok) { result.failures.push(message); result.status = "FAIL"; }
  };
  return { result, check };
}

async function open(page, origin, hash = "") {
  await page.goto(`${origin}/shell/index.html${hash}`);
  await page.locator("html[data-atlas-ready='true']").waitFor();
  await page.waitForFunction(() => !document.querySelector("[data-replay='pending']")); // the specimen finished replaying its state
}

const activeInfo = page => page.evaluate(() => {
  const el = document.activeElement;
  return { tag: el?.tagName ?? null, id: el?.id ?? null, invalid: el?.getAttribute?.("aria-invalid") ?? null, inDialog: Boolean(el?.closest?.("[role=dialog],dialog")), part: el?.dataset?.part ?? null, entity: el?.dataset?.entityId ?? null, tab: el?.dataset?.tab ?? null, bar: el?.dataset?.barItem ?? null, marker: el?.dataset?.journeyMarker ?? null, text: el?.textContent ?? null };
});
const waitTheme = (page, theme) => page.waitForFunction(value => document.body.dataset.theme === value, theme, { timeout: 3000 }).then(() => true, () => false);
const barState = page => page.evaluate(() => window.gui3Atlas.barState());
const statusText = (page, item) => page.locator(`[data-bar="statusbar"] [data-bar-item="${item}"]`).textContent();

async function guarded(fn, check, label) {
  try { await fn(); } catch (error) { check(false, `${label}: ${String(error.message ?? error).split("\n")[0]}`); }
}

/** 1 · Entity 0 is a real selection in every component, by mouse, keyboard and the Ctrl+0 command. */
export async function idZeroSelection(page, origin) {
  const { result, check } = recorder("numeric_id_zero_selection");
  for (const record of records) {
    await guarded(async () => {
      await open(page, origin, quiet(record));
      await page.locator("[data-entity-id='1']").click();
      check((await barState(page)).selection === 1, `${record.id}: click selects entity 1`);
      await page.locator("[data-entity-id='0']").click();
      const state = await barState(page);
      check(state.selection === 0 && typeof state.selection === "number", `${record.id}: entity 0 is the numeric selection, got ${JSON.stringify(state.selection)}`);
      check(await page.locator("[data-entity-id='0']").getAttribute("aria-selected") === "true", `${record.id}: entity 0 aria-selected`);
      check(await page.locator("[data-entity-id='1']").getAttribute("aria-selected") === "false", `${record.id}: entity 1 deselected`);
      check((await statusText(page, "selection")) === "Selected 0", `${record.id}: status bar reads "Selected 0"`);
    }, check, record.id);
  }
  await guarded(async () => {
    // Keyboard: select 2 with Enter, then Ctrl+0 routes atlas.selectFirstEntity back to entity 0.
    await open(page, origin, formatRoute({ component: "data-grid", state: "multiselected" }));
    await page.locator("[data-entity-id='0']").focus();
    await page.keyboard.press("End");
    await page.keyboard.press("Enter");
    check((await barState(page)).selection === 2, "data-grid: Enter selects entity 2");
    await page.keyboard.press("Control+0");
    check((await barState(page)).selection === 0, "data-grid: Ctrl+0 selects entity 0");
    check((await activeInfo(page)).entity === "0", "data-grid: focus moves to entity 0");
    // Selection survives a route change to another state of the same component.
    await page.locator(".atlas-states").getByRole("link", { name: "sorted", exact: true }).click();
    check((await barState(page)).selection === 0, "data-grid: entity 0 stays selected on the sorted state");
  }, check, "data-grid keyboard");
  return result;
}

/** 2 · Invalid drafts survive Live -> React TSX -> Live (mouse and keyboard) and route changes. */
export async function draftRetention(page, origin) {
  const { result, check } = recorder("invalid_draft_retention_across_tabs");
  await open(page, origin, formatRoute({ component: DRAFT_CASES[0].component }));
  let expectedProblems = 0;
  for (const item of DRAFT_CASES) {
    await guarded(async () => {
      const record = records.find(entry => idKey(entry.id) === item.component);
      await page.evaluate(hash => { window.location.hash = hash; }, formatRoute({ component: record.id, state: record.states[1].id }));
      await page.locator(`section[data-component='${item.component}'][data-state='${idKey(record.states[1].id)}']`).waitFor();
      const draft = page.locator(`#${item.control}`);
      const messageBox = page.locator(`#${item.control}-error`);
      await draft.fill(item.invalid);
      expectedProblems += 1;
      check(await draft.getAttribute("aria-invalid") === "true", `${item.component}: invalid draft sets aria-invalid`);
      const message = await messageBox.textContent();
      check(item.message.test(message), `${item.component}: message "${message}"`);
      // Mouse: React TSX then Live preview.
      await page.getByRole("tab", { name: "React TSX" }).click();
      check(await page.locator(`#${item.control}`).count() === 0, `${item.component}: draft input leaves the DOM on React TSX`);
      check(await page.locator("#atlas-panel-tsx").isVisible(), `${item.component}: React TSX panel visible`);
      await page.getByRole("tab", { name: "Live preview" }).click();
      check(await draft.inputValue() === item.invalid, `${item.component}: draft text retained after mouse tab switch`);
      check(await draft.getAttribute("aria-invalid") === "true", `${item.component}: aria-invalid retained`);
      check((await messageBox.textContent()) === message, `${item.component}: message retained`);
      // Keyboard: ArrowRight + Enter to React TSX, ArrowLeft + Space back to Live preview.
      await page.getByRole("tab", { name: "Live preview" }).focus();
      await page.keyboard.press("ArrowRight");
      await page.keyboard.press("Enter");
      check(await page.getByRole("tab", { name: "React TSX" }).getAttribute("aria-selected") === "true", `${item.component}: keyboard activates React TSX`);
      await page.keyboard.press("ArrowLeft");
      await page.keyboard.press(" ");
      check(await draft.inputValue() === item.invalid, `${item.component}: draft retained after keyboard tab switch`);
      // Another state of the same component (it does not touch the draft), then back.
      await page.locator(".atlas-states").getByRole("link", { name: String(record.states[0].id), exact: true }).click();
      await page.locator(`section[data-state='${idKey(record.states[0].id)}']`).waitFor();
      check(await draft.inputValue() === item.invalid, `${item.component}: draft retained across state navigation`);
      await page.goBack();
      await page.locator(`section[data-state='${idKey(record.states[1].id)}']`).waitFor();
      check(await draft.getAttribute("aria-invalid") === "true", `${item.component}: aria-invalid retained after Back`);
      check((await statusText(page, "problems")) === `Draft problems ${expectedProblems}`, `${item.component}: status bar counts ${expectedProblems} draft problems`);
    }, check, item.component);
  }
  await guarded(async () => {
    // Correcting a draft clears its problem; Ctrl+Shift+M focuses the first remaining invalid draft.
    const last = DRAFT_CASES[DRAFT_CASES.length - 1];
    const field = page.locator(`#${last.control}`);
    await page.evaluate(hash => { window.location.hash = hash; }, formatRoute({ component: last.component, state: "invalid" }));
    await field.fill(last.valid);
    check(await field.getAttribute("aria-invalid") !== "true", `${last.component}: correction clears aria-invalid (the package omits the attribute when valid)`);
    check((await statusText(page, "problems")) === `Draft problems ${DRAFT_CASES.length - 1}`, "status bar decrements draft problems");
    await page.evaluate(hash => { window.location.hash = hash; }, formatRoute({ component: DRAFT_CASES[0].component }));
    await page.locator(`section[data-component='${DRAFT_CASES[0].component}']`).waitFor();
    await page.keyboard.press("Control+Shift+M");
    const info = await activeInfo(page);
    check(info.id === DRAFT_CASES[0].control && info.invalid === "true", "Ctrl+Shift+M focuses the invalid draft");
  }, check, "draft problems command");
  return result;
}

async function tabTo(page, predicate, limit = 60) {
  for (let i = 0; i < limit; i += 1) {
    await page.keyboard.press("Tab");
    if (predicate(await activeInfo(page))) return true;
  }
  return false;
}

/** 3 · Tab order, toolbar roving (Arrow/Home/End), listbox arrows, Live/TSX tab arrows. */
export async function keyboardNavigation(page, origin) {
  const { result, check } = recorder("keyboard_roving_and_arrow_navigation");
  await guarded(async () => {
    await open(page, origin, formatRoute({ component: "tree" }));
    await page.locator("body").focus();
    check(await tabTo(page, info => info.part === null && info.tag === "A", 2), "Tab reaches the skip link first");
    check(await tabTo(page, info => info.bar === "toggle-nav", 2), "Tab reaches the Title Bar");
    await page.keyboard.press("ArrowRight");
    check((await activeInfo(page)).bar === "back", "ArrowRight moves to Go back");
    await page.keyboard.press("End");
    check((await activeInfo(page)).bar === "theme", "End moves to the last Title Bar item");
    await page.keyboard.press("Home");
    check((await activeInfo(page)).bar === "toggle-nav", "Home returns to the first Title Bar item");
    await page.keyboard.press("ArrowLeft");
    check((await activeInfo(page)).bar === "theme", "ArrowLeft wraps to the last item");
    await page.keyboard.press("Tab");
    check(await page.evaluate(() => !document.activeElement.closest("[data-bar='titlebar']")), "the Title Bar is one tab stop; Tab leaves it");
    // Enter on a Title Bar item routes its command (toggle the component list).
    await page.locator("[data-bar-item='toggle-nav']").focus();
    await page.keyboard.press("Enter");
    check(await page.locator(".g3af-explorer").isHidden(), "Enter on Toggle component list hides the list");
    check(await page.locator("[data-bar-item='toggle-nav']").getAttribute("aria-pressed") === "false", "toggle reports aria-pressed=false");
    await page.keyboard.press(" ");
    check(await page.locator(".g3af-explorer").isVisible(), "Space shows the list again");
    // Status Bar roving.
    await page.locator("[data-bar='statusbar'] [data-bar-item='route']").focus();
    await page.keyboard.press("ArrowRight");
    check((await activeInfo(page)).bar === "selection", "Status Bar ArrowRight");
    await page.keyboard.press("End");
    check((await activeInfo(page)).bar === "theme", "Status Bar End");
  }, check, "bars");
  for (const record of records) {
    await guarded(async () => {
      await open(page, origin, quiet(record));
      await page.locator("[data-entity-id='0']").focus();
      await page.keyboard.press("ArrowDown");
      check((await activeInfo(page)).entity === "1", `${record.id}: ArrowDown`);
      await page.keyboard.press("End");
      check((await activeInfo(page)).entity === "2", `${record.id}: End`);
      await page.keyboard.press("ArrowDown");
      check((await activeInfo(page)).entity === "2", `${record.id}: ArrowDown stops at the last entity`);
      await page.keyboard.press("Home");
      check((await activeInfo(page)).entity === "0", `${record.id}: Home`);
      await page.keyboard.press("ArrowUp");
      check((await activeInfo(page)).entity === "0", `${record.id}: ArrowUp stops at entity 0`);
      await page.keyboard.press("ArrowDown");
      await page.keyboard.press(" ");
      check((await barState(page)).selection === 1, `${record.id}: Space selects entity 1`);
      await page.getByRole("tab", { name: "Live preview" }).focus();
      await page.keyboard.press("ArrowRight");
      const info = await activeInfo(page);
      check(info.tab === "tsx", `${record.id}: ArrowRight moves to React TSX`);
      check(await page.getByRole("tab", { name: "Live preview" }).getAttribute("aria-selected") === "true", `${record.id}: manual activation keeps Live preview selected`);
    }, check, record.id);
  }
  return result;
}

/** 4 · Escape closes the real Popover and the Ctrl+K Command Palette; focus returns to the exact opener. */
export async function escapeFocusReturn(page, origin) {
  const { result, check } = recorder("escape_dismissal_focus_return");
  for (const record of records) {
    await guarded(async () => {
      await open(page, origin, quiet(record));
      const trigger = page.locator("button[aria-haspopup='dialog'][aria-label='Show details']");
      const surface = page.getByRole("dialog", { name: `${record.title} details` });
      await trigger.evaluate(el => { el.dataset.journeyMarker = "opener"; });
      await trigger.click();
      check(await surface.isVisible(), `${record.id}: popover opens`);
      check((await activeInfo(page)).inDialog, `${record.id}: focus moves into the popover`);
      check(await trigger.getAttribute("aria-expanded") === "true", `${record.id}: aria-expanded=true`);
      await page.keyboard.press("Escape");
      check(await surface.count() === 0 || await surface.isHidden(), `${record.id}: Escape closes the popover`);
      check((await activeInfo(page)).marker === "opener", `${record.id}: focus returns to the exact trigger`);
      check(await trigger.getAttribute("aria-expanded") === "false", `${record.id}: aria-expanded=false`);
    }, check, record.id);
  }
  await guarded(async () => {
    await open(page, origin, formatRoute({ component: "tree", state: "expanded" }));
    const palette = page.getByRole("dialog", { name: "Command Palette" });
    const opener = page.locator("[data-bar-item='palette']");
    await opener.focus();
    await page.keyboard.press("Enter");
    check(await palette.isVisible(), "Title Bar Commands opens the palette");
    check((await activeInfo(page)).tag === "INPUT" && (await activeInfo(page)).inDialog, "focus moves to the palette input");
    await page.keyboard.press("Escape");
    check(await palette.count() === 0, "Escape closes the palette");
    check((await activeInfo(page)).bar === "palette", "focus returns to the Commands button");
    // Ctrl+K from a list entity returns focus to that same entity (entity 0 included).
    for (const id of ["1", "0"]) {
      await page.locator(`[data-entity-id='${id}']`).focus();
      await page.keyboard.press("Control+k");
      check(await palette.isVisible(), `Ctrl+K opens the palette from entity ${id}`);
      await page.keyboard.press("Escape");
      check((await activeInfo(page)).entity === id, `focus returns to entity ${id}`);
    }
    // Running a command from the palette: type, Enter, and the command routes.
    await page.locator("[data-entity-id='2']").focus();
    await page.keyboard.press("Control+Shift+P");
    await page.keyboard.type("entity 0");
    await page.keyboard.press("Enter");
    check((await barState(page)).selection === 0, "palette 'Select Entity 0' routes atlas.selectFirstEntity");
    check((await page.evaluate(() => window.gui3Atlas.commands.log().at(-1))).source === "palette", "the command log names the palette as the source");
  }, check, "command palette");
  return result;
}

/** 5 · All 50 state routes render; reload, Back/Forward (browser and Title Bar) and theme restore them. */
export async function hashReloadHistory(page, origin) {
  const { result, check } = recorder("url_hash_reload_and_history_persistence");
  await open(page, origin);
  let states = 0;
  for (const record of records) {
    for (const state of record.states) {
      await guarded(async () => {
        await page.evaluate(hash => { window.location.hash = hash; }, formatRoute({ component: record.id, state: state.id }));
        const section = page.locator("section.atlas-component");
        await page.locator(`section[data-component='${idKey(record.id)}'][data-state='${idKey(state.id)}']`).waitFor();
        check(await section.getAttribute("data-state") === idKey(state.id), `${record.id}/${state.id}: renders`);
        check((await statusText(page, "route")) === `${idKey(record.id)} · ${idKey(state.id)}`, `${record.id}/${state.id}: status bar route`);
        states += 1;
      }, check, `${record.id}/${state.id}`);
    }
  }
  check(states === 50, `rendered ${states} of 50 state routes`);
  await guarded(async () => {
    const grid = records.find(record => record.exportName === "DataGrid");
    await open(page, origin, formatRoute({ component: grid.id, state: "multiselected", theme: "hc-dark" }));
    await page.reload();
    await page.locator("html[data-atlas-ready='true']").waitFor();
    check(await page.locator("section.atlas-component").getAttribute("data-state") === "multiselected", "reload restores the state route");
    check(await page.evaluate(() => document.body.dataset.theme) === "hc-dark", "reload restores the theme");
    await page.locator(".atlas-states").getByRole("link", { name: "sorted", exact: true }).click();
    await page.locator("section[data-state='sorted']").waitFor();
    await page.goBack();
    await page.locator("section[data-state='multiselected']").waitFor();
    check(true, "browser Back restores multiselected");
    await page.goForward();
    await page.locator("section[data-state='sorted']").waitFor();
    check(true, "browser Forward restores sorted");
    await page.locator("[data-bar-item='back']").click();
    await page.locator("section[data-state='multiselected']").waitFor();
    check(true, "Title Bar Go back restores multiselected");
    await page.locator("[data-bar-item='forward']").click();
    await page.locator("section[data-state='sorted']").waitFor();
    check(true, "Title Bar Go forward restores sorted");
    await page.locator("[data-bar='titlebar'] [data-bar-item='theme']").click();
    check(await waitTheme(page, "light"), "Next color theme cycles hc-dark -> light and pushes a route");
    await page.goBack();
    await page.locator("section[data-state='sorted']").waitFor();
    check(await waitTheme(page, "hc-dark"), "Back restores the previous theme");
    await page.evaluate(() => { window.location.hash = "#component=no-such&state=0"; });
    check(await page.locator("[data-status='not-found']").isVisible(), "an unknown route reports not found");
  }, check, "history");
  return result;
}

export const JOURNEYS = Object.freeze({
  numeric_id_zero_selection: idZeroSelection,
  invalid_draft_retention_across_tabs: draftRetention,
  keyboard_roving_and_arrow_navigation: keyboardNavigation,
  escape_dismissal_focus_return: escapeFocusReturn,
  url_hash_reload_and_history_persistence: hashReloadHistory,
});

/** Run all five journeys in fresh pages of one browser context; external requests are aborted and counted. */
export async function runJourneys(context, origin) {
  const external = [];
  const errors = [];
  await context.route("**/*", route => {
    const url = new URL(route.request().url());
    if (url.protocol === "data:" || url.protocol === "blob:" || url.hostname === "127.0.0.1") return route.continue();
    external.push(url.href);
    return route.abort();
  });
  const results = [];
  for (const id of JOURNEY_IDS) {
    const page = await context.newPage();
    page.setDefaultTimeout(5000);
    page.on("pageerror", error => errors.push(`${id}: ${error.message}`));
    results.push(await JOURNEYS[id](page, origin));
    await page.close();
  }
  return { journeys: results, external, errors };
}
