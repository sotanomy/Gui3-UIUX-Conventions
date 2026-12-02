# GUI3 Iteration 0004 verification record

## Executor 04 • Dev filing and destination readback

# 30 November 2026 at 11:09 ICT — Awaiting both frozen handoffs and independent QA decisions

No candidate was filed. The Dev index and Latest Standard release index were not edited. Neither lane has a recorded ACCEPT or HOLD. The entries below are filing blockers observed by Executor 04, not QA verdicts.

## N12 MasterDetail

Slot 01 currently contains its assignment only. It has not posted the frozen archive, registry, source, lock, offline demo, producer report, or exact IDs and SHA-256 inventory. Next owner is Executor 01 for the frozen handoff, then Executor 03 for an independent ACCEPT or HOLD. Actual candidate version and digests are not established. M7 remains open.  
[Open Slot 01 staging](../executor-01)

## N11 Charts SVG bridge F-1

Slot 02 currently contains its assignment only. It has not posted a frozen bridge archive, source, lock, offline fixture, producer matrix, or exact IDs and SHA-256 inventory. Next owner is Executor 02 for the frozen handoff, then Executor 03 for an independent ACCEPT or HOLD. The candidate owner and version have not been verified from a manifest. Released @gui3/charts 0.1.0 remains pinned. The historical F-1 finding stays recorded against its tested SVG bridge.  
[Open Slot 02 staging](../executor-02)  
[Independent QA, Slot 03](../executor-03)

## Readback and preservation

Passed — Opened the assignments, iteration plan, both indexes, and all three handoff folders. Confirmed their current contents and identified the two independent filing prerequisites.  
Blocked — Candidate identity, staging byte/hash match, Dev filing, index additions, and destination downloads all require a matching independent ACCEPT. No artifact links or digests can be reported yet.  
Untested — Distributed offline route, browser console and external requests, feature replay, and exact keyboard focus return. No demo was available to run. No post-filing verification has been claimed.  
No changes in scope — release pins, prior downloads, accepted r1 offline chooser, live Site v11, access controls, or separate M6-Table, M6-Charts and M7 decisions. Both M6 gates remain open. No failed filing or smoke check occurred because neither started.  
[Dev package and Atlas index](../../../../dev/00.-gui3-dev-package-and-atlas-index.md)  
Observed read-only revision: AHj4eMSOCRZUV0in0IGckiL4ABMsE-\_AzJVtFqzH17Z4FyApsfVcI2cF6jXbQzfc-Ad2t9-fZaWuAnDI8F3wjMksjcfb9it3a3769W03dBI  
[Latest Standard release index](../../../../latest-standard/00.-gui3-latest-standard-release-index.md)  
Observed read-only revision: AHj4eMSlPVGvb4JBpc9Pfvtz3-G4-cVgsRrkRCap7pQ9Ko5z-zCiSLDuSBKe2pPvuMVS1VbVyDlDaWD6bqkSV7H21MwOOeTgEy983zxqGGU  
[Prior accepted destination readback](../../0003/executor-04/Iteration-0003-destination-readback.json)  
Resume independently for each lane. Reopen the handoff and decision, match exact IDs and SHA-256, file under the manifest owner and version, and add scoped direct links. Then reopen, download, hash, and smoke-test the filed bytes. Record a HOLD from QA with its specific blocker and owner. Do not promote either candidate from this record.  
Cache-read usage: unmeasured.

30 November 2026 at 12:43 ICT — N11 filed and byte-verified. N12 independent HOLD.

