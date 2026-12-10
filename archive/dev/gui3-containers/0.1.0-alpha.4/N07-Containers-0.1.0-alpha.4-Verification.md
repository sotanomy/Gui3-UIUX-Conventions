# N07 Containers 0.1.0-alpha.4 verification

**Working Dev candidate.** The 960 × 540 pinned-preview keyboard regression is repaired in the package source and in the offline Atlas built from its npm archive. The dialog content becomes a named, keyboard-focusable region when it overflows. Its extra Tab stop disappears when the content fits. The scope includes dialogs and expanded pinned previews.

## Exact artifacts

| Artifact | Bytes | SHA-256 |
|---|---:|---|
| gui3-containers-0.1.0-alpha.4.tgz | 18,691 | 598e38f9e69802057637ebed27631b727f5320267d905d450779507c65e94051 |
| GUI3-N07-Container-Atlas-0.1.0-alpha.4.html | 332,293 | 2bc7dbbcbd715a279d69d1838c13f8aa180088486549a4664632bcf40f7ca68a |

Two npm pack operations produced the same archive. A separate fresh offline consumer installed all twelve dependencies using its archived lockfile and an initially empty cache, passed TypeScript checking, and rebuilt the same HTML byte for byte. The build used TypeScript 5.9.3, esbuild-wasm 0.28.2, React and React DOM 19.2.0, GUI3 Tokens 0.4.0, UX Core 0.1.0 and Primitives 0.1.0-alpha.2.

## Checks performed

| Check | Result |
|---|---|
| Source build, unit tests and GUI3 lint | 9 tests passed. Lint covered 24 files with zero warnings or errors. |
| Fresh packed consumer in Chromium 158.0.8127.0 and Firefox 146.0.1 | All 10 interaction cases passed in each browser. Recorded uncaught errors and external requests were both empty. |
| Offline Atlas in the same two browsers | All 6 interaction scenarios passed in each browser, including a secondary browser window. |
| axe-core 4.11.0 in the same two browsers | Zero reported violations in all 14 scans per browser. These covered shell, drawer and palette in light, dark and both high-contrast modes, plus 1,200 px and 320 px Atlas layouts. |
| Independent pinned-preview keyboard replay | All 7 assertions passed in each browser on the exact HTML. Chromium reproduced the prior alpha.3 failure. |

At 960 × 540, Chromium measured 547 px of content in 481 px and PageDown moved scrollTop from 0 to 21. Firefox measured 557 px of content in 481 px and moved from 0 to 71. In both browsers the named preview region received Tab focus, preserved its pinned record while the editor selected another, wrapped focus in both directions, regained its Tab stop after resizing to overflow, and restored focus to the invoking button on Escape.

Native Code-OSS owner-window behavior, manual assistive-technology checks, approved visual comparison and integrated M5 qualification remain open. The prior N13 fixture visual-baseline difference has a separate review path. The browser-popup tests cover browser documents. The kit includes source, the applied patch, exact packed-consumer lock, offline dependencies, the replay harness and machine-readable results.

[Versioned Dev folder](https://drive.google.com/drive/folders/1BtYOXPtNByKlJmF01VW3M6gfHIDhm7Wo) · [Original alpha.3 source kit](https://drive.google.com/file/d/1MkFxdw6-jLi8aBkDBB8vpHDi5Jy1qpy8/view) · [Original review and patch](https://drive.google.com/file/d/1QXnqreSYmMBASBRZ1uEazjJ9hppX8t7o/view) · [Independent two-browser replay](https://drive.google.com/file/d/14LG1BLYIAG8C9qh-OatSEtdMe39XXkFt/view)
