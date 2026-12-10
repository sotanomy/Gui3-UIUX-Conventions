"""Exercise pane-width breakpoints and anchored commands in the offline specimen."""
import argparse
from pathlib import Path
from playwright.sync_api import sync_playwright

parser = argparse.ArgumentParser(description=__doc__)
parser.add_argument("--html", type=Path, default=Path(__file__).resolve().parents[1] / "GUI3-Workbench-Reference.html")
parser.add_argument("--chromium", help="Path to Chromium. By default use Playwright's installed Chromium.")
args = parser.parse_args()


def check_width(page, width, height=40):
    ribbon = page.locator(".mini-ribbon")
    box = ribbon.bounding_box()
    assert (box["width"], box["height"]) == (width, height), (width, box)
    assert ribbon.evaluate("e => e.scrollWidth === e.clientWidth"), ("pane overflow", width)
    assert page.locator(".short-name").is_visible() == (width <= 735)
    assert page.locator(".long-name").is_visible() == (width > 735)
    for button in ribbon.locator("button").all():
        assert button.get_attribute("aria-label")
        assert button.locator(".command-label").is_visible() == (width > 530)
        assert button.locator(".i").bounding_box()["width"] == 16
    # Search and five commands must fit side-by-side without overlap or clipping.
    assert ribbon.evaluate("""r => {
      const frame = r.getBoundingClientRect();
      const targets = [...r.querySelectorAll('label,button')].map(e => e.getBoundingClientRect());
      return targets.length === 6 && targets.every((t, i) =>
        t.width > 0 && t.left >= frame.left && t.right <= frame.right &&
        t.top >= frame.top && t.bottom <= frame.bottom &&
        (i === 0 || targets[i - 1].right <= t.left));
    }""")


def check_command(page, command, choose, expect_rows, count):
    trigger = page.locator("#ribbon-" + command)
    pop = page.locator("#ribbon-pop-" + command)
    trigger.scroll_into_view_if_needed()
    header = page.locator(".ribbon-table thead")
    top = header.bounding_box()["y"]
    trigger.click()
    assert pop.is_visible()
    assert header.bounding_box()["y"] == top
    assert page.evaluate("""([pop, trigger]) => {
      const p = document.querySelector(pop).getBoundingClientRect();
      const t = document.querySelector(trigger).getBoundingClientRect();
      return Math.min(Math.abs(p.top - t.bottom), Math.abs(p.bottom - t.top)) <= 4 &&
        p.left <= t.right && p.right >= t.left;
    }""", ["#ribbon-pop-" + command, "#ribbon-" + command])
    choose(pop)
    assert page.locator("#sample-signals [data-signal-id] td:first-child").all_text_contents() == expect_rows
    assert trigger.locator(".command-count").is_visible() == bool(count)
    if count:
        assert trigger.locator(".command-count").inner_text() == str(count)
    assert header.bounding_box()["y"] == top
    page.keyboard.press("Escape")
    assert not pop.is_visible() and trigger.evaluate("e => e === e.ownerDocument.activeElement")
    assert header.bounding_box()["y"] == top


with sync_playwright() as playwright:
    browser = playwright.chromium.launch(executable_path=args.chromium, headless=True)
    page = browser.new_page(viewport={"width": 2050, "height": 1000})
    errors = []
    page.on("pageerror", lambda err: errors.append(str(err)))
    page.goto(args.html.resolve().as_uri())
    page.locator("[data-id=toolbar]").click()
    for width in [320, 529, 530, 531, 734, 735, 736, 1020]:
        nearest = min([320, 530, 735, 1020], key=lambda preset: abs(preset - width))
        page.locator(f"[data-pane-width='{nearest}']").click()
        if width != nearest:
            page.locator("#ribbon-width-range").press("ArrowRight" if width > nearest else "ArrowLeft")
        check_width(page, width)
        check_command(page, "filter", lambda pop: pop.get_by_label("Buses only").check(), ["DATA", "SELECT"], 1)
        check_command(page, "sort", lambda pop: pop.get_by_label("Name Z–A").check(), ["SELECT", "DATA"], 1)
        check_command(page, "sort", lambda pop: pop.get_by_label("As listed").check(), ["DATA", "SELECT"], 0)
        check_command(page, "filter", lambda pop: pop.get_by_label("Buses only").uncheck(), ["CLK", "DATA", "READY", "SELECT"], 0)

    page.locator("[data-pane-width='320']").click()
    for density, height in [("comfortable", 44), ("touch", 52), ("compact", 40)]:
        page.select_option("#density", density)
        check_width(page, 320, height)
    page.locator("#ribbon-search").fill("clk")
    assert page.locator("#sample-signals [data-signal-id]").count() == 1
    page.locator("#ribbon-group").click()
    assert page.locator("#sample-signals .group-caption").inner_text() == "Single bit"
    page.locator("#ribbon-width").click()
    assert not page.locator(".width-col").is_visible()
    page.locator("#ribbon-more").click()
    page.get_by_role("button", name="Reset table").click()
    assert page.locator("#ribbon-search").input_value() == ""
    assert page.locator("#sample-signals [data-signal-id]").count() == 4
    assert page.locator(".width-col").is_visible()
    page.set_viewport_size({"width": 390, "height": 850})
    assert page.evaluate("document.documentElement.scrollWidth === innerWidth")
    check_width(page, 320)
    page.set_viewport_size({"width": 360, "height": 800})
    page.goto(args.html.resolve().as_uri() + "?surface=table")
    table = page.locator(".mini-table")
    assert table.is_visible() and table.locator("tbody tr").count() == 2
    assert table.locator("thead tr").bounding_box()["height"] == 28
    assert all(row.bounding_box()["height"] == 32 for row in table.locator("tbody tr").all())
    page.get_by_role("button", name="Inspect Cell glyph").click()
    marker = table.locator('[data-marker="icon-size"]')
    assert marker.bounding_box()["width"] == marker.locator("svg").bounding_box()["width"] == 16
    assert page.locator("#rendered-measurement").inner_text() == "16 CSS px"
    assert page.evaluate("document.documentElement.scrollWidth === innerWidth")
    assert not errors, errors
    print("Passed 8 allocated widths, 32 Filter/Sort cycles with zero header shift and Escape focus restoration, 3 densities, search/group/display/reset, and compact table row/glyph dimensions at a 360 px viewport.")
    browser.close()
