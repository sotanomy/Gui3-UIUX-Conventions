# GUI3 consistency tooling · Iteration 0010

## Review from this ZIP

Extract the complete kit into a short local path. Open a terminal in its folder and run the following command. A clean run needs Git 2.31+, Python 3.9+, Node.js 22.13+ and npm. This tooling review runs offline from the files included here.

```sh
node verify-candidate.mjs
```

The launcher verifies 272 committed source files against their SHA-256 receipts, confirms that all 40 changed paths are included, then runs the same repository gate using that change list. This subset includes the original rule owners, package manifests, registry sources, checkers and regression fixtures. The final line on success reads “All applicable consistency gates passed.”

For the complete tree, extract GUI3-Consistency-0010-Source.zip to a sibling folder named source. The following command verifies all 2,139 source files before running the same gate.

```sh
node verify-candidate.mjs ../source
```

## Review a change

First run the launcher against the untouched kit. To try breaking a rule, copy focused-source to a temporary folder. Run the relevant checker in that copy. For example, add a second definition of [UI-01] to .agent/rules/COMPONENTS.md and run `npm run consistency:check`. The diagnostic names the duplicate and its owner. See evidence/fault-injection.json for the coordinator's observed outcomes. Reviewers record their own results on the frozen revision.

For an actual source change, use the complete source or a checkout, including the relevant package dependencies. Run `npm run package -- @gui3/containers setup` for the recorded inputs to a container build. Native Code-OSS behavior and manually assessed semantic conflicts need their own evidence.

## Existing r5 Git repository

The small bundle advances an existing r5 clone to the exact candidate commit. Use a new branch name if the branch already exists.

```sh
git fetch /path/to/0010-consistency.bundle HEAD
git switch -c iteration/0010-consistency-review FETCH_HEAD
npm run verify:all -- --base release/repo-2026-12-01-r5
```

Alternatively, apply 0010-consistency.patch to an r5 staging branch with `git am /path/to/0010-consistency.patch`. An applied patch can have a different committer timestamp. Compare `git rev-parse HEAD^{tree}` with the tree in candidate.json. The published source ZIP has the same root layout as the repository.

Both npm and pnpm expose verify:all. In pnpm 11 the default dependency check can create an empty pnpm-lock.yaml in this npm repository. Use npm for an unmodified checkout, or set pnpm_config_verify_deps_before_run=warn for the pnpm invocation. The package dependency gate still reports missing locked inputs.

## Evidence

candidate.json records the baseline, candidate commit and tree, full source ZIP hash, all file hashes, focus set and changed paths. SHA256SUMS.txt covers the launcher, receipt, patch, bundle, evidence and full source ZIP. The published iteration plan also pins the two archive hashes. evidence/verification.json identifies each test environment and outstanding independent review. The archived logs are coordinator preflight on the seed. The four assigned executors file their handoffs in Control.
