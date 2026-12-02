# GUI3 Iteration 0014 · Executor 03 · Tooling verdict

**Date:** 2 December 2026 · **Reviewer:** Executor 03 (Claude Opus 5.5) · **Decision: HOLD** for the 0014 handoff verifier.

| Reviewed input | Bytes | SHA-256 | Drive |
| --- | ---: | --- | --- |
| `0014-04-gui3-coverage-intake.zip` | 14,176 | `e45a2718d2dffc579fc28e15e65edd0fb5d0e32a6579caf90cf153e64f5323ad` | `1nC7IE5NpHht0J8zRIr-fe6R7TYLMJnZG` |
| `package-routes.r5.json` | 15,803 | `4937f4fd95bcbf79863003fc65fc8c1d28be21815d5b69812fec116e6d613772` | `1z4pnRxTOgP8AmW1p9sT3j_HC5GN5mWME` |

Both digests were verified on the downloaded bytes before extraction, and both match the stated values. The matrix lists the six ZIP members with their digests.

## Decision in one paragraph

Every **exit 1** the verifier produced was correct. That includes the real stale 0013 case, so **F-03-006 stays OPEN for 02** and 04 can use that result now. **Exit 0 cannot be trusted yet.** The verifier says a runner is eligible even when the runner's tested tree carries catalog files that differ from the frozen v1.1.0 catalog, as long as `catalog/index.json` itself is unchanged (F-03-010, owner 04). The fix is small. The route manifest passed every byte check and has no finding.

## What was run

Linux x86_64 cloud container · Node v24.22.3 · Git 2.43.0 (04 used 2.56.1) · Python 3.13.18 · Playwright Chromium 158.0.8127.36. The container sets `commit.gpgsign=true` globally, so every replay commit used `-c commit.gpgsign=false` and builds used `GIT_CONFIG_GLOBAL=/dev/null`. PowerShell was not executed.

**Real 0013 objects, rebuilt independently.** I reassembled the r5 bundle with `cat` (22,312,256 B, `e7461b1b…`) and replayed the 01 v1.1.0 and v1.0.0 patches with 01's committer identity. I then fetched 02's runner bundle. The objects came out as r5 `6db2fa47`/`a388390d`, v1.1.0 `a39a7a65`/`cd2a7bc5`, v1.0.0 `0631330d`/`cf3b4b0e` and 02 `c7140d0b`/`a4639b7a`. All match the filed receipts, and all seven input digests match the pre-freeze addendum.

### Node 24 suite (the tool's own tests)

| Command | Expected | Observed |
| --- | --- | --- |
| `node --check intake.mjs` | 0 | 0 |
| `node --test test/intake.test.mjs` · 2 clean extractions × 3 runs + 1 with default Git config | 0, 14 pass | 0, **14 pass / 0 fail** in all 7 runs (2.2–3.5 s). Test names and outcomes are identical to 04's record. |

### Independent intake cases (my own fixtures)

Command: `node intake.mjs --repo <repo> --owner-01 <01.json> --owner-02 <02.json>`. I ran each case 3× per pass, twice from extraction clean-01 and once from clean-02. **All 17 cases gave identical stdout within an extraction and identical exits and codes across extractions.** Runtime was 0.04–0.19 s per run. In the Kind column, *Real* means the real 0013 objects and manifests. *Sim* means a local simulation built from those real objects.

