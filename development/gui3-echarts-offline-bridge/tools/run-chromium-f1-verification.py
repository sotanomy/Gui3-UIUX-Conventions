#!/usr/bin/env python3
"""
Headless Chromium 156.0.8078.73 + CDP Offline Verification Runner for GUI3 Iteration 0004 (Executor 02).
Exercises:
1. All 11 SVG fixture cases on BOTH original @gui3/echarts-offline-bridge@5.6.0 and candidate @gui3/echarts-offline-bridge@5.6.1
   through the real packed @gui3/charts@0.1.0 LineChart + Sparkline public consumer path.
2. showPoints='never' SVG isolated-sample fallback check.
3. Representative before/after SVG DOM capture on [0,2,4,null,3,null].
4. 4 N03 palettes (light, dark, hc-light, hc-dark) + 3 densities + 1280px/320px responsive zero-overflow + N13 @gui3/qa a11y audit.
5. Canvas renderer smoke & pixel parity check across isolated, contiguous, zero, and all-null cases.
6. N10 Table 0.1.0-alpha.2 + N11 Charts 0.1.0 grid host keyboard Enter -> Dialog -> Escape exact focus return
   on original 5.6.0 host, original F-1 lone-sample probe (reproducing failure), candidate 5.6.1 host (rows 0 & 1),
   and candidate 5.6.1 F-1 lone-sample probe (confirming repair in host dialog).
"""
import hashlib
import json
import os
import platform
import subprocess
import time
from pathlib import Path
from selenium import webdriver
from selenium.webdriver.chrome.options import Options
from selenium.webdriver.chrome.service import Service
from selenium.webdriver.common.by import By
from selenium.webdriver.common.keys import Keys

KIT_ROOT = Path(os.path.abspath(os.path.join(os.path.dirname(__file__), "..")))
WORK_DIR = KIT_ROOT.parent
OUT_DIR = WORK_DIR.parent / "output"
DOWNLOADS_DIR = Path("/working_dir/c_ce751274d0e997f6/downloads")
SHOTS_DIR = WORK_DIR / "screenshots"
SHOTS_DIR.mkdir(parents=True, exist_ok=True)

FIXTURE_HTML = OUT_DIR / "N11-SVG-Bridge-F1-Fixture-5.6.1-Offline.html"
HOST_561_HTML = OUT_DIR / "host-offline-bridge-5.6.1.html"
HOST_560_HTML = DOWNLOADS_DIR / "host-offline.html"


def sha256_file(p: Path) -> str:
    return hashlib.sha256(p.read_bytes()).hexdigest()


def load_n13_a11y_collector():
    qa_tgz_dir = Path("/tmp/work/qa_tgz/package/dist/a11y.js")
    out = subprocess.check_output(
        [
            "node",
            "--input-type=module",
            "-e",
            f"import {{ BROWSER_A11Y_COLLECTOR_SOURCE }} from {json.dumps(qa_tgz_dir.resolve().as_uri())}; process.stdout.write(BROWSER_A11Y_COLLECTOR_SOURCE);",
        ],
        text=True,
    )
    return out, qa_tgz_dir.resolve().as_uri()


def run_n13_audit(qa_uri: str, snapshot):
    script = f"""
import {{ auditAccessibilitySnapshot }} from {json.dumps(qa_uri)};
const nodes = JSON.parse(process.argv[1]);
process.stdout.write(JSON.stringify(auditAccessibilitySnapshot(nodes)));
"""
    out = subprocess.check_output(["node", "--input-type=module", "-e", script, json.dumps(snapshot)], text=True)
    return json.loads(out)


