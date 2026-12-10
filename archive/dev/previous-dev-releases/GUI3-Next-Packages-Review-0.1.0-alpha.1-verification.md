# GUI3 next-package consumer verification

The offline Signal Inspector composes the N06 Primitives and N07 Containers development candidates with the released N03 and N05 packages. It was built and tested from the npm archives identified below.

| Consumer check | Verified result |
| --- | --- |
| Cold installation | npm ci resolved four project archives, a single React 19.2.0 runtime and React DOM 19.2.0 from the included lockfile. |
| TypeScript 5.9.3 | Strict NodeNext consumer compiled, including expected type errors for unnamed icon controls and an unlabeled toolbar. |
| Server rendering | Node 24.22.3 imported both packages and rendered the composite toolbar, splitter, inspector and commands without browser globals. |
| Chromium 158.0.8127.0 and Firefox 146.0.1 | Both engines opened the single HTML file with networking disabled and recorded zero uncaught errors or HTTP requests. |
| Command behavior | Keyboard activation, roving toolbar focus, filter clearing, disabled actions, stable pinning, locating the inspected signal, and unpinning passed. |
| Split pane | Arrow, Home, End, 95-pixel pointer drag, rendered width, ARIA values and restoration after reload passed. |
| Responsive toolbar | Full, short and icon-only command labels responded to 736, 735, 531, 530 and 320 CSS pixel widths while retaining their full accessible names. |
| Actual control sizes | Both engines measured hit targets and input/toolbar heights at all 12 combinations of four themes and three densities. Each theme produced a distinct editor foreground/background pair. |
| Accessibility | axe-core 4.11.0 ran WCAG 2.0/2.1 A and AA and WCAG 2.2 AA rules on the sample in four themes per engine. All eight scans reported zero violations. |

The suite covers the standalone slice using N05's bundled icon adapter. Native Code-OSS, screen-reader usability, full M3/M5 conformance, and formal 60 fps certification are outside these results. An exploratory Firefox 159 run completed the interactions but its renderer terminated during axe. The reproducible lockfile uses Playwright 1.58.2 and Firefox 146.0.1 for the verified Firefox scans.

## Artifact SHA-256

- `gui3-containers-0.1.0-alpha.1.tgz`  
  `f4ddb1f96d56fcf88860a9690d7f7641f43230cd2b6b85ed7147b631fb173686`
- `gui3-primitives-0.1.0-alpha.1.tgz`  
  `9752ce4e859f9fe36b574ea44ac5315f5631912a4a0d27f6e519b6ddc919d472`
- `gui3-tokens-0.4.0.tgz`  
  `328e139353fd61fa409dc4b8a6f50907757dfbdd97a5a4d37181844cc7a4012d`
- `gui3-ux-core-0.1.0.tgz`  
  `44d18fb97ed60fcb12af62bdeb48f6a4c23636354561f7d74b7979c3cfea4fbf`
- `GUI3-Next-Packages-Review-0.1.0-alpha.1.html`  
  `f0b5d3da92c0e340831f6c922e6de445b6bbaef4704ea55fa21e89832ab0cdae`
