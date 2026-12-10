# GUI3 Iteration 0017 — Title bar and status bar

Open title-and-status-bars.png to see the two bars in the existing Atlas. The released footer follows the selected case. The candidate adds Find state and pin notices. Both footers contain zero interactive controls on the tested entry route. The PNGs show actual output from the downloaded files. They establish the observed starting point. Candidate design approval belongs to the reviewer.

Run from this extracted folder with Node 24 on Windows, macOS or Linux.

```sh
node verify-start.mjs
```

Use inputs.json for direct project links, owner folders, review status, byte counts and hashes. upstream.json points at the immutable upstream source files, Git blobs and lines. workbench-ports.d.ts gives both component owners a common TypeScript boundary. fixture.json contains real file lines, diagnostics, a third navigation target and layer ID 0. case-matrix.json defines the standalone interactions, the required region states and the separate Windows fork scope. The planner supplies these contracts. Implementation, dispatch to real actions and the separate independent verdict belong to the assigned executors.

## Reproduce the observations

Retrieve the r5 reference replay kit from inputs.json (links.refReplay) and the two pinned offline ZIPs. Extract them into separate directories. In the extracted r5 replay kit run npm ci --prefix browser --offline --ignore-scripts --no-audit --no-fund. Use an existing supported Playwright browser cache or initially provision it with npm --prefix browser run browsers. Then run the following from this kit. The example assumes sibling directories named r5-replay, released and candidate. The last argument must be a fresh directory.

```sh
node replay-baseline.cjs ../r5-replay ../released/gui3-atlas-framework.html ../candidate/gui3-atlas-framework.html baseline-rerun
```

The probe authenticates the distributed HTML, loads it offline in Chromium and Firefox, and captures top and bottom regions at widths 320 and 1440 in the default light theme. At wide width it also exercises the title controls and changes the footer contents. evidence/baseline.json includes input and PNG SHA-256, browser versions, geometry and all observed actions. These eight observations do not establish parity for the proposed edition. Its independent matrix adds 960 px and all four themes.

## Handoff

Owner receipts include edition/commit, artifacts and hashes, script commands and exit codes, instrumented line and branch counts for changed source, browser-observed results, region manifest, reference/actual/diff links, open gaps and next owner. The reviewer binds the final verdict to the four-slot integration freeze in the plan. Generated fixture data is standalone demonstration data. Native title-bar behavior and extension contributions require evidence from the relevant host. All four first filings can proceed from this kit and the pinned r5 artifacts.