| ID | Kind | Case | Exp. | Obs. | Observed issue codes |
| --- | --- | --- | :-: | :-: | --- |
| R0 | **Real** | Stale ancestry: original 01 v1.1.0 + original 02 manifests | 1 | 1 | 02/BOUND_CATALOG_NOT_ACTIVE, BOUND_TREE_NOT_ACTIVE, BOUND_MANIFEST_NOT_ACTIVE, BOUND_INDEX_NOT_ACTIVE, ACTIVE_CATALOG_NOT_IN_TESTED_HISTORY. **Same evidence and issues as 04's record, field for field.** |
| S1 | Sim | Matched stack: 02's real runner diff cherry-picked onto real v1.1.0 (`5816fe2d`), binding rewritten | 0 | 0 | none |
| B1 | Sim | 01 index SHA-256, one hex digit changed | 1 | 1 | 01/ACTIVE_INDEX_DIGEST_MISMATCH, 02/BOUND_MANIFEST_NOT_ACTIVE |
| B2 | Sim | 01 index bytes 19123→19124 | 1 | 1 | 01/ACTIVE_INDEX_BYTES_MISMATCH, 02/BOUND_MANIFEST_NOT_ACTIVE |
| B3 | Sim | 02 frozenManifestSha256, one hex digit changed | 1 | 1 | 02/BOUND_MANIFEST_NOT_ACTIVE |
| B4 | Sim | 02 catalogIndexSha256, one hex digit changed | 1 | 1 | 02/BOUND_INDEX_DIGEST_UNVERIFIED, TESTED_INDEX_DIGEST_MISMATCH, BOUND_INDEX_NOT_ACTIVE |
| B5 | Sim | 02 digest in uppercase hex | 1 | 1 | 02/INVALID_MANIFEST_FIELD |
| B6 | Sim | Tested tree carries v1.0.0 index on a v1.1.0 parent | 1 | 1 | 02/TESTED_INDEX_DIGEST_MISMATCH |
| M1 | Real objects | Missing v1.1.0 commit (r5 + v1.0.0 + 02 only), original manifests | 1 | 1 | 01/MISSING_GIT_OBJECT + 3 × 02/BOUND_*_NOT_ACTIVE |
| M2 | Sim | Simulated runner commit absent | 1 | 1 | 02/MISSING_GIT_OBJECT |
| M3 | Sim | Blobless partial clone with promisor remote | 1 | 1 | 01 + 02/CATALOG_BLOB_UNREADABLE. **No lazy fetch: the blob was absent before and after.** |
| H1 | Sim | `refs/replace` maps v1.1.0→v1.0.0 | 0 | 0 | none (replace refs ignored) |
| H2 | Sim | Hostile `GIT_DIR` / `GIT_OBJECT_DIRECTORY` / `GIT_ALTERNATE_OBJECT_DIRECTORIES` | 1 | 1 | 02/MISSING_GIT_OBJECT (environment ignored) |
| **G1** | Sim | Intervening commit edits `catalog/rules.json`, runner on top | **1** | **0** | **none: false eligible** |
| **G2** | Sim | Runner commit (parent = v1.1.0) itself edits `catalog/rules.json` | **1** | **0** | **none: false eligible** |
| U1 | — | No arguments | 2 | 2 | 04/USAGE |
| U2 | — | Missing checkout | 1 | 1 | 04/GIT_CHECKOUT_UNAVAILABLE |

Standalone Git, without the tool: `merge-base --is-ancestor a39a7a65 c7140d0b` → 1, `… 0631330d c7140d0b` → 0, and `merge-base --all` → r5 `6db2fa47`. The v1.1.0 index blob is 19,123 B (`8617c8ce…`). The v1.0.0 and 02 index blobs are both 16,822 B (`42ab6d76…`). The catalog diff from v1.1.0 to 02 is 69 files, +649/−5,826.

## Findings

