# Iteration 0004 · Executor 03 · Status (not a decision)

**Recorded:** 30 November 2026 · **State:** WAITING on both frozen handoffs · cache usage: unmeasured

No ACCEPT or HOLD has been issued for either lane. A verdict is only issued against frozen bytes with their Drive IDs and SHA-256s. Neither producer has supplied any yet.

| Lane | Producer folder | Observed contents | Decision |
| --- | --- | --- | --- |
| A · N12 MasterDetail | [Slot 01](https://drive.google.com/drive/folders/1MJ082YZKv5gUxqyg5USMcv_AG4BdQAId) | Assignment doc only | **Waiting.** Absent: versioned `.tgz`, standalone offline HTML, source kit, `patterns.registry.json`, lock, checksums, technical manifest, preflight report |
| B · N11 F-1 SVG bridge | [Slot 02](https://drive.google.com/drive/folders/1v0Oe0zgdUHWlIGFyYlqds1gib8B2f9ye) | Assignment doc only | **Waiting.** Absent: bridge candidate `.tgz`, patch/source, locked consumer kit, offline fixture, before/after matrix, `SHA256SUMS`, `executor-02-handoff.md` |

Each lane starts as soon as its own handoff is frozen, without waiting for the other lane. Decisions will be filed here as `masterdetail-decision.md` and `svg-bridge-decision.md`, each with a machine-readable replay.

## Pre-candidate work completed (no candidate bytes involved)

**Test environment**
- Chromium 158.0.8127.36 (Playwright 1.63.0)
- Firefox 155.0 (Mozilla archive `firefox-155.0.tar.xz`, SHA-256 `fd9ec3f5…7473`, matches Mozilla SHA256SUMS), driven over WebDriver BiDi with puppeteer-core 24.43.1
- Network: every non-`file:` request is aborted and logged; both engines also point at a dead proxy
- Keys are sent as trusted events (`isTrusted: true`, verified)

**Baseline bytes re-hashed**

| Artifact | Drive ID | SHA-256 | Match |
| --- | --- | --- | --- |
| `@gui3/charts@0.1.0` tgz (38,238 B) | `1fMefAlWIAe71_C4e3B3Mjoa_mpkSZwMC` | `c549f18e…925c` | yes |
| `@gui3/echarts-offline-bridge@5.6.0` tgz (member of the 0.1.0 dev kit `1y7dVIeeon2pLxgis1wKFQoZ608zRKhac`, kit `c1e3e12b…e2301`) | — | `b6755d58…e48b` | yes |
| `host-offline.html` (488,725 B) | `1JZDQA3FVQWvdrMH35Wq3I94Yxr8gJzPd` | `9aa76f31…6ff7` | yes |
| F-1 probe, rebuilt with the reproducer's `sed` | — | `e80e0c05…8adc` | yes |
| Leading-gap probe `[0,null,4,null,3,1]` | — | `c388bf51…da71` | yes |

**F-1 on the historical bridge reproduces in both engines.** See [f1-historical-baseline.json](https://drive.google.com/file/d/1HsIC2gViXwdQXiTjdz-zopPOLa26HGEj/view) (`1HsIC2gViXwdQXiTjdz-zopPOLa26HGEj`, 19,809 B, SHA-256 `5903feadabb62b4fe22e09359f2cc302e70af8054e4f5eceb6214c985e820fbb`).

| Input | Result |
| --- | --- |
| Shipped row 0 `[0,2,4,null,3,1]` and row 1 `[1,3,2,4,3,5]` | Every valid sample is on a stroke at its expected coordinates. The gap is open. Table correct. **PASS** |
| `[0,2,4,null,3,null]` | Index 4 is a bare move-to `M415.2 80.4` with no mark. Table shows `3.00`. **F-1 reproduced** |
| `[0,null,4,null,3,1]` | Index 0 (zero) and index 2 are bare move-tos. Table shows `0.00` and `4.00`. **F-1 reproduced** |

Escape closes the chart dialog in one press. Focus returns to the History cell's own button (the dialog opener), with `hasFocus()` true. The gridcell that held focus when Enter was pressed is not refocused; this matches the prior accepted host definition. Across every run there were 0 external requests and 0 page or console errors.

Expected coordinates come from the rendered tick-label positions, not from the series path. A sample counts as painted only when it is:
- on a stroked sub-path of at least 2 distinct points,
- a round- or square-capped zero-length segment, or
- covered by a visible mark at that coordinate.

A bare move-to never counts.
