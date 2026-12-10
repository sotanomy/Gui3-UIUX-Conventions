# React reference mapping for GUI3 Iteration 0010

Use this comparison with GUI3 seed `023b086b73915784f7160205d923cc9ef05447c9`. The upstream starter is `react-consistency-starter-kit.zip`, 26,464 bytes, SHA-256 `7fb6a6ac6277b187d44dc07d18a47ecac3317150ac52ffdbc2cae84df1427b22`. The bundled copy preserves those bytes. The master map, the delivery process and the architecture atlas are separate Google Docs.

[Reference folder](https://drive.google.com/drive/folders/1zW6VrCoqtl6IlP9MZIIHjgwge-uXkN-A) · [Master map](https://docs.google.com/document/d/1BcOLS8CRf7HJILVgeks7JHbKDDev809AIGBXzJTaRqg/edit?usp=drivesdk) · [Six delivery phases](https://docs.google.com/document/d/1aEsfCouKDkaHEaaXWAYncI-CZZ-pc_S16BaSQ8Mti80/edit?usp=drivesdk) · [Architecture atlas](https://docs.google.com/document/d/18nWsfGWDe8k_HKyd08Bdqd-P5sgS0CAerUJPv9sPBrQ/edit?usp=drivesdk) · [Original starter](https://drive.google.com/file/d/1KSsDOLbchM8bV62IF4KnwfFDr_Q1mlEr/view?usp=drivesdk) · [Current GUI3 plan](https://docs.google.com/document/d/1yDNCoA7x-JSY8MxFrWMdIQFipPUSjHd-5Dxu2J-LrVk/edit)

## How to read the map

The coordinating planner used the external guideline to file Phase 0. All four numbered prompts are executor assignments. Use this table to find the GUI3 owner for each reference rule. The reference has 28 IDs, GUI3 has 18, and 17 labels appear in both. Eleven appear only in the reference and OUT-05 appears only in GUI3. “Covered” means the intent already has an owner. “Adapted” directs the executor to the GUI3 equivalent. “Proposed” routes a policy choice to the coordinating planner. The scoped assignments use the existing 0010 seed.

| Reference ID | Reference subject | GUI3 route | Disposition | What to verify |
|---|---|---|---|---|
| SAFE-01 | Confidential data | SAFE-01 | Covered | The constitution owns this invariant. Secret scanning needs its own evidence. |
| SAFE-02 | Tracked suppressions | SAFE-02 | Adapted | The affected-change checker recognizes supported directives. A reviewer confirms the tracked approval. |
| UI-01 | Semantic styling values | UI-01 | Adapted | Use the GUI3 token manifest and its token or geometry owner for source literals. |
| UI-02 | Feature use of semantic aliases | UI-01 | Adapted | GUI3 UI-02 concerns theme scope and narrow-layout evidence. |
| UI-03 | Theme and contrast parity | UI-02 | Adapted | Record the affected theme, fixture and measured accessibility result. A universal parity gate needs evidence. |
| UI-04 | Reduced-motion behavior | UI-02 | Proposed | Inspect the owning motion tokens and the changed interaction before proposing a shared check. |
| UI-05 | Tokens on canvas or WebGL | UI-01 | Adapted | Locate the actual token API for the rendering surface. The sample hook is external. |
| COMP-01 | Public interactive controls | COMP-01 | Adapted | Resolve the GUI3 export and identify the package or native host that owns raw markup. |
| COMP-02 | Deprecated components | COMP-02 | Covered | Use the owning component’s declared replacement and check existing consumers. |
| COMP-03 | Compound components and explicit slots | COMP-03 | Adapted | GUI3 defines parent-owned slot allocation and keyboard behavior. Its rule has no two-variation threshold. |
| COMP-04 | Polymorphic trigger forwarding | COMP-03 / MECH-03 | Proposed | Verify focus return and event/ref forwarding in the relevant wrapper. A universal asChild API needs a decision. |
| COMP-05 | Render purity and React Compiler | COMP-01 | Proposed | Route compiler or lint adoption to the owning package with a failing fixture. |
| COMP-06 | Lifecycle tags and portable stories | COMP-02 / COMP-03 | Proposed | Compare existing deprecation metadata and consumer fixtures before proposing a lifecycle or stories standard. |
| MECH-01 | Five asynchronous outcomes | MECH-01 | Covered | Exercise loading, empty, recoverable error, stale and populated when the changed view owns async data. |
| MECH-02 | Mechanism-owned data and commands | MECH-02 | Adapted | Resolve the actual host adapter, callback or SDK declared in GUI3. |
| MECH-03 | Ownership of server state | MECH-02 | Adapted | GUI3 MECH-03 governs command targets and focus. The suggested query SDK has a different owner. |
| MECH-04 | URL-backed shareable state | MECH-02 | Proposed | The host decides how a desktop workbench serializes view state. Verify a real consumer first. |
| MECH-05 | Five-state feedback components | MECH-01 / COMP-01 | Adapted | Reuse the five-state rule and find the actual feedback controls in the component registry. |
| MECH-06 | Declared commands and shortcuts | MECH-02 / MECH-03 | Adapted | Record bridge or native contribution scope. Use the real host fixture for shortcut behavior. |
| ARCH-01 | Directed dependency layers | ARCH-01 | Covered | Manifest edges have an executable gate. Source imports and undeclared coupling also require review. |
| ARCH-02 | Public imports | ARCH-02 | Adapted | The GUI3 export map can authorize public subpaths. Check the package contract. |
| ARCH-03 | Host composition across features | ARCH-01 | Adapted | GUI3 ARCH-03 identifies authoritative source and retained compatibility or release fixtures. |
| ARCH-04 | Promoting shared code after three uses | Constitution §2 / ARCH-01 | Adapted | Reuse the root tradeoff and evaluate the actual package direction. |
| ARCH-05 | Explicit named exports | ARCH-02 | Proposed | Review the public export map. A blanket barrel-syntax check requires a GUI3 decision. |
| OUT-01 | External and IPC validation | OUT-01 | Adapted | The seed documents the missing repo-wide Zod schema. Record the blocking wire owner for a new boundary. |
| OUT-02 | Error envelope and retry semantics | OUT-01 | Adapted | GUI3 OUT-02 owns the delivery report. |
| OUT-03 | Types derived from schemas | OUT-01 | Proposed | Evaluate with the wire-schema owner. GUI3 OUT-03 governs rule authorship. |
| OUT-04 | Changesets and PR handoff | OUT-02 / OUT-05 | Adapted | GUI3 OUT-02 owns handoff evidence and OUT-05 routes contributions. GUI3 OUT-04 owns generated registries. Changesets remain a proposal. |

## Required delivery order for Iteration 0010

The [six-phase delivery playbook](https://docs.google.com/document/d/1aEsfCouKDkaHEaaXWAYncI-CZZ-pc_S16BaSQ8Mti80/edit) supplies the checks. The [Control plan](https://docs.google.com/document/d/1yDNCoA7x-JSY8MxFrWMdIQFipPUSjHd-5Dxu2J-LrVk/edit) fixes the owners, inputs and acceptance conditions.

| Phase | Owner | Action | Handoff |
|---|---|---|---|
| 0 · Intake | [Coordinating planner](https://docs.google.com/document/d/1_CPl_lktUPI9K5zuIdQRz5s5ONK9Uj8X1jSAjTZYVAM/edit), outside the four slots | Verify the seed, rule and registry owners, scope, dependencies and controls. | Completed [Phase 0 blueprint](phase-0-blueprint.md) and four executable prompts. |
| 1 · Edit batch | 01 and 02, both under the [Builder contract](https://docs.google.com/document/d/1n3izbDHelYjv6Fou19uyMzOa95PVybaVnxiyAbSavAo/edit) | 01 changes the handbook and routing. 02 builds the gates, fixtures and CI. Each has a disjoint write scope. | Named changes, independent patches and passing/failing observations. |
| 2 · Local commit and push | 01 and 02 implement. 04 integrates. | 01 checks its routes. 02 exercises staged hooks and registry generation. 04 applies both patches to the same seed and rebuilds the compact review kit from the combined tree. | 0010-01-rule-ownership.md, 0010-02-tooling-handoff.md, then 0010-04-frozen-input.md with commit/tree, both patch hashes and kit digest. |
| 3 · PR and handoff | 03 under the [Reviewer contract](https://docs.google.com/document/d/193qh_tfAw3YBYaBba45obBQc1UM8y1UqdGzK_vFffzA/edit) | Reproduce ownership, override, registry and handoff checks independently in a clean extraction. Run negative controls outside delivered source. | Static evidence and observed failures keyed to the combined freeze. |
| 4 · Browser | 03 | Verify the vertical group rail, horizontal child selection, chooser focus return, separate five-state async fixture, accessibility and visual behavior in Chromium. | 0010-03-matrix.json and 0010-03-verdict.md for the exact combined freeze. |
| 5 · Queue and audit | 04 under the [Auditor contract](https://docs.google.com/document/d/1ImuXaC5Jl0UUXAp1LEKV0rfYkx4ED99fgKTdnNnTQlM/edit) for debt checks | Check the reviewed digest and exact merge stack, compare override/suppression and dependency or export debt, then record the applicable filing. | 0010-04-integration-receipt.md returned to the coordinating planner with the evidence and outcome. |

Source defects go back to 01 for handbook changes or 02 for tooling. Packaging defects go to 04. A changed combined candidate requires a new freeze and 03 verdict. A required check with missing evidence stays open.

### Command ownership

At the seed, `npm run consistency:check`, `npm run consistency:generate`, `npm run consistency:test`, `npm run consistency:affected` and `npm run verify:all` exist. Executor 02 delivers `verify:fast`, `registry:build`, `registry:check`, `verify:handoff`, `verify:ui` and `verify:ci` or binds them to equivalent in-repo implementations. The tooling handoff records invocation and prerequisites. 04 packages these with both contributions, then 03 runs the candidate checks independently. The reference’s L0–L5 labels indicate maturity. Phases 0–5 describe delivery order.

## Starter smoke checks

On Linux with Node 24.22.3, `node --check scripts/verify-guidelines.ts` and `node --check scripts/generate-registry.ts` exited 1 on the original ZIP bytes. Glob strings inside their opening block comments contain a comment terminator. `node --check scripts/verify-pr-handoff.ts` exited 0. With PR_BODY unset, the handoff script reported a local skip and exited 0. It exited 1 for a single heading and 0 for the four required headings with empty bodies. These results describe the starter snapshot. Agent 03 records the independent GUI3 verdict against 04’s freeze.

For Opus seed preflight, use the [1.34 MB GUI3 Review Kit](https://drive.google.com/file/d/1nvEFgKYYdGImG8DiWvJ9OLGZZc2sH39i/view). Run `node verify-candidate.mjs` from the extracted kit. For the independent verdict, use the frozen candidate's small kit and digest from 04.