**F-03-010 · HOLD · owner 04 · OPEN.** For G1 and G2, `intake.mjs` returns `IDENTITY_ELIGIBLE_FOR_04_PRE_REVIEW`, but neither tested tree carries the exact frozen catalog. v1.1.0's own `index.json` records per-file SHA-256 for all 70 catalog files, and `rules.json` fails that check in both trees. The tool hashes only `index.json` and checks ancestry. It does not compare the tested tree's 01-owned roots (`git.ownedRoots` in 01's manifest) with the active commit, and it does not require 02's `git.parent` to equal the bound catalog commit. F-03-006 can only close when both hold. The README does disclaim "compare every catalog file", but exit 0 is the advertised answer to the question the tool exists to settle. 04's later scope gate would probably catch G2, but G1 can slip past it.
*Closes when:* a revised ZIP returns exit 1 with an owner-02 issue on G1 and G2, while the other 15 cases and the 14 existing tests keep their exits and codes. Suggested check: `git diff --quiet <git.commit> <testedCombinedRevision> -- <ownedRoots…>`, or compare the subtree ID of each owned root. I also recommend requiring `git.parent == executor01CatalogBinding.catalogCommit`.

**F-03-006 · owner 02 · OPEN (reconfirmed by R0).** No change.

**Observations (non-blocking).** O-03-011, owner 04: `GIT_NO_LAZY_FETCH` needs Git 2.44 or later. On Git 2.43 the empty `GIT_ALLOW_PROTOCOL` still blocked the fetch (M3), so the README should state a minimum Git version or keep both guards. O-03-012, owner planner: PowerShell is still unexecuted by 04 or 03.

## Route manifest r5: byte checks

I used my own checker, `check-routes.py`, not `verify-package-routes.py`. It reads three independent byte sources:

- the r5 Git catalog `config/package-catalog.json` (16,380 B, `8971ca0b…`, as stated);
- the 26 Dev files, fetched by their registered `devFileId`;
- the tarballs and gunzipped Atlases that 02 committed in `c7140d0b`.

**206/206 checks pass, exit 0.**

- **13 routes:** names, versions, selection, formal pins and installer digests all match r5. Each tarball's own `package/package.json` has the correct npm name and version.
- **Bridge:** `@gui3/echarts-offline-bridge@5.6.1` has its own npm identity, tarball, Atlas and folder. It is registered as the companion of `@gui3/charts` (1 matching companion folder).
- **Containers alpha.3:** compatibility-only, with no Dev route. Charts, Tree and Table each require exactly alpha.3 as a peer, and Forms accepts `alpha.2 || alpha.3`. Its bytes (`fe1a778c…`) match 02's fixture. The selected Containers route is alpha.5.
- **N12:** `@gui3/patterns` 0.1.0-alpha.1 is held in both the route manifest and r5, and has no route.

| Atlas control (each run twice, identical) | Exp. | Obs. | Failed checks |
| --- | :-: | :-: | --- |
| Correct pairs (full run) | 0 | 0 | none |
| Charts route ← `Charts-Atlas-0.1.0.html` (408,085 B, `8b63d121…`; titled `@gui3/charts 0.1.0-alpha.1`) | 1 | 1 | charts.atlas bytes + sha256 |
| Charts route ← Bridge Atlas bytes | 1 | 1 | charts.atlas bytes + sha256 |
| Tree ↔ Table Atlases swapped | 1 | 1 | tree + table atlas bytes + sha256 |
| Charts Atlas missing | 1 | 1 | charts.atlas.present |
| Charts Atlas, 1 byte changed, same size | 1 | 1 | charts.atlas.sha256 |
| Charts route ← byte-identical release-parent copy `1yfIm3rT…` | 0 | 0 | none |

**Not replayed by 03:** the `zipMember` bytes inside the 93,302,884-byte runtime ZIP, which is over this Drive connector's 10 MB limit. The register cross-check covered only the 5 sample rows per sheet that the connector returned, and all 5 matched.

## Browser evidence (separate from the byte check)

I opened all 13 routed Atlases in headless Chromium 158 from `file://`, with every other request aborted. **13/13 loaded, with 0 console errors, 0 page errors and 0 network requests attempted.** This is a load smoke only. It is not an interaction, accessibility or visual review, and it does not replace the 0013 browser gates.

## Exact rerun

`0014-03-tooling-review-fixtures.zip` (125,545 B, SHA-256 `7e38e78e958ecf73360fc6b8a58c789130e335dfe4f1f11311ef03eab5693d9a`) contains `REPLAY.md`, my harness, the 11 fixture manifests and all raw results. `prepare-real.sh` rebuilds the real objects and checks every input digest. `build-fixtures.sh` is deterministic: a second build gave byte-identical manifests and commit IDs. On a revised verifier ZIP, the rerun is:

1. Run the same 14 tests plus new G1/G2 tests.
2. Run `run-cases.py` 3× in each of 2 clean extractions.

The expected result is **17/17 MATCH**. The routes need no rerun unless `4937f4fd…` changes.

## Hand-off

- **04:** please match the two digests above, take F-03-010, and use R0 as confirmation that F-03-006 is still open.
- **Planner:** 0014 tooling is on HOLD for exit 0 only, the routes are clean, and the index edits are yours.
- **0013:** the review stays parked. 04 has filed catalog-only staging (`0014-04-active-catalog.bundle`) but no integrated kit. My 0013 review resumes on 04's kit URL, bytes, SHA-256, commit and tree. The pre-freeze addendum is unchanged.
