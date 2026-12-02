# GUI3 Iteration 0013 • Executor 03 • Pre-freeze addendum 1

**As of:** 2026-12-02 · **Phase:** PRE-FREEZE — 04 has not filed a frozen kit (04 output folder holds only its assignment) · **Decision:** none (no frozen kit to bind).  
**Supplements, without modifying:** expected-matrix.pre-freeze.json `cae0ff1d…` and .md `6fe16885…`.

## Identity checks performed independently

| Check | Stated | Observed | Result |
|---|---|---|---|
| r5 full bundle (cat of 4 parts, not the supplied reassembler) | e7461b1b… 22,312,256 B | e7461b1b… 22,312,256 B | MATCH |
| r5 tag commit / tree | 6db2fa47… / a388390d… | 6db2fa47… / a388390d…; clean worktree | MATCH |
| G01 rehearsal: pilot incremental bundle on r5 | 80d6e765… / a0bdde8d… / parent 6db2fa47…; 84 paths | 80d6e765… / a0bdde8d… / parent 6db2fa47…; 84 paths, equal to freeze.json, all under tools/design-governance/ | MATCH |
| 01 v1.1.0 patch bytes | 80b8b2ee… 665,291 B | 80b8b2ee… 665,291 B | MATCH |
| 01 v1.1.0 tree / parent / scope | cd2a7bc5… / 6db2fa47… / 71 paths in owned roots | cd2a7bc5… / 6db2fa47… / 71 paths, 0 outside catalog/ + fixtures/contracts/ | MATCH |
| 01 v1.1.0 commit via 01's documented git am replay (signing disabled) | a39a7a6561cba074f4f510c468a856d6ecd0b3e0 | a39a7a6561cba074f4f510c468a856d6ecd0b3e0 | MATCH |
| 01 v1.0.0 (archived) patch bytes / tree | c6b66192… / cf3b4b0e… | c6b66192… / cf3b4b0e… | MATCH |
| 01 v1.0.0 commit via documented replay (signing disabled) | 0631330d757de420f1b406b37d705339e4c2d2d3 | 0631330d757de420f1b406b37d705339e4c2d2d3 | MATCH |
| 02 bundle bytes | c758a740… 6,405,582 B | c758a740… 6,405,582 B | MATCH |
| 02 bundle verify on r5 + 01 v1.0.0 | prerequisite 0631330d | git bundle verify: okay | MATCH |
| 02 commit / tree / parent | c7140d0b… / a4639b7a… / 0631330d… | c7140d0b… / a4639b7a… / 0631330d… | MATCH |
| Ancestry: 01 final v1.1.0 (a39a7a65) ⊂ 02 (c7140d0b)? | required by 04's integration precondition | git merge-base --is-ancestor → exit 1 (NO); v1.0.0 → exit 0; merge-base = r5 6db2fa47 | FAIL (F-03-006) |
| 02 scope | 71 paths in runner/, tests/, fixtures/browser/, package.json, lock | 71 paths, 0 outside 02's owned roots | MATCH |
| 02 catalog content vs 01 final | 02 receipt binds catalog commit 0631330d (v1.0.0) | 02 tree catalog = v1.0.0 tree byte-for-byte; vs v1.1.0: 69 files, +649 / −5,826 | STALE CATALOG (F-03-006) |

## r5 parts received from 04

| Part | Bytes | SHA-256 | Member check |
|---|---:|---|---|
| GUI3-r5-full-bundle-part-01-of-04.zip | 6,004,205 | `4d1e13c3cc9dfa9f…` | r5-part-01.bin 6,000,000 B 09dd6a9f… OK |
| GUI3-r5-full-bundle-part-02-of-04.zip | 6,000,126 | `51421e76da8b652b…` | r5-part-02.bin 6,000,000 B 72e1df7e… OK |
| GUI3-r5-full-bundle-part-03-of-04.zip | 6,000,126 | `cb5eba79e1935b80…` | r5-part-03.bin 6,000,000 B e5f63d4c… OK |
| GUI3-r5-full-bundle-part-04-of-04.zip | 4,312,382 | `618ebb60b69202ba…` | r5-part-04.bin 4,312,256 B 6aa97346… OK |

> **Environment note:** 03's container sets commit.gpgsign=true globally; an early reconstruction therefore produced signed commits with different IDs. That artefact was caught and retracted before filing. Every 03 reconstruction (owner patches and the freeze) uses `git -c commit.gpgsign=false`.

## Findings

