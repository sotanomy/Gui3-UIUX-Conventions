# Executor 01 | Package scenarios and coverage

GUI3 Iteration 0011 · Gemini Carbon A · Builder

Give every selected r5 package a real acceptance case. Start by running `npm run packages` and reconciling its rows with the release manifest. Own `conformance/scenarios/`, including `cases.json`, the React/TypeScript fixtures and Playwright scenario files.

File work in [your 01 output folder](https://drive.google.com/drive/folders/1RAm37iEr6jo4HgU9ppGAbfezLc2Usy2R). The [planner’s blueprint](https://docs.google.com/document/d/1oXSf9CHWB-X4XImhfvRzpH9D1DHuKNFbARH6coU_cJk/edit) names all four writers and explains which handoffs unlock the next step. Use the [v7 development router](https://docs.google.com/document/d/1NVF5VtJ6WIXInSWaYUb7HXedQMyip4MaxQlMG3O0ZPA/edit) and [six-phase playbook](https://docs.google.com/document/d/1aEsfCouKDkaHEaaXWAYncI-CZZ-pc_S16BaSQ8Mti80/edit) for role and phase guidance. Follow the [Builder contract](https://docs.google.com/document/d/1n3izbDHelYjv6Fou19uyMzOa95PVybaVnxiyAbSavAo/edit) and the [released UI development standard](https://docs.google.com/document/d/15W0xZJAdKRI3ohNMtbQ9pHqaV8rgDQzNDCRajaBQw18/edit).

## Starting revision

Verify the [r5 Git bundle](https://drive.google.com/file/d/1s5FyED4fxDISB662z1lupTVjZjY_buLT/view) against SHA-256 `e7461b1b288b17b6f9ca171fa715b7a1de8dade3a0a621f80a0253f165b72d32`. Clone it, check out `release/repo-2026-12-01-r5`, and verify commit `6db2fa4720dd21761ae8a3631e52c732efa4282a` and tree `a388390d65d9bb4f3720c91554321b701d8497e8`. Open the root `AGENTS.md`, the package instructions and `config/package-catalog.json`. The [working suite](https://drive.google.com/file/d/1hLHr2B9NfN-hxf_i_Idy_Cn2TouemEJG/view) contains the shipped tarballs, versioned Atlases and compatibility consumer. The [Developer Starter](https://drive.google.com/file/d/188M3MYAHEZDToMuaWy_BWyD3KnjAaDPo/view) contains the offline React, lint and QA example.

Use released r5 for both owner branches. The [0010 F2 receipt](https://docs.google.com/document/d/1L85bnbVgQtNZr0nfg9aU3NaasaiptpmC/edit) records a Dev HOLD. Its candidate-only constitution, generated catalogs and commands have their own owner and review.

## Coverage contract with 02

Record all 13 selected npm identities with their packed version and tarball SHA-256. Link each dedicated offline Atlas, its digest and the release ZIP member. List the N07 alpha.3 compatibility profile, held N12 and additional Dev candidates in separate populations. Count the ECharts bridge as its own npm identity. Treat icon/design references as inputs to a real consumer. Reconcile against the [Distribution register](https://docs.google.com/spreadsheets/d/1fM5CPKj8jwRKdtARl5l3klpbaRROQDuKHz3SMEyr95I/edit#gid=480263902) and [Dev index](https://docs.google.com/document/d/18cgn64caboUb2zu8BYadJYjww93FGFXfhaoQtLCZZSU/edit).

For each case supply `id`, `packages` (name, version and host), `gate`, `surface`, `entry`, `actions`, `expected`, `profiles` and `owner`. Cite the source for each expectation and any inapplicable gate. Send the case list to 02 early. Keep stable IDs through the owner handoff.

## Minimum user actions

**Standards and Tokens.** Measure the compact tree row, interactive table row, field and toolbar at 100% zoom against [the geometry contract](https://drive.google.com/file/d/14oxtaP9GeAmGQ46I54uAhoBhUbtu6W98/view). Switch theme and density while an item is selected. Assert focus visibility, selection and overflow. Use `320, 360, 520` CSS px of allocated pane and a desktop profile. Exercise the documented 530/735 px toolbar transitions where applicable.

**Lint, UX Core and Primitives.** Run good and faulty TSX/CSS through the packed lint rules. In a consumer, activate record ID 0 by keyboard, confirm one invocation, check the disabled action and its accessible name.

**Containers, Tree and Forms.** On standalone alpha.5, choose Workspace → Search → Analysis → Workspace. Search must be selected again. Open the view chooser, dismiss with Escape and check the exact focused opener. In the shared alpha.3 host select record 0, edit a draft, submit an invalid collapsed field, and check expansion, focus and draft identity. Exercise collapse over a focused tree descendant separately. [Standalone Container Atlas](https://drive.google.com/file/d/1ffl4xGcirfHiM_VT92jx1BW-hu0cKErB/view)

**Table, Charts and ECharts bridge.** Open chart detail from table row 0 by keyboard. Read an accessible value, close with Escape and assert focus returns to the same trigger. Identify the renderer, data and bridge. Give scoped SVG and any separately declared Canvas operation distinct results.

**Atlas Framework and QA.** In the packed example switch preview → source → preview. With the released QA harness show a passing fixture, a deliberately unnamed control and a deliberate pixel change. Restore the fixture and capture the passing counterparts.

Cover loading, empty, error, retry, stale data during refresh and populated ID 0 on async surfaces. Distribute light, dark and both high-contrast profiles across named cases. Use built offline Atlases first. Add a small deterministic Storybook story only for a state the Atlas cannot reach, importing the same packed component. 02 owns its tooling and lock. Retain a packed-host case for cross-package behavior.

## Handoff to 02 and 04

File `0011-01-scenarios.patch`, `0011-01.bundle`, `cases.json` and `0011-01-handoff.md`. Supply patch bytes/SHA-256, parent/commit/tree, changed paths, package counts and a failing/restored scenario with its replay. Send links to [02](https://docs.google.com/document/d/1ZRE8kFfuK_L1QmO3XNG_2DL6m751tHAbu7Xa7mzPeR8/edit) and [04](https://docs.google.com/document/d/1udM2P4WVYddGYWzobcXyjnHG3qzgmgEWrd_abV5d74c/edit). Use the four literal handoff headings `Layers Touched:`, `Registry Items Reused / Added:`, `Verification Proof:` and `Overrides / Gaps / Follow-ups:`. For each proof give the revision, exact command, literal exit code (for example `exit 1`), expected and observed result, and log. For each gap give the owner and exact replay.

