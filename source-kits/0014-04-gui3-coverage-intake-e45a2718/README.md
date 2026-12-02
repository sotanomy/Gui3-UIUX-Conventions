# GUI3 coverage intake for Executor 04

This read-only check answers one question from the 0013 handoff. Does owner 02's reported tested runner revision bind to the exact active frozen catalog supplied by owner 01? Exit 0 means **identity eligible for 04 pre-review only**. It does not run the coverage suite, replace the 0013 gates, integrate sources, produce a freeze, or make a review decision for owner 03.

## Run the check

Use Node 24 and Git on PATH. No package install, browser, or network is needed. Supply a local Git checkout or worktree containing the release base, active catalog, runner handoff, reported tested revision, and their required objects. Use the original bytes of the **active** 01 frozen manifest and the matching 02 handoff manifest, without reformatting or line-ending conversion. The operator chooses the authoritative active receipt from the project handoff. The tool cannot tell whether a readable receipt has been superseded in Drive.

Linux Bash, from this extracted directory:

```bash
node ./intake.mjs --repo '/path/to/git-checkout' --owner-01 '/path/to/active-01.json' --owner-02 '/path/to/owner-02.json'
echo "$?"
```

Windows PowerShell, from this extracted directory:

```powershell
node .\intake.mjs --repo 'C:\GUI3\git-checkout' --owner-01 'C:\GUI3\receipts\active-01.json' --owner-02 'C:\GUI3\receipts\owner-02.json'
$LASTEXITCODE
```

| Exit | Meaning |
| --- | --- |
| 0 | `IDENTITY_ELIGIBLE_FOR_04_PRE_REVIEW`. Continue with the existing 04 pre-review gates. |
| 1 | `NOT_ELIGIBLE_FOR_04_PRE_REVIEW`. Evidence is missing, unreadable, or inconsistent. The output gives owner, issue code, expected/observed values where applicable, and a repeat command. |
| 2 | Invocation error. Supply all three options exactly once. `--help` prints syntax. |

JSON goes to stdout with a repeat command quoted separately for Bash and PowerShell. Git failures and ancestry failures include the associated read-only Git command. For missing objects, load the authoritative objects separately and rerun; the tool does not checkout, fetch, patch, write refs, or modify the worktree. A shallow checkout may not contain all required evidence.

## Evidence checked

- **01** supplies the active `git.base`, `git.baseTree`, `git.parent`, `git.commit`, `git.tree`, and `catalogIndexIdentity` path, byte count and SHA-256. The tool checks the commit/tree/single-parent identities and hashes the raw manifest and committed index bytes.
- **02** supplies the frozen handoff identity, actual parent tree, and `git.testedCombinedRevision`/`git.testedCombinedTree`. For this 0013 evidence format, the reported tested revision must be the **exact** handoff commit, not merely a descendant. The tool validates the release base, parent/tree and tested ancestry against local Git objects.
- **02's binding** must match the active catalog's commit, tree, original manifest SHA-256 and Git index SHA-256. The index from the catalog named by 02 and the index from the reported tested revision are both hashed from Git and checked against the binding. The checked-out file does not affect the result.
- `catalogDigestSha256` is the coverage runner's separate aggregate, not a substitute for `catalogIndexSha256`. This tool does not recompute that aggregate, judge test outcomes, compare every catalog file, or verify external patch receipts. The immutable manifest base commit/tree takes precedence over mutable branch or tag names.

## Local validation

```text
node --check intake.mjs
node --test test/intake.test.mjs
```

Tests use synthetic commits and receipts in temporary Git checkouts. The **matched stack is simulated**. The dated files in `evidence/` separately record the real 0013 stale handoff, the replay commands, and the simulated test run. Linux was executed. PowerShell command syntax is supplied but was not executed here.
