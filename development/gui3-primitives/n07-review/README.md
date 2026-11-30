# GUI3 component consumer review

Open the HTML file in a desktop browser. The preview composes the N06 Primitives and N07 Containers development candidates with the released N03 Tokens and N05 UX Core. All four packages resolve from the included npm tarballs when rebuilding this fixture.

1. Select a signal, then choose **Pin subject**. Select a different signal and compare the highlighted row with the pinned properties. Unpin to follow selection again.
2. Enter a partial name in **Filter signals** and clear it with the toolbar command. Its accessible name remains available when the visible label collapses.
3. Drag the divider or focus it and press Left, Right, Home, or End. Reload to restore the committed pane width when browser storage is available.
4. Change the theme and density. Narrow the window through 735 and 530 CSS pixels to see toolbar labels shorten and then collapse to icons.

## Rebuild and verify

Use Node 22.13 or later, npm and the included lockfile. The first dependency and browser install requires access to their registries. From this directory run:

```sh
npm ci
npx playwright install chromium firefox
npm run typecheck
npm run build
npm test
```

The generated standalone file is in `dist/`. `npm test` runs the React server-render check and the offline Chromium and Firefox interactions. Set `BROWSERS=chromium` for a single engine or `CHROMIUM_EXECUTABLE` for an existing Chromium binary. On Linux a Playwright browser may also require system packages listed by `npx playwright install-deps`.

## Coverage

The inspector uses parent-owned selection and pinning to exercise composition. The toolbar and splitter controls are from N07. The fields, button group and toggles are from N06. The glyphs use the built-in, attributed vector set in UX Core 0.1.0. The browser suite also checks the document for automatic axe-core WCAG A/AA rule violations in four color profiles.

The released HTML contains synthetic signal records and embeds its runtime, stylesheet and third-party notices. This consumer checks a standalone browser surface. Native Code-OSS, assistive-technology review and the complete M3/M5 gates need their own evidence.
