# GUI3 Iteration 0014 · Executor 01 (Gemini Carbon A) — Package Route & Convention Delta Replay Receipt

- **Assignment & Blueprint**: [Iteration 0014 · 01 Assignment](https://docs.google.com/document/d/1wk7wWjBSSAS514_gtfrNAlPiCvkXM1cqZvYLtt8mils/edit) · [Iteration 0014 Execution Plan](https://docs.google.com/document/d/1JHem110HYAn7Ud89MN_Yy3PhreJcfDCJj0-YWHou_i8/edit) · [Dev Operator Guide 0.1.0-alpha.1](https://docs.google.com/document/d/1SwrYbiBW7SXhPAm8DMZSWZd3kYUYChPcF53NpLE8wKU/edit) · [Control Reconciliation Register](https://docs.google.com/spreadsheets/d/1fM5CPKj8jwRKdtARl5l3klpbaRROQDuKHz3SMEyr95I/edit)
- **Executor & Output Folder**: Executor 01 · Gemini Carbon A · [01 · 0014 Output Folder](https://drive.google.com/drive/folders/1hfHR7CS4HSS79KjXjMIsq7xFqH64tCth) (handoff to Executor 04 · [04 Assignment](https://docs.google.com/document/d/1Sa6pVFJ9mSdAbw-9XVO6qCksXLgUoKrWQY7DWmSSa4o/edit) · [04 Output Folder](https://drive.google.com/drive/folders/1bH02d0CaC8nR7-u0sSjJdFXCy-GJFHXZ))
- **Active Catalog Status**: Frozen `v1.1.0` commit `a39a7a6561cba074f4f510c468a856d6ecd0b3e0` (tree `cd2a7bc5473b827d21be26988c7c2b947c599d46`, parent `6db2fa4720dd21761ae8a3631e52c732efa4282a` at `release/repo-2026-12-01-r5`) requires **zero** catalog edits (`0` discrepancies across all 13 selected packages, 26 installer/Atlas artifacts, shared-host compatibility `@gui3/containers@0.1.0-alpha.3`, held `N12` `@gui3/patterns@0.1.0-alpha.1`, single companion `@gui3/echarts-offline-bridge@5.6.1`, and all stable case IDs).
- **Companion Deliverable**: [`route-delta.json`](https://drive.google.com/file/d/13n4nR2WD_oMSCrleIKsVYZvbPTpN5KKm/view) · `95105` bytes · SHA-256 `bd854e0f83a2992948df9e1a2206451a2b8bcf46e6cd8c9b01b07b2c77177e4f`
- **Execution Environment (`QA-REQ-004` Honest Scope)**: `Linux 6.12.105+ x86_64`, `Node.js v18.20.4`, `npm 9.2.0`, `Python 3.11.2`, `git 2.39.5`. Byte checks establish artifact identity only; Chromium/Firefox execution, `N11` `scrollable-region-focusable` accessibility checks, `VISUAL.N13` baseline adjudication, native Code-OSS windows, and hosted CI gates carry separate evidence.

## 1. Verified Input Revisions & SHA-256 Digests

| Input Artifact / Record | Source Link / Drive ID | Revision / Size | Verified SHA-256 / Fingerprint |
| :--- | :--- | :--- | :--- |
| Frozen `r5` route manifest (`package-routes.r5.json`) | [`1z4pnRxTOgP8AmW1p9sT3j_HC5GN5mWME`](https://drive.google.com/file/d/1z4pnRxTOgP8AmW1p9sT3j_HC5GN5mWME/view) | `15,803` B | `4937f4fd95bcbf79863003fc65fc8c1d28be21815d5b69812fec116e6d613772` |
| Route verifier (`verify-package-routes.py`) | [`1crzX7-DkDDfRsfeig0_qNRhlrapxT1-y`](https://drive.google.com/file/d/1crzX7-DkDDfRsfeig0_qNRhlrapxT1-y/view) | `3,369` B | `c6046c5dcfc97ff25969b0dcce0442888a0df5f98e30a891ea5c845a6457edfc` |
| Planner route replay (`package-route-replay.r5.json`) | [`1EhrDxALFc-SGeSGAPMkfwILeWi-rwIKJ`](https://drive.google.com/file/d/1EhrDxALFc-SGeSGAPMkfwILeWi-rwIKJ/view) | `1,566` B | `32ab94bf9b4f4bdbb7bd02afa5d049498171c0caebf0d0600f18c8258a297c0b` |
| Released `r5` runtime ZIP (`GUI3-Latest-Standard-Working-Release-2026-12-01-r5.zip`) | [`1hLHr2B9NfN-hxf_i_Idy_Cn2TouemEJG`](https://drive.google.com/file/d/1hLHr2B9NfN-hxf_i_Idy_Cn2TouemEJG/view) ([12 chunks](https://drive.google.com/drive/folders/1LHUzFZHgrjyzvgTA33EHpqLWECMWiGBX)) | `93,302,884` B (`105` members) | `72359fb765457c19493fa38a268a6df01273bda0d39bcc8f24e83d897274ea39` |
| Released `r5` full Git bundle (`GUI3-UIUX-Conventions-Repository-2026-12-01-r5.bundle`) | [`1s5FyED4fxDISB662z1lupTVjZjY_buLT`](https://drive.google.com/file/d/1s5FyED4fxDISB662z1lupTVjZjY_buLT/view) ([4 parts](https://drive.google.com/drive/folders/1zYV05qOSK7X5M8ZAjluDVmWpYITCIcnG)) | `22,312,256` B (`release/repo-2026-12-01-r5`) | `e7461b1b288b17b6f9ca171fa715b7a1de8dade3a0a621f80a0253f165b72d32` (commit `6db2fa4720dd21761ae8a3631e52c732efa4282a`, tree `a388390d65d9bb4f3720c91554321b701d8497e8`) |
| Filed `GOV-COV-001` delta & reference evidence (`GUI3-Iteration-0013-Reference-Replay-Evidence.zip`) | [`1B5an_CDHxb8dUABox4QcfKszXf3yl4B0`](https://drive.google.com/file/d/1B5an_CDHxb8dUABox4QcfKszXf3yl4B0/view) | `31,546` B | `a0ac310f333dd6b88d94f34d2023dde41bd68da4b09792241441666832b202bd` |
| Referenced `r5` runnable test suite (`GUI3-Conventions-Coverage-r5-Reference-Tests.zip`) | [`1N-yl7r9RQpkkS0UQZ5C5CiF7vQ6MBMVo`](https://drive.google.com/file/d/1N-yl7r9RQpkkS0UQZ5C5CiF7vQ6MBMVo/view) | `3,563,152` B (`230` members) | `2bb1f687b3495205bc041f20f4689f7b23026c52a2feed6b6ae70089555666ae` |
| Dev incremental coverage checker (`GUI3-Incremental-Coverage-0.1.0-alpha.1.zip`) | [`1OpPDBNpgjiZw49rSSKEySInU0r66UBSp`](https://drive.google.com/file/d/1OpPDBNpgjiZw49rSSKEySInU0r66UBSp/view) | `50,840` B | `d3d18387931742563e846724951b50cd72ccfa4d9914f933d60ed4838e313da5` |
| Frozen `01` `v1.1.0` catalog patch (`0013-01-conventions-coverage-catalog-v1.1.0.patch`) | [`1MxANBVu9NOg2xBoK0MvmY34LGp68-GhD`](https://drive.google.com/file/d/1MxANBVu9NOg2xBoK0MvmY34LGp68-GhD/view) ([Receipt](https://docs.google.com/document/d/1utL61GNGWyiDtl49YsG4IPf3DHqsc9sRK_zfZzgdR0k/edit)) | `665,291` B (`71` files) | `80b8b2ee3d0c039018932fd35986d8ff76667c523b4a1b2df02a65e40c224bab` (commit `a39a7a6561cba074f4f510c468a856d6ecd0b3e0`, tree `cd2a7bc5473b827d21be26988c7c2b947c599d46`) |
| Frozen `01` `v1.1.0` manifest (`0013-01-frozen-manifest-v1.1.0.json`) | [`16FnsmIClMvoCacVcXskA70ADs8qvKEKc`](https://drive.google.com/file/d/16FnsmIClMvoCacVcXskA70ADs8qvKEKc/view) | `51,662` B | `b42b5d2502b04361919d05b940325b8d5b458a9dfb177fed66838250acdf6958` (`catalog/index.json` raw `8617c8ceffca7fa2c0c52461d57ba80937cdede738e523d35dfcac2a0ce22751`, canonical `b7d0ce797fce4843777bd37d38ba70163495d3d58f7dbf422da87b5d4951bbc4`) |
| Frozen `01` `v1.1.0` interface & case IDs (`0013-01-interface-and-case-ids-v1.1.0.json`) | [`13yzqu35pnE6cT9Ozw9GwW1wAhaT1J_6Z`](https://drive.google.com/file/d/13yzqu35pnE6cT9Ozw9GwW1wAhaT1J_6Z/view) | `26,385` B | `1731253d372f29cb248b1c61ef303f7e0ccf0c46eb99a117167bac7bd963ef49` |
| Control Reconciliation Register (`Distribution`, `Demo Atlases`, `Register`, `Observed`) | [`1fM5CPKj8jwRKdtARl5l3klpbaRROQDuKHz3SMEyr95I`](https://docs.google.com/spreadsheets/d/1fM5CPKj8jwRKdtARl5l3klpbaRROQDuKHz3SMEyr95I/edit) | `2026-12-02T06:11:46.061Z` | `13` working builds, `5` formal pins, `0` exceptions |
| Canonical `GOV-COV-001` Standard & Latest Release Index | [`15W0xZJAdKRI3ohNMtbQ9pHqaV8rgDQzNDCRajaBQw18`](https://docs.google.com/document/d/15W0xZJAdKRI3ohNMtbQ9pHqaV8rgDQzNDCRajaBQw18/edit#heading=h.hv5lyv6szre2) · [`1xKIX2t1yx3wgr34WbGnBsCcKK0NG9AHIbiagnwojRg4`](https://docs.google.com/document/d/1xKIX2t1yx3wgr34WbGnBsCcKK0NG9AHIbiagnwojRg4/edit) | `2026-12-01T23:02:09.821Z` / `2026-12-02T02:26:40.813Z` | `AHj4eMTs51BXWJHS…` / `AHj4eMRpn6b3D9qM…` |

## 2. Reconciled 13 Selected Installer/Atlas Pairs, Special Records & Stable Case IDs

All 26 Dev source files (`13` `.tgz` tarballs + `13` `.html` dedicated Atlases) were downloaded from their registered Dev Drive IDs and compared byte-for-byte against `GUI3-Latest-Standard-Working-Release-2026-12-01-r5.zip` (`105` unique members), embedded `package/package.json` manifests, the [Control Reconciliation Register](https://docs.google.com/spreadsheets/d/1fM5CPKj8jwRKdtARl5l3klpbaRROQDuKHz3SMEyr95I/edit), and frozen `v1.1.0` catalog records.

| Package & Version | Selection | Installer Dev / Latest IDs (Bytes, SHA-256) | Dedicated Atlas Dev / Latest IDs (Bytes, SHA-256) | Contract Cases (`v1.1.0`) | UI Journeys (`v1.1.0`) |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `@gui3/atlas-framework@0.1.0-alpha.1` | Selected working alpha | [`1Pcd9H9xQUksm03Dr8qf2-hiPdx7HGSPm`](https://drive.google.com/file/d/1Pcd9H9xQUksm03Dr8qf2-hiPdx7HGSPm/view) / [`1xTAKqctanHyoJ7ZM1Di1NH7ezofDxF8J`](https://drive.google.com/file/d/1xTAKqctanHyoJ7ZM1Di1NH7ezofDxF8J/view) (`128165` B, `586562476e5b…`) | [`1hp3IddUdSMb_ziEsywmSNVbCwu33vvy5`](https://drive.google.com/file/d/1hp3IddUdSMb_ziEsywmSNVbCwu33vvy5/view) / [`1Pzjx1ucNtAYZsexkCtzz6WLnHrp3vAwj`](https://drive.google.com/file/d/1Pzjx1ucNtAYZsexkCtzz6WLnHrp3vAwj/view) (`290974` B, `4675482c5069…`) | `CONTRACT.ATLAS_FRAMEWORK.PASS`, `CONTRACT.ATLAS_FRAMEWORK.FAULT` | — |
| `@gui3/charts@0.1.0` | Mature pin | [`19vkXedZBvfUhDrpcAJbZRrxqbirUEYT_`](https://drive.google.com/file/d/19vkXedZBvfUhDrpcAJbZRrxqbirUEYT_/view) / [`1fMefAlWIAe71_C4e3B3Mjoa_mpkSZwMC`](https://drive.google.com/file/d/1fMefAlWIAe71_C4e3B3Mjoa_mpkSZwMC/view) (`38238` B, `c549f18e24f0…`) | [`1broCqF9WMDSsNv2mHrLlohS_T0_IS5e3`](https://drive.google.com/file/d/1broCqF9WMDSsNv2mHrLlohS_T0_IS5e3/view) / [`1yfIm3rTp4MQlURIWw9Qe5p16XGZ3UX2C`](https://drive.google.com/file/d/1yfIm3rTp4MQlURIWw9Qe5p16XGZ3UX2C/view) (`408061` B, `67be13b8b0ce…`) | `CONTRACT.CHARTS.PASS`, `CONTRACT.CHARTS.FAULT` | `N11.BOUNDARY.SPARSE_ZERO_VS_NULL` |
| `@gui3/containers@0.1.0-alpha.5` | Selected working alpha | [`1SMftB4SXm6MSU-O9YUt5qD--3HjNEhcL`](https://drive.google.com/file/d/1SMftB4SXm6MSU-O9YUt5qD--3HjNEhcL/view) / [`1IbQZsjtkGsZ5HDi7Y96u7pXhsIwHcuqX`](https://drive.google.com/file/d/1IbQZsjtkGsZ5HDi7Y96u7pXhsIwHcuqX/view) (`24793` B, `634a9cb25ead…`) | [`1I7cOFffXHsm221aPeMOBQQeSfaoHl34T`](https://drive.google.com/file/d/1I7cOFffXHsm221aPeMOBQQeSfaoHl34T/view) / [`1-oeLefBKo0dmJ8xECmTC6_-5XQEQJG5q`](https://drive.google.com/file/d/1-oeLefBKo0dmJ8xECmTC6_-5XQEQJG5q/view) (`319677` B, `ad22a2ba79b6…`) | `CONTRACT.CONTAINERS.PASS`, `CONTRACT.CONTAINERS.FAULT` | `N07.SASH.TOOLBAR_BREAKPOINTS`, `N07.WORKSPACE` |
| `@gui3/echarts-offline-bridge@5.6.1` | Scoped SVG acceptance | [`1lNKwihYJIHeDtHgjZUYap-mgT622wNQJ`](https://drive.google.com/file/d/1lNKwihYJIHeDtHgjZUYap-mgT622wNQJ/view) / [`1Kc4PlzjlbytBP4LOOP6vHlw6jZ2N0hJi`](https://drive.google.com/file/d/1Kc4PlzjlbytBP4LOOP6vHlw6jZ2N0hJi/view) (`14743` B, `afce9a2ee455…`) | [`1B-FOaPMvqRay6m1JPv6LVxGtEn0m8rXc`](https://drive.google.com/file/d/1B-FOaPMvqRay6m1JPv6LVxGtEn0m8rXc/view) / [`1q-IaMzNkyTMsp3n262IMFEV8K531udM5`](https://drive.google.com/file/d/1q-IaMzNkyTMsp3n262IMFEV8K531udM5/view) (`353398` B, `6a45dbf6348a…`) | `CONTRACT.ECHARTS_BRIDGE.PASS`, `CONTRACT.ECHARTS_BRIDGE.FAULT` | `N11.BRIDGE.HOST_ACCESSIBLE_TABLE_IDENTITY` |
| `@gui3/forms@0.1.0-alpha.2` | Selected working alpha | [`1ydYaWsWMhLpCGjiDmZU-WIQyyTJczqs-`](https://drive.google.com/file/d/1ydYaWsWMhLpCGjiDmZU-WIQyyTJczqs-/view) / [`1M3QbCEyqJR_4CjXyKDi6vNdDo5Vf18ny`](https://drive.google.com/file/d/1M3QbCEyqJR_4CjXyKDi6vNdDo5Vf18ny/view) (`19047` B, `b264a9379ccf…`) | [`18bNUkkizpZX89z5ZSyyTrUv4nnAoqAFN`](https://drive.google.com/file/d/18bNUkkizpZX89z5ZSyyTrUv4nnAoqAFN/view) / [`12dp-VLZWHkSb-7szWqEUPqMN44JGVtqz`](https://drive.google.com/file/d/12dp-VLZWHkSb-7szWqEUPqMN44JGVtqz/view) (`877913` B, `044611126a84…`) | `CONTRACT.FORMS.PASS`, `CONTRACT.FORMS.FAULT` | `N09.DRAFT.RESET_DISCARD`, `N09.VALIDATION.SUMMARY_REPAIR` |
| `@gui3/lint@0.1.0` | Mature pin | [`1mGAXK08wc1Tvp8eIe9YiI9YIF6CWuuts`](https://drive.google.com/file/d/1mGAXK08wc1Tvp8eIe9YiI9YIF6CWuuts/view) / [`1xI9O7ENEfZ-75V7v742lxsAuXaUV0Xzb`](https://drive.google.com/file/d/1xI9O7ENEfZ-75V7v742lxsAuXaUV0Xzb/view) (`21002` B, `ef6cf2f4bd91…`) | [`1A5OJWKRIHxNtBsemZlPNw_nCoS6U-uOh`](https://drive.google.com/file/d/1A5OJWKRIHxNtBsemZlPNw_nCoS6U-uOh/view) / [`1UmKl9ioGwhuF4RM4Lu25o0e2CzEpJiB3`](https://drive.google.com/file/d/1UmKl9ioGwhuF4RM4Lu25o0e2CzEpJiB3/view) (`267867` B, `5bb79905ed05…`) | `CONTRACT.LINT.PASS`, `CONTRACT.LINT.FAULT` | — |
| `@gui3/primitives@0.1.0-alpha.2` | Selected working alpha | [`1I5AmYH0u0Qs-gYcgPykfZV5Gq3Ommg6M`](https://drive.google.com/file/d/1I5AmYH0u0Qs-gYcgPykfZV5Gq3Ommg6M/view) / [`1_EIVn_G4RBsF1kxdOZefpQ3ZWkbMYelj`](https://drive.google.com/file/d/1_EIVn_G4RBsF1kxdOZefpQ3ZWkbMYelj/view) (`40015` B, `2fe4ae5fa609…`) | [`1tqZ9-ny9LKcGti3IodshyKBgNw_f65b1`](https://drive.google.com/file/d/1tqZ9-ny9LKcGti3IodshyKBgNw_f65b1/view) / [`18k6OzfJAF_UOOaxa8YiKVn7-RWfpoUJ7`](https://drive.google.com/file/d/18k6OzfJAF_UOOaxa8YiKVn7-RWfpoUJ7/view) (`315486` B, `497ae61b9bf8…`) | `CONTRACT.PRIMITIVES.PASS`, `CONTRACT.PRIMITIVES.FAULT` | `N06.COMBOBOX.KEYBOARD`, `N06.POPOVER.FOCUS_RETURN`, `STARTER.REGISTER` |
| `@gui3/qa@0.1.0-alpha.1` | Selected working alpha | [`1M74dnZR1Xc8lLmJB8Ejp1UOyr0IfswYV`](https://drive.google.com/file/d/1M74dnZR1Xc8lLmJB8Ejp1UOyr0IfswYV/view) / [`1rMhVFg4SRbaK6zUE4LR4JiQWPukd5W2n`](https://drive.google.com/file/d/1rMhVFg4SRbaK6zUE4LR4JiQWPukd5W2n/view) (`210814` B, `af1ad29b2049…`) | [`1bvYK6fASp1KIGuGJZqCZ9M4CEbhXIOj7`](https://drive.google.com/file/d/1bvYK6fASp1KIGuGJZqCZ9M4CEbhXIOj7/view) / [`1SGuCk0xrWkRItMlVlxtPRsR1I9F30SXZ`](https://drive.google.com/file/d/1SGuCk0xrWkRItMlVlxtPRsR1I9F30SXZ/view) (`435418` B, `6b7f4fd4f4e5…`) | `CONTRACT.QA.PASS`, `CONTRACT.QA.FAULT` | — |
| `@gui3/standards@0.4.1` | Mature pin | [`1X3RQtFnsdZd2bhGeD2_KxSjujNJ612R4`](https://drive.google.com/file/d/1X3RQtFnsdZd2bhGeD2_KxSjujNJ612R4/view) / [`1f2TVV4jDlMYQJ-zJBsBxxFZm7mHfLKJ3`](https://drive.google.com/file/d/1f2TVV4jDlMYQJ-zJBsBxxFZm7mHfLKJ3/view) (`53528` B, `5252fa9c5cb1…`) | [`1wapy9Rj8I22MKmj2SXth5i-g9T8FZiyh`](https://drive.google.com/file/d/1wapy9Rj8I22MKmj2SXth5i-g9T8FZiyh/view) / [`1GYB0nNVZUrKQ6Ax8Paq01JTBz-yJjzzJ`](https://drive.google.com/file/d/1GYB0nNVZUrKQ6Ax8Paq01JTBz-yJjzzJ/view) (`160042` B, `98491de0a63c…`) | `CONTRACT.STANDARDS.PASS`, `CONTRACT.STANDARDS.FAULT` | — |
| `@gui3/table@0.1.0-alpha.2` | Selected working alpha | [`1jGBlfRwlmFvRtEJwSdrNh7pdKDi02yxl`](https://drive.google.com/file/d/1jGBlfRwlmFvRtEJwSdrNh7pdKDi02yxl/view) / [`1R-Y-IDWP4vZ0_8GDgh98LUT4krFrVaeg`](https://drive.google.com/file/d/1R-Y-IDWP4vZ0_8GDgh98LUT4krFrVaeg/view) (`35231` B, `cfb6ca762f6e…`) | [`1PZKVL8mK13QRwntZTT8bsQq6NcZh-1JW`](https://drive.google.com/file/d/1PZKVL8mK13QRwntZTT8bsQq6NcZh-1JW/view) / [`1T4eeMGjJOsYUg_tqVuiMtNtKTBqp3qKB`](https://drive.google.com/file/d/1T4eeMGjJOsYUg_tqVuiMtNtKTBqp3qKB/view) (`495667` B, `430beb24c2a5…`) | `CONTRACT.TABLE.PASS`, `CONTRACT.TABLE.FAULT` | `N10.BULK.SELECTION_AND_CHART_RETURN`, `N10.QUERY.SORT_FILTER_ZERO` |
| `@gui3/tokens@0.4.0` | Mature pin | [`1orjRFiBy4EgKT4Gbxoal1J7Aa1pBPxYW`](https://drive.google.com/file/d/1orjRFiBy4EgKT4Gbxoal1J7Aa1pBPxYW/view) / [`1gKg0XQOK5X6SMjX5p8oDyusraSgGc0of`](https://drive.google.com/file/d/1gKg0XQOK5X6SMjX5p8oDyusraSgGc0of/view) (`43656` B, `328e139353fd…`) | [`1pihdH3SJuwGA2qhX6iXFZF3G8ypxmdkc`](https://drive.google.com/file/d/1pihdH3SJuwGA2qhX6iXFZF3G8ypxmdkc/view) / [`1M1IF3cbhqyqkbgFenIlcCxYMvfnXyOHa`](https://drive.google.com/file/d/1M1IF3cbhqyqkbgFenIlcCxYMvfnXyOHa/view) (`282985` B, `54959320e7ec…`) | `CONTRACT.TOKENS.PASS`, `CONTRACT.TOKENS.FAULT` | — |
| `@gui3/tree@0.1.0-alpha.1` | Selected working alpha | [`10_mLBAom7SJUWyA5eEj6doIuZ_8Zw_qB`](https://drive.google.com/file/d/10_mLBAom7SJUWyA5eEj6doIuZ_8Zw_qB/view) / [`1S3dVFKOSTtFtgrhXXJAjXS1vMVRAGIBs`](https://drive.google.com/file/d/1S3dVFKOSTtFtgrhXXJAjXS1vMVRAGIBs/view) (`32323` B, `12fb2dd9c6d5…`) | [`1GkBHf6yEeaWK_4EuGzSC6ke2RbdX6zwV`](https://drive.google.com/file/d/1GkBHf6yEeaWK_4EuGzSC6ke2RbdX6zwV/view) / [`1HhzdHKzwAI13A24A-MWweNyhq2Wkq_Vp`](https://drive.google.com/file/d/1HhzdHKzwAI13A24A-MWweNyhq2Wkq_Vp/view) (`449173` B, `d4e4c22383e8…`) | `CONTRACT.TREE.PASS`, `CONTRACT.TREE.FAULT` | `N08.COLLAPSE.ZERO_SELECTION`, `N08.FILTER.EXPANSION_ORDER` |
| `@gui3/ux-core@0.1.0` | Mature pin | [`153vqmrO0lGkQ0lNvEvb76LdnGwJEkolW`](https://drive.google.com/file/d/153vqmrO0lGkQ0lNvEvb76LdnGwJEkolW/view) / [`1ScKcdfqAwNw7o3ixVykwdgzl1pvuV4kZ`](https://drive.google.com/file/d/1ScKcdfqAwNw7o3ixVykwdgzl1pvuV4kZ/view) (`278797` B, `44d18fb97ed6…`) | [`1WKTSRjf1YH_gUrWqFAycslb3EFqq2WTS`](https://drive.google.com/file/d/1WKTSRjf1YH_gUrWqFAycslb3EFqq2WTS/view) / [`1wJOWGECXkblMtyssfaef3GT8z_zL_wbs`](https://drive.google.com/file/d/1wJOWGECXkblMtyssfaef3GT8z_zL_wbs/view) (`1341077` B, `9e351a04bc39…`) | `CONTRACT.UX_CORE.PASS`, `CONTRACT.UX_CORE.FAULT` | — |

### Special Population & Placement Verification

- **Held `N12` Patterns Entry (`@gui3/patterns@0.1.0-alpha.1`)**: Excluded from the `13` selected packages and absent from the `r5` runtime ZIP (`@gui3/patterns excluded from selected packages === true`). Tracked in Dev owner folder [`1DijZoM3nQ1R4S4OZKHHBm34odR0dzB5Z`](https://drive.google.com/drive/folders/1DijZoM3nQ1R4S4OZKHHBm34odR0dzB5Z) and staging folder [`1RLUALHpQijTt_rohwZuFmAfc9LqH63eD`](https://drive.google.com/drive/folders/1RLUALHpQijTt_rohwZuFmAfc9LqH63eD) with staged tarball [`1vzy4ggORV-Hsuhx6zaRQ9y9mvR7TkQGb`](https://drive.google.com/file/d/1vzy4ggORV-Hsuhx6zaRQ9y9mvR7TkQGb/view) (`be066edb8017f9b4e30ef3a0377766bfbc17599401a0660cdbafd135f460aaab`), marked Dev preview [`1ZLEdctnY7zocMi-u2PsndcRtqBlGnKl_`](https://drive.google.com/file/d/1ZLEdctnY7zocMi-u2PsndcRtqBlGnKl_/view) (`75cee37dc5273ff0e707c15899ad4d09cfb45a9d867576e02a335746b9a44ebc`), staged demo [`1OVr9ldZ3-8bhuhrP01JIW848TZoJIW4h`](https://drive.google.com/file/d/1OVr9ldZ3-8bhuhrP01JIW848TZoJIW4h/view), and QA hold decision [`1iJXHWsTTlXNTGuO0IDHEP-rxpdqbZP9T`](https://drive.google.com/file/d/1iJXHWsTTlXNTGuO0IDHEP-rxpdqbZP9T/view) (`H-1` keyboard navigation, `H-2` scroll continuity, `H-3` host styling; catalog leak guard `FINDING.COV.HELD_PACKAGE_LEAKED`).
- **Containers Dual-Version Host Dependency (`alpha.5` Standalone vs `alpha.3` Shared Host)**: Standalone selection `@gui3/containers@0.1.0-alpha.5` (`packages/gui3-containers/gui3-containers-0.1.0-alpha.5.tgz`, Dev [`1SMftB4SXm6MSU-O9YUt5qD--3HjNEhcL`](https://drive.google.com/file/d/1SMftB4SXm6MSU-O9YUt5qD--3HjNEhcL/view), `24,793` B, `634a9cb25eadbf68e1514e3e6b65294551e8448a45bafe28279d4b0b1fc8f926`) affects `["@gui3/containers"]` only. Shared hosts (`@gui3/charts@0.1.0`, `@gui3/tree@0.1.0-alpha.1`, `@gui3/table@0.1.0-alpha.2` exact `0.1.0-alpha.3`; `@gui3/forms@0.1.0-alpha.2` `0.1.0-alpha.2 || 0.1.0-alpha.3`) use `compatibility/gui3-containers-0.1.0-alpha.3.tgz` (Dev [`1GlRtShg2iV5puicPvqebmjLNnml5mIK0`](https://drive.google.com/file/d/1GlRtShg2iV5puicPvqebmjLNnml5mIK0/view), Latest [`1iZVd0OgGReGnDla2Ko--J81e5-sazYaV`](https://drive.google.com/file/d/1iZVd0OgGReGnDla2Ko--J81e5-sazYaV/view), `17,997` B, `fe1a778ce27bfb9671024c8198c234ab943d6e3fd535aed3ca961522826d148e`), selecting `["@gui3/charts", "@gui3/containers", "@gui3/forms", "@gui3/table", "@gui3/tree"]` in `catalog/dependency-graph.json` and guarded by `CONTRACT.CONTAINERS.FAULT` (`FINDING.N07.UNSUPPORTED_HOST_COMPATIBILITY_SUBSTITUTION`).
- **Single Latest Standard Release Location for Distinct Offline Bridge (`@gui3/echarts-offline-bridge@5.6.1`)**: Independent npm identity `@gui3/echarts-offline-bridge@5.6.1` (`runtimeIdentity: "5.6.1-gui3-offline-bridge"`, Dev owner folder [`1UGZO7K8dAqyOum_3MgDzQQdqOPPHhVKQ`](https://drive.google.com/drive/folders/1UGZO7K8dAqyOum_3MgDzQQdqOPPHhVKQ), Dev version folder [`1ZKqYcWtrY-Xsa6lzxW5ISBfLPzlFp7cc`](https://drive.google.com/drive/folders/1ZKqYcWtrY-Xsa6lzxW5ISBfLPzlFp7cc)) is placed at a single companion location in Latest Standard under `gui3-charts` ([`1WPH7SUjZJJa1ENrkWTAaWk3R0JYpMDF7`](https://drive.google.com/drive/folders/1WPH7SUjZJJa1ENrkWTAaWk3R0JYpMDF7)) -> `gui3-echarts-offline-bridge` ([`1SIFPI1EN5LiH7UMcvu9nIBUI0d-nkk9M`](https://drive.google.com/drive/folders/1SIFPI1EN5LiH7UMcvu9nIBUI0d-nkk9M), `matchingDirectCompanionFolders: 1`).

## 3. Package Route Verification Commands, Expected vs Observed Outcomes & Exits

| Run ID | Command | Expected | Observed | Exit |
| :--- | :--- | :--- | :--- | :--- |
| `ROUTE.01` | `python3 verify-package-routes.py package-routes.r5.json GUI3-Latest-Standard-Working-Release-2026-12-01-r5.zip` | `MATCH`, `31` checks, `0` failed | `{"checks": 31, "failed": [], "status": "MATCH"}` | `0` |
| `ROUTE.02` | `python3 verify-package-routes.py package-routes.r5.json GUI3-Latest-Standard-Working-Release-2026-12-01-r5.zip --dev-dir dev-files` | `MATCH`, `57` checks, `0` failed | `{"checks": 57, "failed": [], "status": "MATCH"}` | `0` |
| `ROUTE.03` (Wrong same-family Atlas) | `cp dev-files/GUI3-ECharts-Offline-Bridge-Atlas-5.6.1.html dev-bad-atlas/GUI3-Charts-Atlas-0.1.0.html && python3 verify-package-routes.py package-routes.r5.json GUI3-Latest-Standard-Working-Release-2026-12-01-r5.zip --dev-dir dev-bad-atlas` | `HOLD` on `@gui3/charts` (Dev source `1broCqF9WMDSsNv2mHrLlohS_T0_IS5e3`, expected `408061` B / `67be13b8…`) | `HOLD`: `@gui3/charts atlas in Dev` actual `[353398, "6a45dbf6348af53d6ca17861dd06312459cf2efea314c225d56f757632c64c28"]` (`1B-FOaPMvqRay6m1JPv6LVxGtEn0m8rXc`) | `1` |
| `ROUTE.04` (Wrong same-family tarball) | `cp gui3-containers-0.1.0-alpha.3-dev.tgz dev-bad-tarball/gui3-containers-0.1.0-alpha.5.tgz && python3 verify-package-routes.py package-routes.r5.json GUI3-Latest-Standard-Working-Release-2026-12-01-r5.zip --dev-dir dev-bad-tarball` | `HOLD` on `@gui3/containers` (Dev source `1SMftB4SXm6MSU-O9YUt5qD--3HjNEhcL`, expected `24793` B / `634a9cb2…`) | `HOLD`: `@gui3/containers installer in Dev` actual `[17997, "fe1a778ce27bfb9671024c8198c234ab943d6e3fd535aed3ca961522826d148e"]` (`1GlRtShg2iV5puicPvqebmjLNnml5mIK0`) | `1` |
| `ROUTE.05` (Missing Dev Atlas) | `rm -f dev-missing-atlas/GUI3-Charts-Atlas-0.1.0.html && python3 verify-package-routes.py package-routes.r5.json GUI3-Latest-Standard-Working-Release-2026-12-01-r5.zip --dev-dir dev-missing-atlas` | `HOLD` on `@gui3/charts` (`actual: null`, expected `408061` B / `67be13b8…`) | `HOLD`: `@gui3/charts atlas in Dev` `actual: null` | `1` |

### Verbatim `verify-package-routes.py` CLI Outputs

```json
{"checks": 31, "failed": [], "status": "MATCH"}
{"checks": 57, "failed": [], "status": "MATCH"}
{"checks": 57, "failed": [{"actual": [353398, "6a45dbf6348af53d6ca17861dd06312459cf2efea314c225d56f757632c64c28"], "check": "@gui3/charts atlas in Dev", "expected": [408061, "67be13b8b0ce627792349a787274d5df0d6f60cb03b1e5c66c1ac5074fe0a1b4"], "ok": false}], "status": "HOLD"}
{"checks": 57, "failed": [{"actual": [17997, "fe1a778ce27bfb9671024c8198c234ab943d6e3fd535aed3ca961522826d148e"], "check": "@gui3/containers installer in Dev", "expected": [24793, "634a9cb25eadbf68e1514e3e6b65294551e8448a45bafe28279d4b0b1fc8f926"], "ok": false}], "status": "HOLD"}
{"checks": 57, "failed": [{"actual": null, "check": "@gui3/charts atlas in Dev", "expected": [408061, "67be13b8b0ce627792349a787274d5df0d6f60cb03b1e5c66c1ac5074fe0a1b4"], "ok": false}], "status": "HOLD"}
```

## 4. Reconstructed `v1.1.0` Catalog & `GOV-COV-001` Delta + Local Fixture Replays

### 4.1 Git Reconstruction & Baseline Catalog / Repository Verification

```sh
cat r5-part-01.bin r5-part-02.bin r5-part-03.bin r5-part-04.bin > GUI3-UIUX-Conventions-Repository-2026-12-01-r5.bundle
sha256sum GUI3-UIUX-Conventions-Repository-2026-12-01-r5.bundle
# e7461b1b288b17b6f9ca171fa715b7a1de8dade3a0a621f80a0253f165b72d32  (exit 0)

git clone -q GUI3-UIUX-Conventions-Repository-2026-12-01-r5.bundle repo_r5
cd repo_r5 && git checkout -q release/repo-2026-12-01-r5
GIT_COMMITTER_NAME="Gemini Carbon A (Executor 01)" GIT_COMMITTER_EMAIL="executor-01@gui3.local" \
  git -c commit.gpgsign=false am --committer-date-is-author-date ../0013-01-conventions-coverage-catalog-v1.1.0.patch
# Commit a39a7a6561cba074f4f510c468a856d6ecd0b3e0, Tree cd2a7bc5473b827d21be26988c7c2b947c599d46, Parent 6db2fa4720dd21761ae8a3631e52c732efa4282a (exit 0)

node tools/gui3-conventions-coverage/catalog/validate-catalog.mjs --verify-negative-controls --json
# status: "VALID", selectedPackages: 13, contractCases: 26 (13 pass + 13 fault), dslValidationCases: 18, uiJourneys: 13, negativeControlsVerified: true (exit 0)

npm run packages && npm test && npm run verify:release:test
# 13 package identities checked, 5/5 package-workflow tests PASS, 12/12 verify-release regressions PASS (exit 0)

node checker/replay.mjs
# 17/17 TAP tests PASS; matched both filed pilot reports byte-for-byte; missing mapping returned HOLD (exit 0)
```

### 4.2 Mapping the Filed `GOV-COV-001` Delta (`1B5an_CDHxb8dUABox4QcfKszXf3yl4B0`) onto Frozen `v1.1.0` & Local Negative Fixtures

In the pilot baseline (`r5-pilot-registry`, `9ca8203e… -> dae54cce…`), `8` of the `13` selected packages appeared in `packagesWithoutTargetedBindings`. Projecting the unchanged frozen `v1.1.0` catalog (`a3697ac593ee18df189f0e9f230cc75937271fef84b4d39260f4614a5dcb919d -> 64801cf6daa95de12e65e913350004bf1551ba3df22ecee7ed93b36b4a83aae1`) binds all `13` selected packages across `49` control bindings (`packagesWithoutTargetedBindings: []`), `26` contract cases (`CONTRACT.*.{PASS,FAULT}`), and `13` UI journeys (`N06..N11` + `STARTER.REGISTER`), while retaining `6db2fa4720dd21761ae8a3631e52c732efa4282a` (`2bb1f687…` / `a0ac310f…`) for unaffected reference results and keeping `VISUAL.N13` on `HOLD`.

| Check ID | Command | Expected | Observed | Exit |
| :--- | :--- | :--- | :--- | :--- |
| `COV.PILOT.REPRO` | `node checker/coverage-delta.mjs check --base delta-evidence/latest-previous.json --head delta-evidence/latest-coverage.json --base-kit checker/samples/r5-pilot-registry --head-kit checker/samples/r5-pilot-registry --decisions delta-evidence/coverage-decisions.json` | Byte-identical to filed `routing.json` (`MAPPED`, `8` unbound packages) | Byte-identical `MAPPED` (`diff -u` empty) | `0` |
| `COV.01.V110_MAPPED` | `node checker/coverage-delta.mjs check --base delta-evidence/latest-previous.json --head delta-evidence/latest-coverage.json --base-kit v110_registry_view --head-kit v110_registry_view --decisions fixtures/v110-coverage-decisions.json` | `MAPPED`, `packagesWithoutTargetedBindings: []`, `13` packages, `13` scenarios | `MAPPED`, `0` unbound packages, output SHA-256 `8646fdee362fdac9b71946f15c21ac4875513bad1850901de05872e7b90e3f27` | `0` |
| `COV.02.UNMAPPED_ENTRY` | `node checker/coverage-delta.mjs check --base delta-evidence/latest-previous.json --head delta-evidence/latest-coverage.json --base-kit v110_registry_view --head-kit v110_registry_view --decisions fixtures/v110-unmapped-entry-decisions.json` | `HOLD` naming missing `source:1ihTU_Gq0OoynJqXpJaKM20RL8Hyg_uAVyPBjGNoEi-8` | `HOLD`, `problems: ["Missing mapping: source:1ihTU_Gq0OoynJqXpJaKM20RL8Hyg_uAVyPBjGNoEi-8"]`, SHA-256 `10ddb2970d0f4723ce2037c021946d8dbf34bcaf842e00d1c8ac6ae7cc1c4f53` | `1` |
| `COV.04A.RETIRED_STALE_MAP` | `node checker/coverage-delta.mjs check --base delta-evidence/latest-previous.json --head delta-evidence/latest-coverage.json --base-kit v110_registry_view --head-kit fixtures/v110-retired-case-head-kit --decisions fixtures/v110-retired-case-stale-mapping.json` | `HOLD` catching stale reference to retired `N08.FILTER.EXPANSION_ORDER`, missing independent reviewer/decisionRef, stale `case:N07.LEGACY_STALE_CASE`, and unmapped successor/observations | `HOLD` with all `10` expected problem entries, SHA-256 `42148febebbfab56078d92642474603136f454969186247815b89a2e258c9937` | `1` |
| `COV.04B.RETIRED_STALE_STAMP` | `node checker/coverage-delta.mjs check --base delta-evidence/latest-previous.json --head delta-evidence/latest-coverage.json --base-kit v110_registry_view --head-kit fixtures/v110-retired-case-head-kit --decisions fixtures/v110-coverage-decisions.json` | Reject stale pre-retirement comparison stamp (`64801cf6…` vs `7d09498a…`) | `HOLD: Coverage record refers to a different comparison` | `2` |
| `COV.04C.RETIRED_REVIEWED_CTRL` | `node checker/coverage-delta.mjs check --base delta-evidence/latest-previous.json --head delta-evidence/latest-coverage.json --base-kit v110_registry_view --head-kit fixtures/v110-retired-case-head-kit --decisions fixtures/v110-retired-case-reviewed-replacement.json` | `MAPPED`, `requiredRun: "full"`, `4` retired keys recorded with `owner: "01" != reviewer: "03"` and successor `N08.FILTER.EXPANSION_ORDER_V2` | `MAPPED`, `requiredRun: "full"`, `retired` length `4`, SHA-256 `b03d86a98841c8f3a57fbb9876963cc201e5bde1cd0c7807e5c75db6cf71becc` | `0` |

### Verbatim Negative Fixture Outputs (`COV.02`, `COV.04A`, `COV.04B`)

#### `COV.02` — Unmapped Convention Change (`exit 1`)
```json
{
  "affectedPackages": [
    "@gui3/atlas-framework",
    "@gui3/charts",
    "@gui3/containers",
    "@gui3/echarts-offline-bridge",
    "@gui3/forms",
    "@gui3/lint",
    "@gui3/primitives",
    "@gui3/qa",
    "@gui3/standards",
    "@gui3/table",
    "@gui3/tokens",
    "@gui3/tree",
    "@gui3/ux-core"
  ],
  "allPackages": true,
  "base": "a3697ac593ee18df189f0e9f230cc75937271fef84b4d39260f4614a5dcb919d",
  "changeCounts": {
    "added": 3,
    "changed": 1,
    "retired": 0
  },
  "checks": [
    "ARCH.IMPORTS",
    "GOV.COVERAGE.DELTA",
    "PKG.CONTRACTS",
    "PKG.IDENTITY",
    "STYLE.CONTRACT",
    "TOKENS.BUILD",
    "UI.SURFACES.CHROMIUM",
    "UI.SURFACES.FIREFOX",
    "UI.WORKBENCH.CHROMIUM",
    "UI.WORKBENCH.FIREFOX",
    "VISUAL.N13"
  ],
  "commands": [
    "node --test coverage-delta.test.mjs git-input.test.mjs retention.test.mjs",
    "npm run verify"
  ],
  "directPackages": [],
  "fullPilotBeforeAdoption": "npm run verify",
  "head": "64801cf6daa95de12e65e913350004bf1551ba3df22ecee7ed93b36b4a83aae1",
  "mappingStatus": "HOLD",
  "packagesWithoutTargetedBindings": [],
  "problems": [
    "Missing mapping: source:1ihTU_Gq0OoynJqXpJaKM20RL8Hyg_uAVyPBjGNoEi-8"
  ],
  "qualification": "Not evaluated by this mapping check",
  "registryCounts": {
    "after": {
      "controls": 12,
      "packageBindings": 49,
      "packages": 13,
      "requiredByProfile": {
        "changed": 3,
        "full": 12,
        "pilot": 9,
        "static": 6
      },
      "scenarios": 13
    },
    "before": {
      "controls": 12,
      "packageBindings": 49,
      "packages": 13,
      "requiredByProfile": {
        "changed": 3,
        "full": 12,
        "pilot": 9,
        "static": 6
      },
      "scenarios": 13
    }
  },
  "requiredRun": "full",
  "retired": [],
  "rule": "GOV-COV-001",
  "scenarios": [
    "N06.COMBOBOX.KEYBOARD",
    "N06.POPOVER.FOCUS_RETURN",
    "N07.SASH.TOOLBAR_BREAKPOINTS",
    "N07.WORKSPACE",
    "N08.COLLAPSE.ZERO_SELECTION",
    "N08.FILTER.EXPANSION_ORDER",
    "N09.DRAFT.RESET_DISCARD",
    "N09.VALIDATION.SUMMARY_REPAIR",
    "N10.BULK.SELECTION_AND_CHART_RETURN",
    "N10.QUERY.SORT_FILTER_ZERO",
    "N11.BOUNDARY.SPARSE_ZERO_VS_NULL",
    "N11.BRIDGE.HOST_ACCESSIBLE_TABLE_IDENTITY",
    "STARTER.REGISTER"
  ],
  "schema": 1
}
```

#### `COV.04A` — Retired/Replaced Case (`N08.FILTER.EXPANSION_ORDER` -> `N08.FILTER.EXPANSION_ORDER_V2`) with Stale Mapping (`exit 1`)
```json
{
  "affectedPackages": [
    "@gui3/atlas-framework",
    "@gui3/charts",
    "@gui3/containers",
    "@gui3/echarts-offline-bridge",
    "@gui3/forms",
    "@gui3/lint",
    "@gui3/primitives",
    "@gui3/qa",
    "@gui3/standards",
    "@gui3/table",
    "@gui3/tokens",
    "@gui3/tree",
    "@gui3/ux-core"
  ],
  "allPackages": true,
  "base": "a3697ac593ee18df189f0e9f230cc75937271fef84b4d39260f4614a5dcb919d",
  "changeCounts": {
    "added": 7,
    "changed": 1,
    "retired": 4
  },
  "checks": [
    "ARCH.IMPORTS",
    "GOV.COVERAGE.DELTA",
    "PKG.CONTRACTS",
    "PKG.IDENTITY",
    "STYLE.CONTRACT",
    "TOKENS.BUILD",
    "UI.SURFACES.CHROMIUM",
    "UI.SURFACES.FIREFOX",
    "UI.WORKBENCH.CHROMIUM",
    "UI.WORKBENCH.FIREFOX",
    "VISUAL.N13"
  ],
  "commands": [
    "node --test coverage-delta.test.mjs git-input.test.mjs retention.test.mjs",
    "npm run verify"
  ],
  "directPackages": [],
  "fullPilotBeforeAdoption": "npm run verify",
  "head": "7d09498abf6c6c1f19a26b1925cf8c17923aee056084bc240e7bc725de97c253",
  "mappingStatus": "HOLD",
  "packagesWithoutTargetedBindings": [],
  "problems": [
    "Missing mapping: case:N08.FILTER.EXPANSION_ORDER_V2",
    "Missing mapping: observation:N08.FILTER.EXPANSION_ORDER:n08ClearedFilterPreservedExpansionAndOrder",
    "Missing mapping: observation:N08.FILTER.EXPANSION_ORDER:n08FilterEmptyOnNoMatch",
    "Missing mapping: observation:N08.FILTER.EXPANSION_ORDER:n08FilterProjectedPath",
    "Missing mapping: observation:N08.FILTER.EXPANSION_ORDER_V2:n08ClearedFilterPreservedExpansionAndOrderV2",
    "Missing mapping: observation:N08.FILTER.EXPANSION_ORDER_V2:n08FilterEmptyOnNoMatch",
    "Missing mapping: observation:N08.FILTER.EXPANSION_ORDER_V2:n08FilterProjectedPath",
    "Unexpected mapping: case:N07.LEGACY_STALE_CASE",
    "case:N08.FILTER.EXPANSION_ORDER \u2014 Removal needs an independent reviewer and a filed decision reference",
    "source:1N-yl7r9RQpkkS0UQZ5C5CiF7vQ6MBMVo \u2014 Unknown scenario"
  ],
  "qualification": "Not evaluated by this mapping check",
  "registryCounts": {
    "after": {
      "controls": 12,
      "packageBindings": 49,
      "packages": 13,
      "requiredByProfile": {
        "changed": 3,
        "full": 12,
        "pilot": 9,
        "static": 6
      },
      "scenarios": 13
    },
    "before": {
      "controls": 12,
      "packageBindings": 49,
      "packages": 13,
      "requiredByProfile": {
        "changed": 3,
        "full": 12,
        "pilot": 9,
        "static": 6
      },
      "scenarios": 13
    }
  },
  "requiredRun": "full",
  "retired": [],
  "rule": "GOV-COV-001",
  "scenarios": [],
  "schema": 1
}
```

#### `COV.04B` — Stale Pre-Retirement Comparison Receipt (`exit 2`)
```text
HOLD: Coverage record refers to a different comparison
```
