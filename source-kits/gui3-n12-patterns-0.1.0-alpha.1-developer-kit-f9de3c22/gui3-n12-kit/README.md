# GUI3 N12 Developer Kit — `@gui3/patterns@0.1.0-alpha.1` (`MasterDetail`)

Offline-reproducible source, package archive, registry recipe, standalone HTML demo, and verification harness for the Iteration 0004 `N12` Dev candidate built by **Executor 01 (`Gemini Carbon A`)** per the [Iteration 0004 Executor 01 Assignment](https://docs.google.com/document/d/1yd5Cbwgd_Na7vkSYSWU0M0XsBf8RBeiCs5y4MAQYSkQ/edit), [Iteration 0004 Execution Plan](https://docs.google.com/document/d/1pRimHE3MayKdVVCIQH_dZTL-sRyQyCOSY1Ze40sxHW8/edit), and [GUI3 Tooling, Patterns, QA & Gallery Delivery Specs (N12–N14)](https://docs.google.com/document/d/1Kw5XP4PkhjXp6WAR5Jo8RIqMqa_yu3vKW95zBo2e-Ww/edit).

- **Candidate Package**: `@gui3/patterns@0.1.0-alpha.1` (`buildRevision`: `n12-0.1.0-alpha.1-be066edb8017`)
- **Canonical Node Graph**: [`node.graph.json`](https://drive.google.com/file/d/1mdVfwP7Lbm4nnbukIAwJcFfSIPfmIMvm/view) (`8057a09e0872f10a19fe25ea9cefbd83ca1e7d0bc410a96268a914b19a6bb220`)
- **Tarball (`packages/gui3-patterns-0.1.0-alpha.1.tgz`)**: `23217` bytes · SHA-256 `be066edb8017f9b4e30ef3a0377766bfbc17599401a0660cdbafd135f460aaab`
- **Standalone Offline Demo (`GUI3-N12-Patterns-MasterDetail-0.1.0-alpha.1.html`)**: `708245` bytes · SHA-256 `75cee37dc5273ff0e707c15899ad4d09cfb45a9d867576e02a335746b9a44ebc`
- **Registry (`source/gui3-patterns/registry/patterns.registry.json`)**: `17333` bytes · SHA-256 `3a967bbadcb82833845e820197fd4d9d461d1c9e29ddf4b8d4bec8558b125346`
- **Design Takeaway**: Approved [`N12-MD-TAKEAWAY-001`](https://drive.google.com/file/d/1O_4gAlIwEKfn71H2_mitdUYZIZaXuqfy/view) from [`perfetto-reference-bundle-r2.zip`](https://drive.google.com/file/d/1z26n-S9eLjTsdyvBzNxplgMWeQ2EHHfe/view) (pure clean-room GUI3 implementation; zero copied reference source/CSS/assets)

## Offline Replay & Verification Commands

All upstream `@gui3/*` tarballs ([Dev Package and Atlas Index](https://docs.google.com/document/d/18cgn64caboUb2zu8BYadJYjww93FGFXfhaoQtLCZZSU/edit) and [Latest Standard Release Index](https://docs.google.com/document/d/1xKIX2t1yx3wgr34WbGnBsCcKK0NG9AHIbiagnwojRg4/edit)) and vendor runtime tarballs ([`host-source.zip`](https://drive.google.com/file/d/1mX6yVabVf1p63u7t5ZE5B0fzQUsMJb-j/view)) are cached locally in `./packages/`.

```bash
# 1. Install offline dependencies & unpack offline dev tools (@gui3/lint, @gui3/qa, @gui3/standards)
npm install --offline --strict-peer-deps
npm run setup:dev

# 2. Build @gui3/patterns, verify canonical node.graph.json SHA-256, run N04 @gui3/lint, and run unit/SSR tests
npm run check:pkg

# 3. Verify fresh offline consumer install + copied MasterDetailRecipe.tsx + standalone @gui3/table independence
npm run verify:consumer

# 4. Verify byte-for-byte deterministic rebuild of gui3-patterns-0.1.0-alpha.1.tgz and offline HTML demo
npm run verify:rebuild

# 5. Verify WCAG 2.2 AA rendered token contrast across all 4 themes via @gui3/qa@0.1.0-alpha.1
npm run verify:tokens

# 6. Run Headless Chromium acceptance & N13 live ARIA audit suite
npm run verify:browser
```

## Standalone Demo Entry Point & Query Parameters

Open `GUI3-N12-Patterns-MasterDetail-0.1.0-alpha.1.html` directly via `file://` (zero network requests, zero external fonts/CDNs):

- `data-route-key`: `n12-master-detail-0.1.0-alpha.1`
- Optional query parameters:
  - `?theme=light|dark|hc-light|hc-dark` (default: `light`)
  - `?density=compact|comfortable|touch` (default: `compact`)
  - `?dock=auto|split|drawer` (default: `auto`, switching to `Drawer` below `720 px` and `SplitPane` at `>= 720 px`)
  - `?selected=0..63` (default: `0`, selecting `SYS_CORE_CLK_CTRL` at `0x4000_0000`)
- Window hooks exposed for automated browser harnesses:
  - `window.__GUI3_N12_SNAPSHOT__`: live `MasterDetailStateSnapshot` (`selectedId`, `effectiveLayout`, `dockMode`, `detailOpen`, `expandedIds`, `treeScrollTop`, `gridScrollTop`, `selectedHiddenByFilter`, `hasActiveDraft`, `lastEscapeKind`, `lastInvokingControl`)
  - `window.__GUI3_N12_OPEN_AUX__()`: opens a same-origin secondary browser window (`ownerDocument`) mounting an isolated `MasterDetail` instance
