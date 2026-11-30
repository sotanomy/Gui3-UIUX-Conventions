"""Verify the portable capture specimen with the package's generated tokens."""
import argparse
import hashlib
from pathlib import Path
from playwright.sync_api import sync_playwright

parser = argparse.ArgumentParser(description=__doc__)
parser.add_argument("--html", type=Path, default=Path(__file__).resolve().parents[1] / "GUI3-Workbench-Reference.html")
parser.add_argument("--chromium", help="Use this local Chromium executable.")
args = parser.parse_args()

with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=args.chromium)
    context = browser.new_context(offline=True, viewport={"width": 1440, "height": 900})
    page = context.new_page()
    errors, network = [], []
    page.on("pageerror", lambda error: errors.append(str(error)))
    page.on("request", lambda request: network.append(request.url) if request.url.startswith(("http:", "https:")) else None)
    page.goto(args.html.resolve().as_uri())
    page.get_by_text("Theme licenses", exact=True).click()
    for theme_name, digest in {
        "GitHub-Light-Default": "e2c871bb6effe9f6ec8d94d6596db33c4bfe4dd94969a6a9a2fb0473ebe6442e",
        "One-Dark-Pro": "b4bdb28c670386f4fa093650b0bb8773714ce53171a2d1a9adb81756119200f1",
    }.items():
        notice = page.locator('[data-theme-license="' + theme_name + '"]')
        assert notice.is_visible()
        assert hashlib.sha256(notice.text_content().encode("utf-8")).hexdigest() == digest
    page.get_by_text("Theme licenses", exact=True).click()
    page.locator('[data-id="states"]').click()
    form = page.get_by_role("form", name="Capture setup")
    a = form.get_by_role("button", name="Channel A")
    b = form.get_by_role("button", name="Channel B")
    samples = form.get_by_role("spinbutton", name="Samples")
    apply = form.get_by_role("button", name="Apply capture")
    status = form.get_by_role("status")
    readout = form.locator(".capture-readout")
    theme = page.locator("#theme")

    def severity(state, glyph, label):
        assert status.get_attribute("data-severity") == state
        assert status.inner_text().startswith(label + " · ")
        reference = status.locator("use")
        assert reference.get_attribute("href") == "#atlas-" + glyph
        assert reference.evaluate("e => e.getBBox().width > 0")
        assert status.locator("svg").get_attribute("aria-hidden") == "true"
        assert status.evaluate("""(e, role) => {
          const swatch = document.createElement('span');
          swatch.style.color = 'var(--gui3-' + role + '-fg)';
          e.parentElement.append(swatch);
          const present = getComputedStyle(e).getPropertyValue('--gui3-' + role + '-fg').trim() !== '';
          const matches = getComputedStyle(swatch).color === getComputedStyle(e).color;
          swatch.remove();
          return present && matches;
        }""", state)

    assert a.get_attribute("aria-pressed") == a.get_attribute("aria-current") == "true"
    assert apply.is_disabled() and samples.input_value() == "128"
    severity("info", "info", "Information")
    a.focus()
    page.keyboard.press("Tab")
    assert b.evaluate("e => document.activeElement===e && e.matches(':focus-visible') && getComputedStyle(e).outlineStyle==='solid'")
    assert a.get_attribute("aria-current") == a.get_attribute("aria-pressed") == "true"
    assert not b.get_attribute("aria-current") and b.get_attribute("aria-pressed") == "false"
    page.keyboard.press("Space")
    assert b.get_attribute("aria-pressed") == "true" and a.get_attribute("aria-current") == "true"
    assert apply.is_enabled()
    for value in ("1", "63"):
        samples.fill(value)
        severity("warning", "warning", "Warning")
        assert apply.is_enabled() and samples.get_attribute("aria-invalid") == "false"
    for value in ("0", "2048", "5.5", ""):
        samples.fill(value)
        severity("error", "error", "Error")
        assert apply.is_disabled() and samples.get_attribute("aria-invalid") == "true"
        assert not samples.evaluate("e => e.checkValidity()")
    for value in ("64", "1024", "256"):
        samples.fill(value)
        severity("info", "info", "Information")
        assert apply.is_enabled()

    # Inspect a metric and swap presentation profiles without discarding either channel.
    page.get_by_role("button", name="Inspect Error", exact=True).click()
    assert samples.input_value() == "256" and b.get_attribute("aria-pressed") == "true"
    assert "Channel A" in readout.inner_text()
    page.locator("#density").select_option("comfortable")
    for profile, label in (("light", "GitHub Light Default"), ("dark", "One Dark Pro"), ("hc-light", "HC Light"), ("hc-dark", "HC Dark")):
        theme.select_option(profile)
        assert theme.locator("option:checked").inner_text() == label
        assert page.locator("body").get_attribute("data-gui3-theme") == profile
        assert apply.is_enabled() and "Channel A" in readout.inner_text()
    theme.select_option("auto")
    backgrounds = []
    for scheme in ("light","dark"):
        page.emulate_media(color_scheme=scheme)
        backgrounds.append(form.evaluate("e => getComputedStyle(e).backgroundColor"))
    assert backgrounds[0] != backgrounds[1], backgrounds
    apply.focus()
    page.keyboard.press("Enter")
    severity("success", "pass", "Success")
    assert "Applied Channel B with 256 samples." in status.inner_text()
    assert b.get_attribute("aria-current") == b.get_attribute("aria-pressed") == "true"
    assert b.evaluate("e => e === document.activeElement") and apply.is_disabled()
    assert "Channel B · 256 samples" in readout.inner_text()
    samples.fill("32")
    apply.click()
    severity("warning", "warning", "Warning")
    assert apply.is_disabled() and "Channel B · 32 samples" in readout.inner_text()
    page.set_viewport_size({"width":360,"height":800})
    assert samples.is_visible() and apply.is_visible()
    assert form.evaluate("e => e.scrollWidth <= e.clientWidth")
    assert not errors and not network, (errors, network)
    print("Passed focus, draft/current state, native validation and disabled behavior, all four diagnostic states, five theme settings, both upstream license notices, and narrow layout, offline.")
    browser.close()
