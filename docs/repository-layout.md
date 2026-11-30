# Repository layout and the r3 migration

The first Git tag, `release/source-2026-11-30-r3`, contains the 2,302 repository-relative files from the published r3 import kit. It provides a known base for reviewing edits and updating an existing checkout. The original private repository history was unavailable for this delivery. When working from a separate existing repository, use its own remotes and the review workflow in [Local Git](local-git.md).

The second tag, `release/repo-2026-11-30-r3.1`, introduces a project root with npm commands, editor tasks, contribution guidance and Git release tools. The ZIP and the tip of the Git bundle are two representations of that same tagged tree. A clone also retains the migration baseline. Use `git log --oneline --decorate` and `git diff --stat release/source-2026-11-30-r3..release/repo-2026-11-30-r3.1` to inspect the conversion.

The r4 release descends from r3.1. It updates the consumer selection metadata, prompts and publication rules. Git keeps each independent package under its own source path. The consumer ZIP follows the r4 selection, and development evidence and historical replay inputs stay with their owners.

## Which directory owns a change?

| Directory | Responsibility |
| --- | --- |
| `packages/gui3-<name>/` | The package implementation, public entry points, tests and its own locked development environment. Package-specific demos or separately versioned design references live with their owning package. |
| `compatibility/` | Explicit older sources required by a shared host, including Containers alpha.3. |
| `development/` | Test consumers, package examples and cross-package fixtures that were supplied separately from the main package. The [development index](../development/README.md) maps them to owners. |
| `atlas/decision-r1/` and `references/` | Historical integration hosts, the shared decision Atlas, and separately maintained design tools. Edit these when the host or reference itself changes. |
| `config/`, `tools/repository/` | Versioned selection, root command runner, source asset restoration and native Git release/integration tooling. |
| `tools/gui3-dev-kits/`, `tools/gui3-atlas/` | Restore package-specific dependency layouts from a matched runtime archive for build or replay. |
| `tools/gui3-release/r3/` | The original r3 evidence, input provenance and archived runtime verification tools. The old `sync-source.py` and projection exporter can be retrieved from the baseline tag. |
| `plans-specs/`, `skills/`, `prompts/` | Package plans and agent-facing workflow sources. |

## Generated files and dependencies

The migration removes **243 paths** from the checkout, including 63 package archives, compiled Site files and generated review pages. They account for **66,306,298 bytes** in the old checkout. Their original paths and SHA-256 values remain in [the asset manifest](../tools/repository/r3-release-assets.json). Editable components, build scripts, fixtures, artwork and separate notices remain at their package paths. A few historic projects use single-file HTML or JavaScript as their available editable implementation, so those files stay tracked.

A bundled clone can restore the frozen assets from its baseline Git objects. From a ZIP checkout, use the original r3 source ZIP as the input. The [asset guide](../tools/repository/ASSETS.md) gives exact commands and scoped restore options. The archived r3 distribution and the direct Dev kit links supply the development kits used by historical replay commands.

The historical release’s three Charts source compile errors and the separately versioned Atlas’s missing build tooling are recorded in [Package development](package-development.md). The source reorganization preserves the shipped package versions. Changes intended for a future package build should go through that package’s own version and verification process.
