# GUI3 Iteration 0001 · Executor 04 handoff

**29 November 2026 · HOLD BEFORE STAGING · NOT PUBLISHED**

The v11 baseline is reconciled and reproducible. The verified release input lock from Executor 01 and the stable Chart Detail host from Executor 02 were not present at the last check. No stable chooser, matching source, or Site candidate was staged, so there is no revision or candidate hash for Executor 03 to accept. No production Site, shared Dev index or access settings were changed.

## Reconciled baseline

| Surface | Observed |
| --- | --- |
| Site | Version **11**, deployed successfully, commit `b2133a98f2b6f557cc1bf52fe912e9ca6928cd07`. The source checkout matches this commit and is clean. No newer Site version was observed. |
| Site access | `custom`, policy revision **1**, owner only in the current allowlist, with no groups, editors or external visitors. Policy was unchanged on readback. A signed-out navigation to the decision displayed the ChatGPT sign-in gate. |
| Dev index | Unchanged Google Docs revision `AHj4eMRofhbJuYaL1ncoj93ukU8D78u3N2A1opHIswViUeDli-tdNUrumZHMl9aJuutioFYFCpulkrD766PKKF262GxTZGSFxyPOcYiZVfY`. Current chooser and source links still target the historical alpha.1 Drive files. |
| Chooser source ZIP | Drive ID `1tPIkPDfDHBSKSvBOA-lPP8w_O6DGNQot`, SHA-256 `b3a6a987d7c4f14058fcfdefe072ae3ae20fc79ca60e8c0b60decf3766223be5`. |
| Portable chooser HTML | Drive ID `17NSNt_-MDgTSuU2AdbXRqqlZuJRCEMhb`, 6,451,002 bytes, SHA-256 `2824e9dfc178c1dad8fb541e21fea1330bca7fb14bf4c14685da816492de8dfa`. Exact match with the clean build from the Drive source ZIP and the Site v11 portable source asset. |

- **Build checks passed.** Node 24.22.3 and npm 11.19.1. Ran `npm ci --offline --strict-peer-deps --no-audit`, `npm run lint`, `npm run typecheck` and `npm run build`. Lint checked 57 files with zero errors or warnings. The rebuilt chooser contains 72 scenarios, 18 controls and 39 app mappings. npm's cached packages were sufficient. Execution cache metrics were unmeasured.
- **Historical Firefox replay passed.** File-based chooser with networking disabled in Firefox 146.0.1. Keyboard opened Charts alpha.1 from `#package=N11` and `#decision=chart-data`. The historical bridge host rendered SVG for rows 0 and 1 and Escape returned to the same trigger in both cases. Zero external requests or page errors. A fresh Chromium launch was blocked by the missing executable behind the installed wrapper. The earlier Chromium 156.0.8078.80 result remains in the v11 evidence and was not rerun here.
- **Hosted source parity passed.** Reapplied the checked-in v11 split-runtime transformation in memory. Ten generated HTML/JS pairs matched tracked output, and the build script separately checked the N07 input. Live chooser JS, alpha.1 registry, schema and evidence each matched the corresponding tracked bytes. Live HTML route interactions while signed in were not verified in this preflight, and no publication readback is claimed.

## Inputs still required

