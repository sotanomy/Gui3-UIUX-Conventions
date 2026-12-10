# GUI3 N11 Charts (`@gui3/charts@0.1.0-alpha.1`) Developer & Verification Kit

Authoritative Dev candidate and offline Decision Atlas for **N11 `@gui3/charts` (`0.1.0-alpha.1`)**, wrapping **Apache ECharts (`echarts@^5.5.0 || ^6.0.0`)** across both `canvas` and `svg` renderers under the [GUI3 Latest Standard](https://drive.google.com/drive/folders/1s97RD0pDoPURMr7JSxC_NrBhMBsBHNbK) and [N10/N11 Engine Specification (`GUI3-SPEC-ENGINES-02`)](https://docs.google.com/document/d/1FXUV4RRQkq8FYvwYqTQMssxsTK0oftLngSqEIi7hXdM/edit).

## Key Digests
- `packages/gui3-charts-0.1.0-alpha.1.tgz`: `ea181633e6fe25d7c9782d8b7c68809b99cbad70b9b841a38abb2aba29506a85`
- `GUI3-N11-Charts-Atlas-0.1.0-alpha.1.html`: `8b63d121606a343077240a0579c760d24253ef32e127e320651951a4d61343b4`
- `source/gui3-charts/registry/charts.registry.json`: `29ea1f7618ebe4685bfd9b8a439cb8cf9be9addd8ca21cc982edb557d4c380ef`
- `source/gui3-charts/node.graph.json`: `a2a546266323725573a7530407d717d4fe4d612293aa9f9804470f0f74df28eb`

## Offline Reproduction Commands
1. Hydrate local `@gui3/*` runtime & QA packages offline (zero network access):
   ```bash
   npm install --offline --no-audit --no-fund
   node tools/unpack-dev-tarballs.mjs
   ```
2. Run manifest, `@gui3/lint@0.1.0`, strict TypeScript build, and unit tests:
   ```bash
   npm --prefix source/gui3-charts run check
   ```
3. Verify byte-for-byte tarball reproducibility, isolated `--offline --strict-peer-deps` consumer install, and 44-pair WCAG 2.2 contrast:
   ```bash
   node tools/verify-rebuild.mjs
   node tools/verify-consumer.mjs
   node qa/verify-contrast-and-tokens.mjs
   ```
4. Rebuild standalone zero-CDN Atlas and run headless Chromium CDP offline verification:
   ```bash
   node atlas/build.mjs
   python3 qa/run-chromium-suite.py
   ```
5. Replay against an upstream `apache/echarts@5.6.0` tarball on an online/workstation host:
   ```bash
   node tools/verify-upstream-echarts.mjs /path/to/echarts-5.6.0.tgz
   ```
