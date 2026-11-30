"""Refresh the print figures and standalone light colors from the portable fixture."""

import argparse
import os
from pathlib import Path

from playwright.sync_api import sync_playwright


HERE = Path(__file__).resolve().parent
SAMPLE_ROLES = (
    "activity-bg", "activity-fg", "activity-inactive-fg", "activity-active-border",
    "tab-active-bg", "tab-active-fg", "editor-bg", "editor-fg", "sidebar-bg",
    "status-bg", "status-fg", "input-bg", "input-fg", "input-border", "border",
    "focus-ring", "muted-fg", "widget-bg", "widget-fg", "widget-border",
    "info-fg", "warning-fg", "error-fg", "success-fg",
)


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--html", type=Path, default=HERE.parent / "examples/GUI3-Workbench-Reference.html")
    args = parser.parse_args()
    with sync_playwright() as runner:
        browser = runner.chromium.launch(executable_path=os.environ.get("GUI3_PRINT_BROWSER"))
        page = browser.new_page(viewport={"width": 1440, "height": 900}, device_scale_factor=2)
        for profile, editor_background in [("light", "#ffffff"), ("dark", "#282c34")]:
            page.goto(args.html.resolve().as_uri())
            page.locator('#theme').select_option(profile)
            page.locator('button[data-id="states"]').click()
            form = page.get_by_role("form", name="Capture setup")
            channels = [form.get_by_role("button", name="Channel " + name) for name in ("A", "B")]
            apply = form.get_by_role("button", name="Apply capture")
            channels[0].focus()
            page.keyboard.press("Tab")
            assert channels[1].evaluate("b => b.matches(':focus-visible')")
            assert channels[0].get_attribute("aria-current") == "true"
            if profile == "dark":
                page.keyboard.press("Enter")
            assert channels[int(profile == "dark")].get_attribute("aria-pressed") == "true"
            assert apply.is_disabled() == (profile == "light")
            assert form.get_by_label("Samples").bounding_box()["height"] == 28
            assert form.locator('[role="status"] svg').bounding_box()["width"] == 16
            assert channels[1].evaluate("b => getComputedStyle(b).outlineWidth") == "2px"
            theme_roles = form.evaluate(
                "(form, names) => Object.fromEntries(names.map(name => [name, "
                "getComputedStyle(form).getPropertyValue('--gui3-' + name).trim()]))", SAMPLE_ROLES
            )
            assert theme_roles["editor-bg"].lower() == editor_background
            if profile == "light":
                bg = theme_roles
            form.screenshot(path=HERE / f"capture-{profile}.png", animations="disabled")
        browser.close()
    rules = [f"  --print-{name}: {bg[name]};" for name in SAMPLE_ROLES]
    text = "/* Captured from the N03 standalone light profile by capture-specimen.py. */\n"
    text += ".placement-illustration, .sample, .outcome-table {\n" + "\n".join(rules) + "\n}\n"
    (HERE / "fixture-colors.css").write_text(text, encoding="utf-8")


if __name__ == "__main__":
    main()
