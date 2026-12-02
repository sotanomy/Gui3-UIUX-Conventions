# Iteration 0003 · Canonical plan readback
30 November 2026. The accepted portable Atlas uses N11 Charts 0.1.0 in the separate N10 Table alpha.2 host. The v11 Site uses the historical alpha.1 chart routes. [Acceptance](https://drive.google.com/file/d/1E4QFCYFh7HSxxoAerieF-Q3dyF0yGLkk/view) · [Dev offline/source/manifest/replay](https://drive.google.com/drive/folders/1uVrHokrEuoIXjwbOoVKRi7ZOeaJDAN6l)

| Active record | Verified change |
| --- | --- |
| [Master delivery plan](https://docs.google.com/document/d/1VWcmmd-CEQRXLwbeWdtt2qLfy_UHgTQbOfjpDrWNN0w/edit) | Replaced the engine status paragraph. The N10 alpha.2 release report measured 38,684 gzip bytes for Tier 1 JavaScript. The separate replay measured 38,720 including TanStack against 15,000 bytes. The 100,000-row scroll and 2,000-row queries missed their budgets. The five evidence links were read back at the intended text. |
| [Engine specification](https://docs.google.com/document/d/1FXUV4RRQkq8FYvwYqTQMssxsTK0oftLngSqEIi7hXdM/edit) | Added dated integration evidence after the original verification summary. Recorded 70/70 offline checks, 138/138 exact offline Escape returns and 30/30 locally hosted returns for the two-row SVG bridge fixture. Linked the F-1 reproducer, acceptance, chooser and replay. The four link targets were read back. |
| [Machine delivery plan](https://drive.google.com/file/d/1-WesMsbiz5gysP1YjCRiOaXJOdJPvwg7/view) | Updated N10/N11 evidence and release pointers, the current portable Atlas pair and labelled historical pairs. Independently verified node ID, package name, dependency links and gates for all 17 records against their individual manifests. Downloaded the updated JSON in place and matched all 26,106 bytes, SHA-256 `5e8e6d59476a21e5e5be29bf9b80d92fadd43cfd82ecf9ff8c826ca9d3ee3b92`. |

## Package identity
Downloaded and hashed both the Latest and Dev copies of the N11 0.1.0 tarball, portable package demo and registry, and the separate N10 alpha.2 tarball. The three N11 pairs matched byte for byte by SHA-256. Package metadata identified all six wrappers. The packed N11 registry also matched the standalone JSON. N10 retains its independent dependency graph.

| Artifact | SHA-256 |
| --- | --- |
| N10 Table alpha.2 npm archive | cfb6ca762f6e8dd428ba357ff044205022981558cd0c067ecd6af13ab0e169e7 |
| N11 Charts 0.1.0 npm archive | c549f18e24f04291b8a01a5378e7f377bbba4244adce6e1fe1bb89c9b45c925c |
| N11 Charts 0.1.0 portable package demo | 67be13b8b0ce627792349a787274d5df0d6f60cb03b1e5c66c1ac5074fe0a1b4 |
| N11 Charts 0.1.0 registry | bd73b796780c4c731bf16ce045a3a0b6d11b6385e8bc7798313ac9ce23807674 |

The active M6-Table and M6-Charts decisions are open. Upstream ECharts and physical hardware cadence, native host checks, approved historical visuals and manual assistive technology remain outstanding for Charts. The historical N10 alpha.1 report records 34,737 gzip bytes and 2,000-row queries within 16 ms. [Version-bound N10 machine evidence](https://drive.google.com/file/d/12KDBa9bFKOHUaFYrDUfiRzVHOSfD4JTG/view) · [Release and Dev evidence ledger](https://drive.google.com/file/d/1WZuQvT-VMvPB9P9Pi3fxSBbTYDRwvfXd/view)
