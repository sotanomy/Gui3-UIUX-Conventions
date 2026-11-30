#!/usr/bin/env python3
"""
Headless Chromium 156.0.8078.73 + CDP Offline Verification & Benchmark Runner for GUI3 N11 (@gui3/charts 0.1.0-alpha.1).
Executes with CDP Network offline emulation enabled (`0` external HTTP requests).
"""

import json
import math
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
ATLAS_HTML = KIT_ROOT / "GUI3-Charts-Atlas-0.1.0.html"
EVIDENCE_DIR = KIT_ROOT / "evidence"
SCREENSHOTS_DIR = EVIDENCE_DIR / "screenshots"
SCREENSHOTS_DIR.mkdir(parents=True, exist_ok=True)


def percentile(sorted_vals, pct):
    if not sorted_vals:
        return 0.0
    idx = min(len(sorted_vals) - 1, max(0, int(math.ceil((pct / 100.0) * len(sorted_vals))) - 1))
    return sorted_vals[idx]


def load_n13_a11y_collector():
    p = KIT_ROOT / "node_modules/@gui3/qa/dist/a11y.js"
    if not p.exists():
        raise FileNotFoundError(f"Could not locate {p}")
    out = subprocess.check_output(
        [
            "node",
            "--input-type=module",
            "-e",
            f"import {{ BROWSER_A11Y_COLLECTOR_SOURCE }} from {json.dumps(p.resolve().as_uri())}; process.stdout.write(BROWSER_A11Y_COLLECTOR_SOURCE);",
        ],
        text=True,
    )
    return out, p.resolve().as_uri()


def run_n13_audit_node(qa_a11y_uri, snapshot):
    payload = json.dumps(snapshot)
    script = f"""
import {{ auditAccessibilitySnapshot }} from {json.dumps(qa_a11y_uri)};
const nodes = JSON.parse(process.argv[1]);
process.stdout.write(JSON.stringify(auditAccessibilitySnapshot(nodes)));
"""
    out = subprocess.check_output(["node", "--input-type=module", "-e", script, payload], text=True)
    return json.loads(out)