N11 — Executor 03 ACCEPT for @gui3/echarts-offline-bridge@5.6.1  
The archive manifest identifies @gui3/echarts-offline-bridge@5.6.1, runtime 5.6.1-gui3-offline-bridge, consumed by the unchanged @gui3/charts 0.1.0 and, in the host only, @gui3/table 0.1.0-alpha.2. Filed 13 covered producer files plus the independent decision, replay JSON and replay kit under gui3-echarts-offline-bridge/5.6.1. Source staging and QA files were opened by their Drive IDs. All stipulated single revisions and exact revision IDs matched. The producer checksum list matched all 12 entries. The filed files were individually reopened and downloaded. Each file was byte-identical to its source and matched the supplied QA SHA-256. The decision Markdown was compared to the original downloaded bytes and hashed locally.  
[Dev version folder 1ZKqYcWtrY-Xsa6lzxW5ISBfLPzlFp7cc](../../../../dev/gui3-echarts-offline-bridge/5.6.1)  
[Original Executor 03 SVG ACCEPT](../executor-03/svg-bridge-decision.md)  
[Filed offline SVG fixture](../../../../dev/gui3-echarts-offline-bridge/5.6.1/N11-SVG-Bridge-F1-Fixture-5.6.1-Offline.html)  
[Filed offline N10+N11 host](../../../../dev/gui3-echarts-offline-bridge/5.6.1/host-offline-bridge-5.6.1.html)  
Filed files (source Drive ID → Dev Drive ID \| bytes \| SHA-256)  
gui3-echarts-offline-bridge-5.6.1.tgz \| 15w0z3mF6sOR8JRp51IQkgGlSDtUdtYZf → 1lNKwihYJIHeDtHgjZUYap-mgT622wNQJ \| 14743 \| afce9a2ee455003f364bedd0f29891c13c8510d38d9c292b5eb22bf121012f9b  
gui3-echarts-offline-bridge-5.6.1-source.zip \| 1A12BI1C635izNnzPZ4\_BW1i4RFfGlC4- → 1fln47nlDp4HcnvrhleeseUZP7TxdJz3O \| 15511 \| 1c3ff2a172032b394b8780c360f40b3c5cdc9779221974772781102f487e2f47  
gui3-echarts-offline-bridge-5.6.0-to-5.6.1.patch \| 1zRLWB54Llzh5TU0KIBj9SoltybbaNGjZ → 16rYh\_w4oIOClVA8PVCpskLbcLlOBhCla \| 11792 \| c245f83c4ebf3e144a5c2bb5d79e541e7b40ae14918eb1f177e6d57053daf22b  
gui3-echarts-offline-bridge-5.6.1-review-kit.zip \| 1hX9rcpvCElMRpz1wrgRewWtmjFISKSMr → 1xTf9gMwu3PvVsohzIwjGpxYfFiqjOw6U \| 6660963 \| 1f8b68b27d66e981c6fd0e3de1e54de24a9c3a83db727db53a1fceb274b44ef7  
N11-SVG-Bridge-F1-Fixture-5.6.1-Offline.html \| 1lkFuhmuhkqmH-vXjt0VzzkMfIcnOaEoX → 15BDwtng4lr-uXkrIsOONsvCkWozYQvJ\_ \| 392968 \| 044d3c075a268f1fde6c2407baa298b3b286c0c9f93b5f4546a46f94ced611dc  
host-offline-bridge-5.6.1.html \| 1Z1spCmxNFuVpx2ek1N4M\_wYy\_VhTDhJE → 1MmGayAMlyJUZ5CCnXnNcaXSrP3AtOwnI \| 491304 \| fff42cf315806b942b523d999f44c7c82e87d66492dcba6f32cacf7c088dc281  
package-lock.json \| 1I5tzi\_RFtG\_\_J5BC7Jgdw0Q5yuP5Y2oE → 1x8qXetyt4J1IaLNqnhNO5IZqRTsrYSuK \| 5791 \| 5e5423470439774a46544533deff7d5076405a7db4575b320a1ffc5e406eda1d  
tested-dependency-lock-5.6.1.json \| 1oCX8NK6BPi7GO9dSejmdP9UnRqcDDKxq → 1EMTRF3UPnB2tRIQvYdnuHRoqyK\_zxi7b \| 17640 \| f646ce646bcb61b4850fa307fc6ea1f0148e1e6be7ba0bec3516d26e950678c7  
f1-before-after-test-matrix.json \| 1mcmxjMMlpneMarOLFLh7x7suKiUk4dGA → 11Ix6CmfIZQ8LGkmiWFsJnItIa8siuHIq \| 118587 \| 3417d66056ba5783e9b05ce2669821bb09a182249e735b3adf99dd5c937fff6a  
before-5.6.0-f1-index4.svg \| 1n0Cm\_m3j\_tmJF0bltMTH7XXWDJ\_JRuiI → 1jMx-uUZe9E8MN1ISDXYQB2bgP8mr497w \| 2839 \| 6903463a013dd56bae9798470bb2d220c99223f5323aec3b56268488be0f724a  
after-5.6.1-f1-index4.svg \| 1zHOhOBReFq7HmXgZNSJynhhRTEivsQm6 → 1FrJnEgICmANFeGkBAVICnfUUqWE0qXYt \| 3757 \| 69b6bbbae0879b93b63e0c22be8e559ed46085a1560e23ac0bd29b9c52a6adac  
replay-commands.sh \| 1F3MR2PT-y5Syz-Fu1pXQZiDS\_ZZduhCE → 1-NR7XxwhkAgKHC4\_MvxXPt8MTxSflQvC \| 1466 \| f4f5e0cc15ae8df8b204c1f4ee7dfaa438bc3ca055220fcbbddbe5f6b277e7d4  
SHA256SUMS.txt \| 1SF2pzQI8Dpsfm0FtWdZxxhkUTDlhnBGB → 1R8bBKxdADdZ0KFIfZd6O80FSRgGuCi2l \| 1206 \| 4dcb1508c04ae42e8f879bffe5ba6d154b95bfc2db8f4015ba9f78ef8130696e  
svg-bridge-replay.json \| 1UnWwjyyQnkSM4dr7q8pSVTeCfif9eUxd → 1WUT7c\_uMAeKNbHqN44nXjkKuM1jrnKe0 \| 753081 \| 9d6c859775ba26358d052511286c51f9dfe826618e3d9fed1df5f952094e67cd  
exec03-svg-bridge-replay-kit.zip \| 19Q0jglNRfsFd1MC0TgUbesCaRyn\_McY7 → 1QEZxDixstFtNpp6YG6czTo3pbLiYXZo9 \| 944479 \| 68bcd3e4a87f634585265ceb51561d0c387ca7de471ad313c7a869b004599d1f  
svg-bridge-decision.md \| 1LIN68jPYWeydQQGQeP6HRmnBqy3b6v-U → 1Yw0O2SDHHNrfI9qquawRiHHh7SFs0B76 \| 20116 \| 6c4c55200b5dc9db899fc93af057c56dd486c4d56fdd7f0ae00e768d698dd8e7

