# Package directory

The 1 December 2026 r5 consumer release selects thirteen independently versioned packages. The catalog records the selected scope and evidence for each identity. Open a source directory to edit its implementation, or run `npm run package -- <short-name> info` to see its local scripts and GUI3 peers. `npm run packages` displays the current catalog in a terminal.

| Package | Working version | Release status | Source |
| --- | --- | --- | --- |
| `@gui3/atlas-framework` | 0.1.0-alpha.1 | Selected working alpha | [packages/gui3-atlas-framework](../packages/gui3-atlas-framework/) |
| `@gui3/charts` | 0.1.0 | Mature pin | [packages/gui3-charts](../packages/gui3-charts/) |
| `@gui3/containers` | 0.1.0-alpha.5 | Selected working alpha | [packages/gui3-containers](../packages/gui3-containers/) |
| `@gui3/echarts-offline-bridge` | 5.6.1 | Scoped SVG acceptance | [packages/gui3-echarts-offline-bridge](../packages/gui3-echarts-offline-bridge/) |
| `@gui3/forms` | 0.1.0-alpha.2 | Selected working alpha | [packages/gui3-forms](../packages/gui3-forms/) |
| `@gui3/lint` | 0.1.0 | Mature pin | [packages/gui3-lint](../packages/gui3-lint/) |
| `@gui3/primitives` | 0.1.0-alpha.2 | Selected working alpha | [packages/gui3-primitives](../packages/gui3-primitives/) |
| `@gui3/qa` | 0.1.0-alpha.1 | Selected working alpha | [packages/gui3-qa](../packages/gui3-qa/) |
| `@gui3/standards` | 0.4.1 | Mature pin | [packages/gui3-standards](../packages/gui3-standards/) |
| `@gui3/table` | 0.1.0-alpha.2 | Selected working alpha | [packages/gui3-table](../packages/gui3-table/) |
| `@gui3/tokens` | 0.4.0 | Mature pin | [packages/gui3-tokens](../packages/gui3-tokens/) |
| `@gui3/tree` | 0.1.0-alpha.1 | Selected working alpha | [packages/gui3-tree](../packages/gui3-tree/) |
| `@gui3/ux-core` | 0.1.0 | Mature pin | [packages/gui3-ux-core](../packages/gui3-ux-core/) |

**Shared-host compatibility.** Charts, Tree and Table require Containers `0.1.0-alpha.3`. Forms accepts alpha.2 or alpha.3. The validated combined consumer uses alpha.3. Use alpha.5 for standalone workbenches and the [seven-scenario Container Atlas](../development/gui3-containers/).

**Held N12 candidate.** Patterns `0.1.0-alpha.1` has outstanding keyboard-navigation, scroll-continuity and host-styling findings. [Review the decision](https://drive.google.com/file/d/1iJXHWsTTlXNTGuO0IDHEP-rxpdqbZP9T/view).

The [machine-readable catalog](../config/package-catalog.json) records the npm archive hashes, supported exports, approved pins, and GUI3 peer ranges for this release. A release change that affects those fields also needs a catalog update.
