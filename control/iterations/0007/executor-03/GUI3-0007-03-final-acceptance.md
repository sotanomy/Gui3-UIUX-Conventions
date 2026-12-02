# GUI3 Iteration 0007 · Independent final acceptance

**ACCEPT for local adoption.** The integrated candidate is commit `16a746aec5b0225f3a33c6a2b7e3da401d70457e`, tree `facde3e0e221abe9e064ffc7116d95a394e3c104`. This closes the earlier slot 03 rejection for the predecessor checker and the earlier handoff wait. The published r4 remains the consumer release. This verdict covers the local verifier and the release rehearsal.

Independent run completed 2026-11-30T16:55:46+00:00. Both the pre-integration candidate `dc63dd37e0119723065f63fdf8ad3fdce2add024` and the named integrated commit passed a fresh detached-checkout replay. Their only tracked difference is the operator documentation in `docs/local-git.md`. The first candidate is directly descended from the published r4 commit `e380dee70a7cf0b79faef1154e102bcf8c19345c`. The checker file SHA-256 at both tested revisions was `7a3086e9e3b734149bd90761bec58abfd9f54180c98f9249b26ec5f3b54b955e`.

## What was verified

| Test set | Reviewed implementation | Integrated revision |
|---|---:|---:|
| Real r4, using four new downloads from Latest/releases | 13 of 13 | 13 of 13 |
| Original independent miniature from slot 01 | 13 of 13 | 13 of 13 |
| Modified approved stylesheet and outdated Drive snapshot | 2 of 2 | 2 of 2 |

The clean r4 case passed with 13 selected npm identities, 13 dedicated demos, all 100 independently frozen member hashes and the valid compatibility exceptions. The repository ZIP and bundle matched the r4 tree across 2,082 tracked paths. The offline checker distinguished the nested Drive bridge from the separate bridge npm identity.

Each controlled bad copy failed at the intended layer. We verified the reported cause separately from its nonzero exit status. The raw QA file and the ordinary `notes.md` both failed after their test manifests and checksums were regenerated. A stale secondary receipt caused one finding that named the stale file. A changed approved stylesheet failed its independently recorded file hash. A dated snapshot from before release was reported unverified. The checker left all case inputs byte-identical.

The shared-host replay ran separately in a no-network namespace against the published runtime ZIP with `npm ci --offline --strict-peer-deps` and an empty cache. Npm installed 19 packages. The host passed tree projection, numeric table selection, chart brushing, numeric validation and combined React rendering with Containers alpha.3.

## Scope and reproducibility

The approval uses corrected slot 01 selection SHA-256 `639958978b0f2312ef2b874be0502b544c4fa9875c1850e64f5c96b0add25752` and dated Drive observation SHA-256 `73a940f6a9e9b553ee7da2441638a406e265151d45f7629c2c264e53c604165a`. Treat these as two required local inputs when reproducing the check. The independent r2 fixture kit SHA-256 was `b31116e530979c42faaf9be74574a2d4e067ded0f67b65bd071cadbd13ada999`. The associated case matrix gives the expected code and observed result per case.

The tested platform was Linux with Python 3.12.14, Git 2.56.1, Node 24.22.3 and npm 11.19.1. Native Windows PowerShell execution remains untested. The verifier evaluates a dated offline snapshot. Slot 04 owns the separate live Drive readback.
