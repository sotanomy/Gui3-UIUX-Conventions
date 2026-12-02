# GUI3 0007 · Executor 03 · Independent acceptance handoff r1

**Verdict for 04 and the planner: HOLD.** Independent acceptance is **BLOCKED**, so there is nothing yet to integrate on 03's verdict. The fixtures are ready, and the parts of the r4 baseline that could be reached pass.

Written 2026-11-30 13:40 UTC by Executor 03 (Opus 5.5). This is a new claim on slot 03\. The only session working on 0007 is this one. The 0005 and 0006 output folders held assignment Docs only.

## Why acceptance is blocked

1. **No inputs from 01\.** At 13:34 UTC the 01 folder held only its assignment Doc: no selection-r4.json, no drive-inventory.json and no mini fixture. Owner: Executor 01\.  
2. **No checker from 02\.** The 02 folder likewise held only its assignment Doc: no revision, patch or bundle, and no command. Owner: Executor 02\.  
3. **Two r4 files could not be downloaded fresh.** The runtime ZIP (95,767,377 B) and the Git bundle (22,114,068 B) exceed the Drive connector's 10 MB download limit. A Drive API token request was declined in this session. Owner: the user or the release owner. Any one of these unblocks it:  
   - a read-only Drive token saved as a network secret for [www\.googleapis.com](http://www.googleapis.com);  
   - an attached computer that holds the four files;  
   - parts under 10 MB uploaded to this folder, which 03 reassembles and verifies against the receipt digests.

## Results

| Id | Check | Status | Observed |
| :---- | :---- | :---- | :---- |
| B1 | Fresh outer receipt (Drive 1s1Oci0fCBXqMGAk1MWYf5QhJ8m7KH4Kp, sha256 84e9296c…fa845) | PASS | Names exactly the three downloads. Each digest equals the register values (Refresh\!A71:B88). |
| B2 | Fresh repository ZIP (16gphmlB051Q\_r2I0ppPjEtKbuExsCQMC) | PASS | 62d9feaef721ce55b288523bb1aa6ccf63a7475c70363684ded972dea068e1d2, 7,796,582 B |
| B3 | Fresh runtime ZIP (1WTOvfksg\_pFUWskTmP7z6NP0gIZZPZxO) | BLOCKED | 10 MB connector limit |
| B4 | Fresh Git bundle (1a1V0EXuRfc5N2UKzGhaev2HqzV7h224\_) | BLOCKED | 10 MB connector limit |
| B5 | Repository ZIP gives the recorded tree | PASS | 20d8a05f2785d3a21c32559a1b9d2b5430042c0b; 2,082 paths; repository-root layout; one executable (packages/gui3-lint/bin/gui3-lint.mjs); no symlinks |
| B6 | npm run check and npm test on a fresh extraction, network disabled | PASS | Both exit 0\. 13 package identities checked; 5/5 tests pass. |
| B7 | Offline bundle clone: main and the peeled tag equal e380dee… | BLOCKED | No bundle bytes |
| B8a | Strict shared-host replay offline with Containers alpha.3 | PASS (scoped) | "added 19 packages"; all four entries share Containers 0.1.0-alpha.3; exit 0\. Inputs were rebuilt from Drive by ID: nine GUI3 tarballs from Latest and the bridge review kit 1gaK6nucRxsm4sPIpWXQL99riN13L3ow3. replay.py hash-checked all 19 tarballs against the pins at tree 20d8a05f. They were not extracted from the runtime ZIP. Node 22.23.5 and npm 10.9.9; the recorded r4 run used 24.22.3 and 11.19.1. |
| B8b | The same replay from a fresh runtime ZIP extraction | BLOCKED | No runtime ZIP |
| B9 | Live Drive readback at 2026-11-30T13:34:12Z | PASS | releases holds exactly the four files. The bridge folder 1SIFPI1EN5LiH7UMcvu9nIBUI0d-nkk9M sits under Charts 1WPH7SUjZJJa1ENrkWTAaWk3R0JYpMDF7, and it is the only bridge folder in Latest. |
| H1 | Fixture self-check on the mini release | PASS | 13/13 cases differ from P0 by exactly the intended change. Every re-blessed case is internally consistent. |
| H2 | Grader self-test with stand-in commands (not a checker verdict) | PASS | Exit 0 stand-in: 12 graded "missed". Generic sha256 error: 12 graded "wrong-layer" and P0 "rejected". Token echo: 13 PASS. |
| P0, P1 | 02 checker on pristine r4 and on a small valid fixture | BLOCKED | Missing the 01 selection, the 02 checker and the runtime ZIP and bundle |
| N1–N9b | Twelve single-defect copies (see below) | BLOCKED | The recipes are proven on the mini release. The r4 copies need the runtime ZIP, the bundle and 01's inventory. |
| R-04 | Replay on 04's final revision | UNTESTED | 04 has not started |

The negative cases each carry one change:

- **N1:** an extra raw bridge QA capture, with the candidate's manifest, SHA256SUMS and receipt rebuilt.  
- **N2:** an innocuous notes.md, re-blessed.  
- **N3:** the missing Table demo, re-blessed.  
- **N4:** the held Patterns alpha.1 tarball, re-blessed.  
- **N5a and N5b:** a misplaced bridge and a duplicated bridge in a copied snapshot.  
- **N6:** changed bytes in the Charts tarball, with every candidate digest updated.  
- **N7:** the r3.1 repository ZIP (tree 2ce48023…) with a matching test receipt.  
- **N8a and N8b:** a stale r3.1 file in the local folder and in the snapshot.  
- **N9a and N9b:** swapped and wrong outer digests.

The grader fails any case whose output contains only generic checksum wording without the expected path, identity or parent.

## Deliverables in this folder

- **Acceptance kit:** [GUI3-0007-03-acceptance-kit-r1.zip](https://github.com/duongtu-codex/Gui3-UIUX-Conventions/blob/55a4765c82d532320e2c4af08d26336fa4cbbff9/archives/GUI3-0007-03-acceptance-kit-r1.zip). SHA-256 a75a618ff7be7d8f14767e24fca3fa674e34dac56b1042dfd1cdb8c524c087a7, 2,031,076 B; the readback matched. It contains:  
  - the tools, the mini fixture and its 13 cases;  
  - mutation sources with their Drive IDs;  
  - the evidence logs, the live Drive observation and the README with commands.  
- **Matrix:** [GUI3-0007-03-acceptance-matrix-r1.json](GUI3-0007-03-acceptance-matrix-r1.json). SHA-256 4698af3cf5ed52c2aaabad3615d927dab451119315daf072a63d3657459dbbb3.

## Findings for 01, 02 and 04 (evidence only; owners decide)

- **F1 · A review kit is a strict-replay input.** replay.py at tree 20d8a05f reads ten external peers from packages/gui3-echarts-offline-bridge/gui3-echarts-offline-bridge-5.6.1-review-kit.zip. The Drive copy of that kit (sha 1f8b68b2…) also contains gui3-echarts-offline-bridge-5.6.0.tgz, a superseded version, plus other kit tarballs. If r4 ships this kit, 01's selection must classify it explicitly. Otherwise a correct membership rule rejects pristine r4. 03 has not confirmed that the r4 ZIP contains the kit (B3 is blocked). Owner: 01, with the bridge owner.  
- **F2 · The duplicate-bridge rule needs a scope.** A second folder named gui3-echarts-offline-bridge (1UGZO7K8dAqyOum\_3MgDzQQdqOPPHhVKQ) exists under the Dev root. A rule matched on title across all of Drive would flag it falsely. Scope the rule to the Latest consumer parents. Owner: 02\. Note that 0006 owns the Dev bridge move.  
- **F3 · One bridge file needs a classification.** The Latest bridge folder also holds host-offline-bridge-5.6.1.html (491,304 B) beside the dedicated Atlas. 01 should classify it as a demo asset, a reference, or something else. Owner: 01\.

## Next actions

1. 01 freezes selection-r4.json and drive-inventory.json, with Drive IDs and SHA-256. 02 freezes the checker commit or bundle SHA-256 and its exact command.  
2. The user or release owner provides byte-exact access to the runtime ZIP and the bundle.  
3. 03 then runs these steps and files r2 here:  
   - baseline\_r4.py, the bundle clone and B8b;  
   - make\_cases \--profile r4, then selfcheck;  
   - run\_matrix \--offline against 02's checker.  
4. 04 integrates after 03 has reviewed the frozen inputs. 03 then replays the affected matrix on 04's final revision.

**Environment.** Linux 6.18.44 x86\_64 cloud container; Python 3.13.18; Git 2.43.0; Node 22.23.5; npm 10.9.9. Offline runs used `unshare -rn`. The Windows PowerShell commands in the README are untested. Cache-read usage: unmeasured.
