# Executor 01 Handoff — `@gui3/patterns@0.1.0-alpha.1` (`MasterDetail` Dev Candidate)

- **From**: Executor 01 (`Gemini Carbon A`) · [Assignment Doc](https://docs.google.com/document/d/1yd5Cbwgd_Na7vkSYSWU0M0XsBf8RBeiCs5y4MAQYSkQ/edit) · [Iteration 0004 Execution Plan](https://docs.google.com/document/d/1pRimHE3MayKdVVCIQH_dZTL-sRyQyCOSY1Ze40sxHW8/edit)
- **To**: Executor 03 (`Opus 5.5` QA, [Handoff Folder](https://drive.google.com/drive/folders/1GXHBpRvaTX5kAVXP5BW2VRLzsFcMdbEg)) & Iteration 0004 Planner / Executor 04 (`GPT Sol 6.2`, [Handoff Folder](https://drive.google.com/drive/folders/1SdO5NIPcmR0aE7FfAStHNyMOVwWCDtw6))
- **Staging Folder (Sole Write Target)**: [Executor 01 Output Folder (`1MJ082YZKv5gUxqyg5USMcv_AG4BdQAId`)](https://drive.google.com/drive/folders/1MJ082YZKv5gUxqyg5USMcv_AG4BdQAId)
- **Candidate**: `@gui3/patterns@0.1.0-alpha.1` (`N12`, recipe scope: `MasterDetail` only, `buildRevision`: `n12-0.1.0-alpha.1-be066edb8017`)
- **Gate Status**: **M7 remains OPEN**; **M6-Table** and **M6-Charts** remain **OPEN (unchanged)**. Neither the [Dev Package and Atlas Index](https://docs.google.com/document/d/18cgn64caboUb2zu8BYadJYjww93FGFXfhaoQtLCZZSU/edit) nor the [Latest Standard Release Index](https://docs.google.com/document/d/1xKIX2t1yx3wgr34WbGnBsCcKK0NG9AHIbiagnwojRg4/edit) was modified.
- **Cache-Read Usage**: `unmeasured`

## 1. Staged Artifact URLs, Sizes & SHA-256 Digests

| Artifact | Drive Link | Bytes | SHA-256 |
| --- | --- | ---: | --- |
| `gui3-patterns-0.1.0-alpha.1.tgz` | [View in Drive](https://drive.google.com/file/d/1vzy4ggORV-Hsuhx6zaRQ9y9mvR7TkQGb/view) | `23217` | `be066edb8017f9b4e30ef3a0377766bfbc17599401a0660cdbafd135f460aaab` |
| `GUI3-N12-Patterns-MasterDetail-0.1.0-alpha.1.html` | [View in Drive](https://drive.google.com/file/d/1OVr9ldZ3-8bhuhrP01JIW848TZoJIW4h/view) | `708245` | `75cee37dc5273ff0e707c15899ad4d09cfb45a9d867576e02a335746b9a44ebc` |
| `GUI3-N12-Patterns-0.1.0-alpha.1-Developer-Kit.zip` | [View in Drive](https://drive.google.com/file/d/1Vv8dPQFV95nq856r0tqIukzPtkG9qAv4/view) | `7447462` | `f9de3c2260f785613f0d2bebe30d3903ab00880e117cd382896b2d270dfb369f` |
| `patterns.registry.json` | [View in Drive](https://drive.google.com/file/d/1PIhCb-KGcvk8gSuIe6DjXTeNcMCFZljg/view) | `17333` | `3a967bbadcb82833845e820197fd4d9d461d1c9e29ddf4b8d4bec8558b125346` |
| `dependency-lock.json` | [View in Drive](https://drive.google.com/file/d/1o2sKsHotw6iy3CFiqb3YHG801N_CIigc/view) | `10691` | `9f3aae56b92dd6b93838b2b369d199ab808aa9c6ed3ae5cf63497894042e84e8` |
| `package-lock.json` | [View in Drive](https://drive.google.com/file/d/1EWopO6Ct1pMhZaOyp7qWYCod6yn4rGxA/view) | `12626` | `1b15cb77155ec9c0cbed1ec83175f297d3738fbbeb911cff18b1b3ed56e14277` |
| `chromium-acceptance-results.json` | [View in Drive](https://drive.google.com/file/d/1-5IuHFxbLrPo3SdtmQXXRRmJE3i6Q6gP/view) | `23433` | `65b4ee9d3940b78e9a55ee5ba6370f2df5b2262b5e57875ae7ca82011828fcf7` |
| `N12-MasterDetail-Preflight-Report-0.1.0-alpha.1.md` | [View in Drive](https://drive.google.com/file/d/1IIubNuwig0EdRAzRXuTDjF3QRCSKJqUn/view) | `11082` | `accc391d0694680555fb6ddd250a9e892090b86f99ed8448ecd00a95dd61cc06` |
| `SHA256SUMS.txt` | [View in Drive](https://drive.google.com/file/d/1wvJgbfGjYpmqDBHMKeKcu5SmmTgFbY4y/view) | `806` | `d32f8bc325a914aedcb698785e3f9cc1dc9d9ae3198707ea8ad2d43ace1800ad` |
| `manifest.json` | Staged alongside this handoff | `5804` | `f19f434bc77edf5552fa023cfe30a6d5cb97545ce9e14cee921b786a24f676e8` |

## 2. Locked Public Package Baseline Verified (`PAT-REQ-001`)

- `N07` [`@gui3/containers@0.1.0-alpha.3`](https://drive.google.com/file/d/14pEmh4rJcBEpr-IIuxAv6aAX4xBpUDZQ/view) (`fe1a778ce27bfb9671024c8198c234ab943d6e3fd535aed3ca961522826d148e`) — `SplitPane`, `Drawer`, `SidebarViewFrame`
- `N08` [`@gui3/tree@0.1.0-alpha.1`](https://drive.google.com/file/d/10_mLBAom7SJUWyA5eEj6doIuZ_8Zw_qB/view) (`12fb2dd9c6d5ff4b4454522dd15be828aa789ff7d627b3be029cd4b67026f7e7`) — `Tree`, `createTreeIndex`, `flattenTree`
- `N09` [`@gui3/forms@0.1.0-alpha.1`](https://drive.google.com/file/d/1dW898VW4ZnXOVuhMdPYAxzSvJUAsDmj3/view) (`9e24713b09d6d05c4d2d8e119aa4a073c58be123f52673892b37def323d305b8`) — `PropertyInspector`, `InspectorRow`, `NumericField`, `HexAddressField`, `fieldErrorId`, `focusFieldById`
- `N10` [`@gui3/table@0.1.0-alpha.2`](https://drive.google.com/file/d/1jGBlfRwlmFvRtEJwSdrNh7pdKDi02yxl/view) (`cfb6ca762f6e8dd428ba357ff044205022981558cd0c067ecd6af13ab0e169e7`) — `DataGrid`, `createSelectionStore`, `setRowsSelected`, `queryRows`, `defaultQuery`, `slots.chartDetail` (standalone N10 install without `@gui3/charts` verified)
- `N11` [`@gui3/charts@0.1.0`](https://drive.google.com/file/d/1fMefAlWIAe71_C4e3B3Mjoa_mpkSZwMC/view) (`c549f18e24f04291b8a01a5378e7f377bbba4244adce6e1fe1bb89c9b45c925c`) — `@gui3/charts/LineChart` (`renderer="svg"`, `defaultShowTable`)
- Peers & contracts: [`@gui3/tokens@0.4.0`](https://drive.google.com/file/d/1gKg0XQOK5X6SMjX5p8oDyusraSgGc0of/view), [`@gui3/ux-core@0.1.0`](https://drive.google.com/file/d/1ScKcdfqAwNw7o3ixVykwdgzl1pvuV4kZ/view), [`@gui3/primitives@0.1.0-alpha.2`](https://drive.google.com/file/d/1g1eupe4aeYnqnnFEL2NmbeAAuSt67nsF/view), [`@gui3/lint@0.1.0`](https://drive.google.com/file/d/1xI9O7ENEfZ-75V7v742lxsAuXaUV0Xzb/view), [`@gui3/qa@0.1.0-alpha.1`](https://drive.google.com/file/d/1okgT5L-gNnpWFgOyoYKRHnQx4UFeUfJK/view), [`@gui3/standards@0.4.1`](https://drive.google.com/file/d/1f2TVV4jDlMYQJ-zJBsBxxFZm7mHfLKJ3/view), [`node.graph.json`](https://drive.google.com/file/d/1mdVfwP7Lbm4nnbukIAwJcFfSIPfmIMvm/view) (`8057a09e0872f10a19fe25ea9cefbd83ca1e7d0bc410a96268a914b19a6bb220`), [`perfetto-reference-bundle-r2.zip`](https://drive.google.com/file/d/1z26n-S9eLjTsdyvBzNxplgMWeQ2EHHfe/view) ([`N12-MD-TAKEAWAY-001`](https://drive.google.com/file/d/1O_4gAlIwEKfn71H2_mitdUYZIZaXuqfy/view)), and runtime tarballs from [`host-source.zip`](https://drive.google.com/file/d/1mX6yVabVf1p63u7t5ZE5B0fzQUsMJb-j/view).

## 3. Executor 03 Replay Commands & Outstanding Checks (`QA-REQ-004`)

### Replay Commands (from `GUI3-N12-Patterns-0.1.0-alpha.1-Developer-Kit.zip`)

```bash
unzip GUI3-N12-Patterns-0.1.0-alpha.1-Developer-Kit.zip
cd gui3-n12-kit
npm install --offline --strict-peer-deps
npm run setup:dev
npm run check:pkg
npm run verify:consumer
npm run verify:rebuild
npm run verify:tokens
npm run verify:browser
```

### Outstanding Checks Handed to Executor 03 (`Opus 5.5`)

1. **Independent Chromium + Firefox Replay**: Producer preflight passed on Headless Chromium `156.0.8078.73` (`24/24` profile cells, `4/4` live `N13` ARIA audits, `36/36` `N13` WCAG AA contrast pairs, `0` external HTTP requests, `0` console/page errors). Firefox is not installed on the Slot 01 VM and requires independent execution in Slot 03.
2. **Direct `file://` Origin Check**: Slot 01's VM has `/etc/chromium/policies/managed` blocking `file://*`, so `qa/run-chromium-acceptance.py` tries `file://` first and falls back to `CDP Page.setDocumentContent` with offline network emulation. Executor 03 should verify direct `file://` loading on an unrestricted runner.
3. **Row `0`/`1` SVG `History` vs. `F-1` Coordination**: Row `0` (`[0, 2, 4, null, 3, 1]`) and Row `1` (`[1, 3, 2, 4, 3, 5]`) pass SVG `LineChart` segment + accessible table + `Escape` row button focus return; isolated lone post-gap SVG sample rendering ([`F-1-lone-sample-repro.md`](https://drive.google.com/file/d/1qz94aAuMD6A1eOS1GLOf1BFcx6sDCEVP/view)) is tracked separately in Slot 02 (`N11`) and should be cross-checked if `@gui3/charts@0.1.1-rc.1` is staged.
4. **Remaining Open Gate Items (`M7` stays OPEN)**: WebKit runner, `npx gui3 add MasterDetail --dry-run` CLI (`N14`), the remaining 7 `N12` recipes (`FilterBarLayout`, `DiffViewerShell`, `LogStreamViewer`, `SettingsShell`, `EmptyState`, `ErrorBoundary`, `ToastCenter`), native Code-OSS `1.140.0` Electron host (`ICommandService` / native `AuxiliaryWindow`), and manual screen-reader (`NVDA`/`VoiceOver`) testing.
