# GUI3 UX Core Atlas 0.2.0 verification

The test runs used the same frozen standalone HTML file on Linux x64. Its SHA-256 was `9e351a04bc399caf1bbed264ef3e41102b3232ded6dcd65257250c3209894d7e` and its size was 1,341,077 bytes.

| Environment | Core and existing Atlas workflows | New Atlas workflows |
| --- | --- | --- |
| Chromium 158.0.8127.0 | 22 of 22 passed | 11 of 11 passed, including an eight-scan accessibility test |
| Firefox 146.0.1 | 21 of 21 passed | 10 of 10 passed |
| axe-core 4.11.0 in Chromium | Zero violations in 60 scans | Zero violations in 8 scans |

The accessibility scans used WCAG A/AA tags and covered light, dark, high-contrast light and high-contrast dark. The interaction runs used Playwright 1.58.2 and opened the HTML directly from disk with an offline context. They detected zero uncaught page errors or external runtime request attempts.

- Selecting an event in the timeline, the table or via keyboard updated the same capture subject. Changing perspective preserved the selection and comparison. Pinning the inspector held its original subject, and the exported JSON recorded the active event ID.
- Each of the 43 app profiles exposed its observed workflow and possible GUI3 use. Every outbound source URL matched the embedded research data. All nine records mapped to a live demonstration displayed their action. Filtering, empty results and the mobile picker were exercised offline.
- Explorer and quick-open navigation reached both new pages. Splitters responded to keyboard and pointer input. Numeric editing, clamping, profile persistence and reset agreed with the actual pane width.
- The two new views fit the main editor, the top toolbar and the document at 320, 360, 520, 768, 1024 and 1440 CSS pixels in touch density. A Firefox toolbar overflow found at 360 pixels was fixed and retested.
- Existing checks exercised all 14 public APIs, their source and references, modal focus restoration, auxiliary-window portals, notes, bookmarks and all 12 portal theme/density combinations.

The offline suite checks link destinations against the bundled inventory. Live vendor documentation availability, physical touch devices, screen-reader sessions and native Code-OSS hosting are outside this browser run. Reproduction commands are in [README.md](README.md).
