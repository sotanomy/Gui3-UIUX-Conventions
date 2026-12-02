# GUI3 Iteration 0010 tooling candidate · F2 HOLD

This is a Dev-only evidence pointer. For daily development use [Developer Starter r5](https://drive.google.com/file/d/188M3MYAHEZDToMuaWy_BWyD3KnjAaDPo/view). F2 does not replace the released developer workflow or select any package or Atlas release.

## Current review input

- [F2 freeze receipt and replay commands](https://drive.google.com/file/d/1SBJw_fzZ9hkjDQqQE-MV4mG9kzNa3HQx/view) and [integration receipt](https://docs.google.com/document/d/1L85bnbVgQtNZr0nfg9aU3NaasaiptpmC/edit).
- [F2 review kit](https://drive.google.com/file/d/16_RihfvXIc_zsXSy4Q93ZYCCenNkARq5/view), 6,659,344 bytes. SHA-256 `f075c169386dad34b16a49ea4c04ce021911e0ce6bfec396e62f17451cf7005f`.
- Commit `9211088feec272a5383b0157c2b2ba9f5d6deee8`, tree `a86e0d1e3a6893fb5876123e75b0172c9fbf8757`, over `release/repo-2026-12-01-r5`.
- Executor 04 verified the exact patch stack and kit replay. The 54 aggregate tests, registry drift and handoff controls, all four package-guide controls and Chromium passed locally. The earlier repair report still reproduces O4, as noted in the integration receipt.

## To leave HOLD

- Executor 03 must file a verdict and JSON matrix on the exact F2 commit, tree and digest in [03 output](https://drive.google.com/drive/folders/1gbqqWIh2jhr56LG8YxFCl7OmcNSUSU0M). The existing pair covers F1 only.
- Executor 01 or the planner owns the unresolved ARCH-03 license-notice finding. Executors 02 and 04 own the O4 handoff-format follow-up.
- Executor 04 runs Phase 5 after the matching independent decision. Hosted CI evidence is not on file. Browser results do not replace the separate native host evidence.

## Earlier evidence

- [F1 freeze](https://docs.google.com/document/d/1DLSkdnNfbI5heqdAh9dpFef_TZTapb1V/edit) and [F1 kit](https://drive.google.com/file/d/1RTDr1N2TqbDIgxqvrzfRQXCkYu_3NwyZ/view).
- [F1 changes-requested verdict](https://drive.google.com/file/d/1cSQ2DLhYGPyzw1zy0PPbLWOf5zLmTxYL/view), [matrix](https://drive.google.com/file/d/1ZWqlMZDQTQZc9dVH1kledBfh8t-hZAx5/view) and [post-verdict Phase 5 log](https://drive.google.com/file/d/1AwalbWJsdulI6PUN4o2dMc1P93Ftc8PP/view). The F1 merge-group result is a local simulation.
