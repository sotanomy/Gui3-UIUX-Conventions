# GUI3 UX Core Atlas 0.1.0 verification

Built HTML SHA-256 `71aeb8f5bbe068b9ffe4c1f23a78066e0954f6255b5062d952625de917b40c4c` (1,294,272 bytes). The browser suites opened a frozen copy via `file://` on Linux x64.

| Check | Observed result |
| --- | --- |
| Chromium 158.0.8127.0, Playwright 1.58.2 | 22 of 22 scenarios passed. Clipboard reads matched both the displayed usage example and package implementation. |
| Firefox 146.0.1, Playwright 1.58.2 | 21 of 21 scenarios passed. |
| axe-core 4.11.0 in Chromium | 60 of 60 scans returned zero automated violations under the selected WCAG A/AA rule tags. Scanned the catalog and each of 14 feature playgrounds in light, dark, high-contrast light and high-contrast dark. |
| Offline operation | No HTTP, HTTPS or WebSocket request attempts and no uncaught page errors recorded by the interaction suites. |

Each export was exercised and checked against its API view, usage example and implementation source. The suite also verified native modal focus restoration, two real auxiliary-window flows, search and quick-open, bookmarks, inspector pinning, notes, and the downloaded JSON event log. The portal inherited all 12 theme/density combinations. The viewport checks covered 320, 360, 768, 1024 and 1440 CSS pixels, including a separate check for the touch toolbar at 320 px.

The checks used the standalone Atlas. Screen-reader sessions, operating-system high-contrast mode and native Code-OSS hosting remain separate validation activities. Run the commands in [README.md](README.md) to repeat the tests.