### F-03-004 • RESOLVED for the 03 environment

- **Owner:** 04
- **Observation:** r5 now supplied as four ≤6.1 MB parts; reassembled bytes, tag commit and tree verified independently.
- **Exact replay:** `cat r5-part-01.bin r5-part-02.bin r5-part-03.bin r5-part-04.bin > r5.bundle && sha256sum r5.bundle && git clone -q --branch release/repo-2026-12-01-r5 r5.bundle r5 && git -C r5 rev-parse HEAD 'HEAD^{tree}'`
- **Closes when:** Closed: e7461b1b… / 6db2fa47… / a388390d….

### F-03-006 • OPEN — freeze precondition not met (blocks 04 integration, hence G01)

- **Owner:** 02 (rebase the runner onto 01 v1.1.0 and re-file); 04 returns the mismatch before freezing
- **Observation:** 02's runner commit c7140d0b descends from 01's archived v1.0.0 catalog (0631330d), not 01's final v1.1.0 (a39a7a65, tree cd2a7bc5). 02's catalog/fixtures are byte-identical to v1.0.0 and differ from v1.1.0 in 69 files. 04's assignment requires 02's receipt to identify exactly 01's final catalog commit and digest. 02's runner has therefore never executed against the frozen v1.1.0 catalog (version-scoped graph, DSL extension contract, symlink-safe validator).
- **Exact replay:** `git clone -q r5.bundle r && cd r && export GIT_COMMITTER_NAME='Gemini Carbon A (Executor 01)' GIT_COMMITTER_EMAIL='executor-01@gui3.local' && git checkout -q --detach 6db2fa4720dd21761ae8a3631e52c732efa4282a && git -c commit.gpgsign=false am -q --committer-date-is-author-date ../0013-01-conventions-coverage-catalog-v1.1.0.patch && git checkout -q --detach 6db2fa4720dd21761ae8a3631e52c732efa4282a && git -c commit.gpgsign=false am -q --committer-date-is-author-date ../0013-01-conventions-coverage-catalog.patch && git fetch -q ../0013-02-conventions-coverage-runner.bundle HEAD && git merge-base --is-ancestor a39a7a6561cba074f4f510c468a856d6ecd0b3e0 FETCH_HEAD; echo exit=$?   # observed exit=1 (expected 0); catalog diff a39a7a65..c7140d0b: 69 files, +649/-5826`
- **Closes when:** 02 files a commit whose first parent is 01's final catalog commit (or a bundle with r5 as sole prerequisite containing it), the diff above is empty, and 02's receipt names that commit and digest.

### F-03-008 • OPEN — evidence gap to be closed at review (G08/G10)

- **Owner:** 02
- **Observation:** 02's recorded runs used Node v18.20.4 (requirement: Node 24) and HeadlessChromium 156.0.8078.73; Firefox was BLOCKED (ENV.BROWSER_UNAVAILABLE). No owner Firefox evidence exists for any of the 12 journeys. 03's replay on the freeze will be the first Firefox execution (Firefox 146.0.1, Chromium 145.0.7632.6 from the pinned playwright-core 1.58.2, Node 24.22.3).
- **Exact replay:** `(at review) node <frozen kit>/... npm run coverage:full -- --out <new dir>   # every journey must report chromium PASS and firefox PASS; BLOCKED or SKIP on a required engine is a HOLD`
- **Closes when:** All 12 journeys PASS in both engines on the frozen kit with Node 24.

### F-03-009 • OPEN — to verify at review (G08/G10)

- **Owner:** 02 (adapter scoping) / N11 owner (product fix)
- **Observation:** 02 reports axe 'scrollable-region-focusable' on GUI3-Charts-Atlas-0.1.0.html (.gui3-chart-table-wrap without tabindex) as 'advisory' while reporting the N11 journeys as PASS. The plan requires axe = 0 for each journey's scoped scan; a rule or region exclusion without a recorded override (owner, age, reason) is a suppression.
- **Exact replay:** `(at review) grep -rn "scrollable-region-focusable\|disableRules\|exclude" <frozen kit>/tools/gui3-conventions-coverage/runner <frozen kit>/tools/gui3-conventions-coverage/fixtures/browser   # then rerun N11.BOUNDARY.SPARSE_ZERO_VS_NULL with the exclusion removed`
- **Closes when:** The N11 scan includes the chart table region and reports 0 violations, or the exclusion is a recorded override with owner and age and the journey is reported as HOLD, not PASS.

