# Iteration 0023 · UI container census

Inventory the regions that organize a working application: what each region contains, how someone opens or changes it, and what happens to focus, selection and layout. Each accepted observation has a short description and either a small attributed source excerpt or a genuine, captioned screenshot.

## What counts

A **card** covers one application and one named container. Its key is the pair of application and surface slugs. A collapsed state, a different theme, another screenshot or a newer application version adds evidence to the same card. The same mechanism in two applications produces two observations that can link to one family. Individual buttons qualify as evidence about their host. A family is counted separately from its observations.

| Coverage measure | Wave 1 |
| --- | --- |
| Research cards | **12** scoped cards. Four Code-OSS surfaces, four Storytold application surfaces, four surfaces from the master catalog. |
| Applications sampled | **9**. Code-OSS plus four Storytold and four catalog applications. |
| Working capacity | **3** researchers, one active claim per slot. A fourth contributor curates comparisons and reviews returns. |
| Wider inventory | The reference document lists **39** apps across six architectures. The pinned Craft Launcher table lists **17** Storytold-hosted products and three independently hosted community products. With ArtCraft Studio, the initial Storytold source list contains **18** apps. Code-OSS has **10** named workbench Parts at the pinned revision. |

The manifest freezes this wave's denominator. New discoveries go to a subsequent wave. Reuse the original key when a request concerns another state of the same container. Past imported evidence, including the Perfetto documentation study, remains available for comparison. Each new record says what was verified in source, in official documentation, or in a running app. [Wave 1 manifest](pool.json) · [Master reference document](https://docs.google.com/document/d/18sCXFEhfdviPyPFlL_eRiiIkV3xZF9f1dOPz_JKSV8E/edit?usp=drivesdk) · [Repository copy of the catalog](https://github.com/duongtu-codex/Gui3-UIUX-Conventions/blob/8c95ff6b4e8749100c4c4171045773ff33d52bde/ideas/refs/00.-gui3-ui-ux-reference-apps-master-catalog-refs-apps-convention.md) · [Code-OSS source inventory](https://github.com/duongtu-codex/Gui3-UIUX-Conventions/blob/8c95ff6b4e8749100c4c4171045773ff33d52bde/source-kits/gui3-iteration-0016-start-kit-41873fda/codeoss-source-index.json) · [Storytold](https://github.com/storytold)

## Four assignments

| Slot | Independent start | Delivery | Records |
| --- | --- | --- | --- |
| 01 · Curator | Trace a concrete container through the pinned Code-OSS Parts declaration. Audit existing references for aliases and prior observations. | Contribute a worked description and source excerpt, maintain the family index, verify evidence and count the accepted cards. | [Prompt](prompts/01.md) · [Output](outputs/01.md) |
| 02 · Researcher | Open the board and claim a Ready card. The primary sidebar is a suggested first choice. | File a sourced, state-specific card under the claimed evidence directory, then pull another Ready card. | [Prompt](prompts/02.md) · [Output](outputs/02.md) |
| 03 · Researcher | Open the same board. The PhotoCraft layers dock is a suggested first choice. | File a sourced card with a snippet or screenshot and explain the relevant interaction. | [Prompt](prompts/03.md) · [Output](outputs/03.md) |
| 04 · Researcher | Open the same board. The Perfetto selection drawer is a suggested first choice. | File a sourced card, comparing prior documentation with any new runtime evidence. | [Prompt](prompts/04.md) · [Output](outputs/04.md) |

The starting suggestions spread the first three claims. Any researcher can pull any Ready card. The fixed write sets are in the prompts. Winning a claim grants that worker the single evidence directory named on the card. Slot 01 owns the shared family index. The coordinator owns Git publication, queue administration, the planning skill, its templates, the claim tool and its tests. A shared GitHub login still requires a different session ID for each worker.

## From claim to evidence

