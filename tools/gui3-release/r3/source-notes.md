# Source verification for 2026-11-30-r3

The matching working distribution contains 13 package identities. For each one, the repository package.json name, version and exports match its packed release manifest. Each of the 13 original tarballs matched its release SHA-256. The source ZIP lists a separate SHA-256 for every repository file. This snapshot comes from the filed release kits. The source Git commit for the user's repository was unavailable.

| Coverage | Verification and limits |
| --- | --- |
| Standards, Tokens, Lint, UX Core | All four matched the overlapping files in their published packages. The Standards tests (10), Tokens tests (14), Lint manifest and UX Core contract passed. The icon catalog check also passed. |
| Working Dev kits and compatibility | Reconstructed every member of ten current or compatibility kits and compared 1,322 files to original bytes. Table’s restored kit passed an offline install, build, lint, registry checks and 11 tests. Use tools/gui3-dev-kits/README.md for the source and dependency overlays. |
| Package Atlases | All 13 distributed package Atlases passed the release archive checker. Six supplemental demos rebuilt to their published HTML SHA-256 and passed their browser replays. These were Standards, Tokens, Lint, Forms, Primitives and ECharts Offline Bridge. |
| Charts 0.1.0 | The stable packed consumer, four unit tests against the published build, and 44 contrast checks passed. A clean compile of the original source reports three TypeScript errors. The separate historical Charts Atlas installs its nine local dependencies offline but has incomplete build tooling and stale lock entries. See packages/gui3-charts/SOURCE-REPLAY.md for exact errors and input hashes. |
| Offline Decision Atlas | Preserves the accepted r1 chooser. Its locked Table–Charts host rebuilt from an empty offline dependency cache to SHA-256 9aa76f319b0c7299bf63421b12a029e9739d7dce645c4eaf8af8d6d562626ff7. A clean build of the whole chooser requires a registry artifact (esbuild 0.27.7) unavailable in this run's offline cache. The r1 chooser embeds bridge 5.6.0. The independent working bridge is 5.6.1. |
| Separate design references | Table Atlas 2.7.3, UI Container Atlas 0.8.1, Icon Atlas 6.5.2, UX Core Atlas 0.2.0 and Workbench Reviewer 0.4.3 retain their supplied sources and notices. The reviewer is an editable static HTML/CSS/JS project. Original UI Container replay requires @vscode/codicons, unavailable in the initial offline replay. |

## How to interpret the selection

The five mature pins are Standards 0.4.1, Tokens 0.4.0, Lint 0.1.0, UX Core 0.1.0 and Charts 0.1.0. The eight working Dev selections keep their recorded status and open QA findings. Containers 0.1.0-alpha.4 is the selected package and alpha.3 also appears under compatibility/ for the shared host. N12 Patterns alpha.1 is on hold. Its decision and Dev location remain in release-source.json. Plans for other nodes describe development work outside this distribution.

The matching runtime ZIP holds the published artifacts, PDF exports, reports and dependency archives needed by some developer kit replay scripts. The Decision Atlas folder expands its delivered host source archive into atlas/delivered-inputs/host/. Its original Site Git bundle and hosting provider configuration remain in the separately filed Atlas kit. Branches, remotes and the local Git history come from your own checkout.

Top-level skills/ and prompts/ contain the release workflows current at the time of this source handoff. The source import/export helpers are new to this companion. Neither the current rules nor these helpers represent an earlier package build input.

## Git import and next-release checks

The handoff was exercised from an extracted archive in a disposable Linux Git checkout. The preview was read-only, the import preserved an unrelated local edit, and the generated staging list included the owned source paths and import inventory. A fresh clone matched the file hashes and a second import proposed zero changes. Importer regression checks also covered CRLF conversions, conflicts, first-import adoption and stale owned files. Native Windows execution was not tested.

The exporter reads source from a named Git commit. It checks each working tarball and package version, preserves declared compatibility sources and records external kit references. The r3 projection includes historical file dependency paths supplied by separate release kits. For an offline rebuild of a selected package, use its documented restore helper and recorded dependency hashes.
