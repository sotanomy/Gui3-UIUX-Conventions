"""Run with Python Playwright and Chromium against the built offline reference."""
import argparse
from pathlib import Path

from playwright.sync_api import sync_playwright

parser = argparse.ArgumentParser(description=__doc__)
parser.add_argument("--html", type=Path, default=Path(__file__).resolve().parents[1] / "GUI3-Workbench-Reference.html")
parser.add_argument("--chromium", help="Path to a Chromium executable. By default use Playwright's installed Chromium.")
args = parser.parse_args()

with sync_playwright() as playwright:
    browser = playwright.chromium.launch(executable_path=args.chromium, headless=True)
    page = browser.new_page(viewport={"width": 1440, "height": 900})
    page.goto(args.html.resolve().as_uri())
    page.locator("[data-id=toolbar]").click()
    ribbon = page.locator(".mini-ribbon")
    box = ribbon.bounding_box()
    assert (box["width"], box["height"]) == (320, 40), box
    assert ribbon.evaluate("e => e.scrollWidth === e.clientWidth")
    header = page.locator(".ribbon-table thead")
    y = header.bounding_box()["y"]
    page.get_by_role("button", name="Filter signals").click()
    check = page.get_by_role("checkbox", name="Buses only")
    assert check.is_visible()
    assert header.bounding_box()["y"] == y
    check.check()
    assert page.locator("#sample-signals tr").count() == 2
    assert header.bounding_box()["y"] == y
    page.keyboard.press("Escape")
    assert page.locator("#ribbon-filter").evaluate("e => e === document.activeElement")
    assert header.bounding_box()["y"] == y
    print("320 × 40 CSS px. Filter open, applied and dismissed with zero header displacement.")
    browser.close()