Independent QA evidence from Chromium 158.0.8127.36 and Firefox 155.0 used the SVG renderer. Its report covers isolated leading, interior and terminal samples, zero on the baseline, single-zero and all-missing series, gap geometry and accessible table parity. On the shipped host, keyboard entry and History opening on rows 0 and 1, keyboard access to the data table and one Escape returned focus to the same History button node. The locked candidates and host evidence are identified in the consumer lock, tested dependency lock and review kit. Canvas F-1c is separate and pre-existing. Owners for open work are Executor 02 and the planner for canvas F-1c and handoff documentation, and the planner for SVG visual-baseline refresh and separate gate decisions.  
Slot 04 browser smoke — BLOCKED. Local Chromium could not launch because /usr/lib/chromium/chromium was absent, and the desktop launcher produced no browser window. A bundled QtWebEngine 5.15.2 fallback did not reach the demos; its first launch failed during graphics-context setup. Automatic approval review rejected proceeding with that fallback because the host application initiated an external connection attempt to download.slicer.org, contrary to the offline requirement. No browser run on the filed HTML reached entry, SVG paint or gaps, accessible-table comparison, or exact History-trigger focus. No document console, page-error, or external-request pass is claimed. Next owner is Executor 04 for both exact filed HTML smoke tests in an isolated browser.

