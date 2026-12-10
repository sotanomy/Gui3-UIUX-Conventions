# Iteration 0024 · UI container census, Wave 2

Start from [main at 7c08912](https://github.com/duongtu-codex/Gui3-UIUX-Conventions/commit/7c08912d66d83ee546af106c14b56ed4427181c8). Wave 1 accepted twelve observations across nine apps. This wave opens twelve more, each with its own repository Issue, stable application/surface key, pinned source and evidence directory. Sessions pull the next eligible task from a shared pool. Four named sessions have assignments, and extra workers can use available IDs through 08. [Wave 1 results](../0023/plan.md) · [Evidence brief](../0023/brief.md) · [Container index](../../../ideas/refs/container-families.md)

## Scope and counts

| Source | Cards | Boundaries |
| --- | --- | --- |
| Code-OSS | 4 | Activity Bar, Status Bar, Title Bar and workbench banner |
| Storytold | 4 | LightCraft filmstrip, SoundCraft Mix window, GridCraft task pane and MaterialCraft graph editor |
| Master catalog | 4 | Bruno request/response split, Blender Spreadsheet, OpenReel selection inspector and Grafana Explore query inspector |

The denominator is **12 cards across 9 applications**. The [card manifest](pool.json) defines their exact sources and directories. Count additional states, screenshots and aliases as evidence on the same card. After checking keys and scopes, the coordinator can append a batch in a reviewed manifest revision. Each batch records its added work and preserves earlier assignments. Count observed applications and accepted cards separately. [Master catalog](https://docs.google.com/document/d/18sCXFEhfdviPyPFlL_eRiiIkV3xZF9f1dOPz_JKSV8E/edit?usp=drivesdk)

## Dependent comparison tasks

Two comparison Issues consume the observation records. Count these separately from the twelve app observations. An open prerequisite keeps the dependent task Blocked. Acceptance of the last prerequisite makes it Ready in the same queue update.

| Task | Prerequisites |
| --- | --- |
| [Selection and query inspectors, #88](https://github.com/duongtu-codex/Gui3-UIUX-Conventions/issues/88) | [OpenReel clip inspector, #84](https://github.com/duongtu-codex/Gui3-UIUX-Conventions/issues/84) and [Grafana Explore inspector, #87](https://github.com/duongtu-codex/Gui3-UIUX-Conventions/issues/87) |
| [Detached and docked tool hosts, #89](https://github.com/duongtu-codex/Gui3-UIUX-Conventions/issues/89) | [SoundCraft Mix window, #80](https://github.com/duongtu-codex/Gui3-UIUX-Conventions/issues/80) and [GridCraft task pane, #83](https://github.com/duongtu-codex/Gui3-UIUX-Conventions/issues/83) |

[Ready to pull](https://github.com/users/duongtu-codex/projects/3/views/8) · [Waiting on dependencies](https://github.com/users/duongtu-codex/projects/3/views/7) · [Task pool guide](../../../skills/gui3-plan-and-dispatch/SKILL.md)

## Four assignments

| Slot and session | First action | Sends own PR to | Reviews for | Records |
| --- | --- | --- | --- | --- |
| 01 · Gemini Carbon A | Pull one available card | 02 | 04 | [Issue #72](https://github.com/duongtu-codex/Gui3-UIUX-Conventions/issues/72) · [Prompt](prompts/01.md) · [Output](outputs/01.md) |
| 02 · Claude Opus 5.5 | Pull one available card | 03 | 01 | [Issue #73](https://github.com/duongtu-codex/Gui3-UIUX-Conventions/issues/73) · [Prompt](prompts/02.md) · [Output](outputs/02.md) |
| 03 · Gemini Carbon B | Pull one available card | 04 | 02 | [Issue #74](https://github.com/duongtu-codex/Gui3-UIUX-Conventions/issues/74) · [Prompt](prompts/03.md) · [Output](outputs/03.md) |
| 04 · GPT Sol 6.2 | Pull one available card | 01 | 03 | [Issue #75](https://github.com/duongtu-codex/Gui3-UIUX-Conventions/issues/75) · [Prompt](prompts/04.md) · [Output](outputs/04.md) |

Start as many sessions as there are available contributors. IDs 01–04 have the numbered assignments below their slot Issues. Extra contributors can use unoccupied IDs 05–08 and report on their card Issues. Give each active worker a separate worktree and ID. Keep a stable session token for retries of one pull, and choose a fresh token for the next card. A successful claim grants one worker the exact evidence directory on its Issue. Each slot owns only its numbered output plus the directory of its claimed card. A covering peer can review a return when the preferred peer is unavailable. A solo worker can submit and continue pulling while an independent coordinator reviews the returns. Keep the shared family index with the coordinator. The GitHub account may be shared. Use separate worktrees for concurrent Git writers, or send changes to one coordinator who commits and pushes from the shared checkout.

## Board workflow

1. The coordinator publishes the four prompts at the planning merge, tests the claim tool and records its runnable revision on the four slot Issues. The research milestone contains twelve observation Issues and two dependent comparison Issues and the coordination milestone contains the four slot Issues. Both appear in the existing private Project linked to the repository. [Project #3](https://github.com/users/duongtu-codex/projects/3) · [Wave 2 board](https://github.com/users/duongtu-codex/projects/3/views/6) · [Wave 1 archive](https://github.com/users/duongtu-codex/projects/3/views/5)
2. The claim command uses an atomic queue update to allocate one Ready card. Each worker may hold one Doing card. Retrying an interrupted pull with the same token must recover its outcome. The Issue is the place for observations, questions, blockers and the PR link. A machine receipt identifies the session, worker, peer and detailed queue state. The native board uses Todo for Ready or Blocked. The pool-blocked Issue label and native dependency links identify each waiting task. Doing and Review appear under In Progress, and Accepted under Done.
3. Each work PR references the card Issue. File the description and an attributed excerpt or genuine captioned screenshot in the assigned directory. Record what the evidence demonstrates and any behavior that remains untested. Submit the PR to Review. The designated peer inspects the source and evidence, requests changes on that PR when needed, and accepts the card after the verified PR merges to main. Acceptance closes the card Issue and releases any tasks whose prerequisites have all been accepted. Use the slot inbox to find incoming reviews after every submission or empty pull.
4. The coordinator publishes the runnable tool, checks independent peer assignment, retry safety, four concurrent claims and historical compatibility, and verifies the main CI and search-index receipt. Initialize the live queue with twelve Ready observation cards and append two Blocked comparison tasks. Repeating the append must preserve the same queue revision. At wave close, reconcile evidence against both denominators, update the shared index and record the actual counts and remaining work.

The planning merge pins the assignments. Each slot Issue links that revision, the live output, the runnable tool revision and the native view. The coordinator owns planning files, queue and board provisioning, tool implementation, tests, documentation and shared registers. An executor can progress as soon as the runnable revision and queue are published.

[Four slot Issues](https://github.com/duongtu-codex/Gui3-UIUX-Conventions/milestone/5) · [Research and comparison Issues](https://github.com/duongtu-codex/Gui3-UIUX-Conventions/milestone/6) · [Live claim queue](https://github.com/duongtu-codex/Gui3-UIUX-Conventions/blob/queue/0024-containers/control/iterations/0024/board.md) · [Planning PR #71](https://github.com/duongtu-codex/Gui3-UIUX-Conventions/pull/71)

## Wave 2 closeout

Wave 2 reached `Ready 0 · Blocked 0 · Doing 0 · Review 0 · Accepted 14 · Total 14` at queue commit [`26cbcbe9296572e9b9b63411e4a902fa344388c2`](https://github.com/duongtu-codex/Gui3-UIUX-Conventions/blob/26cbcbe9296572e9b9b63411e4a902fa344388c2/control/iterations/0024/board.md): **12/12** accepted application observations across **9/9** Wave 2 applications (**11** Wave 2 container families; **24** cumulative observations across **17** unique applications and **16** families in [`container-families.md`](../../../ideas/refs/container-families.md), **4 Supported** cross-app and **12 Proposed** single-app) plus **2/2** accepted dependent comparisons ([#88](https://github.com/duongtu-codex/Gui3-UIUX-Conventions/issues/88), [#89](https://github.com/duongtu-codex/Gui3-UIUX-Conventions/issues/89)). All fourteen research and comparison Issues ([#76–#89](https://github.com/duongtu-codex/Gui3-UIUX-Conventions/milestone/6?closed=1)) and Milestone [#6](https://github.com/duongtu-codex/Gui3-UIUX-Conventions/milestone/6) closed as completed:

| Slot | Merged PRs | Summary | Completed record |
| --- | --- | --- | --- |
| 01 · Gemini Carbon A ([#72](https://github.com/duongtu-codex/Gui3-UIUX-Conventions/issues/72)) | Closeout PR | Exhaustion receipt verified at `26cbcbe` (`0` authored cards, `0` incoming Slot 04 reviews). | [Output 01](outputs/01.md) |
| 02 · Claude Opus 5.5 ([#73](https://github.com/duongtu-codex/Gui3-UIUX-Conventions/issues/73)) | Cards [#113](https://github.com/duongtu-codex/Gui3-UIUX-Conventions/pull/113)–[#120](https://github.com/duongtu-codex/Gui3-UIUX-Conventions/pull/120), [#122](https://github.com/duongtu-codex/Gui3-UIUX-Conventions/pull/122), [#123](https://github.com/duongtu-codex/Gui3-UIUX-Conventions/pull/123), [#125](https://github.com/duongtu-codex/Gui3-UIUX-Conventions/pull/125); reconciled in closeout PR | Delivered **10/12** observations (`code-oss` ×4, `lightcraft`, `bruno`, `blender`, `gridcraft`, `openreel-video`, `grafana`) and **1/2** comparison (`comparison/selection-inspectors`). | [Output 02](outputs/02.md) |
| 03 · Gemini Carbon B ([#74](https://github.com/duongtu-codex/Gui3-UIUX-Conventions/issues/74)) | Cards [#121](https://github.com/duongtu-codex/Gui3-UIUX-Conventions/pull/121), [#124](https://github.com/duongtu-codex/Gui3-UIUX-Conventions/pull/124), [#126](https://github.com/duongtu-codex/Gui3-UIUX-Conventions/pull/126); return [PR #127](https://github.com/duongtu-codex/Gui3-UIUX-Conventions/pull/127) (`c535c12`) | Delivered **2/12** observations (`soundcraft/separate-mix-window`, `materialcraft/graph-editor-panel`) and **1/2** comparison (`comparison/docked-and-detached-tools`), and peer-reviewed and accepted all **11** Slot 02 PRs. | [Output 03](outputs/03.md) |
| 04 · GPT Sol 6.2 ([#75](https://github.com/duongtu-codex/Gui3-UIUX-Conventions/issues/75)) | Closeout PR | Exhaustion receipt verified at `26cbcbe` (`0` authored cards; 3 incoming Slot 03 PRs reviewed and accepted via `--slot coordinator --cover-for 04`). | [Output 04](outputs/04.md) |
