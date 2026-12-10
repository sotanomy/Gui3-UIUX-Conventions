import assert from "node:assert/strict";
import { readFileSync, writeFileSync, statSync, copyFileSync } from "node:fs";
import { join } from "node:path";
import { createHash } from "node:crypto";
const dir = "assets/container-catalog-qa";
const read = (f) => JSON.parse(readFileSync(join(dir, f), "utf8"));
const bytes = (p) => ({
  bytes: statSync(p).size,
  sha256: createHash("sha256").update(readFileSync(p)).digest("hex"),
});
const esc = (s) =>
  String(s).replace(
    /[&<>"']/g,
    (c) =>
      ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[
        c
      ],
  );
const reports = ["chromium", "firefox"].map((e) => read(e + ".json"));
const inventory = read("inventory.json");
const history =
  "https://drive.google.com/file/d/1jOum_XfDXpW6m3kbMSfciOSxEjQilM9d/view";
const historyData =
  "https://drive.google.com/file/d/1cNLJi3elylA77lKgn3JKujvd4xYuBB62/view";
const live =
  "https://gui3-ux-core-atlas.duongtu.chatgpt.site/gui3-atlas-framework.html";
for (const r of reports) {
  assert.ok(
    r.checks.length >= 18 &&
      r.checks.every((check) => check.status === "PASS") &&
      r.errors.length === 0 &&
      r.network.length === 0,
    r.engine + " requires a passing run",
  );
  assert.equal(r.accessibility.length, 4);
}
copyFileSync(
  "src/container-workbench/chip-gw-views.json",
  join(dir, "chip-gw-views.json"),
);
const screenshots = reports[0].screens;
const resultFiles = [
  "inventory.json",
  "catalog.json",
  "chip-gw-views.json",
  "chromium.json",
  "firefox.json",
  ...screenshots.map((s) => s.file),
];
const runtime = [
  "gui3-atlas-framework.html",
  "framework-router.js",
  "container-workbench.js",
  "container-workbench.css",
  "gui3-atlas-framework.js",
  "gui3-convention-case.css",
];
const handoff = {
  schema: "gui3.container-catalog-handoff/v1",
  scope: "Atlas Site preview",
  status: "PASS",
  live,
  previousIteratorHistory: { html: history, json: historyData },
  upstream: {
    catalog: inventory.referenceRevision,
    chipGwStandaloneSha256: inventory.referenceHtmlSha256,
  },
  checks: {
    script: {
      status: "PASS",
      authoredStateRenders: inventory.authoredStatesRendered,
      mappedReferenceViews: inventory.chipGwMapped,
    },
    browsers: reports.map((r) => ({
      engine: r.engine,
      version: r.version,
      status: "PASS",
      workflows: r.passed,
      axeScans: r.accessibility.length,
      report: r.engine + ".json",
    })),
    visual: {
      status: "CAPTURED",
      screenshots: screenshots.length,
      comparison: "Portion captures; no pixel-difference baseline asserted.",
    },
  },
  runtime: Object.fromEntries(runtime.map((f) => [f, bytes(join("dist", f))])),
  files: Object.fromEntries(resultFiles.map((f) => [f, bytes(join(dir, f))])),
};
writeFileSync(
  join(dir, "handoff.json"),
  JSON.stringify(handoff, null, 2) + "\n",
);
const rows = reports[0].checks
  .map(
    (r, i) =>
      "<tr><td>" +
      esc(r.label) +
      "</td>" +
      reports
        .map((engine) => "<td>" + esc(engine.checks[i].status) + "</td>")
        .join("") +
      "</tr>",
  )
  .join("");
const figures = screenshots
  .map(
    (s) =>
      '<figure><a href="' +
      esc(s.file) +
      '"><img loading="lazy" alt="' +
      esc(s.caption) +
      '" src="' +
      esc(s.file) +
      '"></a><figcaption>' +
      esc(s.caption) +
      "</figcaption></figure>",
  )
  .join("");
const report =
  '<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>GUI3 container catalog verification</title><style>body{font:15px/1.5 system-ui,Segoe UI,sans-serif;max-width:980px;padding:18px;margin:auto;color:#1f2328;background:white}a{color:#0969da}h1{letter-spacing:-.04em}h2{margin-top:1.5em}table{border-collapse:collapse;width:100%}td,th{text-align:left;border-bottom:1px solid #d0d7de;padding:6px}th{background:#f6f8fa}nav{display:flex;gap:14px;flex-wrap:wrap}section.gallery{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,300px),1fr));gap:12px}figure{margin:0;border:1px solid #d0d7de;padding:8px;border-radius:4px}img{width:100%;height:auto;display:block;margin-bottom:7px}figcaption{font-size:13px}code{overflow-wrap:anywhere}</style><main><a href="../gui3-atlas-framework.html">← Container catalog</a><h1>Container catalog verification</h1><p>' +
  inventory.catalog +
  " catalog entries. Every one of the " +
  inventory.authoredStatesRendered +
  " authored reference states rendered in the script check. All " +
  inventory.chipGwMapped +
  " Chip-GW view IDs resolve to a specimen.</p><p>" +
  reports
    .map(
      (r) =>
        esc(r.engine) +
        " " +
        esc(r.version) +
        " passed " +
        r.passed +
        " offline workflows",
    )
    .join(". ") +
  '. Each engine also ran four automated accessibility scans. Open the JSON reports for scan scope and results.</p><nav><a href="handoff.json">Iterator handoff</a><a href="catalog.json">Container list</a><a href="chip-gw-views.json">View map</a><a href="inventory.json">Script results</a><a href="chromium.json">Chromium results</a><a href="firefox.json">Firefox results</a><a href="' +
  history +
  '">Previous iterator decisions</a></nav><h2 id="portions">Portion screenshots</h2><section class="gallery">' +
  figures +
  "</section><h2>Browser workflows</h2><table><thead><tr><th>Workflow</th><th>Chromium</th><th>Firefox</th></tr></thead><tbody>" +
  rows +
  "</tbody></table><h2>Scope</h2><p>Code-OSS entries model selected workbench surfaces. Interactive GUI3 and ArtCraft studies use local fixture data. The view map groups Chip-GW pages by reusable interaction. Screenshot captures document the tested regions. The reports identify the tested browser builds.</p></main></html>";
writeFileSync(join(dir, "index.html"), report);
