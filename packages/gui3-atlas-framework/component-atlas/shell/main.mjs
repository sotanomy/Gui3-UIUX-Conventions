// Browser entry: `index.html?registry=stub` loads the three stub components; any other value loads
// the integrated Workbench and Engineering records.
import { createRouter } from "./router.mjs";
import { renderResult } from "./render.mjs";

const which = new URLSearchParams(window.location.search).get("registry") === "stub" ? "./stub-registry.mjs" : "./registry.mjs";
const { records } = await import(which);
const regions = { nav: document.getElementById("atlas-nav"), main: document.getElementById("atlas-main") };
window.gui3Atlas = createRouter({ window, registry: records, render: result => renderResult(document, regions, records, result) });
document.documentElement.dataset.atlasReady = "true";
