# N07 nested Activity Bar · independent QA

**PASS for standalone Dev use** of `@gui3/containers@0.1.0-alpha.5` on 1 December 2026. Independent Codex QA opened the frozen HTML from disk with networking disabled and installed the archived package in two clean consumers using strict peers. Both TypeScript builds passed.

| Frozen artifact | Bytes | SHA-256 |
| --- | ---: | --- |
| npm tarball | 24,793 | `634a9cb25eadbf68e1514e3e6b65294551e8448a45bafe28279d4b0b1fc8f926` |
| Standalone Activity Bar Atlas | 319,677 | `ad22a2ba79b65aa88da6bbc614df719029a8fafdac7111ac31f24505d6f72037` |
| Atlas consumer lock | 5,703 | `9f45888b7b752c6bf9a4dd831b847ada6efd71b2e781201a6dfc08d3b994f576` |

## What ran

| Linux browser | Public consumer and Atlas | Pinned-preview regression | Full-page axe scans |
| --- | ---: | ---: | ---: |
| Chromium 158.0.8127.0 | 13/13 | 7/7 | 10, zero violations |
| Firefox 146.0.1 | 13/13 | 7/7 | 10, zero violations |

All runs recorded zero external requests, page exceptions and console errors. axe-core 4.11.0 exercised WCAG 2.0, 2.1 and 2.2 A/AA tags. Both engines covered GitHub Light Default, One Dark Pro, High Contrast Light and High Contrast Dark with the chooser open and closed. Each high-contrast profile also covered the Analysis / Events view.

## Observations

- From Tab entry, vertical and horizontal arrows moved focus independently of selection. Enter and Space activated views. After Workspace → Search → Analysis → Events → Workspace, Search returned. The chooser listed all five Workspace views and their shortcuts. Pinning Run and Debug preserved Search, and Escape returned to the exact chooser button.
- A controlled consumer used the same child ID in two groups with independent pins and selections. The host-supplied primary toolbar switched the sidebar with one outer rail. The editor kept entity 0, its draft, its DOM node and text selection. Removing a focused registration selected a valid fallback and left visible keyboard focus. Empty groups and zero pins remained usable.
- At 520, 320, 160 and 120 CSS px the visible child-toolbar button counts, including the chooser, were 6, 6, 5 and 3 with every view pinned. All five views stayed available in the chooser. A separate 40 px fixture rendered only the chooser. Widening restored the pins.
- The regular outer item measured 48 × 48 CSS px with a 24 px glyph. Compact chrome measured 36 × 28 independently of content density. The inner row measured 35 px high with 28 × 28 controls and 16 px glyphs. In a 62 px-tall outer rail End scrolled the rail 82 px to show the final item. Home restored its scroll position to zero.
- A React portal opened the child switcher in a second browser window. Escape restored that window’s chooser button and the main window retained its selected child. The older pinned-preview consumer, rebuilt against alpha.5, kept capture A pinned while B was selected. Page Down scrolled the short preview, the tall preview released its extra tab stop, and Escape returned to the trigger.

The earlier staged bytes exposed an offscreen primary-rail focus target and seven closely spaced Explorer targets. The final hashes above passed both regressions. The accompanying JSON records the earlier and accepted digests, measured dimensions, focus observations, scan profiles and input versions.

## Open checks

The product owner owns visual approval of layout and density. The Code-OSS owner supplies the Windows fork build, native command bindings, primary window and real AuxiliaryWindow. The accessibility owner records named screen-reader announcements and focus restoration on those native surfaces. Release selection belongs to the release owner.

[Iteration 0008 plan](https://docs.google.com/document/d/17ene9AMdNSZqX59Z1HrG-HAlA7mMHF4SWOrz3VCeKYg/edit) · [Design contract](https://docs.google.com/document/d/1pPXaEMScwWCQZL_5WI3IgtV4mzSo10JP3aqnBsIEYo0/edit) · [Versioned Dev folder](https://drive.google.com/drive/folders/1WSaAHDsurZ1EICL4QrsxTxuyf0FE9a1V)
