# Offline reviewer verification

The same generated HTML was opened from disk in each engine. The build used the public entries of the unpacked `@gui3/ux-core@0.1.0` tarball, React 19.2.4 and the generated `@gui3/tokens@0.4.0` stylesheet. The test runner used Playwright 1.58.2 on Linux x64.

| Engine | Runtime | Passed | Failed |
| --- | --- | ---: | ---: |
| Chromium headless | 158.0.8127.0 | 7 | 0 |
| Firefox headless | 146.0.1 | 7 | 0 |
| WebKit headless | 26.0 | 7 | 0 |

| Scenario | Observed assertions |
| --- | --- |
| Keyboard and asynchronous command | Roving focus preserves the draft until activation. A pending apply rejects repeat presses. Its acknowledgement updates the original target after a later selection. |
| Context-sensitive navigation | Follow output walks the pipeline. The final node can follow its input. The event records both endpoint names and the applied object remains stable. |
| Hover intent | The pointer pauses inside the diagonal transit region past the close delay, enters the preview, leaves it and dismisses it with an outside press. Instrumentation observed zero panel bounds reads during the sampled transit moves. |
| Keyboard overlays | Enter opens the quick preview and pins it. The nested dialog blocks focus on the background. Consecutive Escapes restore the inner and outer triggers in order. |
| Second window | The real auxiliary window follows main selection. Pinning retains a snapshot of the inspected object. Theme and density follow the trigger document. Closing one window's overlay preserves the other. |
| Profiles and sizes | All four themes use the official token sheet. Three densities supply at least 28, 32 and 44 CSS pixels of control height. Main and editor stay within 768, 520, 360 and 320 CSS pixel widths. |
| Touch | An emulated touch opens, pins and closes the inspector with the same commands as keyboard or pointer. |

Every run asserted zero HTTP(S) requests and zero uncaught page errors. N04 checked the four reviewer source files with zero errors and zero warnings. Its source scope excludes the upstream token definitions and generated release HTML.

These checks cover browser automation on Linux. Device testing, screen-reader sessions and the production Code-OSS fork require their own verification.
