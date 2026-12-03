# Iteration 0024 · UI container census, Wave 2

Start from [main at 7c08912](https://github.com/duongtu-codex/Gui3-UIUX-Conventions/commit/7c08912d66d83ee546af106c14b56ed4427181c8). Wave 1 accepted twelve observations across nine apps. This wave opens twelve more, each with its own repository Issue, stable application/surface key, pinned source and evidence directory. Four sessions can pull from the same pool. Each also reviews one other slot. [Wave 1 results](../0023/plan.md) · [Evidence brief](../0023/brief.md) · [Container index](../../../ideas/refs/container-families.md)

## Scope and counts

| Source | Cards | Boundaries |
| --- | --- | --- |
| Code-OSS | 4 | Activity Bar, Status Bar, Title Bar and workbench banner |
| Storytold | 4 | LightCraft filmstrip, SoundCraft Mix window, GridCraft task pane and MaterialCraft graph editor |
| Master catalog | 4 | Bruno request/response split, Blender Spreadsheet, OpenReel selection inspector and Grafana Explore query inspector |

The denominator is **12 cards across 9 applications**. The [proposed manifest](proposed-pool.json) defines their exact sources and directories. Count additional states, screenshots and aliases as evidence on the same card. Put newly discovered containers into a later wave after checking existing keys and scopes. Count observed applications and accepted cards separately. [Master catalog](https://docs.google.com/document/d/18sCXFEhfdviPyPFlL_eRiiIkV3xZF9f1dOPz_JKSV8E/edit?usp=drivesdk)

## Four assignments

| Slot and session | First action | Sends own PR to | Reviews for | Records |
| --- | --- | --- | --- | --- |
| 01 · Gemini Carbon A | Pull one available card | 02 | 04 | [Prompt](prompts/01.md) · [Output](outputs/01.md) |
| 02 · Claude Opus 5.5 | Pull one available card | 03 | 01 | [Prompt](prompts/02.md) · [Output](outputs/02.md) |
| 03 · Gemini Carbon B | Pull one available card | 04 | 02 | [Prompt](prompts/03.md) · [Output](outputs/03.md) |
| 04 · GPT Sol 6.2 | Pull one available card | 01 | 03 | [Prompt](prompts/04.md) · [Output](outputs/04.md) |

Give each slot a separate session. Keep a stable session token for retries of one pull, and choose a fresh token for the next card. A successful claim grants one worker the exact evidence directory on its Issue. Each slot owns only its numbered output plus the directory of its claimed card. Keep the shared family index with the coordinator. The GitHub account may be shared. Use separate worktrees for concurrent Git writers, or send changes to one coordinator who commits and pushes from the shared checkout.

## Board workflow

1. The coordinator publishes the four prompts at the planning merge, tests the claim tool and records its runnable revision on the four slot Issues. The research milestone contains twelve card Issues and the coordination milestone contains the four slot Issues. Both appear in the existing private Project linked to the repository. [Project #3](https://github.com/users/duongtu-codex/projects/3) · [Wave 2 board](https://github.com/users/duongtu-codex/projects/3/views/6) · [Wave 1 archive](https://github.com/users/duongtu-codex/projects/3/views/5)
2. The claim command uses an atomic queue update to allocate one Ready card. Each worker may hold one Doing card. Retrying an interrupted pull with the same token must recover its outcome. The Issue is the place for observations, questions, blockers and the PR link. A machine receipt identifies the session, worker, peer and detailed queue state. The native board groups Ready under Todo, Doing and Review under In Progress, and Accepted under Done.
3. Each work PR references the card Issue. File the description and an attributed excerpt or genuine captioned screenshot in the assigned directory. Record what the evidence demonstrates and any behavior that remains untested. Submit the PR to Review. The designated peer inspects the source and evidence, requests changes on that PR when needed, and accepts the card after the verified PR merges to main. Acceptance closes the card Issue. Use the slot inbox to find incoming reviews after every submission or empty pull.
4. The coordinator publishes the runnable tool, checks independent peer assignment, retry safety, four concurrent claims and historical compatibility, and verifies the main CI and search-index receipt. Initialize the live queue once and leave all twelve cards Ready for the owner's sessions. At wave close, reconcile accepted evidence against the twelve Issues, update the shared index and record the actual counts and remaining work.

The planning merge pins the assignments. Each slot Issue links that revision, the live output, the runnable tool revision and the native view. The coordinator owns planning files, queue and board provisioning, tool implementation, tests, documentation and shared registers. An executor can progress as soon as the runnable revision and queue are published.
