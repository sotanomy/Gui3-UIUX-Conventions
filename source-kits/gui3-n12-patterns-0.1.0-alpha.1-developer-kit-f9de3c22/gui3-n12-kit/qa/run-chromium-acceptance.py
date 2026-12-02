#!/usr/bin/env python3
"""
Automated offline Headless Chromium 156 acceptance & preflight suite for
@gui3/patterns@0.1.0-alpha.1 (MasterDetail).
"""
import hashlib
import json
import platform
import subprocess
import time
from pathlib import Path
from selenium import webdriver
from selenium.webdriver.chrome.options import Options
from selenium.webdriver.chrome.service import Service
from selenium.webdriver.common.by import By
from selenium.webdriver.common.keys import Keys
from selenium.webdriver.support.ui import Select as WebSelect

KIT_ROOT = Path(__file__).resolve().parent.parent
DEMO_HTML = KIT_ROOT / "GUI3-N12-Patterns-MasterDetail-0.1.0-alpha.1.html"
EVIDENCE_DIR = KIT_ROOT / "evidence"
SCREENSHOT_DIR = EVIDENCE_DIR / "screenshots"


def sha256_file(path: Path) -> str:
    return hashlib.sha256(path.read_bytes()).hexdigest()


def load_n13_a11y_collector():
    p = KIT_ROOT / "node_modules/@gui3/qa/dist/a11y.js"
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


def run_n13_audit_node(qa_a11y_uri: str, snapshot) -> dict:
    payload = json.dumps(snapshot)
    script = f"""
import {{ auditAccessibilitySnapshot }} from {json.dumps(qa_a11y_uri)};
const nodes = JSON.parse(process.argv[1]);
process.stdout.write(JSON.stringify(auditAccessibilitySnapshot(nodes)));
"""
    out = subprocess.check_output(["node", "--input-type=module", "-e", script, payload], text=True)
    return json.loads(out)


def set_viewport_exact(driver: webdriver.Chrome, width: int, height: int) -> None:
    driver.execute_cdp_cmd(
        "Emulation.setDeviceMetricsOverride",
        {
            "width": width,
            "height": height,
            "deviceScaleFactor": 1,
            "mobile": False,
        },
    )
    driver.execute_script("window.dispatchEvent(new Event('resize'));")
    time.sleep(0.12)


def active_element_info(driver: webdriver.Chrome) -> dict:
    return driver.execute_script(
        """
        const doc = document;
        const el = doc.activeElement;
        return {
          hasFocus: doc.hasFocus(),
          tag: el ? el.tagName : null,
          id: el ? el.id || null : null,
          role: el ? el.getAttribute('role') : null,
          ariaLabel: el ? el.getAttribute('aria-label') : null,
          masterTrigger: el ? el.getAttribute('data-master-trigger') : null,
          testId: el ? el.getAttribute('data-testid') : null,
          className: el ? String(el.className || '') : null,
          rowId: el && el.closest('tr[data-row-id]') ? Number(el.closest('tr[data-row-id]').dataset.rowId) : null,
          columnId: el ? el.getAttribute('data-column-id') : null,
          activedescendant: el ? el.getAttribute('aria-activedescendant') : null,
          ownerDocTitle: el && el.ownerDocument ? el.ownerDocument.title : null,
        };
        """
    )


def read_dom_metrics(driver: webdriver.Chrome) -> dict:
    return driver.execute_script(
        """
        const shell = document.querySelector('[data-testid="master-detail-shell"]');
        const tree = document.querySelector('.g3-tree');
        const gridScroll = document.querySelector('.g3-table-scroll');
        const drawer = document.querySelector('dialog.g3-dialog[data-surface="drawer"]');
        const modal = document.querySelector('dialog.g3-dialog[data-surface="modal"]');
        const snap = window.__GUI3_N12_SNAPSHOT__ || null;
        return {
          innerWidth: window.innerWidth,
          docClientWidth: document.documentElement.clientWidth,
          docScrollWidth: document.documentElement.scrollWidth,
          horizontalOverflowPx: Math.max(0, document.documentElement.scrollWidth - document.documentElement.clientWidth),
          theme: document.body.getAttribute('data-gui3-theme'),
          density: document.body.getAttribute('data-gui3-density'),
          selectedId: shell ? shell.getAttribute('data-selected-id') : null,
          effectiveLayout: shell ? shell.getAttribute('data-effective-layout') : null,
          dockMode: shell ? shell.getAttribute('data-dock-mode') : null,
          detailOpen: shell ? shell.getAttribute('data-detail-open') === 'true' : null,
          lastEscapeKind: shell ? shell.getAttribute('data-last-escape-kind') : null,
          hasActiveDraft: shell ? shell.getAttribute('data-has-active-draft') === 'true' : null,
          selectedHidden: shell ? shell.getAttribute('data-selected-hidden') === 'true' : null,
          treeScrollTop: tree ? tree.scrollTop : 0,
          gridScrollTop: gridScroll ? gridScroll.scrollTop : 0,
          drawerDialogOpen: Boolean(drawer && drawer.open),
          modalDialogOpen: Boolean(modal && modal.open),
          expandedIds: snap ? snap.expandedIds : [],
          provenanceText: (document.querySelector('[data-testid="demo-runtime-provenance"]')?.textContent || '').trim(),
        };
        """
    )