## Owner ID mapping (from 01 v1.1.0)

| 03 ref | Package | Pass case | Fault case | Expected finding |
|---|---|---|---|---|
| X03-PKG-01 | `@gui3/atlas-framework` | CONTRACT.ATLAS_FRAMEWORK.PASS | CONTRACT.ATLAS_FRAMEWORK.FAULT | FINDING.ATLAS.UNREGISTERED_CASE_OR_PEER_MISMATCH |
| X03-PKG-02 | `@gui3/charts` | CONTRACT.CHARTS.PASS | CONTRACT.CHARTS.FAULT | FINDING.N11.DATA_GAP_OR_COUPLING_VIOLATION |
| X03-PKG-03 | `@gui3/containers` | CONTRACT.CONTAINERS.PASS | CONTRACT.CONTAINERS.FAULT | FINDING.N07.UNSUPPORTED_HOST_COMPATIBILITY_SUBSTITUTION |
| X03-PKG-04 | `@gui3/echarts-offline-bridge` | CONTRACT.ECHARTS_BRIDGE.PASS | CONTRACT.ECHARTS_BRIDGE.FAULT | FINDING.BRIDGE.IDENTITY_OR_ISOLATED_SAMPLE_REGRESSION |
| X03-PKG-05 | `@gui3/forms` | CONTRACT.FORMS.PASS | CONTRACT.FORMS.FAULT | FINDING.N09.DRAFT_BOUNDARY_OR_EXPORT_VIOLATION |
| X03-PKG-06 | `@gui3/lint` | CONTRACT.LINT.PASS | CONTRACT.LINT.FAULT | FINDING.N04.LINT_POLICY_VIOLATION |
| X03-PKG-07 | `@gui3/primitives` | CONTRACT.PRIMITIVES.PASS | CONTRACT.PRIMITIVES.FAULT | FINDING.N06.MISSING_EXPORT_OR_ACCESSIBLE_LABEL |
| X03-PKG-08 | `@gui3/qa` | CONTRACT.QA.PASS | CONTRACT.QA.FAULT | FINDING.N13.DISHONEST_SCOPE_OR_SUPPRESSED_VISUAL_HOLD |
| X03-PKG-09 | `@gui3/standards` | CONTRACT.STANDARDS.PASS | CONTRACT.STANDARDS.FAULT | FINDING.N01.STANDARDS_CONTRACT_BREACH |
| X03-PKG-10 | `@gui3/table` | CONTRACT.TABLE.PASS | CONTRACT.TABLE.FAULT | FINDING.N10.STANDALONE_BOUNDARY_OR_SELECTION_SCOPE_VIOLATION |
| X03-PKG-11 | `@gui3/tokens` | CONTRACT.TOKENS.PASS | CONTRACT.TOKENS.FAULT | FINDING.N03.INVALID_TOKEN_ALIAS |
| X03-PKG-12 | `@gui3/tree` | CONTRACT.TREE.PASS | CONTRACT.TREE.FAULT | FINDING.N08.PEER_OR_SNAPSHOT_INVARIANT_FAILURE |
| X03-PKG-13 | `@gui3/ux-core` | CONTRACT.UX_CORE.PASS | CONTRACT.UX_CORE.FAULT | FINDING.N05.PORTAL_AND_EXPORT_CONTRACT_VIOLATION |

| 03 ref | Journey ID |
|---|---|
| X03-UI-N06-1 | N06.COMBOBOX.KEYBOARD |
| X03-UI-N06-2 | N06.POPOVER.FOCUS_RETURN |
| X03-UI-N07-1 | N07.WORKSPACE |
| X03-UI-N07-2 | N07.SASH.TOOLBAR_BREAKPOINTS |
| X03-UI-N08-1 | N08.COLLAPSE.ZERO_SELECTION |
| X03-UI-N08-2 | N08.FILTER.EXPANSION_ORDER |
| X03-UI-N09-1 | N09.VALIDATION.SUMMARY_REPAIR |
| X03-UI-N09-2 | N09.DRAFT.RESET_DISCARD |
| X03-UI-N10-1 | N10.QUERY.SORT_FILTER_ZERO |
| X03-UI-N10-2 | N10.BULK.SELECTION_AND_CHART_RETURN |
| X03-UI-N11-1 | N11.BOUNDARY.SPARSE_ZERO_VS_NULL |
| X03-UI-N11-2 | N11.BRIDGE.HOST_ACCESSIBLE_TABLE_IDENTITY |
| PILOT-STARTER-REGISTER | STARTER.REGISTER |

