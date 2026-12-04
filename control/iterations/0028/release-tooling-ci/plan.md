# GUI3 execution plan · Iteration 0028 follow-up · Release tooling in CI and on npm 12

**Outcome.** Every pull request and push to `main` runs the Containers release tooling suite in **Repository checks**. The suite's fixtures build with both npm 10 and npm 12. A reviewer can see the release tooling tests pass in the log of the `Release verifier and index tests` job. [Slot 03 remaining work](../outputs/03.md) · [Release tooling](../../../../tools/repository/container-release/README.md)

**Status.** Complete. [Work PR #151](https://github.com/duongtu-codex/Gui3-UIUX-Conventions/pull/151) delivered slot 01 from tested commit [`16fdb507`](https://github.com/duongtu-codex/Gui3-UIUX-Conventions/commit/16fdb507b1c52690966559b534cd89c0272bba1d) and closes [#150](https://github.com/duongtu-codex/Gui3-UIUX-Conventions/issues/150). [Slot 01 output](outputs/01.md) A parallel session's [PR #149](https://github.com/duongtu-codex/Gui3-UIUX-Conventions/pull/149) added a CI job that runs the suite with npm 11.19.1 and 12.2.3. That job was carried to `main` unchanged after #151 merged, closing [#148](https://github.com/duongtu-codex/Gui3-UIUX-Conventions/issues/148).

**Baseline and inputs.** The starting revision is `main` at [`e19a28ade806596841e6095c69fdc1be948c08d5`](https://github.com/duongtu-codex/Gui3-UIUX-Conventions/commit/e19a28ade806596841e6095c69fdc1be948c08d5). It is the commit published as [`release/containers-v0.1.0`](https://github.com/duongtu-codex/Gui3-UIUX-Conventions/releases/tag/release/containers-v0.1.0). Two gaps remain at that revision:
- `.github/workflows/check.yml` runs only `tests/`, so `tools/repository/container-release/test_container_release.py` never runs in CI.
- Slot 04 noted that `npm pack --json` changed shape. npm 10.9.9 prints an array of packed manifests. npm 12.2.3 prints an object keyed by package name. With npm 12 on `PATH`, `fixtures.npm_pack` raises `KeyError: 0` while the fixtures build, so none of the 19 tests runs.

The tooling job installs Node.js 22 with its bundled npm, so CI is not affected yet.

**Dispatch revision.** After the planning PR merges, the executor uses links to this plan, `prompts/01.md` and `outputs/01.md` at that merge SHA. The links keep the `release-tooling-ci/` directory.

**Coordination.**
- **Planner and executor:** session `session_01GeM3krZeKK3M3dqhVy6Xf5`, working alone.
- **Branch and Git writer:** the session publishes the planning PR and then the work PR from `claude/ep-skill-github-boards-dwkjhg`, the only branch it can push. It is the only Git writer.
- **Scope:** the request covers implementation. An independent reviewer merges the work PR.

## Assignments

| Slot and owner | Pinned input and first action | Owned paths and deliverable | Acceptance and recipient | Filed records |
| --- | --- | --- | --- | --- |
| 01 · Release tooling CI | `main` `e19a28ad` · Run the suite with npm 12 on `PATH` and reproduce `KeyError: 0` | `.github/workflows/check.yml`, `tools/repository/container-release/` · The fixture pack helper reads both npm formats. A regression test covers both formats. The tooling job runs the suite. | A1 and A2 in the prompt · Independent reviewer, then every later PR | [Prompt](prompts/01.md) · [Output](outputs/01.md) |

**Dependencies.** None. Slot 01 starts from the pinned revision. It is the only writer of `.github/workflows/check.yml` and `tools/repository/container-release/` while this follow-up is open.

## Integration and closeout

Merge this plan, the prompt and the pending output to `main` first. The work PR then delivers the workflow change, the fixture fix, its test and the completed output, and closes the slot Issue. The checks are:
- `python3 -m unittest discover -s tools/repository/container-release -p 'test_*.py'` under npm 10 and npm 12
- `npm run check`, `npm test` and `npm run verify:release:test`
- `python3 -m unittest discover -s tests -p test_iteration_records.py`
- the four **Repository checks** on the PR head

The executor owns any failed check. The reviewer verifies the full tested SHA and the immutable output before merging with `--match-head-commit`.
