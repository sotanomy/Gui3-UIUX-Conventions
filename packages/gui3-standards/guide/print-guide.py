"""Build the print edition of the adjacent HTML guide with Chromium."""

import argparse
import os
from pathlib import Path

from playwright.sync_api import sync_playwright


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("output", type=Path)
    args = parser.parse_args()
    if not args.output.parent.is_dir():
        parser.error("The output directory must already exist.")
    with sync_playwright() as runner:
        browser = runner.chromium.launch(executable_path=os.environ.get("GUI3_PRINT_BROWSER"))
        page = browser.new_page()
        page.goto(Path(__file__).resolve().with_name("index.html").as_uri())
        page.emulate_media(media="print")
        missing = page.locator("img").evaluate_all(
            "(images) => images.filter(image => !image.complete || !image.naturalWidth)"
            ".map(image => image.getAttribute('src'))"
        )
        if missing:
            raise RuntimeError("Missing guide figures: " + ", ".join(missing))
        overflow = page.locator(".page").evaluate_all(
            "(pages) => pages.some(p => p.scrollHeight > p.clientHeight || p.scrollWidth > p.clientWidth)"
        )
        if overflow:
            raise RuntimeError("Print content extends beyond the page. Inspect index.html before exporting.")
        page.pdf(path=str(args.output.resolve()), prefer_css_page_size=True, print_background=True, tagged=True, outline=True)
        browser.close()


if __name__ == "__main__":
    main()