1. Open the [live board](https://github.com/duongtu-codex/Gui3-UIUX-Conventions/blob/queue/0023-containers/control/iterations/0023/board.md). The research milestone has one Issue per card. A separate coordination milestone holds the four slot Issues and the planning PR. The board records the state, slot and session. Each Issue carries the source, boundary and expected evidence.
2. Claim a Ready card before working. The claim command updates one board file using its current GitHub blob SHA. If another worker wins, read the new board and pick a different card. A submission goes to Review with a work PR. Only the curator or coordinator accepts a merged record. Return an interrupted card through the same command so another session can take it.
3. File the description and the evidence at the manifest's exact directory under `ideas/refs/apps/`. Record the app build or source revision, host and child content, trigger, state changes, and evidence location. Name unmeasured behavior. For a code excerpt, include its upstream file, symbol, line range and license attribution. For a screenshot, identify the build, view and state. A researcher can provide either form.
4. A completed return names the published PR or remote revision, the numbered output, and the result of each required acceptance check. A partial return stays pending or blocked and names its next owner. Review the actual diff and open the evidence at the merged SHA. Record accepted cards over 12 separately from active work, reviewed families and the 39-app source inventory.

## Publication and closeout

The planning PR starts from [main at `8c95ff6`](https://github.com/duongtu-codex/Gui3-UIUX-Conventions/commit/8c95ff6b4e8749100c4c4171045773ff33d52bde). Its merge SHA pins the plan and all four assignments. The coordinator first publishes and tests the queue and the revised control instructions, creates the two milestones and validates a two-session claim race. Researchers can then use their own sessions to work the pool. The catalog supplies the app convention for evidence; the curator links accepted records rather than having three people edit the master document simultaneously.

The coordinator verifies the numbered records, four repository checks, main push sync and Zilliz checkpoint. At closeout, preserve the final board totals and the evidence PRs on main. Iteration 0022's tracking and Zilliz returns are being collected through their original Issues, independently of this research pool. [0022 tracking return](https://github.com/duongtu-codex/Gui3-UIUX-Conventions/issues/24) · [0022 Zilliz return](https://github.com/duongtu-codex/Gui3-UIUX-Conventions/issues/26)

## Dispatch board

[Agent 01 · Curator](https://github.com/duongtu-codex/Gui3-UIUX-Conventions/issues/32) · [Agent 02 · Code-OSS first](https://github.com/duongtu-codex/Gui3-UIUX-Conventions/issues/33) · [Agent 03 · PhotoCraft first](https://github.com/duongtu-codex/Gui3-UIUX-Conventions/issues/34) · [Agent 04 · Perfetto first](https://github.com/duongtu-codex/Gui3-UIUX-Conventions/issues/35)

The coordination milestone contains the assignments and the setup PRs. The research milestone contains the twelve app/surface Issues, #36–47. A second setup pass recovered the same four slot IDs, twelve card IDs and two milestones. The slot Issues link the runnable checkout. [Coordination milestone](https://github.com/duongtu-codex/Gui3-UIUX-Conventions/milestone/3) · [Research milestone](https://github.com/duongtu-codex/Gui3-UIUX-Conventions/milestone/4) · [UI container index](../../../ideas/refs/container-families.md)

The coordinator tested two simultaneous claims for the Code-OSS primary sidebar using the same GitHub account. Slot 02 acquired it with exit 0. Slot 03 received the current owner's slot and exit 1. Retrying the winning request reused its receipt. Releasing the test card restored 12 Ready, 0 Doing, 0 Review and 0 Accepted. Reinitializing with the original pin and Issue map preserved that board revision. [Winning claim](https://github.com/duongtu-codex/Gui3-UIUX-Conventions/commit/b51f976ceddc28d710034e4422c7aae2dce5b2b9) · [Board after release](https://github.com/duongtu-codex/Gui3-UIUX-Conventions/blob/8e225ac9012b590fa61dbb33dde105d4756ac9a9/control/iterations/0023/board.md)

## GitHub Project and agent reports

The coordinator maintains the private GUI3 Work Tracking Project. Its Wave 1 board contains the twelve existing research Issues. Separate views show agent assignments, work PRs and the Issues in each milestone. A researcher takes ownership through the claim command, then records progress on the card Issue. The curator accepts merged evidence through the queue. The coordinator publishes cross-agent reports under the Project’s status updates with a link to the board revision counted. [Wave 1 board](https://github.com/users/duongtu-codex/projects/3/views/1) · [Agent assignments](https://github.com/users/duongtu-codex/projects/3/views/2) · [Pull request reviews](https://github.com/users/duongtu-codex/projects/3/views/3) · [Milestones](https://github.com/users/duongtu-codex/projects/3/views/4)