N12 — Executor 03 HOLD for @gui3/patterns@0.1.0-alpha.1, first MasterDetail recipe  
Executor 03 confirmed HOLD in Decision A at 05:45 UTC for build n12-0.1.0-alpha.1-be066edb8017. Executor 04 downloaded all nine covered files and matched their producer Drive IDs, byte counts and SHA-256. N12 did not enter Dev filing or either index. M7 remains open.  
[Executor 03 MasterDetail Decision A](../executor-03/masterdetail-decision.md)  
[Executor 03 MasterDetail HOLD replay 103NVLS6wLTyscF5hjEN54RYkP6ViP1kJ](../executor-03/masterdetail-replay.json)  
Replay SHA-256 7d60a5ea34cc9598fa385040be8e26ef32234a5486456d2fe0669545ddcfedfc  
Blocking findings on the copied registry recipe in Chromium 158 and Firefox 155\. H-1: ArrowDown, End, Home and ArrowUp left the active descendant on node-0, and keyboard activation could only reselect ID 0\. H-2: Tree scroll fell from 120 px to 44 px at the split-to-drawer transition and stayed at 44 px upon return to split. H-3: The recipe hard-codes light/compact rather than inheriting the host's dark/touch settings. Decision A accepts the public component and demo contract checks within the HOLD. The recipe's field-first Escape and exact focus return passed at 1280 and 320 px. K-1 (extra grid Inspect Tab stops), B-1 (source rebuild tooling absent from the kit), and D-1/D-2 (fixture and manifest documentation) are separate follow-ups.  
Next owner is Executor 01 for a newly labeled frozen revision addressing H-1 through H-3. Executor 03 will match the new IDs, revisions and hashes, rerun the recipe checks and regress the demo and public component in both browsers. Executor 04 will resume on an exact ACCEPT. N12 post-filing browser checks were not run.  
gui3-patterns-0.1.0-alpha.1.tgz \| 1vzy4ggORV-Hsuhx6zaRQ9y9mvR7TkQGb \| 23217 bytes \| SHA-256 be066edb8017f9b4e30ef3a0377766bfbc17599401a0660cdbafd135f460aaab  
GUI3-N12-Patterns-MasterDetail-0.1.0-alpha.1.html \| 1OVr9ldZ3-8bhuhrP01JIW848TZoJIW4h \| 708245 bytes \| SHA-256 75cee37dc5273ff0e707c15899ad4d09cfb45a9d867576e02a335746b9a44ebc  
GUI3-N12-Patterns-0.1.0-alpha.1-Developer-Kit.zip \| 1Vv8dPQFV95nq856r0tqIukzPtkG9qAv4 \| 7447462 bytes \| SHA-256 f9de3c2260f785613f0d2bebe30d3903ab00880e117cd382896b2d270dfb369f  
patterns.registry.json \| 1PIhCb-KGcvk8gSuIe6DjXTeNcMCFZljg \| 17333 bytes \| SHA-256 3a967bbadcb82833845e820197fd4d9d461d1c9e29ddf4b8d4bec8558b125346  
dependency-lock.json \| 1o2sKsHotw6iy3CFiqb3YHG801N\_CIigc \| 10691 bytes \| SHA-256 9f3aae56b92dd6b93838b2b369d199ab808aa9c6ed3ae5cf63497894042e84e8  
package-lock.json \| 1EWopO6Ct1pMhZaOyp7qWYCod6yn4rGxA \| 12626 bytes \| SHA-256 1b15cb77155ec9c0cbed1ec83175f297d3738fbbeb911cff18b1b3ed56e14277  
chromium-acceptance-results.json \| 1-5IuHFxbLrPo3SdtmQXXRRmJE3i6Q6gP \| 23433 bytes \| SHA-256 65b4ee9d3940b78e9a55ee5ba6370f2df5b2262b5e57875ae7ca82011828fcf7  
N12-MasterDetail-Preflight-Report-0.1.0-alpha.1.md \| 1IIubNuwig0EdRAzRXuTDjF3QRCSKJqUn \| 11082 bytes \| SHA-256 accc391d0694680555fb6ddd250a9e892090b86f99ed8448ecd00a95dd61cc06  
SHA256SUMS.txt \| 1wvJgbfGjYpmqDBHMKeKcu5SmmTgFbY4y \| 806 bytes \| SHA-256 d32f8bc325a914aedcb698785e3f9cc1dc9d9ae3198707ea8ad2d43ace1800ad