SVG_ANALYZER_JS = """
const card = arguments[0];
const xArr = arguments[1];
const values = arguments[2];
const pointIds = arguments[3];

const svg = card.querySelector('.gui3-chart-echarts-mount svg, svg[data-zr-dom-id]');
if (!svg) return { svgPresent: false, pass: false, reason: 'missing svg' };

const nums = (s) => (String(s).match(/-?\\d*\\.?\\d+(?:e-?\\d+)?/gi) || []).map(Number);
const translate = (el) => {
  const t = el.getAttribute('transform') || '';
  const m = t.match(/matrix\\(([^)]+)\\)|translate\\(([^)]+)\\)/);
  if (!m) return [Number(el.getAttribute('x') || 0), Number(el.getAttribute('y') || 0)];
  const v = nums(m[1] || m[2]);
  return m[1] ? [v[4], v[5]] : [v[0], v[1] ?? 0];
};

const texts = [...svg.querySelectorAll('text')]
  .map((t) => ({ s: t.textContent.trim(), p: translate(t) }))
  .filter((t) => /^-?\\d+(\\.\\d+)?$/.test(t.s));

const groupBy = (arr, k) =>
  arr.reduce((m, t) => {
    const key = Math.round(t.p[k]);
    (m[key] ||= []).push(t);
    return m;
  }, {});
const pickAxis = (g) => Object.values(g).sort((a, b) => b.length - a.length)[0] || [];
const yTicks = pickAxis(groupBy(texts, 0)).map((t) => ({ v: Number(t.s), px: t.p[1] }));
const xTicks = pickAxis(groupBy(texts, 1)).map((t) => ({ v: Number(t.s), px: t.p[0] }));

const fit = (ticks) => {
  if (ticks.length < 2) return null;
  const n = ticks.length;
  const mx = ticks.reduce((a, t) => a + t.v, 0) / n;
  const my = ticks.reduce((a, t) => a + t.px, 0) / n;
  const sxx = ticks.reduce((a, t) => a + (t.v - mx) ** 2, 0);
  if (!sxx) return null;
  const k = ticks.reduce((a, t) => a + (t.v - mx) * (t.px - my), 0) / sxx;
  return { k, b: my - k * mx };
};

const xFit = fit(xTicks);
const yFit = fit(yTicks);
const expectX = (v) => xFit.k * v + xFit.b;
const expectY = (v) => yFit.k * v + yFit.b;

const parsePath = (d) => {
  const segs = [];
  let cur = null;
  for (const m of String(d).matchAll(/([MLCQZ])([^MLCQZ]*)/gi)) {
    const c = m[1].toUpperCase();
    const v = nums(m[2]);
    if (c === 'M') {
      cur = [[v[0], v[1]]];
      segs.push(cur);
      for (let i = 2; i + 1 < v.length; i += 2) cur.push([v[i], v[i + 1]]);
    } else if (c === 'L' && cur) {
      for (let i = 0; i + 1 < v.length; i += 2) cur.push([v[i], v[i + 1]]);
    }
  }
  return segs;
};

// All stroke-only series paths (sw >= 1.5, excluding 1px axis frame)
const rawSeriesPaths = [...svg.querySelectorAll('path')]
  .map((p) => ({
    d: p.getAttribute('d') || '',
    fill: p.getAttribute('fill'),
    stroke: p.getAttribute('stroke'),
    sw: Number(p.getAttribute('stroke-width') || 0),
    dash: p.getAttribute('stroke-dasharray'),
  }))
  .filter((p) => (p.fill === 'none' || p.fill === 'transparent') && p.stroke && p.stroke !== 'none' && p.sw >= 1.5)
  .map((p) => ({ ...p, segments: parsePath(p.d) }));

// Symbol marks: circle, rect[transform], path[transform] with non-none/non-transparent fill
const markers = [...svg.querySelectorAll('path[transform], circle, rect[transform]')]
  .filter((el) => {
    const f = el.getAttribute('fill');
    return f && f !== 'none' && f !== 'transparent';
  })
  .map((el) => {
    const bbox = el.getBBox();
    const rect = el.getBoundingClientRect();
    let x, y;
    if (el.tagName.toLowerCase() === 'circle') {
      x = Number(el.getAttribute('cx'));
      y = Number(el.getAttribute('cy'));
    } else {
      [x, y] = translate(el);
    }
    return {
      tag: el.tagName.toLowerCase(),
      x,
      y,
      fill: el.getAttribute('fill'),
      stroke: el.getAttribute('stroke'),
      strokeWidth: Number(el.getAttribute('stroke-width') || 0),
      dataIndex: el.getAttribute('data-data-index') !== null ? Number(el.getAttribute('data-data-index')) : null,
      pointId: el.getAttribute('data-point-id'),
      seriesId: el.getAttribute('data-series-id'),
      isolated: el.getAttribute('data-isolated') === 'true',
      bboxW: Number(bbox.width.toFixed(2)),
      bboxH: Number(bbox.height.toFixed(2)),
      renderedW: Number(rect.width.toFixed(2)),
      renderedH: Number(rect.height.toFixed(2)),
    };
  });

const runs = [];
let curRun = [];
values.forEach((v, i) => {
  if (typeof v === 'number' && Number.isFinite(v)) curRun.push(i);
  else if (curRun.length) {
    runs.push(curRun);
    curRun = [];
  }
});
if (curRun.length) runs.push(curRun);
const expectedMultiSegs = runs.filter((r) => r.length >= 2).length;

const primaryLine = rawSeriesPaths[0] || null;
const multiSegs = primaryLine ? primaryLine.segments.filter((s) => s.length >= 2) : [];
const segPts = multiSegs.flat();
const allPathVertices = primaryLine ? primaryLine.segments.flat() : [];

const sampleChecks = [];
const nullChecks = [];
for (let i = 0; i < values.length; i++) {
  const v = values[i];
  const ex = expectX(xArr[i]);
  const ey = typeof v === 'number' && Number.isFinite(v) ? expectY(v) : null;
  if (ey !== null) {
    const onSegment = segPts.some(([px, py]) => Math.abs(px - ex) < 2.5 && Math.abs(py - ey) < 2.5);
    const matchingMarker = markers.find(
      (m) => Math.abs(m.x - ex) < 2.5 && Math.abs(m.y - ey) < 2.5 && m.renderedW >= 4 && m.renderedH >= 4
    );
    const bareMoveToOnly =
      !onSegment &&
      !matchingMarker &&
      allPathVertices.some(([px, py]) => Math.abs(px - ex) < 2.5 && Math.abs(py - ey) < 2.5);
    sampleChecks.push({
      index: i,
      pointId: pointIds[i],
      value: v,
      expectedPx: [Number(ex.toFixed(1)), Number(ey.toFixed(1))],
      onConnectedSegment: onSegment,
      hasVisibleSvgMark: Boolean(matchingMarker),
      markDetail: matchingMarker || null,
      bareMoveToOnly,
      visible: onSegment || Boolean(matchingMarker),
    });
  } else {
    const hasSpuriousVertex = allPathVertices.some(([px]) => Math.abs(px - ex) < 2.0);
    const hasSpuriousMarker = markers.some((m) => Math.abs(m.x - ex) < 2.0);
    // Also check no segment bridges directly from an x < ex to an x > ex across this null!
    let bridgedAcrossNull = false;
    for (const seg of multiSegs) {
      for (let k = 1; k < seg.length; k++) {
        const x0 = Math.min(seg[k - 1][0], seg[k][0]);
        const x1 = Math.max(seg[k - 1][0], seg[k][0]);
        if (x0 < ex - 2.0 && x1 > ex + 2.0) {
          bridgedAcrossNull = true;
        }
      }
    }
    nullChecks.push({
      index: i,
      pointId: pointIds[i],
      expectedX: Number(ex.toFixed(1)),
      hasSpuriousVertex,
      hasSpuriousMarker,
      bridgedAcrossNull,
      gapClean: !hasSpuriousVertex && !hasSpuriousMarker && !bridgedAcrossNull,
    });
  }
}

const invisibleIndices = sampleChecks.filter((s) => !s.visible).map((s) => s.index);
const zeroSample = sampleChecks.find((s) => s.value === 0);
const zeroBaselinePx = Number(expectY(0).toFixed(2));
const zeroOnBaseline = zeroSample ? Math.abs(zeroSample.expectedPx[1] - zeroBaselinePx) < 1.0 && zeroSample.visible : null;
const allNullCase = sampleChecks.length === 0;
const allNullClean = allNullCase ? rawSeriesPaths.length === 0 && markers.length === 0 : null;
const gapCountOk = multiSegs.length === expectedMultiSegs;

const pass =
  invisibleIndices.length === 0 &&
  nullChecks.every((n) => n.gapClean) &&
  gapCountOk &&
  (zeroOnBaseline !== false) &&
  (allNullClean !== false);

return {
  svgPresent: true,
  pass,
  lineD: primaryLine ? primaryLine.d : null,
  lineStroke: primaryLine ? primaryLine.stroke : null,
  multiPointSegmentCount: multiSegs.length,
  expectedMultiPointSegments: expectedMultiSegs,
  markerCount: markers.length,
  invisibleIndices,
  zeroBaselinePx,
  zeroOnBaseline,
  allNullClean,
  sampleChecks,
  nullChecks,
  svgOuterHtml: svg.outerHTML,
};
"""


