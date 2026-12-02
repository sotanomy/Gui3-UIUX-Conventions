# Offline browser checks

Run from `qa` inside the Atlas source package. The suite opens the built `../dist/index.html` directly from disk. Build the Atlas first if that file is missing.

```sh
npm ci
npx playwright install chromium firefox
npm test
npm run test:a11y
```

Set `GUI3_BROWSER=firefox` to run the interaction suite in Firefox. `GUI3_BROWSER_PATH` selects a compatible installed executable when needed, and `GUI3_ATLAS_FILE` selects a different HTML build. In PowerShell, for example, use `$env:GUI3_BROWSER = 'firefox'` followed by `npm test`.

The interaction checks drive all 14 public exports, open separate browser windows for the portal specimens, inspect usage and implementation source, and test the command palette, event export, notes, saved features, and responsive navigation. Chromium also checks the actual clipboard text with clipboard permissions granted. Each browser context runs offline and records external request attempts and uncaught page errors.

The accessibility pass uses axe-core against the catalog and all 14 feature playgrounds in each of the four themes. Human assistive-technology review remains a separate activity.