Index readback and preservation  
Dev package and Atlas index (108 prior linked text runs preserved, 12 scoped links reopened)  
Before AHj4eMSOCRZUV0in0IGckiL4ABMsE-\_AzJVtFqzH17Z4FyApsfVcI2cF6jXbQzfc-Ad2t9-fZaWuAnDI8F3wjMksjcfb9it3a3769W03dBI  
After AHj4eMTIfMNQPdXpuRAOgtnrEOCGpogs-kr9ETiq3qNiE45R0ydQxOfBSgntGoKgCwwzoGgVS\_yD2Kqkh\_Jv0-dU3OazLEGoHlWVziOicpc  
Latest Standard release index (97 prior linked text runs preserved, 2 scoped links reopened)  
Before AHj4eMSlPVGvb4JBpc9Pfvtz3-G4-cVgsRrkRCap7pQ9Ko5z-zCiSLDuSBKe2pPvuMVS1VbVyDlDaWD6bqkSV7H21MwOOeTgEy983zxqGGU  
After AHj4eMRYuW8Cr6MyCbQvZG79jbTfH5yA0QYdg5y9oipoxWwOrZ\_dXesBy1Qey43ofrSrxjYcjmla55EZX0zP97-smYq0efGFZM520fF6MbU  
All 12 distinct new link targets reopened by Drive ID. The earlier index text and all original hyperlink labels, exact URLs and order matched after removing the new N11 passages. The Latest change is a cross-reference under the historical F-1 result. Release pins, prior downloads and routes, access controls, live Site v11, the shared chooser, N10 independent installation and the separate M6-Table, M6-Charts and M7 decisions were preserved. Browser scope outside this filing remains with the stated gate owners.  
Cache-read usage unmeasured.

# 30 November 2026 at 13:24 ICT — N11 filed-byte offline smoke verified