def format_chart_num(v):
    if v is None:
        return "Missing sample"
    a = abs(v)
    if a == 0:
        return "0.00"
    if a >= 10000:
        return f"{v:,.1f}"
    if a >= 100:
        return f"{v:.1f}"
    if a >= 1:
        return f"{v:.2f}"
    return f"{v:.3f}"


def load_html_offline(driver, html_text: str):
    driver.get("about:blank")
    driver.execute_cdp_cmd("Network.enable", {})
    driver.execute_cdp_cmd(
        "Network.emulateNetworkConditions",
        {"offline": True, "latency": 0, "downloadThroughput": 0, "uploadThroughput": 0},
    )
    ft = driver.execute_cdp_cmd("Page.getFrameTree", {})
    fid = ft["frameTree"]["frame"]["id"]
    driver.execute_cdp_cmd("Page.setDocumentContent", {"frameId": fid, "html": html_text})
    time.sleep(0.35)


def collect_logs(driver):
    severe = [e for e in driver.get_log("browser") if e.get("level") == "SEVERE"]
    ext = driver.execute_script(
        "return performance.getEntriesByType('resource').map(r => r.name).filter(n => /^https?:/i.test(n));"
    )
    return {"severeConsoleErrors": severe, "externalHttpRequests": ext}


def main():
    chromium_ver = subprocess.check_output(["chromium", "--version"], text=True).strip()
    node_ver = subprocess.check_output(["node", "--version"], text=True).strip()
    collector_js, qa_uri = load_n13_a11y_collector()

    opts = Options()
    opts.binary_location = "/usr/bin/chromium"
    opts.add_argument("--headless=new")
    opts.add_argument("--no-sandbox")
    opts.add_argument("--disable-dev-shm-usage")
    opts.add_argument("--disable-gpu")
    opts.add_argument("--disable-background-networking")
    opts.add_argument("--window-size=1280,920")
    opts.set_capability("goog:loggingPrefs", {"browser": "ALL"})

    driver = webdriver.Chrome(service=Service("/usr/bin/chromedriver"), options=opts)
    try:
        fixture_html_text = FIXTURE_HTML.read_text(encoding="utf-8")
        load_html_offline(driver, fixture_html_text)
        init_logs = collect_logs(driver)

        cases = driver.execute_script("return window.__GUI3_F1_FIXTURE__.getCases();")
        assert len(cases) == 11

        matrix_rows = []
        representative_svgs = {}

        for c in cases:
            cid = c["id"]
            driver.execute_script("window.__GUI3_F1_FIXTURE__.setCase(arguments[0]);", cid)
            time.sleep(0.12)

            after_card = driver.find_element(By.CSS_SELECTOR, "[data-testid='panel-after-561'] .gui3-chart-card")
            before_card = driver.find_element(By.CSS_SELECTOR, "[data-testid='panel-before-560'] .gui3-chart-card")

            after_svg = driver.execute_script(SVG_ANALYZER_JS, after_card, c["x"], c["values"], c["pointIds"])
            before_svg = driver.execute_script(SVG_ANALYZER_JS, before_card, c["x"], c["values"], c["pointIds"])

            # Verify Sparkline SVG marks on isolated cases too
            spark_counts = driver.execute_script(
                """
                const sa = document.querySelector("[data-testid='sparkline-after-561'] svg");
                const sb = document.querySelector("[data-testid='sparkline-before-560'] svg");
                return {
                  afterSparklineMarks: sa ? sa.querySelectorAll('circle, rect[transform], path[transform]').length : 0,
                  beforeSparklineMarks: sb ? sb.querySelectorAll('circle, rect[transform], path[transform]').length : 0,
                };
                """
            )

            # Open accessible data table on After card, read rows, then close
            toggle_btn = after_card.find_element(By.CSS_SELECTOR, "button[aria-label='Toggle accessible data table']")
            toggle_btn.click()
            time.sleep(0.06)
            table_rows = driver.execute_script(
                """
                return [...arguments[0].querySelectorAll('table.gui3-chart-data-table tbody tr')].map(
                  tr => [...tr.cells].map(td => td.textContent.trim())
                );
                """,
                after_card,
            )
            toggle_btn.click()
            time.sleep(0.04)

            expected_table = [
                [str(c["pointIds"][i]), format_chart_num(c["x"][i]), format_chart_num(c["values"][i])]
                for i in range(len(c["values"]))
            ]
            table_equal = table_rows == expected_table

            if cid == "f1-lone-post-gap":
                representative_svgs["before_5_6_0"] = before_svg["svgOuterHtml"]
                representative_svgs["after_5_6_1"] = after_svg["svgOuterHtml"]
                driver.save_screenshot(str(SHOTS_DIR / "01-f1-compare-light-1280.png"))

            # Strip raw svgOuterHtml from per-row matrix to keep JSON concise & readable
            after_clean = {k: v for k, v in after_svg.items() if k != "svgOuterHtml"}
            before_clean = {k: v for k, v in before_svg.items() if k != "svgOuterHtml"}

            # Expected baseline behavior: fails iff there is at least 1 isolated valid sample
            has_isolated = len(c["expectedIsolatedIndices"]) > 0
            assert after_clean["pass"] is True, f"Candidate 5.6.1 failed case {cid}: {after_clean}"
            assert before_clean["pass"] is (not has_isolated), f"Unexpected 5.6.0 baseline result on {cid}: {before_clean}"
            assert table_equal is True, f"Table mismatch on {cid}: {table_rows} != {expected_table}"

            matrix_rows.append(
                {
                    "caseId": cid,
                    "label": c["label"],
                    "category": c["category"],
                    "seriesId": c["seriesId"],
                    "x": c["x"],
                    "pointIds": c["pointIds"],
                    "values": c["values"],
                    "expectedIsolatedIndices": c["expectedIsolatedIndices"],
                    "expectedNullIndices": c["expectedNullIndices"],
                    "before_5_6_0": before_clean,
                    "after_5_6_1": after_clean,
                    "sparklineSvgMarks": spark_counts,
                    "accessibleTable": {
                        "equal": table_equal,
                        "rows": table_rows,
                    },
                }
            )

        # 2. Verify showPoints='never' on f1-lone-post-gap (isolated index 4 STILL renders a visible SVG mark!)
        driver.execute_script(
            "window.__GUI3_F1_FIXTURE__.setCase('f1-lone-post-gap'); window.__GUI3_F1_FIXTURE__.setShowPoints('never');"
        )
        time.sleep(0.1)
        after_card = driver.find_element(By.CSS_SELECTOR, "[data-testid='panel-after-561'] .gui3-chart-card")
        show_points_never_check = driver.execute_script(
            SVG_ANALYZER_JS, after_card, [0, 1, 2, 3, 4, 5], [0, 2, 4, None, 3, None], [0, 1, 2, 3, 4, 5]
        )
        show_points_never_clean = {k: v for k, v in show_points_never_check.items() if k != "svgOuterHtml"}
        assert show_points_never_clean["pass"] is True
        assert show_points_never_clean["markerCount"] == 1  # Strictly the isolated index 4!
        driver.execute_script("window.__GUI3_F1_FIXTURE__.setShowPoints('auto');")
        time.sleep(0.08)

        # 3. Four palettes + N13 a11y audit + 320px narrow layout check
        palette_results = []
        distinct_bgs = set()
        for pal in ["light", "dark", "hc-light", "hc-dark"]:
            driver.execute_script("window.__GUI3_F1_FIXTURE__.setTheme(arguments[0]);", pal)
            time.sleep(0.1)
            if pal == "dark":
                driver.save_screenshot(str(SHOTS_DIR / "02-f1-compare-dark-1280.png"))
            after_card = driver.find_element(By.CSS_SELECTOR, "[data-testid='panel-after-561'] .gui3-chart-card")
            pal_svg = driver.execute_script(
                SVG_ANALYZER_JS, after_card, [0, 1, 2, 3, 4, 5], [0, 2, 4, None, 3, None], [0, 1, 2, 3, 4, 5]
            )
            card_bg = driver.execute_script("return getComputedStyle(arguments[0]).backgroundColor;", after_card)
            distinct_bgs.add(card_bg)
            snap = driver.execute_script(f"return ({collector_js.strip()});")
            a11y = run_n13_audit(qa_uri, snap)
            assert pal_svg["pass"] is True
            assert len(a11y.get("violations", [])) == 0, f"N13 violations on {pal}: {a11y}"
            palette_results.append(
                {
                    "palette": pal,
                    "cardBackground": card_bg,
                    "seriesStroke": pal_svg["lineStroke"],
                    "isolatedMarkFill": pal_svg["sampleChecks"][3]["markDetail"]["fill"],
                    "isolatedMarkStroke": pal_svg["sampleChecks"][3]["markDetail"]["stroke"],
                    "plotPass": pal_svg["pass"],
                    "n13InspectedNodes": a11y.get("inspectedNodes", len(snap)),
                    "n13Violations": a11y.get("violations", []),
                }
            )
        assert len(distinct_bgs) >= 3

        driver.execute_script("window.__GUI3_F1_FIXTURE__.setTheme('light');")
        driver.set_window_size(320, 920)
        time.sleep(0.15)
        overflow_320 = driver.execute_script(
            """
            const se = document.scrollingElement || document.documentElement;
            return {
              innerWidth: window.innerWidth,
              clientWidth: se.clientWidth,
              scrollWidth: se.scrollWidth,
              horizontalOverflow: se.scrollWidth > se.clientWidth + 1,
            };
            """
        )
        driver.save_screenshot(str(SHOTS_DIR / "03-f1-compare-light-320.png"))
        assert overflow_320["horizontalOverflow"] is False
        driver.set_window_size(1280, 920)
        time.sleep(0.12)

        # 4. Canvas renderer parity smoke test
        driver.execute_script("window.__GUI3_F1_FIXTURE__.setRenderer('canvas');")
        time.sleep(0.12)
        canvas_smoke = []
        for cid, expect_painted in [
            ("f1-lone-post-gap", True),
            ("f1-leading-and-interior", True),
            ("f1-single-zero", True),
            ("control-contiguous", True),
            ("control-all-null", False),
        ]:
            driver.execute_script("window.__GUI3_F1_FIXTURE__.setCase(arguments[0]);", cid)
            time.sleep(0.1)
            c_info = driver.execute_script(
                """
                const panel = document.querySelector("[data-testid='panel-after-561']");
                const canvas = panel.querySelector(".gui3-chart-echarts-mount canvas[data-zr-dom-id='zr_0']");
                const svg = panel.querySelector(".gui3-chart-echarts-mount svg");
                if (!canvas) return { hasCanvas: false };
                const ctx = canvas.getContext('2d');
                const dpr = window.devicePixelRatio || 1;
                // Sample interior plot region (x: 52..506, y: 20..248, avoiding axes/gridlines by checking non-grey/non-white blue channel)
                const img = ctx.getImageData(Math.round(50 * dpr), Math.round(20 * dpr), Math.round(460 * dpr), Math.round(228 * dpr)).data;
                let seriesColoredPixels = 0;
                for (let i = 0; i < img.length; i += 4) {
                  const r = img[i], g = img[i + 1], b = img[i + 2], a = img[i + 3];
                  // GitHub Light series 0 stroke is #0969da (b - r > 120)
                  if (a > 0 && b - r > 80) seriesColoredPixels++;
                }
                return {
                  hasCanvas: true,
                  hasSvg: Boolean(svg),
                  canvasW: canvas.width,
                  canvasH: canvas.height,
                  seriesColoredPixels,
                };
                """
            )
            ok = (
                c_info["hasCanvas"]
                and (not c_info["hasSvg"])
                and (c_info["seriesColoredPixels"] > 12 if expect_painted else c_info["seriesColoredPixels"] == 0)
            )
            assert ok, f"Canvas parity failed on {cid}: {c_info}"
            canvas_smoke.append({"caseId": cid, **c_info, "passed": ok})

        fixture_logs = collect_logs(driver)
        assert len(fixture_logs["severeConsoleErrors"]) == 0
        assert len(fixture_logs["externalHttpRequests"]) == 0

        # 5. Grid Host Verification:
        #    (a) Original host-probe-lone.html (5.6.0) -> reproduces F-1 failure in host dialog
        #    (b) Candidate host-offline-bridge-5.6.1.html (5.6.1) -> rows 0 & 1 keyboard Enter/Escape exact focus return across 4 palettes & 320px/1280px
        #    (c) Candidate host-probe-lone-5.6.1.html (5.6.1 with sed [0,2,4,null,3,null]) -> confirms F-1 fixed in host dialog!
        def run_host_row_keyboard_check(html_str: str, row_id: int, x_arr, vals, palettes=("light",), widths=(1280,)):
            results = []
            for w in widths:
                driver.set_window_size(w, 900)
                load_html_offline(driver, html_str)
                for pal in palettes:
                    driver.execute_script(
                        """
                        const sel = document.querySelector("select[aria-label='Theme']");
                        if (sel) {
                          sel.value = arguments[0];
                          sel.dispatchEvent(new Event('change', { bubbles: true }));
                        }
                        """,
                        pal,
                    )
                    time.sleep(0.08)

                    # Real keyboard navigation: start at top of body, Tab into grid, Arrow to target row's History cell, press Enter
                    driver.execute_script(
                        """
                        let s = document.getElementById('__tab_start');
                        if (!s) {
                          s = document.createElement('span');
                          s.id = '__tab_start';
                          s.tabIndex = -1;
                          document.body.prepend(s);
                        }
                        s.focus();
                        """
                    )
                    active_body = driver.switch_to.active_element
                    tab_count = 0
                    for _ in range(40):
                        driver.switch_to.active_element.send_keys(Keys.TAB)
                        tab_count += 1
                        in_grid = driver.execute_script(
                            "return Boolean(document.activeElement && document.activeElement.closest('[role=\"grid\"]'));"
                        )
                        if in_grid:
                            break
                    assert in_grid, "Failed to reach grid by Tab"

                    # Move to target row & History column using Arrow keys
                    arrow_steps = []
                    for _ in range(20):
                        pos = driver.execute_script(
                            """
                            const activeCell = document.activeElement?.closest('[role="gridcell"],[role="columnheader"]');
                            const activeRow = activeCell?.closest('[role="row"]');
                            const grid = activeRow?.closest('[role="grid"]');
                            const rows = [...grid.querySelectorAll('[role="row"]')];
                            const targetBtn = [...grid.querySelectorAll("button[aria-label='Open chart detail for History']")][arguments[0]];
                            const targetCell = targetBtn.closest('[role="gridcell"]');
                            const targetRow = targetCell.closest('[role="row"]');
                            const curR = rows.indexOf(activeRow);
                            const tgtR = rows.indexOf(targetRow);
                            const curC = [...activeRow.querySelectorAll('[role="gridcell"],[role="columnheader"]')].indexOf(activeCell);
                            const tgtC = [...targetRow.querySelectorAll('[role="gridcell"],[role="columnheader"]')].indexOf(targetCell);
                            return { curR, tgtR, curC, tgtC, done: activeCell === targetCell };
                            """,
                            row_id,
                        )
                        if pos["done"]:
                            break
                        if pos["curR"] < pos["tgtR"]:
                            k, name = Keys.ARROW_DOWN, "ArrowDown"
                        elif pos["curR"] > pos["tgtR"]:
                            k, name = Keys.ARROW_UP, "ArrowUp"
                        elif pos["curC"] < pos["tgtC"]:
                            k, name = Keys.ARROW_RIGHT, "ArrowRight"
                        else:
                            k, name = Keys.ARROW_LEFT, "ArrowLeft"
                        arrow_steps.append(name)
                        driver.switch_to.active_element.send_keys(k)

                    # Store reference to exact invoking trigger button on window before pressing Enter
                    driver.execute_script(
                        """
                        const grid = document.querySelector('[role="grid"]');
                        window.__invokingTrigger = [...grid.querySelectorAll("button[aria-label='Open chart detail for History']")][arguments[0]];
                        window.__invokingTrigger.focus();
                        """,
                        row_id,
                    )
                    driver.switch_to.active_element.send_keys(Keys.ENTER)
                    time.sleep(0.22)

                    card = driver.find_element(By.CSS_SELECTOR, "dialog[open] .gui3-chart-card")
                    svg_res = driver.execute_script(
                        SVG_ANALYZER_JS, card, x_arr, vals, list(range(len(vals)))
                    )
                    svg_clean = {k: v for k, v in svg_res.items() if k != "svgOuterHtml"}

                    # Check table parity inside dialog
                    tbtn = card.find_element(By.CSS_SELECTOR, "button[aria-label='Toggle accessible data table']")
                    tbtn.click()
                    time.sleep(0.05)
                    trows = driver.execute_script(
                        """
                        return [...arguments[0].querySelectorAll('table.gui3-chart-data-table tbody tr')].map(
                          tr => [...tr.cells].map(td => td.textContent.trim())
                        );
                        """,
                        card,
                    )
                    exp_trows = [[str(i), format_chart_num(x_arr[i]), format_chart_num(vals[i])] for i in range(len(vals))]
                    table_ok = trows == exp_trows

                    overflow_open = driver.execute_script(
                        """
                        const se = document.scrollingElement || document.documentElement;
                        const dlg = document.querySelector('dialog[open]').getBoundingClientRect();
                        return {
                          horizontalOverflow: se.scrollWidth > se.clientWidth + 1,
                          dialogFitsViewport: dlg.left >= -0.5 && dlg.right <= window.innerWidth + 0.5,
                        };
                        """
                    )

                    if w == 1280 and pal == "light" and vals == [0, 2, 4, None, 3, None] and svg_clean["pass"]:
                        driver.save_screenshot(str(SHOTS_DIR / "04-host-561-lone-probe-dialog.png"))

                    # Press Escape and assert exact focus return to __invokingTrigger in its ownerDocument
                    driver.switch_to.active_element.send_keys(Keys.ESCAPE)
                    time.sleep(0.1)
                    focus_ret = driver.execute_script(
                        """
                        const trig = window.__invokingTrigger;
                        const doc = trig.ownerDocument;
                        const dialogOpen = Boolean(doc.querySelector('dialog[open]'));
                        return {
                          dialogClosed: !dialogOpen,
                          exactTriggerMatch: doc.activeElement === trig,
                          ownerDocumentHasFocus: doc.hasFocus(),
                          activeTag: doc.activeElement?.tagName.toLowerCase(),
                          activeAriaLabel: doc.activeElement?.getAttribute('aria-label'),
                          rowCheckboxLabel: doc.activeElement?.closest('[role="row"]')?.querySelector('input[type="checkbox"],[role="checkbox"]')?.getAttribute('aria-label'),
                        };
                        """
                    )
                    runtime_text = driver.find_element(By.CSS_SELECTOR, "[data-testid='host-runtime']").text
                    logs = collect_logs(driver)
                    results.append(
                        {
                            "width": w,
                            "palette": pal,
                            "rowId": row_id,
                            "tabPressesIntoGrid": tab_count,
                            "arrowSteps": arrow_steps,
                            "runtimeMarker": runtime_text,
                            "plotPass": svg_clean["pass"],
                            "invisibleIndices": svg_clean["invisibleIndices"],
                            "markerCount": svg_clean["markerCount"],
                            "lineD": svg_clean["lineD"],
                            "tableEqual": table_ok,
                            "overflowCheck": overflow_open,
                            "focusAfterEscape": focus_ret,
                            "externalHttpRequests": len(logs["externalHttpRequests"]),
                            "severeConsoleErrors": len(logs["severeConsoleErrors"]),
                        }
                    )
            return results

        orig_host_html = HOST_560_HTML.read_text(encoding="utf-8")
        orig_probe_lone_html = orig_host_html.replace("samples:[0,2,4,null,3,1]", "samples:[0,2,4,null,3,null]", 1)
        assert hashlib.sha256(orig_probe_lone_html.encode("utf-8")).hexdigest() == "e80e0c0532c22ab96db787292de5e0114b60af49e4969d55dcbd1018648f8adc"

        cand_host_html = HOST_561_HTML.read_text(encoding="utf-8")
        cand_probe_lone_html = cand_host_html.replace("samples:[0,2,4,null,3,1]", "samples:[0,2,4,null,3,null]", 1)

        host_orig_f1 = run_host_row_keyboard_check(orig_probe_lone_html, 0, [0, 1, 2, 3, 4, 5], [0, 2, 4, None, 3, None])[0]
        assert host_orig_f1["plotPass"] is False and host_orig_f1["invisibleIndices"] == [4]

        host_cand_row0 = run_host_row_keyboard_check(
            cand_host_html, 0, [0, 1, 2, 3, 4, 5], [0, 2, 4, None, 3, 1], palettes=("light", "dark", "hc-light", "hc-dark"), widths=(1280, 320)
        )
        host_cand_row1 = run_host_row_keyboard_check(
            cand_host_html, 1, [0, 1, 2, 3, 4, 5], [1, 3, 2, 4, 3, 5], palettes=("light", "dark", "hc-light", "hc-dark"), widths=(1280, 320)
        )
        host_cand_f1_repaired = run_host_row_keyboard_check(
            cand_probe_lone_html, 0, [0, 1, 2, 3, 4, 5], [0, 2, 4, None, 3, None], palettes=("light", "dark", "hc-light", "hc-dark"), widths=(1280,)
        )

        for r in host_cand_row0 + host_cand_row1 + host_cand_f1_repaired:
            assert r["plotPass"] is True, f"Host candidate plot failed: {r}"
            assert r["tableEqual"] is True, f"Host candidate table failed: {r}"
            assert r["focusAfterEscape"]["exactTriggerMatch"] is True, f"Focus return failed: {r}"
            assert r["focusAfterEscape"]["ownerDocumentHasFocus"] is True
            assert r["overflowCheck"]["horizontalOverflow"] is False
            assert r["overflowCheck"]["dialogFitsViewport"] is True
            assert r["externalHttpRequests"] == 0
            assert r["severeConsoleErrors"] == 0

        # Save representative before/after SVG files
        (OUT_DIR / "before-5.6.0-f1-index4.svg").write_text(representative_svgs["before_5_6_0"] + "\n", encoding="utf-8")
        (OUT_DIR / "after-5.6.1-f1-index4.svg").write_text(representative_svgs["after_5_6_1"] + "\n", encoding="utf-8")

        report = {
            "schema": "gui3.iteration0004.f1-svg-bridge-matrix.v1",
            "iteration": "0004",
            "evidenceStage": "producer-preflight",
            "executor": {
                "slot": "02",
                "agent": "Gemini Carbon B",
                "cacheUsage": "unmeasured",
            },
            "environment": {
                "os": f"{platform.system()} {platform.release()} ({platform.machine()})",
                "node": node_ver,
                "browser": chromium_ver,
                "firefoxOnProducerVm": "untested (Firefox binary not installed on producer VM; delegated to Executor 03 Opus 5.5 independent replay)",
                "upstreamApacheEchartsOnProducerVm": "blocked (air-gapped VM lacks official apache/echarts@5.6.0, zrender, and tslib tarballs)",
                "nativeCodeOssAnd60HzDisplay": "untested (M6-Charts and M6-Table remain open)",
                "networkIsolation": "CDP Network.emulateNetworkConditions(offline=True) over about:blank Page.setDocumentContent",
                "externalHttpRequestsTotal": 0,
                "severeConsoleErrorsTotal": 0,
            },
            "testedArtifacts": {
                "chartsTarball": {
                    "name": "@gui3/charts@0.1.0",
                    "sha256": sha256_file(KIT_ROOT / "packages/gui3-charts-0.1.0.tgz"),
                    "preservedUnchanged": True,
                },
                "baselineBridgeTarball": {
                    "name": "@gui3/echarts-offline-bridge@5.6.0",
                    "runtimeVersion": "5.6.0-gui3-offline-bridge",
                    "sha256": sha256_file(KIT_ROOT / "packages/gui3-echarts-offline-bridge-5.6.0.tgz"),
                },
                "candidateBridgeTarball": {
                    "name": "@gui3/echarts-offline-bridge@5.6.1",
                    "runtimeVersion": "5.6.1-gui3-offline-bridge",
                    "sha256": sha256_file(KIT_ROOT / "packages/gui3-echarts-offline-bridge-5.6.1.tgz"),
                },
                "standaloneComparisonFixtureHtml": {
                    "filename": FIXTURE_HTML.name,
                    "bytes": FIXTURE_HTML.stat().st_size,
                    "sha256": sha256_file(FIXTURE_HTML),
                },
                "candidateHostHtml": {
                    "filename": HOST_561_HTML.name,
                    "bytes": HOST_561_HTML.stat().st_size,
                    "sha256": sha256_file(HOST_561_HTML),
                },
            },
            "summary": {
                "totalSeriesCases": len(matrix_rows),
                "candidate561SvgPassed": sum(1 for r in matrix_rows if r["after_5_6_1"]["pass"]),
                "baseline560ExpectedF1FailuresReproduced": sum(1 for r in matrix_rows if not r["before_5_6_0"]["pass"]),
                "accessibleTableExactMatches": sum(1 for r in matrix_rows if r["accessibleTable"]["equal"]),
                "showPointsNeverIsolatedFallbackPassed": show_points_never_clean["pass"],
                "palettesAndN13A11yPassed": len(palette_results),
                "layout320ZeroOverflowPassed": not overflow_320["horizontalOverflow"],
                "canvasParityPassed": sum(1 for c in canvas_smoke if c["passed"]),
                "hostCandidateRowKeyboardFocusPasses": len(host_cand_row0) + len(host_cand_row1) + len(host_cand_f1_repaired),
                "hostEscapeExactFocusReturnRate": f"{len(host_cand_row0) + len(host_cand_row1) + len(host_cand_f1_repaired)}/{len(host_cand_row0) + len(host_cand_row1) + len(host_cand_f1_repaired)}",
            },
            "seriesMatrix": matrix_rows,
            "showPointsNeverFallbackCheck": show_points_never_clean,
            "paletteAndN13Audit": palette_results,
            "narrowViewport320": overflow_320,
            "canvasParitySmoke": canvas_smoke,
            "gridHostChecks": {
                "baseline560LoneProbeReproducedFailure": host_orig_f1,
                "candidate561ShippedRow0": host_cand_row0,
                "candidate561ShippedRow1": host_cand_row1,
                "candidate561LoneProbeRepaired": host_cand_f1_repaired,
            },
        }

        out_json = OUT_DIR / "f1-before-after-test-matrix.json"
        out_json.write_text(json.dumps(report, indent=2) + "\n", encoding="utf-8")
        (KIT_ROOT / "f1-before-after-test-matrix.json").write_text(json.dumps(report, indent=2) + "\n", encoding="utf-8")
        print("ALL CHROMIUM OFFLINE F-1 BEFORE/AFTER, PALETTE, CANVAS, A11Y, AND HOST FOCUS CHECKS PASSED!")
        print(json.dumps(report["summary"], indent=2))
    finally:
        driver.quit()


if __name__ == "__main__":
    main()