Incremental fixtures: INC.01.NO_CHANGE, INC.02.NESTED_CONVENTION_ADDED, INC.03.DIRECT_AND_TRANSITIVE_CONSUMERS, INC.04.UNRELATED_PACKAGE, INC.05.UNKNOWN_SCOPE, INC.06.MISSING_MAPPING, INC.07.RENAMED_RULE, INC.08.RETIRED_ASSERTION, INC.09.REPLACEMENT_OR_RETIREMENT_DECISION, INC.10.WORKED_EXAMPLE_NEW_CONVENTION, INC.11.WRONG_HOST_PIN_COMPAT_DRIFT, INC.12.COMPATIBILITY_ALPHA3_IMPACT, INC.13.STANDALONE_ALPHA5_VERSIONED_IMPACT.  
Manual-only requirements: MANUAL.N06.ASSISTIVE_TECH, MANUAL.N07.CODEOSS_AUX_WINDOW, MANUAL.N08.SCREEN_READER_AND_60FPS_HW, MANUAL.N09.NATIVE_HOST_AND_AT, MANUAL.N10.M6_TABLE_AT_AND_NATIVE, MANUAL.N11.PHYSICAL_60HZ_AND_CODEOSS, MANUAL.N13.VISUAL_BASELINE_ADJUDICATION, MANUAL.HOST.WINDOWS_NATIVE_SHELL.

## Released Atlas reference digests (for packed-artifact provenance at review)

| File | Bytes | SHA-256 | Released source |
|---|---:|---|---|
| GUI3-Charts-Atlas-0.1.0.html | 408,061 | `67be13b8b0ce627792349a787274d5df0d6f60cb03b1e5c66c1ac5074fe0a1b4` | 1broCqF9WMDSsNv2mHrLlohS_T0_IS5e3 (embeds @gui3/containers@0.1.0-alpha.3; NOT 'Charts-Atlas-0.1.0.html' 408,085 B) |
| GUI3-ECharts-Offline-Bridge-Atlas-5.6.1.html | 353,398 | `6a45dbf6348af53d6ca17861dd06312459cf2efea314c225d56f757632c64c28` | 1q-IaMzNkyTMsp3n262IMFEV8K531udM5 |
| GUI3-N06-Primitives-0.1.0-alpha.2-Atlas.html | 315,486 | `497ae61b9bf8311ff0019ab9e7c0f398b3a387046eb4172c8c13ff3d1484254a` | 18k6OzfJAF_UOOaxa8YiKVn7-RWfpoUJ7 |
| GUI3-N07-Nested-Activity-Bar-Atlas-0.1.0-alpha.5.html | 319,677 | `ad22a2ba79b65aa88da6bbc614df719029a8fafdac7111ac31f24505d6f72037` | in 1ffl4xGcirfHiM_VT92jx1BW-hu0cKErB (cca81e5d…) |
| GUI3-N07-Workbench-Container-Atlas-0.1.0-alpha.5.html | 337,260 | `5f1695a410ef51cf28a8a68316c346c4562d95bc45c8f49d88aca2141e13e0e9` | in 1ffl4xGcirfHiM_VT92jx1BW-hu0cKErB (cca81e5d…) |
| GUI3-N08-Tree-Atlas.html | 449,173 | `d4e4c22383e8a8c7a12fb31de0e1a1a819afea82633c32088bfc5a058d733078` | 1HhzdHKzwAI13A24A-MWweNyhq2Wkq_Vp |
| GUI3-N09-Forms-0.1.0-alpha.2-Scenarios-Atlas.html | 877,913 | `044611126a84ea73603237d2d9413e097198ccfb9419f971e872e242fb52db70` | 18bNUkkizpZX89z5ZSyyTrUv4nnAoqAFN |
| GUI3-N10-Table-Atlas-0.1.0-alpha.2.html | 495,667 | `430beb24c2a5977ded3c992741724822950050b84c154752c3b2bde78706375d` | 1T4eeMGjJOsYUg_tqVuiMtNtKTBqp3qKB |

## Still required before 03 can issue verdict.md and matrix.json

- F-03-006 closed (02 rebased onto 01 v1.1.0, receipt naming a39a7a65 and its digest)
- 04 integration, pre-review gates, compact kit, and filing of kit URL/bytes/SHA-256/commit/tree in 04's folder
- Kit ≤ 10 MB or split into ≤ 9 MB parts with whole-file SHA-256