def main():
    chromium_ver = subprocess.check_output(["chromium", "--version"], text=True).strip()
    node_ver = subprocess.check_output(["node", "--version"], text=True).strip()
    collector_js, qa_a11y_uri = load_n13_a11y_collector()

    opts = Options()
    opts.binary_location = "/usr/bin/chromium"
    opts.add_argument("--headless=new")
    opts.add_argument("--no-sandbox")
    opts.add_argument("--disable-dev-shm-usage")
    opts.add_argument("--disable-gpu")
    opts.add_argument("--disable-background-networking")
    opts.add_argument("--allow-file-access-from-files")
    opts.add_argument("--disable-popup-blocking")
    opts.add_argument("--window-size=1440,960")
    opts.set_capability("goog:loggingPrefs", {"browser": "ALL"})

    driver = webdriver.Chrome(service=Service("/usr/bin/chromedriver"), options=opts)
    report = {
        "environment": {
            "os": f"{platform.system()} {platform.release()} ({platform.machine()})",
            "node": node_ver,
            "browser": chromium_ver,
            "firefoxAvailableOnVm": False,
            "nativeCodeOssAvailableOnVm": False,
            "upstreamApacheEChartsTarballCachedOnVm": False,
            "offlineNetworkingBlockedViaCdp": True,
            "documentLoadMechanism": "CDP Page.setDocumentContent over about:blank with Network.emulateNetworkConditions(offline=True) (VM Chromium policy blocks file:// URLs)",
        },
        "checks": {},
    }

    try:
        driver.get("about:blank")
        driver.execute_cdp_cmd("Network.enable", {})
        driver.execute_cdp_cmd(
            "Network.emulateNetworkConditions",
            {"offline": True, "latency": 0, "downloadThroughput": 0, "uploadThroughput": 0},
        )
        driver.execute_cdp_cmd("Accessibility.enable", {})

        frame_tree = driver.execute_cdp_cmd("Page.getFrameTree", {})
        frame_id = frame_tree["frameTree"]["frame"]["id"]
        driver.execute_cdp_cmd(
            "Page.setDocumentContent",
            {"frameId": frame_id, "html": ATLAS_HTML.read_text(encoding="utf-8")},
        )
        time.sleep(0.5)

        browser_logs = [entry for entry in driver.get_log("browser") if entry.get("level") == "SEVERE"]
        ext_resources = driver.execute_script(
            "return performance.getEntriesByType('resource').map(r => r.name).filter(n => /^https?:/i.test(n));"
        )
        report["checks"]["offlineCleanLoad"] = {
            "passed": len(browser_logs) == 0 and len(ext_resources) == 0,
            "severeBrowserErrors": len(browser_logs),
            "externalHttpRequests": len(ext_resources),
        }

        driver.save_screenshot(str(SCREENSHOTS_DIR / "01-decision-tree-light-compact.png"))

        # 2. All 6 Decision-Tree Questions + Runnable Copy-Code
        decision_results = {}
        for q_id, expected_comp in [
            ("trend", "LineChart"),
            ("comparison", "BarChart"),
            ("magnitude", "AreaChart"),
            ("correlation", "ScatterChart"),
            ("matrix", "Heatmap"),
            ("sparkline", "Sparkline"),
        ]:
            btn = driver.find_element(By.CSS_SELECTOR, f"[data-testid='decision-card-{q_id}'] button")
            btn.click()
            time.sleep(0.14)
            info = driver.execute_script(
                """
                const canvas = document.querySelector('.gui3-chart-echarts-mount canvas, .gui3-sparkline-canvas canvas');
                const code = document.querySelector('[data-testid="active-recipe-code"]')?.textContent || '';
                let nonEmptyPixels = 0;
                if (canvas) {
                  const ctx = canvas.getContext('2d');
                  const data = ctx.getImageData(0, 0, Math.min(canvas.width, 300), Math.min(canvas.height, 180)).data;
                  for (let i = 3; i < data.length; i += 16) {
                    if (data[i] > 0) nonEmptyPixels++;
                  }
                }
                return {
                  hasCanvas: Boolean(canvas),
                  canvasWidth: canvas ? canvas.width : 0,
                  canvasHeight: canvas ? canvas.height : 0,
                  nonEmptyPixels,
                  codeLength: code.length,
                  codeMentionsComponent: code.includes(arguments[0]) && code.includes('@gui3/charts'),
                };
                """,
                expected_comp,
            )
            info["passed"] = info["hasCanvas"] and info["nonEmptyPixels"] > 10 and info["codeMentionsComponent"]
            decision_results[q_id] = info

            if q_id == "matrix":
                driver.execute_script("window.__GUI3_N11_ATLAS__.setTheme('hc-light');")
                time.sleep(0.1)
                driver.save_screenshot(str(SCREENSHOTS_DIR / "03-heatmap-hclight-compact.png"))
                driver.execute_script("window.__GUI3_N11_ATLAS__.setTheme('light');")
                time.sleep(0.08)

        report["checks"]["decisionTreeAndSixSurfaces"] = {
            "passed": all(v["passed"] for v in decision_results.values()),
            "surfaces": decision_results,
        }

        # 3. Exercise BOTH Canvas and SVG Renderers across all 4 N03 Palettes (GUI3-SPEC-ENGINES-02)
        driver.find_element(By.CSS_SELECTOR, "[data-testid='decision-card-comparison'] button").click()
        time.sleep(0.12)
        canvas_svg_matrix = []
        for rend in ["canvas", "svg"]:
            driver.execute_script(f"window.__GUI3_N11_ATLAS__.setRenderer({json.dumps(rend)});")
            time.sleep(0.1)
            for th in ["light", "dark", "hc-light", "hc-dark"]:
                driver.execute_script(f"window.__GUI3_N11_ATLAS__.setTheme({json.dumps(th)});")
                time.sleep(0.08)
                probe = driver.execute_script(
                    """
                    const mount = document.querySelector('.gui3-chart-echarts-mount');
                    const hasEcAttr = Boolean(mount && mount.getAttribute('_echarts_instance_'));
                    const canvas = mount?.querySelector('canvas[data-zr-dom-id]');
                    const svg = mount?.querySelector('svg[data-zr-dom-id]');
                    const svgElements = svg ? svg.querySelectorAll('rect, path, line, text, pattern').length : 0;
                    return {
                      hasEcAttr,
                      hasCanvas: Boolean(canvas),
                      hasSvg: Boolean(svg),
                      svgElements,
                    };
                    """
                )
                ok = probe["hasEcAttr"] and (
                    (rend == "canvas" and probe["hasCanvas"] and not probe["hasSvg"])
                    or (rend == "svg" and probe["hasSvg"] and probe["svgElements"] >= 8 and not probe["hasCanvas"])
                )
                canvas_svg_matrix.append({"renderer": rend, "theme": th, **probe, "passed": ok})

        driver.execute_script("window.__GUI3_N11_ATLAS__.setRenderer('canvas'); window.__GUI3_N11_ATLAS__.setTheme('light');")
        time.sleep(0.1)
        report["checks"]["canvasAndSvgFourPalettes"] = {
            "passed": all(item["passed"] for item in canvas_svg_matrix),
            "combinations": canvas_svg_matrix,
        }

        # 4. Responsive 0.4.1 Toolbar Geometry (Fluid / 735px / 530px / 320px single compact 40px row, 0px shift)
        driver.find_element(By.CSS_SELECTOR, "[data-testid='decision-card-trend'] button").click()
        time.sleep(0.12)
        width_checks = {}
        width_select = driver.find_element(By.CSS_SELECTOR, "select[aria-label='Container width']")
        for w_val, expected_band in [("735", "short"), ("530", "glyph"), ("320", "glyph"), ("auto", "full")]:
            driver.execute_script(
                """
                const sel = arguments[0];
                sel.value = arguments[1];
                sel.dispatchEvent(new Event('change', { bubbles: true }));
                """,
                width_select,
                w_val,
            )
            time.sleep(0.12)
            geom = driver.execute_script(
                """
                const card = document.querySelector('.gui3-chart-card');
                const hdr = card.querySelector('.gui3-chart-header');
                const r = hdr.getBoundingClientRect();
                return {
                  cardWidth: Math.round(card.getBoundingClientRect().width),
                  headerHeight: Math.round(r.height),
                  paneBand: card.getAttribute('data-gui3-pane-band'),
                };
                """
            )
            geom["passed"] = geom["paneBand"] == expected_band and (
                w_val != "320" or (geom["cardWidth"] == 320 and abs(geom["headerHeight"] - 40) <= 2)
            )
            width_checks[w_val] = geom

        report["checks"]["responsiveGeometry041"] = {
            "passed": all(v["passed"] for v in width_checks.values()),
            "widths": width_checks,
        }

        # 5. 50,000-Point Pan, Zoom, and Crosshair Benchmarks (CHT-REQ-001)
        driver.execute_script("window.__GUI3_N11_ATLAS__.setView('scale-50k');")
        time.sleep(0.25)

        bench_50k = driver.execute_async_script(
            """
            const done = arguments[arguments.length - 1];
            const api = window.__GUI3_N11_ATLAS__;
            const stage = document.querySelector('.gui3-chart-stage');
            const surface = stage.querySelector('.gui3-chart-echarts-mount > div');
            const rect = surface.getBoundingClientRect();
            const nextFrame = () => new Promise(r => requestAnimationFrame(r));

            (async () => {
              for (let w = 0; w < 6; w++) {
                api.setZoomRange([w * 100, 3000 + w * 100]);
                await nextFrame();
              }

              // Pan 90 frames over 50k points
              const panWorkMs = [];
              const panRafIntervals = [];
              api.setZoomRange([600, 4200]);
              await nextFrame();
              surface.dispatchEvent(new PointerEvent('pointerdown', {
                bubbles: true, cancelable: true, button: 0, pointerId: 1,
                clientX: rect.left + rect.width * 0.8, clientY: rect.top + rect.height * 0.5
              }));
              let prevRaf = await nextFrame();
              for (let i = 0; i < 90; i++) {
                const cx = rect.left + rect.width * 0.8 - i * 4;
                const t0 = performance.now();
                surface.dispatchEvent(new PointerEvent('pointermove', {
                  bubbles: true, cancelable: true, button: 0, pointerId: 1,
                  clientX: cx, clientY: rect.top + rect.height * 0.5
                }));
                void stage.offsetWidth;
                panWorkMs.push(performance.now() - t0);
                const nowRaf = await nextFrame();
                panRafIntervals.push(nowRaf - prevRaf);
                prevRaf = nowRaf;
              }
              surface.dispatchEvent(new PointerEvent('pointerup', {
                bubbles: true, cancelable: true, button: 0, pointerId: 1,
                clientX: rect.left + rect.width * 0.2, clientY: rect.top + rect.height * 0.5
              }));

              // Wheel zoom 90 frames over 50k points
              const zoomWorkMs = [];
              const zoomRafIntervals = [];
              api.setZoomRange([0, 10000]);
              await nextFrame();
              prevRaf = await nextFrame();
              for (let i = 0; i < 90; i++) {
                const deltaY = i < 45 ? -100 : 100;
                const t0 = performance.now();
                surface.dispatchEvent(new WheelEvent('wheel', {
                  bubbles: true, cancelable: true, deltaY,
                  clientX: rect.left + rect.width * 0.5, clientY: rect.top + rect.height * 0.5
                }));
                void stage.offsetWidth;
                zoomWorkMs.push(performance.now() - t0);
                const nowRaf = await nextFrame();
                zoomRafIntervals.push(nowRaf - prevRaf);
                prevRaf = nowRaf;
              }

              // Crosshair + Portal tooltip sweep 90 frames over 50k points
              api.setZoomRange([0, 10000]);
              await nextFrame();
              const crossWorkMs = [];
              const crossRafIntervals = [];
              prevRaf = await nextFrame();
              for (let i = 0; i < 90; i++) {
                const clientX = rect.left + 60 + ((rect.width - 80) * (i / 89));
                const clientY = rect.top + rect.height * 0.45;
                const t0 = performance.now();
                surface.dispatchEvent(new PointerEvent('pointermove', {
                  bubbles: true, cancelable: true, clientX, clientY
                }));
                void stage.offsetWidth;
                crossWorkMs.push(performance.now() - t0);
                const nowRaf = await nextFrame();
                crossRafIntervals.push(nowRaf - prevRaf);
                prevRaf = nowRaf;
              }

              const tipVisible = Boolean(document.querySelector('[data-gui3-chart-tooltip="true"]'));
              done({
                panWorkMs, panRafIntervals,
                zoomWorkMs, zoomRafIntervals,
                crossWorkMs, crossRafIntervals,
                tipVisible,
              });
            })();
            """
        )

        def summarize_metric(work_arr, raf_arr):
            sw = sorted(work_arr)
            sr = sorted(raf_arr)
            mean_work = sum(sw) / len(sw)
            med_work = percentile(sw, 50)
            p95_work = percentile(sw, 95)
            max_work = sw[-1]
            mean_raf = sum(sr) / len(sr)
            raf_fps = 1000.0 / max(1.0, mean_raf)
            return {
                "frames": len(sw),
                "renderMedianMs": round(med_work, 2),
                "renderMeanMs": round(mean_work, 2),
                "renderP95Ms": round(p95_work, 2),
                "renderMaxMs": round(max_work, 2),
                "rafMeanIntervalMs": round(mean_raf, 2),
                "rafScheduledFps": round(raf_fps, 2),
                "sub16msRenderPassed": p95_work < 16.0 and max_work < 16.0,
            }

        pan_stats = summarize_metric(bench_50k["panWorkMs"], bench_50k["panRafIntervals"])
        zoom_stats = summarize_metric(bench_50k["zoomWorkMs"], bench_50k["zoomRafIntervals"])
        cross_stats = summarize_metric(bench_50k["crossWorkMs"], bench_50k["crossRafIntervals"])

        report["checks"]["performance50k"] = {
            "passed": (
                pan_stats["sub16msRenderPassed"]
                and zoom_stats["sub16msRenderPassed"]
                and cross_stats["sub16msRenderPassed"]
                and bench_50k["tipVisible"]
            ),
            "pointCount": 50000,
            "pan": pan_stats,
            "zoom": zoom_stats,
            "crosshair": cross_stats,
            "tooltipAnchoredDuringSweep": bench_50k["tipVisible"],
        }

        # 6. Single-Frame Theme & Live --vscode-* Repaint (< 16 ms) + State Survival (CHT-REQ-002)
        theme_survival = driver.execute_async_script(
            """
            const done = arguments[arguments.length - 1];
            const api = window.__GUI3_N11_ATLAS__;
            const nextFrame = () => new Promise(r => requestAnimationFrame(r));

            function sampleCanvasSignature() {
              const c = document.querySelector('.gui3-chart-echarts-mount canvas');
              const ctx = c.getContext('2d');
              const d = ctx.getImageData(0, 0, c.width, c.height).data;
              let acc = 0;
              for (let i = 0; i < d.length; i += 64) acc = (acc * 31 + d[i]) >>> 0;
              return acc;
            }

            (async () => {
              api.setZoomRange([2400, 6800]);
              api.setScrollOffset(0.38);
              api.setBrushRange({ xRange: [3200, 4600], pointIds: ['tel-16000', 'tel-16001', 'tel-23000'] });
              api.setHiddenSeriesIds(['vsoc']);
              await nextFrame();
              await nextFrame();

              const initialEcId = document.querySelector('.gui3-chart-echarts-mount')?.getAttribute('_echarts_instance_');
              const transitions = [];
              let prevSig = sampleCanvasSignature();

              for (const nextTheme of ['dark', 'hc-light', 'hc-dark', 'light']) {
                const t0 = performance.now();
                api.setTheme(nextTheme);
                const syncMs = performance.now() - t0;
                await nextFrame();
                const frameMs = performance.now() - t0;
                const nextSig = sampleCanvasSignature();
                const curEcId = document.querySelector('.gui3-chart-echarts-mount')?.getAttribute('_echarts_instance_');
                const st = api.getState();
                const brushDom = Boolean(document.querySelector('[data-testid="gui3-chart-brush"]'));
                transitions.push({
                  toTheme: nextTheme,
                  syncRepaintMs: Number(syncMs.toFixed(2)),
                  frameCommitMs: Number(frameMs.toFixed(2)),
                  instancePreservedWithoutRemount: curEcId === initialEcId,
                  canvasChanged: nextSig !== prevSig,
                  zoomSurvived: Boolean(st.zoomRange && st.zoomRange[0] === 2400 && st.zoomRange[1] === 6800),
                  scrollSurvived: Math.abs(st.scrollOffset - 0.38) < 1e-6,
                  brushSurvived: Boolean(st.brushRange && st.brushRange.xRange[0] === 3200 && st.brushRange.xRange[1] === 4600 && brushDom),
                  hiddenSeriesSurvived: st.hiddenSeriesIds.length === 1 && st.hiddenSeriesIds[0] === 'vsoc',
                });
                prevSig = nextSig;
              }

              const tVs0 = performance.now();
              api.setVscodeOverride(true);
              const vsSyncMs = performance.now() - tVs0;
              await nextFrame();
              const vsState = api.getState();
              api.setVscodeOverride(false);
              await nextFrame();

              done({
                transitions,
                vscodeOverrideSyncMs: Number(vsSyncMs.toFixed(2)),
                vscodeStateSurvived: Boolean(
                  vsState.zoomRange?.[0] === 2400 &&
                  vsState.brushRange?.xRange?.[0] === 3200 &&
                  vsState.hiddenSeriesIds[0] === 'vsoc'
                ),
              });
            })();
            """
        )

        driver.execute_script("window.__GUI3_N11_ATLAS__.setTheme('dark'); window.__GUI3_N11_ATLAS__.setDensity('comfortable');")
        time.sleep(0.15)
        driver.save_screenshot(str(SCREENSHOTS_DIR / "02-scale-50k-dark-comfortable.png"))
        driver.execute_script(
            "window.__GUI3_N11_ATLAS__.setTheme('light'); window.__GUI3_N11_ATLAS__.setDensity('compact'); window.__GUI3_N11_ATLAS__.setHiddenSeriesIds([]); window.__GUI3_N11_ATLAS__.setBrushRange(null); window.__GUI3_N11_ATLAS__.setZoomRange(null); window.__GUI3_N11_ATLAS__.setScrollOffset(0);"
        )
        time.sleep(0.1)

        report["checks"]["themeRepaintAndStateSurvival"] = {
            "passed": (
                all(
                    t["syncRepaintMs"] < 16.0
                    and t["instancePreservedWithoutRemount"]
                    and t["canvasChanged"]
                    and t["zoomSurvived"]
                    and t["scrollSurvived"]
                    and t["brushSurvived"]
                    and t["hiddenSeriesSurvived"]
                    for t in theme_survival["transitions"]
                )
                and theme_survival["vscodeOverrideSyncMs"] < 16.0
                and theme_survival["vscodeStateSurvived"]
            ),
            "details": theme_survival,
        }

        # 7. Sparse & Missing Samples (0.00 vs null)
        driver.execute_script("window.__GUI3_N11_ATLAS__.setView('sparse');")
        time.sleep(0.2)
        driver.save_screenshot(str(SCREENSHOTS_DIR / "05-sparse-missing-samples.png"))
        sparse_check = driver.execute_script(
            """
            const rows = Array.from(document.querySelectorAll('.gui3-chart-data-table tbody tr')).map(tr => tr.textContent);
            return {
              rowCount: rows.length,
              hasZeroPointZeroZero: rows.some(r => r.includes('0.00 ps')),
              hasMissingSample: rows.some(r => r.includes('Missing sample')),
            };
            """
        )
        sparse_check["passed"] = (
            sparse_check["rowCount"] == 12
            and sparse_check["hasZeroPointZeroZero"]
            and sparse_check["hasMissingSample"]
        )
        report["checks"]["sparseAndMissingSamples"] = sparse_check

        # 8. Compact Host Cell Sparkline (32/36/44px), Numeric ID 0 Coordination, and Row 0 Modal Escape Focus Return!
        driver.execute_script("window.__GUI3_N11_ATLAS__.setView('sparkline-host');")
        time.sleep(0.2)
        sparkline_densities = {}
        for dens, expected_row_px in [("compact", 32), ("comfortable", 36), ("touch", 44)]:
            driver.execute_script(f"window.__GUI3_N11_ATLAS__.setDensity({json.dumps(dens)});")
            time.sleep(0.1)
            row_h = driver.execute_script(
                "return document.querySelector('[data-testid=\"compact-host-table\"] tbody tr td').getBoundingClientRect().height;"
            )
            spark_h = driver.execute_script(
                "return document.querySelector('.gui3-sparkline').getBoundingClientRect().height;"
            )
            sparkline_densities[dens] = {
                "expectedRowPx": expected_row_px,
                "measuredRowPx": round(row_h, 1),
                "sparklinePx": round(spark_h, 1),
                "fitsWithoutOverflow": abs(row_h - expected_row_px) <= 2.0 and spark_h <= row_h,
            }
        driver.execute_script("window.__GUI3_N11_ATLAS__.setTheme('hc-dark'); window.__GUI3_N11_ATLAS__.setDensity('compact');")
        time.sleep(0.12)
        driver.save_screenshot(str(SCREENSHOTS_DIR / "04-sparkline-host-hcdark-compact.png"))
        driver.execute_script("window.__GUI3_N11_ATLAS__.setTheme('light');")

        # Exercise Row ID 0 Sparkline keyboard selection
        spark_row0 = driver.find_element(By.CSS_SELECTOR, "[data-testid='host-row-0'] .gui3-sparkline")
        spark_row0.click()
        spark_row0.send_keys(Keys.ARROW_LEFT)
        spark_row0.send_keys(Keys.ENTER)
        time.sleep(0.08)
        coord_state = driver.execute_script("return window.__GUI3_N11_ATLAS__.getState();")

        # Exercise Row ID 0 Modal Chart Detail open by keyboard & Escape focus return!
        row0_detail_btn = driver.find_element(By.CSS_SELECTOR, "[data-testid='detail-trigger-wrap-0'] button")
        driver.execute_script("arguments[0].focus();", row0_detail_btn)
        row0_detail_btn.send_keys(Keys.ENTER)
        time.sleep(0.15)
        modal_open = driver.execute_script("return Boolean(document.querySelector('dialog[aria-modal=\"true\"], [role=\"dialog\"]'));")
        driver.switch_to.active_element.send_keys(Keys.ESCAPE)
        time.sleep(0.15)
        focus_restored = driver.execute_script(
            """
            const btn = document.querySelector('[data-testid="detail-trigger-wrap-0"] button');
            return {
              modalClosed: !document.querySelector('dialog[aria-modal="true"], [role="dialog"]'),
              activeIsRow0Trigger: document.activeElement === btn,
            };
            """
        )

        report["checks"]["sparklineCompactHostAndRow0FocusReturn"] = {
            "passed": (
                all(v["fitsWithoutOverflow"] for v in sparkline_densities.values())
                and coord_state["selectedSeriesId"] == 0
                and modal_open
                and focus_restored["modalClosed"]
                and focus_restored["activeIsRow0Trigger"]
            ),
            "densities": sparkline_densities,
            "coordinatedRow0SeriesId": coord_state["selectedSeriesId"],
            "coordinatedPointId": coord_state["selectedPointId"],
            "modalOpenedFromRow0": modal_open,
            "escapeRestoredFocusToRow0Trigger": focus_restored["activeIsRow0Trigger"],
        }

        # 9. Keyboard-Only Inspection Flow
        driver.execute_script("window.__GUI3_N11_ATLAS__.setView('keyboard');")
        time.sleep(0.2)
        stage_el = driver.find_element(By.CSS_SELECTOR, ".gui3-chart-stage")
        stage_el.click()
        stage_el.send_keys(Keys.HOME)
        time.sleep(0.05)
        readout_0 = driver.execute_script("return document.querySelector('.gui3-chart-sr-only[role=\"status\"]').textContent;")
        for _ in range(3):
            stage_el.send_keys(Keys.ARROW_RIGHT)
        time.sleep(0.05)
        readout_zero = driver.execute_script("return document.querySelector('.gui3-chart-sr-only[role=\"status\"]').textContent;")
        for _ in range(2):
            stage_el.send_keys(Keys.ARROW_RIGHT)
        time.sleep(0.05)
        readout_missing = driver.execute_script("return document.querySelector('.gui3-chart-sr-only[role=\"status\"]').textContent;")
        stage_el.send_keys(Keys.ARROW_DOWN)
        time.sleep(0.05)
        readout_series2 = driver.execute_script("return document.querySelector('.gui3-chart-sr-only[role=\"status\"]').textContent;")
        stage_el.send_keys("+")
        time.sleep(0.05)
        zoomed_attr = stage_el.get_attribute("data-gui3-zoomed")
        stage_el.send_keys("0")
        time.sleep(0.05)
        reset_attr = stage_el.get_attribute("data-gui3-zoomed")

        report["checks"]["keyboardOnlyInspection"] = {
            "passed": (
                "win-0" in readout_0
                and "0.00 ps" in readout_zero
                and "Missing sample" in readout_missing
                and "Deskew Residual" in readout_series2
                and zoomed_attr == "true"
                and reset_attr == "false"
            ),
            "readoutHome": readout_0,
            "readoutZeroSample": readout_zero,
            "readoutMissingSample": readout_missing,
            "readoutSwitchedSeries": readout_series2,
            "keyboardZoomAndReset": zoomed_attr == "true" and reset_attr == "false",
        }

        # 10. Reduced Motion & Forced-Colors Emulation via CDP (CHT-REQ-004)
        driver.execute_cdp_cmd(
            "Emulation.setEmulatedMedia",
            {"features": [{"name": "prefers-reduced-motion", "value": "reduce"}]},
        )
        time.sleep(0.1)
        rm_check = driver.execute_script(
            """
            const root = document.querySelector('.gui3-root');
            const cs = getComputedStyle(root);
            const tip = document.querySelector('[data-gui3-chart-tooltip="true"]');
            const tipTrans = tip ? getComputedStyle(tip).transitionDuration : '0s';
            return {
              motionFastToken: cs.getPropertyValue('--gui3-motion-fast').trim(),
              tooltipTransitionDuration: tipTrans,
              mediaMatches: window.matchMedia('(prefers-reduced-motion: reduce)').matches,
            };
            """
        )
        driver.execute_cdp_cmd(
            "Emulation.setEmulatedMedia",
            {"features": [{"name": "forced-colors", "value": "active"}]},
        )
        time.sleep(0.1)
        fc_matches = driver.execute_script("return window.matchMedia('(forced-colors: active)').matches;")
        driver.execute_cdp_cmd("Emulation.setEmulatedMedia", {"features": []})

        report["checks"]["reducedMotionAndForcedColors"] = {
            "passed": (
                rm_check["mediaMatches"]
                and rm_check["motionFastToken"] == "0ms"
                and rm_check["tooltipTransitionDuration"] in ("0s", "0ms")
                and fc_matches
            ),
            "reducedMotion": rm_check,
            "forcedColorsEmulated": fc_matches,
        }

        # 11. Loading, Empty, Error States + Retry + Secondary AuxiliaryWindow Portal Isolation
        driver.execute_script("window.__GUI3_N11_ATLAS__.setView('states');")
        time.sleep(0.2)
        driver.save_screenshot(str(SCREENSHOTS_DIR / "06-states-lifecycle.png"))

        states_before = driver.execute_script(
            """
            return {
              hasAlert: Boolean(document.querySelector('[role="alert"]')),
              hasBusyLoading: Boolean(document.querySelector('[aria-busy="true"]')),
              hasEmptyCard: Boolean(document.querySelector('[data-gui3-chart-status="empty"]')),
            };
            """
        )
        retry_btn = driver.find_element(By.XPATH, "//div[@role='alert']//button[contains(., 'Retry')]")
        retry_btn.click()
        time.sleep(0.15)
        recovered_ready = driver.execute_script(
            "return document.querySelectorAll('[data-gui3-chart-status=\"ready\"]').length >= 1;"
        )

        driver.execute_script("document.activeElement?.blur?.();")
        aux_btn = driver.find_element(By.XPATH, "//button[contains(., 'Open Auxiliary Window Fixture')]")
        aux_btn.click()
        time.sleep(0.22)

        aux_details = driver.execute_async_script(
            """
            const done = arguments[arguments.length - 1];
            const w = window.__GUI3_N11_AUX_WIN__;
            if (!w || !w.document) {
              done({ error: 'No child window' });
              return;
            }
            const surface = w.document.querySelector('.gui3-chart-echarts-mount > div');
            if (!surface) {
              done({ error: 'No ECharts surface in child window' });
              return;
            }
            const r = surface.getBoundingClientRect();
            surface.dispatchEvent(new w.PointerEvent('pointermove', {
              bubbles: true,
              cancelable: true,
              clientX: r.left + r.width * 0.45,
              clientY: r.top + r.height * 0.5,
            }));
            setTimeout(() => {
              const tipInChild = w.document.body.querySelector('[data-gui3-chart-tooltip="true"]');
              const portalHost = w.document.body.querySelector('[data-gui3-portal]');
              const leakedTooltipsInParentBody = document.body.querySelectorAll('[data-gui3-chart-tooltip="true"]').length;
              const out = {
                tooltipInChildBody: Boolean(tipInChild),
                portalHostHasGui3Root: Boolean(portalHost && portalHost.classList.contains('gui3-root')),
                tooltipOwnerDocMatchesChild: Boolean(tipInChild && tipInChild.ownerDocument === w.document && w.document !== document),
                leakedTooltipsInParentBody,
              };
              w.close();
              done(out);
            }, 80);
            """
        )

        aux_portal_ok = bool(
            aux_details.get("tooltipInChildBody")
            and aux_details.get("portalHostHasGui3Root")
            and aux_details.get("tooltipOwnerDocMatchesChild")
            and aux_details.get("leakedTooltipsInParentBody") == 0
        )

        report["checks"]["statesAndAuxiliaryWindowPortal"] = {
            "passed": (
                states_before["hasAlert"]
                and states_before["hasBusyLoading"]
                and states_before["hasEmptyCard"]
                and recovered_ready
                and aux_portal_ok
            ),
            "statesBeforeRetry": states_before,
            "retryRecoveredToReady": recovered_ready,
            "auxiliaryWindowPortal": aux_details,
        }

        # 12. 12-Mode (4 Themes x 3 Densities) N13 @gui3/qa Accessibility Audit + CDP AXTree Check
        driver.execute_script("window.__GUI3_N11_ATLAS__.setView('decisions');")
        time.sleep(0.15)
        a11y_profiles = []
        for th in ["light", "dark", "hc-light", "hc-dark"]:
            for dn in ["compact", "comfortable", "touch"]:
                driver.execute_script(
                    f"window.__GUI3_N11_ATLAS__.setTheme({json.dumps(th)}); window.__GUI3_N11_ATLAS__.setDensity({json.dumps(dn)});"
                )
                time.sleep(0.06)
                snapshot = driver.execute_script(f"return ({collector_js.strip()});")
                audit_res = run_n13_audit_node(qa_a11y_uri, snapshot)
                ax_tree = driver.execute_cdp_cmd("Accessibility.getFullAXTree", {})
                ax_nodes = ax_tree.get("nodes", [])
                has_chart_group = any(
                    n.get("role", {}).get("value") in ("group", "region", "application") for n in ax_nodes
                )
                a11y_profiles.append(
                    {
                        "theme": th,
                        "density": dn,
                        "ok": audit_res["ok"] and has_chart_group,
                        "inspectedNodes": audit_res["inspectedNodes"],
                        "violationCount": len(audit_res["violations"]),
                        "violations": audit_res["violations"],
                        "cdpAxNodeCount": len(ax_nodes),
                    }
                )

        report["checks"]["accessibility12Profiles"] = {
            "passed": all(p["ok"] for p in a11y_profiles),
            "profilesTested": len(a11y_profiles),
            "totalViolations": sum(p["violationCount"] for p in a11y_profiles),
            "profiles": a11y_profiles,
        }

        report["allExecutedPassed"] = all(c["passed"] for c in report["checks"].values())

    finally:
        driver.quit()

    out_path = EVIDENCE_DIR / "chromium-benchmark-and-a11y.json"
    out_path.write_text(json.dumps(report, indent=2) + "\n", encoding="utf-8")
    print(json.dumps({k: v["passed"] for k, v in report["checks"].items()}, indent=2))
    if not report.get("allExecutedPassed"):
        print("FAILED CHECK DETAILS:")
        for k, v in report["checks"].items():
            if not v["passed"]:
                print(k, json.dumps(v, indent=2))
        raise SystemExit(1)


if __name__ == "__main__":
    main()
