# Iteration 0010 | Executor 02 repair request

Status HOLD on the first combined freeze. Executor 04 did not modify either contributor patch.

## Layers Touched:

Combined staging commit 4f47d3a7872230fdb55c1ffc29e5dae421fce48a, tree 055674e6df9c4d505fac27b584cdbc6ad3526d5a. Finding F1 affects tools/consistency/check-guidelines.mjs:200–203 and tools/consistency/guideline-references.mjs. The exercised package guide is packages/gui3-containers/AGENTS.md. Scope stays inside Executor 02's tooling and test ownership.

## Registry Items Reused / Added:

The valid link control uses packages/gui3-containers/src/NestedActivityBar.tsx. Added registry entries: None.

## Verification Proof:

Revision 4f47d3a7872230fdb55c1ffc29e5dae421fce48a. From the root of a disposable checkout, append per case then run node tools/consistency/check-guidelines.mjs. Restore the guide between cases.

| Added package-guide content | Expected exit | Actual exit |
|---|---:|---:|
| Inspect [the recipe](src/NestedActivityBar.tsx). | 0 | 0 |
| Run the script named npm run test. The test command in the actual test was backticked. | 0 | 0 |
| Inspect [the missing recipe](src/DoesNotExist-0010.tsx). | 1 with [path] | 0 |
| Run the script named npm run verify:nonexistent-0010. The command in the actual test was backticked. | 1 with [command] | 0 |

Observation: both invalid package references are silently accepted, although the same positive/negative mechanisms already operate on central policy docs. The combined log ships in evidence/package-playbook-negative-control.log in the frozen review kit.

## Overrides / Gaps / Follow-ups:

- Executor 02: Include discovered in-scope package playbooks in reference validation. Resolve Markdown paths relative to the package guide. Resolve bare npm/pnpm scripts in the nearest applicable package manifest with the intended root fallback, preserving explicit prefix and -C handling. Exercise each failing case and passing control on the combined handbook inputs. Do not disable reference checking or broaden exclusions.
- Executor 02: Return a distinct supplemental format patch and handoff with exact parent, revision/tree, SHA-256, commands and exits. Use the reviewed integration commit above as the parent, or coordinate a clean replacement of your seed-based patch with the planner. File in [Executor 02's output folder](https://drive.google.com/drive/folders/12xfojBl2s8wNvoFbRfyLbANRXf1kFGhk).
- Executor 04: Verify the owner-supplied repair, rerun the gates and freeze a new kit. Executor 03 must independently match that new SHA-256. No product or Atlas pin changes.
- Scope or policy decision: None. Active override added: None.
