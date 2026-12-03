# Control and release decisions

Find the plan, prompts and outputs in the [iteration directory on main](iterations/). New iterations use `NNNN/plan.md`, `NNNN/prompts/SS.md` and `NNNN/outputs/SS.md`. Slot files are published before dispatch. Each executor's pending output is updated when the work is verified and merged. Use the [planning skill](../skills/gui3-plan-and-dispatch/SKILL.md) to start an assignment.

Use the [filing rules](00-start-here-what-may-enter-gui3-latest-standard.md) and [reconciliation tables](00.-gui3-package-reconciliation-dev-and-latest-standard/) to trace a Dev candidate to its selected version, supported host, owner and evidence. The [iteration handoffs](iterations/gui3-iteration-handoffs-status-and-evidence.md) record the work behind the decision.

For a GitHub Release, the [verification workflow](../docs/github-releases.md) compares downloadable assets with the frozen selection and its dated inventory. [Original Drive folder](https://drive.google.com/drive/folders/1BdvtAZUVinYfcwfTrWFZ-sQI4BWwNCgG)

## Project planning

The [agent workflow tooling plan](project-plans/agent-workflow.md) records proposed merge and repair rules, prerequisite Issues and fixture checks. [Tooling board](https://github.com/users/duongtu-codex/projects/3/views/9)

## r5 delivery on GitHub · 3 December 2026

The release tag `release/repo-2026-12-01-r5` points to `6db2fa4720dd21761ae8a3631e52c732efa4282a`. The four published assets match the original runtime ZIP, repository ZIP, Git bundle and external receipt. The verifier downloaded all four from GitHub and passed the frozen selection, source parity, dated Drive inventory and strict consumer replay checks. [Published release](https://github.com/duongtu-codex/Gui3-UIUX-Conventions/releases/tag/release/repo-2026-12-01-r5) · [Verification run and report](https://github.com/duongtu-codex/Gui3-UIUX-Conventions/actions/runs/47027403166) · [Frozen selection](iterations/0009/GUI3-r5-selection.json) · [Dated inventory](iterations/0009/GUI3-r5-drive-inventory.json)