Disposition. N11 @gui3/echarts-offline-bridge 5.6.1 is filed and verified for the accepted SVG scope, with @gui3/charts 0.1.0 and the shipped @gui3/table 0.1.0-alpha.2 two-row host. This replay clears the Slot 04 browser blocker recorded at 12:43 ICT. Files and indexes were already in place.  
[Dev version 5.6.1](../../../../dev/gui3-echarts-offline-bridge/5.6.1) \| [Bridge archive](https://github.com/duongtu-codex/Gui3-UIUX-Conventions/blob/55a4765c82d532320e2c4af08d26336fa4cbbff9/archives/gui3-echarts-offline-bridge-5.6.1.tgz) \| [Offline SVG fixture](../../../../dev/gui3-echarts-offline-bridge/5.6.1/N11-SVG-Bridge-F1-Fixture-5.6.1-Offline.html) \| [Offline N10+N11 host](../../../../dev/gui3-echarts-offline-bridge/5.6.1/host-offline-bridge-5.6.1.html) \| [Executor 03 SVG ACCEPT](../executor-03/svg-bridge-decision.md) \| [Consumer lock](../../../../dev/gui3-echarts-offline-bridge/5.6.1/package-lock.json) \| [Tested dependency lock](../../../../dev/gui3-echarts-offline-bridge/5.6.1/tested-dependency-lock-5.6.1.json)  
Readback. Reopened both indexes and their 12 distinct N11 version, artifact and QA targets. The indexes still match the previously verified revisions and contain 120 and 99 linked text runs, including the 108 and 97 prior runs. Redownloaded all 16 staged or QA sources and all 16 Dev files by their recorded IDs. Byte counts and SHA-256 matched the inventory above. All 13 producer entries agree with the current producer handoff and QA inventory. The QA replay and kit match the decision’s SHA-256. The decision Markdown matches the original byte for byte.  
Dev index revision before and after replay: AHj4eMTIfMNQPdXpuRAOgtnrEOCGpogs-kr9ETiq3qNiE45R0ydQxOfBSgntGoKgCwwzoGgVS\_yD2Kqkh\_Jv0-dU3OazLEGoHlWVziOicpc  
Latest Standard index revision before and after replay: AHj4eMRYuW8Cr6MyCbQvZG79jbTfH5yA0QYdg5y9oipoxWwOrZ\_dXesBy1Qey43ofrSrxjYcjmla55EZX0zP97-smYq0efGFZM520fF6MbU  
Browser. Chromium Headless Shell 158.0.8127.0. A fresh context ran each local file route inside a Linux network namespace with no routes. A non-loopback connect attempt from the namespace returned ENETUNREACH. Browser routing separately disallowed non-file requests and service workers. The 16 final runs recorded 0 attempted external browser requests, 0 failed page requests, 0 console errors and 0 uncaught page errors.  
Standalone fixture. File 15BDwtng4lr-uXkrIsOONsvCkWozYQvJ\_, 392,968 bytes, SHA-256 044d3c075a268f1fde6c2407baa298b3b286c0c9f93b5f4546a46f94ced611dc. The default compare route at 1280 × 920 rendered both SVG runtimes, with the isolated index 4 marker painted in 5.6.1 and absent in 5.6.0. The candidate-only SVG route passed all 11 shipped cases. Leading, interior, terminal and single-point zero were visible, including numeric point ID 0\. Compared rendered SVG mark coordinates to axis ticks and Chromium screenshot pixels to marker stroke colors. The path did not bridge missing positions and all-null produced no sample marks. Keyboard activation of the table toggle exposed the expected point IDs, values and “Missing sample” cells in all 11 cases.  
N10+N11 host. File 1MmGayAMlyJUZ5CCnXnNcaXSrP3AtOwnI, 491,304 bytes, SHA-256 fff42cf315806b942b523d999f44c7c82e87d66492dcba6f32cacf7c088dc281. Opened the shipped file route at 1280 × 800 and 320 × 800\. In each fresh page, 13 Tabs reached the Signal gridcell. ArrowDown selected row 1 when required. ArrowRight entered History and Enter opened the row’s chart. Row 0 showed Core clock \[0,2,4,null,3,1\], with zero visible and the missing gap open. Row 1 showed Bus clock \[1,3,2,4,3,5\]. Tab reached the table toggle and Enter opened it. All table rows matched the SVG values. One Escape closed the dialog and restored focus to the exact saved “Open chart detail for History” button node in the same focused document, 4/4 runs.  
Replay corrections. Initial checks counted markers from the chart overview as well as the main plot and assumed the History column’s internal ID matched its visible label. Scoped the marker checks to the main plot and used the shipped samples column ID and History button label. The final results above were rerun on the same filed bytes. Firefox, other palettes, Canvas/F-1c and modified host probes were outside this Slot 04 smoke replay.  
Producer follow-up. Executor 02 has now posted the [raw handoff](../executor-02/executor-02-handoff-raw.md) with the accepted IDs and digests. The stepped-line and string dash/dot disclosures in QA D-1 still need Executor 02’s follow-up. Canvas F-1c remains with Executor 02 and the planner. SVG visual baseline refresh and gate decisions remain with the planner.  
N12 remains on [Decision A HOLD](../executor-03/masterdetail-decision.md) for the already-recorded MasterDetail build. No replacement frozen set or independent ACCEPT was present. Executor 01 owns the revised registry recipe, followed by Executor 03 for a new decision. M7 is open. Cache-read usage unmeasured.
