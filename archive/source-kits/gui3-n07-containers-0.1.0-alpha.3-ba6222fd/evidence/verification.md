# N07 alpha.3 verification

The developer kit was exercised using Node 24.22.3, npm 11.19.1, and React 19.2.0. The following records refer to the tarball in `packages/` and the prebuilt `n07-container-atlas.html` at the kit root.

| Check | Observed result |
| --- | --- |
| Clean package installation | The root, Atlas and standalone QA consumer installed with strict peer checks. The package lock in each directory resolves the GUI3 dependencies to its included tarballs. |
| Public API and source | The installed package exposes eleven components and the ActionBar alias. The source suite and N04 lint passed. A clean repack produced the distributed N07 bytes. |
| Peer compatibility | Four combinations of React/React DOM 18.3.1 and 19.2.0 with N06 alpha.1 and alpha.2 passed strict installation, server rendering, nested palette invocation and focus restoration in Chromium. |
| Packed fixture | Chromium 158.0.8127.0 and Firefox 146.0.1 passed all ten acceptance scenarios each. Axe reported zero violations in 24 scans across the four appearance profiles. |
| Atlas | Both browsers passed all six review scenarios. Axe reported zero violations at 1200 px and 320 px in both browsers. The independently installed Atlas consumer rebuilt the prebuilt HTML byte for byte. |

The per-scenario records also contain the exact package and HTML digests, browser versions and any recorded errors. The resize traces are samples from this environment. Native Code-OSS host verification, the integrated Tree and Forms consumers, assistive-technology review, approved visual baselines and target-device performance measurements remain open.

See `source-check.txt`, `local-peer-integrity.txt`, `peer-matrix.json`, `../qa/evidence/packed-acceptance.json` and `../qa/evidence/atlas-acceptance.json`.
