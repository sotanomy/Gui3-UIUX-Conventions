# Rebuild the GUI3 Atlas Framework

Extract the whole archive. From `gui3-atlas-framework/` run `npm ci` and `npm run build`. To build the offline demo against the published archive in `vendor/`, run `npm run demo`. Open `demo/gui3-atlas-framework.html` directly in a browser.

To replay the browser test, run `npm ci` in `qa/` and install a Playwright Chromium browser using `npx playwright install chromium`. From `gui3-atlas-framework/` run `npm test`. Set `CHROMIUM_EXECUTABLE` to use a compatible local Chromium.

For a new UI convention use the `AtlasCase` interface and the working examples in `demo/app.tsx`. Each case provides a stable ID, group, convention, action, expected behavior, keyboard guidance, source and React specimen. Use `AtlasFrame` directly when your consumer owns pane navigation. The package README describes the exports and setup.
