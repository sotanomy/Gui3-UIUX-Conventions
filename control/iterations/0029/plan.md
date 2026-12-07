# Iteration 0029 · Iteration 0018 orchestrated wave · four-host onboarding and component cones

Four agent hosts are onboarded with the same role files, and the unfinished Iteration 0018 component work is dispatched to them as three disjoint cones. A reviewer can run each cone's tests offline. Once the cones land, the Atlas opens any of the 16 components and 50 states from `#component=<id>&state=<id>`, and a two-engine replay confirms the routes, themes and focus behavior.

## Starting point

Planned from `main` at `d436cd993b93df8c5ffd2c129410d8165bbd7369`. Iteration 0018 planned 16 components and 50 states, 8 in the VS Code workbench and 8 in the ArtCraft and engineering views. Its fixtures and independent QA were never delivered and its history still reads pending. [0018 plan](../gui3-execution-plan-iteration-0018-build-the-component-atlas-from-paired-latest-stand.md) · [0018 executor prompts](../0018/GUI3-Iteration-0018-Four-Executor-Prompts.md)

The slots use the existing `packages/gui3-atlas-framework` package, which has no package `AGENTS.md`. Its published file list covers `dist`, `src`, `registry` and the casebook, so a new `component-atlas/` directory beside them is not shipped and Latest Atlas Framework stays at 0.1.0-alpha.1. Primitives, Containers, Tree, Forms, Table and Charts are read-only inputs. No slot edits `config/package-catalog.json`. Earlier plans 0019–0028 own no path under `component-atlas/`, `.claude/`, `.codex/`, `agents/` or `.github/agents/`.

The github-multiagent plugin is a sibling checkout at `../github-multiagent-plugin`. Slot 01 needs its v0.9.0 profile `gui3-uiux-monorepo`. [Master Project #4](https://github.com/users/duongtu-codex/projects/4/views/1)

## Assignments

| Slot and host | First input and action | Deliverable | Records |
| --- | --- | --- | --- |
| 01 · `claude-code#alpha` · `gui3-workbench-builder` (onboarding) | The plugin checkout. Run `setup-hosts --apply` with the profile, then `--check`. Ready at dispatch. | Role files for four hosts, each bound to Project #4, with no drift. | [Prompt](prompts/01.md) · [Output](outputs/01.md) |
| 02 · `codex#beta` · `gui3-workbench-builder` | The 0018 Workbench prompt and the Primitives and Containers exports. Ready at dispatch. | Eight workbench components and their 26 states as fixtures with `node:test` tests. | [Prompt](prompts/02.md) · [Output](outputs/02.md) |
| 03 · `antigravity#gamma` · `gov-cov-001-steward` | The 0018 Engineering prompt and the Tree, Forms, Table and Charts exports. Ready at dispatch. | Eight engineering components and their 24 states, each rule with a passing fixture and a deliberate-fault test. | [Prompt](prompts/03.md) · [Output](outputs/03.md) |
| 04 · `copilot#delta` · `gui3-atlas-integrator` and `gui3-visual-browser-qa` | Open the routing contract in this plan. Build and test the router on a stub registry. Ready at dispatch. | Stable component and state routing, then a read-only browser verdict on slots 02 and 03. | [Prompt](prompts/04.md) · [Output](outputs/04.md) |

Slots 01, 02 and 03 start together and own disjoint paths. Slot 04 starts the router and its stub checks at dispatch. Its real-fixture checks are queued until slots 02 and 03 have each merged and been accepted.

**Record shape.** Slots 02 and 03 each export `records` from `records.mjs` in their cone. Each record has `id`, `title`, `package`, `exportName`, `region`, `tsx` and `states`. Each state has `id`, `selector`, `action`, `expected`, `focusBefore` and `focusAfter`. Entity ids are numbers or strings and are compared with `===`, so `0` is valid. Slot 04 reads these files and does not write them.

## Hosts and dispatch

Each host receives its dispatch bundle from the orchestrate command below. It stamps the host with a lease `<host>#<squad>|ttl=<UTC+20m>`. Renew or re-run it when the lease lapses.

```sh
python3 ../github-multiagent-plugin/plugins/github-multiagent/skills/github-projects/scripts/gh-multiagent.py orchestrate ../github-multiagent-plugin/plans/gui3-iteration-0018-orchestrated.plan.json --repo duongtu-codex/Gui3-UIUX-Conventions --profile gui3-uiux-monorepo --project 4
```

The `--profile` option, the `orchestrate` command and the plan file ship in github-multiagent 0.9.0. [Plugin PR #163](https://github.com/duongtu-codex/github-multiagent-plugin/pull/163) delivers them at commit `179fae8f34f7a8e04496757752d0de1149cd14c1`. A host whose plugin checkout lacks them records Blocked in its output.

## Publish and verify

Publish the planning PR with this plan alone first, then the prompts, pending outputs and the index row. Run the record check before opening it, merge it, and verify the folder at the merge SHA before dispatch.

```sh
python3 -m unittest discover -s tests -p test_iteration_records.py
```

The lead is the planner and Git writer for slot 01 in this checkout. Slots 02 to 04 each deliver through a slot PR against `main` and file their numbered output in it. Merge in order 02 and 03 (either first), then 04. Slot 04 re-runs the real-fixture checks after both merges. The coordinator then runs `npm run check` and `npm test` on the integrated `main` and links the PRs here.

The request covers planning and slot 01. No slot is complete until its output links a pushed implementation at a full Git SHA with a receipt for each check.

## Results

The lead session ran all four slots, because no other host was running. It was the only Git writer, and the slots merged in plan order:

| Slot | Work PR | Output |
| --- | --- | --- |
| 01 | [#155](https://github.com/duongtu-codex/Gui3-UIUX-Conventions/pull/155) | [Complete](outputs/01.md) |
| 02 | [#156](https://github.com/duongtu-codex/Gui3-UIUX-Conventions/pull/156) | [Complete](outputs/02.md) |
| 03 | [#157](https://github.com/duongtu-codex/Gui3-UIUX-Conventions/pull/157) | [Complete](outputs/03.md) |
| 04 | [#158](https://github.com/duongtu-codex/Gui3-UIUX-Conventions/pull/158) | [Blocked](outputs/04.md) |

Slot 04 is blocked on three inputs this environment lacks: the Playwright Firefox build, `axe-core`, and a React build of the packages that can mount offline. Its Chromium results are on `main`.

The coordinator checked the integrated `main` at [`849c65c32e6f01685731c05f5d026d848af6924f`](https://github.com/duongtu-codex/Gui3-UIUX-Conventions/commit/849c65c32e6f01685731c05f5d026d848af6924f) with Node.js v24.22.3 and npm 11.19.1, offline:

- `npm run check`: exit 0.
- `npm test`: 12/12.
- `node --test packages/gui3-atlas-framework/component-atlas/*/*.test.mjs`: 112/112.
- `uv run --with pymilvus --with google-genai python3 -m unittest discover -s tests`: 243 tests OK.
