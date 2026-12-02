# 2026-12-02 UTC | Executor 04 intake validation

## Actual 0013, not simulated

Rechecked the planner's existing local receipt copies and Git objects under `/mnt/data/gui3-0013-planner-check-2mq6VrT1/`. The checkout was already populated from the 0013 source handoffs. This run did not reconstruct it again, change refs, or write to Drive. The raw input manifests and report are not redistributed in this package.

| Local input | Original evidence | Observed SHA-256 |
| --- | --- | --- |
| `owner1.json` | [0013 Executor 01 output](https://drive.google.com/drive/folders/1JxLIBeyVqPkjEKMm6QV3MOST_wciGNzm), active v1.1.0 frozen manifest | `b42b5d2502b04361919d05b940325b8d5b458a9dfb177fed66838250acdf6958` |
| `owner2.json` | [0013 Executor 02 output](https://drive.google.com/drive/folders/1dnp7iri4vw-38f0qa54IkFwMqBFJQFgh), runner handoff manifest | `78f07c621370a06b843d67b519f845ec17b0f03b1a30df18080d5d7126065793` |
| `dual.json` | 02's existing dual-engine report, cross-check only, not an intake input or a new test run | `a7730456daa930744dcda3315ce225ea24ad2482f673927724fcaf3ee72c2b7b` |

| Git object | Commit | Parent | Tree |
| --- | --- | --- | --- |
| Release r5 | `6db2fa4720dd21761ae8a3631e52c732efa4282a` | `ad341b9b618af809ae2f16f76310975061ff307d` | `a388390d65d9bb4f3720c91554321b701d8497e8` |
| Active 01 v1.1.0, `catalog11` | `a39a7a6561cba074f4f510c468a856d6ecd0b3e0` | r5 | `cd2a7bc5473b827d21be26988c7c2b947c599d46` |
| Prior 01 v1.0.0, `catalog10` | `0631330d757de420f1b406b37d705339e4c2d2d3` | r5 | `cf3b4b0e647e9491ee7d2c4a576f5dab674cdf62` |
| 02 handoff and recorded tested revision, `owner-runner` | `c7140d0b512d9b12865852d7520783072ad8a027` | Prior 01 v1.0.0 | `a4639b7a4cc07c5eaa5884a8533c354db2e8e571` |

The real run returned exit **1**, `NOT_ELIGIBLE_FOR_04_PRE_REVIEW`. All five issues belong to 02. The claimed catalog commit, tree, manifest digest and Git index digest are for v1.0.0, and v1.1.0 is not an ancestor of the tested revision. The Git blob in the active commit was 19,123 bytes with SHA-256 `8617c8ceffca7fa2c0c52461d57ba80937cdede738e523d35dfcac2a0ce22751`. Both the legacy catalog and the tested revision had the same 16,822-byte blob with SHA-256 `42ab6d7629a9a08b5e527696ded3cac2c26b14feb96521354f9b67e627f54790`. The existing dual-engine report's `baseline.catalogIndexSha256` corroborates that legacy digest. The runner's manifest binding names the legacy receipt SHA-256 `6c13c8b9c25c0acb5dcb12fcde4bead5930ff7ae1a1e0f6c99afc36db8dffb5a`. No inference about coverage quality or a 03 decision follows from this check.

## Exact local replay

Run from the extracted package directory. These paths refer to the original Linux validation workspace. Node v24.22.3, Git 2.56.1 and Linux x86_64 were actually used.

```bash
node --check intake.mjs
TMPDIR=/mnt/data/gui3-control-dev-intake-0014/tmp node --test test/intake.test.mjs
node ./intake.mjs --repo /mnt/data/gui3-0013-planner-check-2mq6VrT1/objects --owner-01 /mnt/data/gui3-0013-planner-check-2mq6VrT1/owner1.json --owner-02 /mnt/data/gui3-0013-planner-check-2mq6VrT1/owner2.json > evidence/2026-12-02-actual-0013.json
node ./intake.mjs --repo /mnt/data/gui3-0013-planner-check-2mq6VrT1/objects --owner-01 /mnt/data/gui3-0013-planner-check-2mq6VrT1/owner1.json --owner-02 /mnt/data/gui3-0013-planner-check-2mq6VrT1/owner2.json > ../tmp/actual-repeat.json
cmp evidence/2026-12-02-actual-0013.json ../tmp/actual-repeat.json
git -C /mnt/data/gui3-0013-planner-check-2mq6VrT1/objects --no-replace-objects merge-base --is-ancestor catalog11 owner-runner
git -C /mnt/data/gui3-0013-planner-check-2mq6VrT1/objects --no-replace-objects merge-base --is-ancestor catalog10 owner-runner
git -C /mnt/data/gui3-0013-planner-check-2mq6VrT1/objects --no-replace-objects merge-base --all catalog11 owner-runner
```

The command exits in order were **0, 0, 1, 1, 0, 1, 0, 0**. The final Git command printed r5. `cmp` confirmed the two actual JSON outputs were byte-identical. The [actual output](2026-12-02-actual-0013.json) is 4,986 bytes and SHA-256 `7b156abca78550d449e78d5d3d4311a74bb2d76e04844ce700cc73d735648314`. A standalone Git command to check the active blob bytes is:

```bash
git -C /mnt/data/gui3-0013-planner-check-2mq6VrT1/objects --no-replace-objects cat-file blob 'a39a7a6561cba074f4f510c468a856d6ecd0b3e0:tools/gui3-conventions-coverage/catalog/index.json' | sha256sum
```

## Simulated test suite

The [test output](2026-12-02-simulated-tests.txt) records **14 passed, 0 failed**. The synthetic Git fixtures test a matching stack, stale sibling, bad hashes, substituted index, raw receipt byte changes, missing objects and inputs, invalid JSON, missing Git checkout, wrong tested revision and parent/tree claims, stable repeated output and Bash quoting, and bad CLI use. No matched 0013 runner handoff was available or simulated as actual. Windows PowerShell was not executed.