| Owner | Required input | Status |
| --- | --- | --- |
| [01 · Charts release](https://drive.google.com/drive/folders/1PLWYtkmLGZErC1-NY4hg52X26mfQREjo) | Verified `release-inputs.json` and replay evidence with renderer provenance, hashes, six recipes and exact runtime versions. | Only the executor brief was present. |
| [02 · Table chart-detail host](https://drive.google.com/drive/folders/1n5ynHHxTkKZUIGBnAob1W6tQkCOqT-mE) | Stable-version `host-offline.html`, `host-source.zip` with lock, and the isolated Table alpha.2 results. | Only the executor brief was present. The v11 host uses Charts alpha.1, so it is not a substitute. |
| [03 · Acceptance](https://drive.google.com/drive/folders/1W2cnOvOKR6frK3NGu79euVrbIcbOtxKA) | `integration-replay.json` and publish/hold recommendation tied to the exact staged revision and hashes. | Waiting on Executor 04 staging. Nothing was submitted as a candidate. |

Independent input-integrity check, **not** Executor 01's acceptance. The [published Checksums file](https://drive.google.com/file/d/1JMDOS86t3sWPLSf55wbYhjL0ytNiDAGf/view) matched bytes downloaded for the [released @gui3/charts 0.1.0 archive](https://drive.google.com/file/d/19vkXedZBvfUhDrpcAJbZRrxqbirUEYT_/view), [published registry](https://drive.google.com/file/d/1D7DuEtS7e4GZ-Kt4CpLBQVWdnzZNxF9Y/view), [released Charts HTML](https://drive.google.com/file/d/1broCqF9WMDSsNv2mHrLlohS_T0_IS5e3/view), and [release lock](https://drive.google.com/file/d/1Og_PtCLGUX8ln7Xw0EHmsYy3Zaq0gsZ2/view). The expected and observed Charts archive SHA-256 is `c549f18e24f04291b8a01a5378e7f377bbba4244adce6e1fe1bb89c9b45c925c`. The packed registry matched the published bytes and its six recipe entries passed the shipped schema. The [Table alpha.2 archive](https://drive.google.com/file/d/1jGBlfRwlmFvRtEJwSdrNh7pdKDi02yxl/view) matches its report at SHA-256 `cfb6ca762f6e8dd428ba357ff044205022981558cd0c067ecd6af13ab0e169e7` and declares no N11 dependency. The stable host and its renderer remain unverified in this execution.

## Proposed route and index changes

Draft only. These are proposed relative routes, not live links or an acceptance handoff.

| Entry label | Offline chooser query | Hosted route |
| --- | --- | --- |
| Released Charts Atlas · @gui3/charts 0.1.0 | `?atlas=n11-0.1.0` | `/n11-charts-atlas-0.1.0.html` |
| Table → Chart detail · N10 0.1.0-alpha.2 + N11 0.1.0 | `?atlas=n10-alpha.2-n11-0.1.0` | `/n10-n11-chart-detail-0.1.0.html` |

Expose both stable links from `#decision=chart-data` and `#package=N11`. Display the actual renderer in the host's label or metadata. Link the stable registry separately and retain existing historical query keys, route files and evidence as versioned history. Embed the downloaded stable Charts HTML and accepted host HTML byte for byte in the portable chooser. Use the existing split-runtime convention for hosted output, and record the source hashes and each output hash separately.

**Proposed Dev index edit after acceptance and authorization.** Keep the current live chooser URL. In the “Choose a Dev package” section, repoint “Download the offline Atlas” and “Rebuild the Atlas from source” to the newly uploaded, versioned files while keeping the historical Drive links reachable. In “N11 Charts 0.1.0”, add the two stable live links and the exact replay evidence. Do not replace the existing links in the alpha.1 section or change its report. Recheck the Docs revision before a scoped edit. Do not alter the Latest Standard release pins or the M6 decisions.

## Historical links to retain

- [Current decision](https://gui3-ux-core-atlas.duongtu.chatgpt.site/package-decision-atlas.html#decision=chart-data) and [package directory](https://gui3-ux-core-atlas.duongtu.chatgpt.site/package-decision-atlas.html#package=N11)
- [Standalone N10 Table alpha.1](https://gui3-ux-core-atlas.duongtu.chatgpt.site/n10-table-atlas.html) and [Charts alpha.1 Atlas](https://gui3-ux-core-atlas.duongtu.chatgpt.site/n11-charts-atlas.html)
- [Historical Table alpha.2 and Charts alpha.1 host](https://gui3-ux-core-atlas.duongtu.chatgpt.site/n10-n11-chart-detail.html) and [v11 browser evidence](https://gui3-ux-core-atlas.duongtu.chatgpt.site/n11-integration-evidence.json)
- [Historical chooser HTML](https://drive.google.com/file/d/17NSNt_-MDgTSuU2AdbXRqqlZuJRCEMhb/view) and [matching source](https://drive.google.com/file/d/1tPIkPDfDHBSKSvBOA-lPP8w_O6DGNQot/view)

## Resume

1. Read and hash both upstream handoffs. Refresh Site version, source commit, access policy and Dev index revision. Rebase any intervening changes before staging.
2. Freeze the offline chooser HTML, matching source ZIP, staged Site output and route manifest. Give Executor 03 the direct file links, exact routes, revision and SHA-256s immediately. Separately identify the dependency inputs and historical evidence.
3. Require acceptance for those exact staged bytes and publication authorization before touching production or the shared Dev index. If authorized and accepted, publish to the existing Site and shared Dev folder, apply the scoped index edit, and verify access, new and historical routes, and bytes downloaded from the final links. Record those results in `publication-readback.md`.

**M6-Table remains open.** Scroll and 2,000-row queries missed budgets and Tier 1 measured 38,684 gzip bytes vs. 15,000. Native Code-OSS, manual assistive technology and visual-baseline work remain open. [Table alpha.2 report](https://drive.google.com/file/d/1OIQfFQQ-HrGmy7eCaDpVDJ0h3uyCgD2s/view)

**M6-Charts remains open.** Physical 60 Hz GPU cadence, upstream Apache ECharts 5.6.0 replay, approved visual-baseline comparison, native Code-OSS windows and manual screen-reader review require separate evidence. A passing bridge replay does not close this gate. [Charts gate](https://drive.google.com/file/d/10PIpQrZEKYTgnffnL6NfvNVKSlCwaJIK/view)

[Executor assignment](https://docs.google.com/document/d/1hB_x5hNIWL756jjKUIlohw71hti1npVo32sIK2mDvuQ/edit) · [Execution plan](https://docs.google.com/document/d/159FpTPZS3QRC8Zf9IxUE4SMQaRyN5FD6MxX69aZ-Kcs/edit) · [Dev index](https://docs.google.com/document/d/18cgn64caboUb2zu8BYadJYjww93FGFXfhaoQtLCZZSU/edit)
