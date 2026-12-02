# GUI3 Iteration 0017 — VS Code title bar and status bar

Paste one block into each available numbered executor session. All four first filings use the pinned inputs. The planner owns the shared register.

[Phase 0 plan](https://docs.google.com/document/d/1VMiVcaMkE4zpSLT4PrGSSgs14eKZ1iluEYkcYHJkDgI/edit?usp=drivesdk) · [Iteration workspace](https://drive.google.com/drive/folders/1V74_yTv4JJ84w5XXrG4pGEP8wAhzs3LS) · [Current screenshots](https://drive.google.com/file/d/1NCvoVb4vTwgOkDFwYzOhSvIU0EYAiHTW/view?usp=drivesdk) · [Cumulative status](https://docs.google.com/document/d/1Q6-ZwfCZXnv84J8N4uWEZZv22ZR6EDox1GsV82Z-DM4/edit)

The released title bar has Theme and Density. The footer reports current case information. Alpha.2 adds Find state and pin notices. Scope 0017 to working title and status actions at the ordinary Atlas entry.

## Executor 01 — Gemini Carbon A — Build the title bar and command navigation

```text
Execute GUI3 Iteration 0017 as Executor 01, Gemini Carbon A.
Implement TB-01 through TB-04 from the pinned r5 fixture. Build the workspace/file and dirty title, command and file search, Back/Forward, View and reversible layout actions. Use the exact opener for Escape and keep narrow actions keyboard reachable. Own only the titlebar subtree and its local tests. File 01-titlebar-preview.zip and 01-titlebar-contract.json independently, then 01-titlebar.patch and 01-titlebar-handoff.json with hashes, scoped script/Playwright results and region crops.

Use GUI3 r5 6db2fa4720dd21761ae8a3631e52c732efa4282a, released @gui3/atlas-framework@0.1.0-alpha.1, and Code-OSS 1.140.0 at 07f806f999227108933c2e30515b26eecc1fda74. Extract the start kit and run node verify-start.mjs. The start-kit SHA-256 is fa9d53a45e7ddabe77447bed1bface712b2046f66b624c60d5fd0c9733225fa8.

Full assignment: https://docs.google.com/document/d/15I3s3ttcZyoKS5zSBCDfNfgLsJzreKLolB6gShGcAOo/edit?usp=drivesdk
Start kit: https://drive.google.com/file/d/1gRNv-JFf5YRxNx0PWKcHcn5ehe3938XJ/view?usp=drivesdk
Prior status and output files: https://docs.google.com/document/d/1Q6-ZwfCZXnv84J8N4uWEZZv22ZR6EDox1GsV82Z-DM4/edit
Your output folder: https://drive.google.com/drive/folders/1MWgc1nB0IEBGk--IYkxD7f1a68WEDgtx
```

## Executor 02 — Gemini Carbon B — Build the actionable status bar

```text
Execute GUI3 Iteration 0017 as Executor 02, Gemini Carbon B.
Implement SB-01 through SB-04 against real fixture state. Make Problems open D1 at signals.ts 17:5, bind Ln/Col and language to the active editor, implement ordered contributions, hide/restore/dispose and keyboard focus. Demonstrate Inspect on layer ID 0. Own only the statusbar subtree and its local tests. File 02-statusbar-preview.zip and 02-statusbar-contract.json independently, then 02-statusbar.patch and 02-statusbar-handoff.json with hashes, script/Playwright results and region crops.

Use GUI3 r5 6db2fa4720dd21761ae8a3631e52c732efa4282a, released @gui3/atlas-framework@0.1.0-alpha.1, and Code-OSS 1.140.0 at 07f806f999227108933c2e30515b26eecc1fda74. Extract the start kit and run node verify-start.mjs. The start-kit SHA-256 is fa9d53a45e7ddabe77447bed1bface712b2046f66b624c60d5fd0c9733225fa8.

Full assignment: https://docs.google.com/document/d/1LrbKccljvd1rgqwfaSVLJfCeelKOD8gBDOyHPs6uAnU/edit?usp=drivesdk
Start kit: https://drive.google.com/file/d/1gRNv-JFf5YRxNx0PWKcHcn5ehe3938XJ/view?usp=drivesdk
Prior status and output files: https://docs.google.com/document/d/1Q6-ZwfCZXnv84J8N4uWEZZv22ZR6EDox1GsV82Z-DM4/edit
Your output folder: https://drive.google.com/drive/folders/1tc07CgRSkgmI7-aUHMucMjzJd-zjRyFq
```

## Executor 03 — Claude Opus 5.5 — Independently verify behavior, accessibility and pixels

```text
Execute GUI3 Iteration 0017 as Executor 03, Claude Opus 5.5.
Reproduce the released alpha.1 and frozen alpha.2 title/status regions immediately in Chromium and Firefox. Compare the upstream commands and the two reference pages. File 03-browser-baseline.json and 03-baseline-crops.zip, including what each build actually does. Once 04 files its exact freeze, replay the distributed normal entry point, cross-bar and negative controls, script coverage, accessibility, and per-region images. File 03-verdict.md, 03-matrix.csv and 03-visual-evidence.zip against those exact digests. Record Windows host evidence or its specific gap.

Use GUI3 r5 6db2fa4720dd21761ae8a3631e52c732efa4282a, released @gui3/atlas-framework@0.1.0-alpha.1, and Code-OSS 1.140.0 at 07f806f999227108933c2e30515b26eecc1fda74. Extract the start kit and run node verify-start.mjs. The start-kit SHA-256 is fa9d53a45e7ddabe77447bed1bface712b2046f66b624c60d5fd0c9733225fa8.

Full assignment: https://docs.google.com/document/d/12xlP7VzOrwG75owoylDUNPp-AiPjnQbZOR7vtQ0J_K8/edit?usp=drivesdk
Start kit: https://drive.google.com/file/d/1gRNv-JFf5YRxNx0PWKcHcn5ehe3938XJ/view?usp=drivesdk
Prior status and output files: https://docs.google.com/document/d/1Q6-ZwfCZXnv84J8N4uWEZZv22ZR6EDox1GsV82Z-DM4/edit
Your output folder: https://drive.google.com/drive/folders/1x8aZcSDSisDwyCImtfhn8iA4S0nz4WNu
```

## Executor 04 — GPT Sol 6.2 — Integrate the bars in the main Atlas app

```text
Execute GUI3 Iteration 0017 as Executor 04, GPT Sol 6.2.
Start from r5 and released Atlas alpha.1. Use workbench-ports.d.ts and fixture.json to exercise both AtlasFrame slots with temporary test doubles. Build the evidence checker, prove deliberate failures, and file 04-shell-preflight.md and 04-evidence-checker.zip before receiving owner patches. Then join the matched 01/02 artifacts, wire real shared state into the ordinary gui3-atlas-framework.html entry, verify old routes/exports, and freeze 04-integrated-freeze.json for 03. After its matching decision file the scoped Dev receipt and provide the planner the demo link, hashes and next owner.

Use GUI3 r5 6db2fa4720dd21761ae8a3631e52c732efa4282a, released @gui3/atlas-framework@0.1.0-alpha.1, and Code-OSS 1.140.0 at 07f806f999227108933c2e30515b26eecc1fda74. Extract the start kit and run node verify-start.mjs. The start-kit SHA-256 is fa9d53a45e7ddabe77447bed1bface712b2046f66b624c60d5fd0c9733225fa8.

Full assignment: https://docs.google.com/document/d/1clRaPtwdYPqhTPlVODE613zZtholm3Z0uYgTqM6BlF4/edit?usp=drivesdk
Start kit: https://drive.google.com/file/d/1gRNv-JFf5YRxNx0PWKcHcn5ehe3938XJ/view?usp=drivesdk
Prior status and output files: https://docs.google.com/document/d/1Q6-ZwfCZXnv84J8N4uWEZZv22ZR6EDox1GsV82Z-DM4/edit
Your output folder: https://drive.google.com/drive/folders/18Vy2zrzhmYzq5jisKN66N5FNvJ2_6vWO
```