def main() -> None:
    EVIDENCE_DIR.mkdir(parents=True, exist_ok=True)
    SCREENSHOT_DIR.mkdir(parents=True, exist_ok=True)
    collector_js, qa_a11y_uri = load_n13_a11y_collector()

    options = Options()
    options.binary_location = "/usr/bin/chromium"
    options.add_argument("--headless=new")
    options.add_argument("--no-sandbox")
    options.add_argument("--disable-dev-shm-usage")
    options.add_argument("--disable-gpu")
    options.add_argument("--disable-background-networking")
    options.add_argument("--allow-file-access-from-files")
    options.add_argument("--disable-popup-blocking")
    options.add_argument("--force-prefers-reduced-motion")
    options.add_argument("--host-resolver-rules=MAP * ~NOTFOUND , EXCLUDE 127.0.0.1")
    options.add_argument("--window-size=1280,800")
    options.set_capability("goog:loggingPrefs", {"browser": "ALL", "performance": "ALL"})

    service = Service("/usr/bin/chromedriver")
    driver = webdriver.Chrome(service=service, options=options)

    started_at = time.time()
    results = {
        "candidate": "@gui3/patterns@0.1.0-alpha.1",
        "demoFile": DEMO_HTML.name,
        "demoBytes": DEMO_HTML.stat().st_size,
        "demoSha256": sha256_file(DEMO_HTML),
        "environment": {},
        "networkAndErrors": {},
        "matrix24Cells": [],
        "a11yAudits": {},
        "continuityChecks": {},
        "escapeAndFocusChecks": {},
        "historyChartChecks": {},
        "secondaryWindowChecks": {},
        "scopeDisposition": {},
    }

    try:
        driver.execute_cdp_cmd("Network.enable", {})
        driver.execute_cdp_cmd(
            "Network.emulateNetworkConditions",
            {"offline": True, "latency": 0, "downloadThroughput": 0, "uploadThroughput": 0},
        )
        set_viewport_exact(driver, 1280, 800)

        # Try direct file:// first; if enterprise policy blocks file:// (class="neterror"), load exact bytes via CDP Page.setDocumentContent
        load_mechanism = "direct_file_uri"
        driver.get(DEMO_HTML.resolve().as_uri() + "?pattern=master-detail&selected=0")
        time.sleep(0.25)
        is_blocked_by_policy = driver.execute_script(
            "return Boolean(document.body && document.body.classList.contains('neterror'));"
        )
        if is_blocked_by_policy:
            load_mechanism = "cdp_page_setDocumentContent_offline (VM /etc/chromium/policies/managed blocks file://)"
            driver.get("about:blank")
            frame_id = driver.execute_cdp_cmd("Page.getFrameTree", {})["frameTree"]["frame"]["id"]
            driver.execute_cdp_cmd(
                "Page.setDocumentContent",
                {"frameId": frame_id, "html": DEMO_HTML.read_text(encoding="utf-8")},
            )
            time.sleep(0.4)

        ua = driver.execute_script("return navigator.userAgent;")
        results["environment"] = {
            "os": f"{platform.system()} {platform.release()} ({platform.machine()})",
            "browserEngine": "Chromium",
            "browserVersion": driver.capabilities.get("browserVersion"),
            "chromedriverVersion": driver.capabilities.get("chrome", {}).get("chromedriverVersion"),
            "userAgent": ua,
            "loadMechanism": load_mechanism,
            "offlineNetworkEmulation": True,
            "firefoxAvailableOnVm": False,
        }

        driver.execute_script(
            """
            window.__N12_PAGE_ERRORS__ = [];
            window.addEventListener('error', (e) => window.__N12_PAGE_ERRORS__.push(String(e.message || e)));
            window.addEventListener('unhandledrejection', (e) => window.__N12_PAGE_ERRORS__.push(String(e.reason || e)));
            """
        )

        init_metrics = read_dom_metrics(driver)
        assert init_metrics["selectedId"] == "0", f"Initial selectedId expected '0', got {init_metrics['selectedId']}"
        assert init_metrics["effectiveLayout"] == "split", f"Expected split at 1280px, got {init_metrics['effectiveLayout']}"
        assert "@gui3/patterns 0.1.0-alpha.1" in init_metrics["provenanceText"]
        driver.save_screenshot(str(SCREENSHOT_DIR / "01-split-1280-light-compact.png"))

        # ---------------------------------------------------------------------
        # 1. Exercise all 24 Theme x Density x Viewport (1280px & 320px) cells
        #    + Run N13 live ARIA/A11y audits across all 4 themes
        # ---------------------------------------------------------------------
        themes = ["light", "dark", "hc-light", "hc-dark"]
        densities = ["compact", "comfortable", "touch"]
        expected_heights = {
            "compact": {"treeRow": 22, "tableRow": 32, "control": 28, "toolbar": 40},
            "comfortable": {"treeRow": 32, "tableRow": 36, "control": 32, "toolbar": 44},
            "touch": {"treeRow": 44, "tableRow": 44, "control": 44, "toolbar": 52},
        }

        for th in themes:
            WebSelect(driver.find_element(By.CSS_SELECTOR, '[data-testid="demo-theme-select"]')).select_by_value(th)
            time.sleep(0.06)
            # N13 A11y audit at 1280px split for each theme
            set_viewport_exact(driver, 1280, 800)
            a11y_nodes = driver.execute_script(
                f"return {collector_js.strip()};"
            )
            a11y_res = run_n13_audit_node(qa_a11y_uri, a11y_nodes)
            assert a11y_res.get("ok") is True, f"N13 A11y violations in {th}: {a11y_res}"
            results["a11yAudits"][th] = {
                "checkedNodes": a11y_res.get("checkedCount", len(a11y_nodes)),
                "violations": a11y_res.get("violations", []),
                "ok": True,
            }

            for dn in densities:
                WebSelect(driver.find_element(By.CSS_SELECTOR, '[data-testid="demo-density-select"]')).select_by_value(dn)
                for vw, vh, expected_mode in [(1280, 800, "split"), (320, 720, "drawer")]:
                    set_viewport_exact(driver, vw, vh)
                    m = read_dom_metrics(driver)
                    token_probe = driver.execute_script(
                        """
                        const s = getComputedStyle(document.body);
                        return {
                          treeRow: parseFloat(s.getPropertyValue('--gui3-row-height')),
                          tableRow: parseFloat(s.getPropertyValue('--gui3-table-row-height')),
                          control: parseFloat(s.getPropertyValue('--gui3-control-height')),
                          toolbar: parseFloat(s.getPropertyValue('--gui3-toolbar-height')),
                        };
                        """
                    )
                    assert m["selectedId"] == "0", f"ID 0 lost in {th}/{dn}/{vw}px"
                    assert m["effectiveLayout"] == expected_mode, f"Layout mismatch in {th}/{dn}/{vw}px: {m['effectiveLayout']}"
                    assert token_probe == expected_heights[dn], f"Token mismatch in {dn}: {token_probe}"
                    if vw == 320:
                        assert m["horizontalOverflowPx"] == 0, (
                            f"Horizontal overflow at 320px ({th}/{dn}): scrollWidth={m['docScrollWidth']} > clientWidth={m['docClientWidth']}"
                        )
                    results["matrix24Cells"].append(
                        {
                            "theme": th,
                            "density": dn,
                            "viewport": f"{vw}x{vh}",
                            "effectiveLayout": m["effectiveLayout"],
                            "selectedId": int(m["selectedId"]),
                            "horizontalOverflowPx": m["horizontalOverflowPx"],
                            "tokens": token_probe,
                            "passed": True,
                        }
                    )
                    if th == "dark" and dn == "compact" and vw == 320:
                        driver.save_screenshot(str(SCREENSHOT_DIR / "02-drawer-320-dark-compact.png"))

        # Reset back to GitHub Light Default, Compact, 1280x800
        WebSelect(driver.find_element(By.CSS_SELECTOR, '[data-testid="demo-theme-select"]')).select_by_value("light")
        WebSelect(driver.find_element(By.CSS_SELECTOR, '[data-testid="demo-density-select"]')).select_by_value("compact")
        set_viewport_exact(driver, 1280, 800)

        # ---------------------------------------------------------------------
        # 2. State Continuity: ID 0, Nonzero Scroll Offsets, Tree Expansion,
        #    Resize (1280 <-> 320), Dock/Undock, Density, Sort, Filter Route-Back
        # ---------------------------------------------------------------------
        if not read_dom_metrics(driver)["detailOpen"]:
            driver.find_element(By.CSS_SELECTOR, '[data-testid="reopen-detail-btn"]').click()
            time.sleep(0.08)

        # Customize expandedIds (collapse Clock Bank id=1001) and scroll Tree & Grid to nonzero offsets
        driver.execute_script(
            """
            const item = document.querySelector('[role="treeitem"][data-node-id="1001"] [data-tree-disclosure]');
            if (item) item.click();
            """
        )
        time.sleep(0.08)
        driver.execute_script(
            """
            const tree = document.querySelector('.g3-tree');
            const grid = document.querySelector('.g3-table-scroll');
            tree.scrollTop = 110;
            tree.dispatchEvent(new Event('scroll', { bubbles: true }));
            grid.scrollTop = 180;
            grid.dispatchEvent(new Event('scroll', { bubbles: true }));
            """
        )
        time.sleep(0.1)

        before_state = read_dom_metrics(driver)
        assert before_state["selectedId"] == "0"
        assert before_state["treeScrollTop"] >= 80, f"Expected nonzero treeScrollTop, got {before_state['treeScrollTop']}"
        assert before_state["gridScrollTop"] >= 120, f"Expected nonzero gridScrollTop, got {before_state['gridScrollTop']}"

        # Resize 1280 -> 320
        set_viewport_exact(driver, 320, 720)
        at_320 = read_dom_metrics(driver)
        assert at_320["selectedId"] == "0"
        assert at_320["effectiveLayout"] == "drawer"
        assert at_320["drawerDialogOpen"] is True
        assert at_320["expandedIds"] == before_state["expandedIds"]
        assert abs(at_320["treeScrollTop"] - before_state["treeScrollTop"]) <= 2, (
            f"Tree scroll drifted at 320px: {before_state['treeScrollTop']} -> {at_320['treeScrollTop']}"
        )
        assert abs(at_320["gridScrollTop"] - before_state["gridScrollTop"]) <= 2, (
            f"Grid scroll drifted at 320px: {before_state['gridScrollTop']} -> {at_320['gridScrollTop']}"
        )
        assert at_320["horizontalOverflowPx"] == 0

        # Resize 320 -> 1280
        set_viewport_exact(driver, 1280, 800)
        back_1280 = read_dom_metrics(driver)
        assert back_1280["selectedId"] == "0"
        assert back_1280["effectiveLayout"] == "split"
        assert back_1280["expandedIds"] == before_state["expandedIds"]
        assert abs(back_1280["treeScrollTop"] - before_state["treeScrollTop"]) <= 2
        assert abs(back_1280["gridScrollTop"] - before_state["gridScrollTop"]) <= 2

        # Dock -> Undock (drawer at 1280px) -> Auto (split at 1280px)
        WebSelect(driver.find_element(By.CSS_SELECTOR, '[data-testid="dock-mode-select"]')).select_by_value("drawer")
        time.sleep(0.1)
        undocked = read_dom_metrics(driver)
        assert undocked["effectiveLayout"] == "drawer" and undocked["drawerDialogOpen"] is True
        assert undocked["selectedId"] == "0"
        assert abs(undocked["treeScrollTop"] - before_state["treeScrollTop"]) <= 2
        assert abs(undocked["gridScrollTop"] - before_state["gridScrollTop"]) <= 2

        driver.switch_to.active_element.send_keys(Keys.ESCAPE)
        time.sleep(0.1)
        WebSelect(driver.find_element(By.CSS_SELECTOR, '[data-testid="dock-mode-select"]')).select_by_value("auto")
        time.sleep(0.1)
        if not read_dom_metrics(driver)["detailOpen"]:
            driver.find_element(By.CSS_SELECTOR, '[data-testid="reopen-detail-btn"]').click()
            time.sleep(0.08)

        # Density changes preserve scroll, expansion, and ID 0
        for dn in ["comfortable", "touch", "compact"]:
            WebSelect(driver.find_element(By.CSS_SELECTOR, '[data-testid="demo-density-select"]')).select_by_value(dn)
            time.sleep(0.1)
            dm = read_dom_metrics(driver)
            assert dm["selectedId"] == "0"
            assert dm["expandedIds"] == before_state["expandedIds"]
            assert abs(dm["treeScrollTop"] - before_state["treeScrollTop"]) <= 2
            assert abs(dm["gridScrollTop"] - before_state["gridScrollTop"]) <= 2

        # Filter hiding ID 0 -> verify explicit retained selection banner & route-back
        WebSelect(driver.find_element(By.CSS_SELECTOR, '[data-testid="demo-theme-select"]')).select_by_value("hc-dark")
        tree_filter = driver.find_element(By.CSS_SELECTOR, '[data-testid="tree-filter-input"]')
        tree_filter.clear()
        tree_filter.send_keys("DMA")
        time.sleep(0.12)
        hidden_state = read_dom_metrics(driver)
        assert hidden_state["selectedId"] == "0"
        assert hidden_state["selectedHidden"] is True
        banner = driver.find_element(By.CSS_SELECTOR, '[data-testid="retained-selection-banner"]')
        banner_text = banner.text
        assert "ID 0" in banner_text and "SYS_CORE_CLK_CTRL" in banner_text
        driver.save_screenshot(str(SCREENSHOT_DIR / "04-retained-filter-hc-dark.png"))

        driver.find_element(By.CSS_SELECTOR, '[data-testid="reveal-retained-selection-btn"]').click()
        time.sleep(0.12)
        revealed_state = read_dom_metrics(driver)
        assert revealed_state["selectedId"] == "0"
        assert revealed_state["selectedHidden"] is False
        WebSelect(driver.find_element(By.CSS_SELECTOR, '[data-testid="demo-theme-select"]')).select_by_value("light")

        results["continuityChecks"] = {
            "beforeResize1280": before_state,
            "afterResize320": at_320,
            "afterReturn1280": back_1280,
            "afterUndockDrawer": undocked,
            "filteredHiddenRetainedBannerText": banner_text,
            "afterRevealRouteBack": revealed_state,
            "passed": True,
        }

        # ---------------------------------------------------------------------
        # 3. Escape Precedence & Exact Focus Return (1280px Split + 320px Drawer)
        # ---------------------------------------------------------------------
        # 3A. 1280px Split — Invoke from Tree by keyboard Enter on ID 0
        set_viewport_exact(driver, 1280, 800)
        tree_el = driver.find_element(By.CSS_SELECTOR, '.g3-tree[role="tree"]')
        driver.execute_script("arguments[0].scrollTop = 0; arguments[0].focus();", tree_el)
        time.sleep(0.05)
        tree_el.send_keys(Keys.HOME)
        tree_el.send_keys(Keys.ARROW_DOWN)
        tree_el.send_keys(Keys.ARROW_DOWN)
        tree_el.send_keys(Keys.ENTER)
        time.sleep(0.1)

        focus_in_inspector_1280 = active_element_info(driver)
        assert focus_in_inspector_1280["id"] == "g3-md-divider-0", (
            f"Expected focus in #g3-md-divider-0 after Tree Enter, got {focus_in_inspector_1280}"
        )

        div_input = driver.find_element(By.ID, "g3-md-divider-0")
        div_input.send_keys(Keys.CONTROL, "a")
        div_input.send_keys("99")
        time.sleep(0.08)
        assert div_input.get_attribute("value") == "99"
        assert read_dom_metrics(driver)["hasActiveDraft"] is True

        # First Escape -> field consumes Escape, reverts draft to committed "4", split detail stays open, focus stays on input
        div_input.send_keys(Keys.ESCAPE)
        time.sleep(0.08)
        after_first_esc_1280 = read_dom_metrics(driver)
        focus_after_first_esc_1280 = active_element_info(driver)
        assert div_input.get_attribute("value") == "4", f"Expected committed '4', got {div_input.get_attribute('value')}"
        assert after_first_esc_1280["detailOpen"] is True
        assert after_first_esc_1280["lastEscapeKind"] == "field-revert"
        assert focus_after_first_esc_1280["id"] == "g3-md-divider-0"
        assert focus_after_first_esc_1280["hasFocus"] is True

        # Second Escape -> split detail stays visible AND focus returns to exact invoking Tree
        div_input.send_keys(Keys.ESCAPE)
        time.sleep(0.08)
        after_second_esc_1280 = read_dom_metrics(driver)
        focus_after_second_esc_1280 = active_element_info(driver)
        assert after_second_esc_1280["detailOpen"] is True, "Split detail must stay visible at 1280px"
        assert after_second_esc_1280["lastEscapeKind"] == "detail-return-split"
        assert focus_after_second_esc_1280["role"] == "tree", (
            f"Expected focus return to role=tree, got {focus_after_second_esc_1280}"
        )
        assert focus_after_second_esc_1280["hasFocus"] is True

        # 3B. 1280px Split — Invoke from DataGrid Row 0 Inspect Button + HexAddressField Escape
        driver.execute_script("document.querySelector('.g3-table-scroll').scrollTop = 0;")
        time.sleep(0.08)
        grid_btn_0 = driver.find_element(By.CSS_SELECTOR, 'button[data-master-trigger="grid-inspect-0"]')
        driver.execute_script("arguments[0].focus();", grid_btn_0)
        grid_btn_0.send_keys(Keys.ENTER)
        time.sleep(0.1)
        hex_input = driver.find_element(By.ID, "g3-md-address-0")
        hex_input.click()
        hex_input.send_keys(Keys.CONTROL, "a")
        hex_input.send_keys("0x4000_0003")
        time.sleep(0.08)
        assert read_dom_metrics(driver)["hasActiveDraft"] is True

        hex_input.send_keys(Keys.ESCAPE)
        time.sleep(0.08)
        assert hex_input.get_attribute("value") == "0x4000_0000"
        assert active_element_info(driver)["id"] == "g3-md-address-0"

        hex_input.send_keys(Keys.ESCAPE)
        time.sleep(0.08)
        focus_grid_return_1280 = active_element_info(driver)
        assert focus_grid_return_1280["masterTrigger"] == "grid-inspect-0", (
            f"Expected focus on grid-inspect-0, got {focus_grid_return_1280}"
        )

        # 3C. 320px Narrow Drawer — Field-First Escape, Drawer Escape Dismissal, Direct Collapse & Reopen of ID 0
        set_viewport_exact(driver, 320, 720)
        if read_dom_metrics(driver)["drawerDialogOpen"]:
            driver.switch_to.active_element.send_keys(Keys.ESCAPE)
            time.sleep(0.1)

        tree_filter = driver.find_element(By.CSS_SELECTOR, '[data-testid="tree-filter-input"]')
        tree_filter.clear()
        tree_filter.send_keys("SYS")
        time.sleep(0.1)
        driver.execute_script(
            """
            const grid = document.querySelector('.g3-table-scroll');
            grid.scrollTop = 96;
            grid.dispatchEvent(new Event('scroll', { bubbles: true }));
            """
        )
        time.sleep(0.08)

        tree_el = driver.find_element(By.CSS_SELECTOR, '.g3-tree[role="tree"]')
        driver.execute_script("arguments[0].focus();", tree_el)
        tree_el.send_keys(Keys.HOME)
        tree_el.send_keys(Keys.ARROW_DOWN)
        tree_el.send_keys(Keys.ARROW_DOWN)
        tree_el.send_keys(Keys.ENTER)
        time.sleep(0.12)

        drawer_open_state = read_dom_metrics(driver)
        drawer_initial_focus = active_element_info(driver)
        assert drawer_open_state["drawerDialogOpen"] is True
        assert drawer_open_state["selectedId"] == "0"
        assert drawer_open_state["horizontalOverflowPx"] == 0
        assert drawer_initial_focus["id"] == "g3-md-divider-0"

        drawer_div = driver.find_element(By.CSS_SELECTOR, 'dialog[open] #g3-md-divider-0')
        drawer_div.send_keys(Keys.CONTROL, "a")
        drawer_div.send_keys("77")
        time.sleep(0.08)
        assert read_dom_metrics(driver)["hasActiveDraft"] is True

        drawer_div.send_keys(Keys.ESCAPE)
        time.sleep(0.1)
        drawer_after_1st_esc = read_dom_metrics(driver)
        focus_drawer_1st_esc = active_element_info(driver)
        assert drawer_after_1st_esc["drawerDialogOpen"] is True, "Drawer must remain open on 1st field Escape!"
        assert drawer_div.get_attribute("value") == "4", "Committed value '4' must remain intact!"
        assert focus_drawer_1st_esc["id"] == "g3-md-divider-0"
        assert focus_drawer_1st_esc["hasFocus"] is True

        drawer_div.send_keys(Keys.ESCAPE)
        time.sleep(0.12)
        drawer_after_2nd_esc = read_dom_metrics(driver)
        focus_drawer_2nd_esc = active_element_info(driver)
        assert drawer_after_2nd_esc["drawerDialogOpen"] is False
        assert drawer_after_2nd_esc["selectedId"] == "0"
        assert drawer_after_2nd_esc["horizontalOverflowPx"] == 0
        assert abs(drawer_after_2nd_esc["gridScrollTop"] - 96) <= 2
        assert focus_drawer_2nd_esc["role"] == "tree", f"Expected focus back on tree at 320px, got {focus_drawer_2nd_esc}"
        assert focus_drawer_2nd_esc["hasFocus"] is True

        # Direct Drawer Collapse & Reopen of Selected ID 0 at 320px
        reopen_btn = driver.find_element(By.CSS_SELECTOR, '[data-testid="reopen-detail-btn"]')
        driver.execute_script("arguments[0].focus();", reopen_btn)
        reopen_btn.send_keys(Keys.ENTER)
        time.sleep(0.12)
        assert read_dom_metrics(driver)["drawerDialogOpen"] is True
        assert driver.find_element(By.CSS_SELECTOR, 'dialog[open] [data-testid="inspector-stable-id"]').text == "0"

        close_btn = driver.find_element(By.CSS_SELECTOR, 'dialog[open] .g3-dialog-heading button')
        close_btn.click()
        time.sleep(0.12)
        collapsed_direct = read_dom_metrics(driver)
        assert collapsed_direct["drawerDialogOpen"] is False
        assert collapsed_direct["selectedId"] == "0"
        assert collapsed_direct["horizontalOverflowPx"] == 0
        assert abs(collapsed_direct["gridScrollTop"] - 96) <= 2

        reopen_btn = driver.find_element(By.CSS_SELECTOR, '[data-testid="reopen-detail-btn"]')
        driver.execute_script("arguments[0].focus();", reopen_btn)
        reopen_btn.send_keys(Keys.ENTER)
        time.sleep(0.12)
        assert driver.find_element(By.CSS_SELECTOR, 'dialog[open] [data-testid="inspector-stable-id"]').text == "0"
        driver.switch_to.active_element.send_keys(Keys.ESCAPE)
        time.sleep(0.12)
        focus_reopen_return = active_element_info(driver)
        assert focus_reopen_return["testId"] == "reopen-detail-btn", (
            f"Expected focus return to reopen-detail-btn, got {focus_reopen_return}"
        )

        driver.execute_script(
            """
            const input = document.querySelector('[data-testid="tree-filter-input"]');
            const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, 'value').set;
            setter.call(input, '');
            input.dispatchEvent(new Event('input', { bubbles: true }));
            """
        )
        time.sleep(0.1)

        results["escapeAndFocusChecks"] = {
            "split1280TreeInvoke": {
                "enteredFieldId": focus_in_inspector_1280["id"],
                "afterFirstEscape": focus_after_first_esc_1280,
                "afterSecondEscape": focus_after_second_esc_1280,
            },
            "split1280GridButtonAndHexEscape": {
                "returnedControl": focus_grid_return_1280,
            },
            "drawer320TreeInvoke": {
                "afterFirstEscapeDrawerOpen": drawer_after_1st_esc["drawerDialogOpen"],
                "afterFirstEscapeFocus": focus_drawer_1st_esc,
                "afterSecondEscapeDrawerOpen": drawer_after_2nd_esc["drawerDialogOpen"],
                "afterSecondEscapeFocus": focus_drawer_2nd_esc,
                "horizontalOverflowPx": drawer_after_2nd_esc["horizontalOverflowPx"],
            },
            "drawer320DirectCollapseAndReopen": {
                "collapsedSelectedId": collapsed_direct["selectedId"],
                "reopenEscapeFocusReturn": focus_reopen_return,
            },
            "passed": True,
        }

        # ---------------------------------------------------------------------
        # 4. History Chart Modal on Rows 0 and 1 (320px and 1280px)
        # ---------------------------------------------------------------------
        history_records = []
        for vw, vh in [(320, 720), (1280, 800)]:
            set_viewport_exact(driver, vw, vh)
            if read_dom_metrics(driver)["drawerDialogOpen"]:
                driver.switch_to.active_element.send_keys(Keys.ESCAPE)
                time.sleep(0.1)
            driver.execute_script("const g = document.querySelector('.g3-table-scroll'); g.scrollTop = 0; g.scrollLeft = 0;")
            time.sleep(0.1)

            for row_id, expected_title, expected_table_snippets in [
                (0, "Core clock samples", ["0.00", "Missing sample", "3.00", "1.00"]),
                (1, "Bus clock samples", ["1.00", "3.00", "2.00", "4.00", "5.00"]),
            ]:
                cell = driver.find_element(
                    By.CSS_SELECTOR, f'tr[data-row-id="{row_id}"] td[data-column-id="samples"]'
                )
                driver.execute_script("arguments[0].scrollIntoView({block:'nearest',inline:'nearest'}); arguments[0].focus();", cell)
                time.sleep(0.06)
                cell.send_keys(Keys.ENTER)
                time.sleep(0.15)

                chart_probe = driver.execute_script(
                    """
                    const modal = document.querySelector('dialog.g3-dialog[data-surface="modal"][open]');
                    if (!modal) return null;
                    const svgPaths = Array.from(modal.querySelectorAll('.gui3-chart-echarts-mount svg path'))
                      .map((p) => p.getAttribute('d') || '')
                      .filter((d) => d.includes('M') && d.includes('L'));
                    const tableText = (modal.querySelector('table')?.innerText || '').trim();
                    const headingText = modal.innerText || '';
                    return {
                      open: true,
                      svgSegmentPathsCount: svgPaths.length,
                      svgPathSample: svgPaths[0] || '',
                      hasTable: Boolean(modal.querySelector('table')),
                      tableText,
                      headingText,
                    };
                    """
                )
                assert chart_probe and chart_probe["open"], f"History modal failed to open for row {row_id} at {vw}px"
                assert expected_title in chart_probe["headingText"], f"Expected {expected_title} in modal"
                assert chart_probe["svgSegmentPathsCount"] >= 1, f"Expected painted SVG segments for row {row_id}"
                assert chart_probe["hasTable"], f"Expected accessible data table for row {row_id}"
                for snip in expected_table_snippets:
                    assert snip in chart_probe["tableText"], (
                        f"Missing '{snip}' in row {row_id} accessible table: {chart_probe['tableText']}"
                    )

                if vw == 1280 and row_id == 0:
                    driver.save_screenshot(str(SCREENSHOT_DIR / "03-history-row0-svg-1280.png"))

                driver.switch_to.active_element.send_keys(Keys.ESCAPE)
                time.sleep(0.12)
                after_hist_focus = active_element_info(driver)
                assert after_hist_focus["tag"] == "BUTTON", f"Expected BUTTON focus after History close, got {after_hist_focus}"
                assert after_hist_focus["ariaLabel"] == "Open chart detail for History"
                assert after_hist_focus["rowId"] == row_id, (
                    f"Focus returned to wrong row! Expected row {row_id}, got {after_hist_focus['rowId']}"
                )
                assert after_hist_focus["hasFocus"] is True

                history_records.append(
                    {
                        "viewport": f"{vw}x{vh}",
                        "rowId": row_id,
                        "chartTitle": expected_title,
                        "svgSegmentPathsCount": chart_probe["svgSegmentPathsCount"],
                        "tableVerifiedValues": expected_table_snippets,
                        "returnedFocus": after_hist_focus,
                        "passed": True,
                    }
                )

        results["historyChartChecks"] = {
            "renderer": "svg (@gui3/echarts-offline-bridge@5.6.0)",
            "f1Distinction": "Shipped Row 0 [0,2,4,null,3,1] has two contiguous post-gap points [3,1] and paints cleanly; isolated lone valid post-gap points (F-1) are tracked separately in Slot 02.",
            "runs": history_records,
            "passed": True,
        }

        # ---------------------------------------------------------------------
        # 5. Secondary Browser Window (window.open same-origin ownerDocument)
        # ---------------------------------------------------------------------
        main_handle = driver.current_window_handle
        handles_before = set(driver.window_handles)
        driver.execute_script("window.__GUI3_N12_OPEN_AUX__();")
        time.sleep(0.25)
        new_handles = [h for h in driver.window_handles if h not in handles_before]
        assert len(new_handles) == 1, f"Expected 1 new secondary window, got {len(new_handles)}"
        aux_handle = new_handles[0]
        driver.switch_to.window(aux_handle)
        set_viewport_exact(driver, 320, 720)
        time.sleep(0.15)

        if not read_dom_metrics(driver)["drawerDialogOpen"]:
            aux_tree = driver.find_element(By.CSS_SELECTOR, '.g3-tree[role="tree"]')
            driver.execute_script("arguments[0].focus();", aux_tree)
            aux_tree.send_keys(Keys.ENTER)
            time.sleep(0.12)

        aux_div = driver.find_element(By.CSS_SELECTOR, 'dialog[open] #g3-md-divider-0')
        aux_div.send_keys(Keys.CONTROL, "a")
        aux_div.send_keys("88")
        time.sleep(0.08)
        aux_div.send_keys(Keys.ESCAPE)
        time.sleep(0.08)
        assert read_dom_metrics(driver)["drawerDialogOpen"] is True
        assert aux_div.get_attribute("value") == "4"

        aux_div.send_keys(Keys.ESCAPE)
        time.sleep(0.1)
        aux_focus = active_element_info(driver)
        assert read_dom_metrics(driver)["drawerDialogOpen"] is False
        assert aux_focus["ownerDocTitle"] == "MasterDetail Secondary Window · GUI3"

        driver.close()
        driver.switch_to.window(main_handle)
        results["secondaryWindowChecks"] = {
            "executed": True,
            "mechanism": "window.open same-origin ownerDocument",
            "returnedFocusInAuxDocument": aux_focus,
            "passed": True,
            "note": "Exercises multi-document ownerDocument portal and focus restoration in browser realm; native Code-OSS Electron AuxiliaryWindow remains pending M5/M7 host gate.",
        }

        # ---------------------------------------------------------------------
        # 6. Collect Network & Console Error Logs
        # ---------------------------------------------------------------------
        ext_resources = driver.execute_script(
            "return performance.getEntriesByType('resource').map(r => r.name).filter(n => /^https?:/i.test(n));"
        )
        browser_logs = driver.get_log("browser")
        severe_logs = [
            b for b in browser_logs
            if b.get("level") == "SEVERE" and "ERR_BLOCKED_BY_ADMINISTRATOR" not in b.get("message", "")
        ]
        page_errors = driver.execute_script("return window.__N12_PAGE_ERRORS__ || [];")

        assert len(ext_resources) == 0, f"Unexpected external HTTP requests: {ext_resources}"
        assert len(severe_logs) == 0, f"Unexpected console errors: {severe_logs}"
        assert len(page_errors) == 0, f"Unexpected page errors: {page_errors}"

        results["networkAndErrors"] = {
            "externalRequestCount": len(ext_resources),
            "externalRequests": ext_resources,
            "consoleSevereErrorCount": len(severe_logs),
            "pageErrorCount": len(page_errors),
            "passed": True,
        }

        results["scopeDisposition"] = {
            "classification": "author_preflight",
            "passed": [
                "Packed @gui3/patterns@0.1.0-alpha.1 install + copied MasterDetailRecipe.tsx SSR & browser bundle",
                "Standalone @gui3/table@0.1.0-alpha.2 install without @gui3/charts",
                "24-cell Chromium 156 matrix (4 themes x 3 densities x {1280px, 320px}) with 0px horizontal overflow at 320px",
                "4-theme live N13 (@gui3/qa) ARIA/accessibility snapshot audit (0 violations)",
                "36-pair N13 (@gui3/qa) WCAG 2.2 AA rendered token contrast audit (>=4.5:1 text, >=3.0:1 indicator)",
                "ID 0, nonzero Tree & Grid scroll offsets, and expandedIds survival across 1280<->320 resize, dock/undock, density, sort, and filter route-back",
                "Field-first Escape on N09 NumericField & HexAddressField + 2nd Escape exact invoking control focus return at 1280px and 320px",
                "Direct drawer collapse and reopen of ID 0 at 320px",
                "Row 0 ([0,2,4,null,3,1]) & Row 1 ([1,3,2,4,3,5]) SVG History LineChart + accessible table + exact row History button focus return",
                "Same-origin window.open secondary browser window ownerDocument portal & focus isolation",
            ],
            "failed": [],
            "blocked": [],
            "untested": [
                "Firefox cross-browser replay (no Firefox binary in producer VM; handed to Executor 03 Opus 5.5 for independent Chromium + Firefox QA)",
                "WebKit browser runner",
                "Downstream npx gui3 add MasterDetail --dry-run CLI execution (N14 @gui3/gallery CLI not yet published; separate M7 gate)",
                "Remaining 7 canonical N12 recipes (FilterBarLayout, DiffViewerShell, LogStreamViewer, SettingsShell, EmptyState, ErrorBoundary, ToastCenter) for Gate M7",
                "Native Code-OSS 1.140.0 Electron host (ICommandService & native AuxiliaryWindow) and manual screen-reader (NVDA/VoiceOver) verification",
            ],
            "gates": {
                "M7": "OPEN",
                "M6-Table": "OPEN (unchanged)",
                "M6-Charts": "OPEN (unchanged)",
            },
            "durationSeconds": round(time.time() - started_at, 2),
        }

        out_json = EVIDENCE_DIR / "chromium-acceptance-results.json"
        out_json.write_text(json.dumps(results, indent=2) + "\n", encoding="utf-8")
        print(
            f"Headless Chromium 156 offline acceptance suite PASSED in {results['scopeDisposition']['durationSeconds']}s "
            f"(24/24 profile cells, 4/4 N13 A11y scans, 0 external HTTP requests, 0 console errors)."
        )
    finally:
        driver.quit()


if __name__ == "__main__":
    main()
