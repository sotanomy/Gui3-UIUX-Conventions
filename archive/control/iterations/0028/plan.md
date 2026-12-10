# Iteration 0028 · Publish GUI3 Containers 0.1.0 and UI Container Atlas 0.9.0

A user opening GitHub Releases can download the installable `@gui3/containers@0.1.0`, run the capture workbench and Activity Bar offline, explore UI Container Atlas 0.9.0, and rebuild the delivery from source. The publication target is the non-draft, non-prerelease GitHub tag `release/containers-v0.1.0`. [Release specification and asset list](../../../plans/container-consistency/release-0.1.0.md) · [Dispatch manifest](../../../plans/container-consistency/release-0.1.0.json)

## Starting point

Iteration 0027 delivered the disclosure contract, runtime behavior, Atlas template and independent browser replay through PRs #134–137. Its four Issues are accepted. Its rebuilt artifacts still report the previous version numbers. When this iteration was planned, the GitHub Releases page showed the December 1 r5 edition published December 3 and the earlier Drive import prerelease. The release worker starts from integrated `main` at `3f762b8c8c793891799d3e6cfac72ab32ef689d7` plus the merged planning records. [0027 replay](../../../dev/gui3-containers/expandable-sections-replay.md) · [r5 downloads](https://github.com/duongtu-codex/Gui3-UIUX-Conventions/releases/tag/release/repo-2026-12-01-r5)

## Assignments

| Slot | First input and action | Deliverable | Records |
| --- | --- | --- | --- |
| 01 · Runtime and consumers | Start with N07 alpha.5 and the accepted capture workbench. Pack the root export and install it in a clean consumer. | Containers 0.1.0, coherent registry and consumer locks, offline workbench and nested Activity Bar. Identify the active source separately from the r5 and shared alpha.3 pins. | [Prompt](prompts/01.md) · [Output](outputs/01.md) |
| 02 · Design Atlas | Start from Atlas 0.8.1 and its Capture Properties route. Exercise the three download producers at the new version. | Atlas 0.9.0 standalone HTML, offline HTML collection and editable source kit with correct versioned links. | [Prompt](prompts/02.md) · [Output](outputs/02.md) |
| 03 · Distribution and integrity | Start from the fixed asset list. Rehearse assembly and verification using a small local Git repository and fixture payloads. | Repeatable component packaging, exact asset-set checks, source and bundle provenance, and external SHA-256 verification. | [Prompt](prompts/03.md) · [Output](outputs/03.md) |
| 04 · Release verification | After all three accepted merges, rebuild from one clean integrated revision and test the eight deliverables. | Evidence for the new versions, a scoped Control decision and release notes. The accepted release task enables final publication. | [Prompt](prompts/04.md) · [Output](outputs/04.md) |

Slots 01, 02 and 03 can start together. Their prompts reserve disjoint paths. Slot 04 consumes all three accepted outputs. The coordinator owns this plan, its dispatch and the release handoff. Each executor claims through Project 3, works on a scoped PR, files the numbered output, and returns its tested commit to its Issue for independent review. [GUI3 Work Tracking](https://github.com/users/duongtu-codex/projects/3)

## Publish and verify

Publish the planning PR from `plan/0028-containers-0.1.0`. Dispatch `container-release-0028` from its merge SHA and link each Issue to its plan, prompt and initial output there. Use the `ep` skill and bundled CLI from the specified plugin. [Skill source](https://github.com/duongtu-codex/github-multiagent-plugin/blob/2aaa86c681cf067678ccf5cb2b06edf9673f15d1/plugins/github-multiagent/skills/ep/SKILL.md)

Once the four Issues and their reviewed PRs are accepted, the release-capable worker continues through `/ep` to `publish-release`. Build the eight named files from the checked default-branch commit containing the four merges and pass every file to the publisher. Download all eight back from the published Release, check the digests, install the downloaded package and open the downloaded offline interfaces. Post the GitHub Release URL, full tag commit, receipt and replay result on the release Issue and milestone. This final receipt is the completion condition for the product release.

## Follow-up

After publication, a named follow-up runs the release tooling suite in Repository checks and makes its fixtures work with npm 12. [Release tooling in CI](release-tooling-ci/plan.md)
