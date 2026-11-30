# N07 packed consumer acceptance

This private consumer resolves the public package tarballs under `vendor/`. Install dependencies with Node 20+ and npm. The strict TypeScript fixture imports the twelve N07 component names (eleven components and the ActionBar alias). The runner checks the registry, records exact peer versions and the SHA-256 of the N07 tarball, and starts offline browser contexts.

```sh
npm ci --strict-peer-deps
npx playwright install chromium firefox
npm test
```

On Linux the browsers also require their system libraries. Run from this directory. Set `BROWSERS=chromium` or `BROWSERS=firefox` for a single engine. `CHROMIUM_EXECUTABLE` can point at an existing compatible Chromium. `evidence/packed-acceptance.json` is replaced by the selected run. The record includes keyboard, pointer, stable-subject, scroll and focus workflows, WAI accessibility scans in four profiles, and a sample sash trace of frame intervals and React subtree commits.

The auxiliary test mounts into a second browser Window through a React portal. A Windows Code-OSS primary and auxiliary window, screen-reader review, approved visual references and the integrated Tree and Forms consumers require separate evidence for M5.

Run `node verify-atlas.mjs PATH/TO/n07-container-atlas.html` to exercise the six public Atlas review scenarios, check desktop and 320 px layouts with axe, and save the tested HTML's SHA-256 to `evidence/atlas-acceptance.json`. The same `BROWSERS` and `CHROMIUM_EXECUTABLE` settings apply.
