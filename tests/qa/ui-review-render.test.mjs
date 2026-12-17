// The rendered checks of the UI review (tools/conventions/ui-review.mjs --render) in real Chromium.
//   npm run verify:ui-review      (needs npm ci and npx playwright install chromium)
import assert from "node:assert/strict";
import { existsSync, mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { test } from "node:test";
import { example, loadTokens } from "../../tools/conventions/gui3-conventions.mjs";
import { reviewRender } from "../../tools/conventions/ui-review.mjs";

const dir = mkdtempSync(join(tmpdir(), "ui-review-render-"));
const geometry = ["render-control-height", "render-row-height", "render-toolbar", "render-font-size", "render-heading", "render-page-scroll", "render-full-width-button", "render-card", "render-shadow", "render-pill"];

test("the dense example table measures true to its roles", async () => {
  const file = join(dir, "table.html");
  writeFileSync(file, example("table", { density: "dense", theme: "light" }));
  const { findings, screenshots, meta } = await reviewRender(file, { widths: [960, 320], shots: dir });
  assert.equal(meta.density, "dense");
  assert.equal(meta.expect.control, 24);
  assert.equal(meta.expect.row, 24);
  assert.equal(screenshots.length, 2);
  for (const s of screenshots) assert.ok(existsSync(s), s);
  const geometryFindings = findings.filter((f) => geometry.includes(f.rule) && f.where.startsWith("960"));
  assert.deepEqual(geometryFindings, [], JSON.stringify(geometryFindings, null, 2));
  assert.ok(!findings.some((f) => f.rule === "render-focus"), "every Tab stop shows a ring");
});

test("a web-styled page is caught in the browser", async () => {
  const { css } = loadTokens();
  const file = join(dir, "web.html");
  writeFileSync(file, `<!doctype html><html><head><style>${css}</style><style>
    body { margin: 0; }
    .wrap { max-width: 600px; margin: 0 auto; }
    h1 { font-size: 28px; font-weight: 700; }
    .card { border: 1px solid var(--gui3-border); border-radius: 12px; padding: 16px; height: 80px; box-shadow: 0 4px 12px var(--gui3-border); margin-bottom: 8px; }
    .go { width: 100%; height: 44px; border-radius: 22px; background: var(--gui3-button-bg); color: var(--gui3-button-fg); border: 0; }
    .wide { width: 1400px; height: 4px; }
    small { font-size: 9px; }
  </style></head><body><div class="gui3-root" data-gui3-density="dense"><div class="wrap">
    <h1>Registers</h1><small>updated now</small>
    <div class="card">A</div><div class="card">B</div><div class="card">C</div>
    <button class="go">Run capture</button><button class="go">Save all</button>
  </div><div class="wide"></div></div></body></html>`);
  const { findings } = await reviewRender(file, { widths: [960, 320], shots: dir });
  const rules = new Set(findings.map((f) => f.rule));
  for (const id of ["render-heading", "render-font-size", "render-weight", "render-card", "render-shadow", "render-full-width-button", "render-accent", "render-centred-column", "render-control-height", "render-page-scroll"]) {
    assert.ok(rules.has(id), `misses ${id}: ${[...rules].join(", ")}`);
  }
  assert.equal(findings.find((f) => f.rule === "render-page-scroll" && f.where.startsWith("320")).severity, "blocker");
});
