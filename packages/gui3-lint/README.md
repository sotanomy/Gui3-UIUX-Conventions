# @gui3/lint 0.1.0

Run one command against a GUI3 package to check its CSS scope, token usage, icon names, button ownership and host boundaries. Diagnostics include a file, line, column, rule ID and a repair instruction. N04 serves N05 through N16 as a development dependency.

## Install and run

From a consuming project, install the release archive with npm. Node 20.19.x, 22.13+ on the 22 line, or 24+ is required by the parser engines. The first dependency installation needs a configured npm registry or populated npm cache. Every subsequent lint pass runs locally.

```sh
npm install --save-dev /path/to/gui3-lint-0.1.0.tgz
npx --no-install gui3-lint src
npx --no-install gui3-lint --format json --max-warnings 0 src
```

From the source checkout run `npm ci`, `npm run check` and `npm run bench`. To check a sibling package use `node bin/gui3-lint.mjs --cwd ../gui3-ux-core src`. Omitted paths select the current directory. The CLI takes literal file or directory arguments, walks CSS and JS/JSX/TS/TSX sources including CJS/ESM suffixes, and skips generated, dependency and symlink directories. An explicitly named file inside a generated directory is checked.

| Exit | Meaning |
|---|---|
| 0 | No errors. Deprecated tokens produce warnings by default. |
| 1 | Rule or parse errors, or a warning count above the requested ceiling. |
| 2 | Invalid arguments, unreadable paths, empty input or configuration failure. |

## Editor and build integration

Use the bundled flat configuration to enable JSX and TypeScript parsing. These exports load the same plugin implementations that the CLI uses.

```js
// eslint.config.mjs
import gui3 from '@gui3/lint/eslint-config';
export default [...gui3];
```

```js
// stylelint.config.mjs
export { default } from '@gui3/lint/stylelint-config';
```

For an existing ESLint flat config the JS-only plugin is also available from `@gui3/lint/eslint`. Its `configs.recommended` supplies the rules and JSX parser settings. An existing TS config can provide its own parser and project service. For Stylelint the rule array is available at `@gui3/lint/stylelint`.

## Enforcement

| Requirement / rule | Behavior and repair |
|---|---|
| LNT-REQ-001 · `gui3/no-raw-values`, `gui3/known-token` | CSS declaration values and nested fallbacks reject literal hex/rgb(a) colors and px lengths. Use the semantic dimension or color in N03. Geometric media and container query conditions reject raw px. Use the documented em breakpoint or a custom-media alias processed by the build. Comments, strings and URLs retain their CSS meanings. Any referenced or declared `--gui3-*` name must exist. |
| LNT-REQ-002 · `gui3/valid-icon` | Check canonical slugs in explicit JSX Icon names, ThemeIcon constructors, fromId/fromString and N05 toThemeIcon calls. String literals, constant aliases and conditionals are checked. Unknown and deprecated IDs are errors. |
| LNT-REQ-003 · `gui3/primitive-button`, `gui3/root-scope` | Use N06 buttons. The native button is allowed in N06 itself and in the N05 implementation at `src/BasePressable.js`. Scope every selector list branch to a GUI3 mounting root. Keyframe selectors describe animation steps. Unscoped body, universal and :root rules, substring lookalikes, negated anchors and siblings outside a root fail. |
| LNT-REQ-004 · `gui3/owner-document-portal`, `gui3/public-host-imports` | Provide the origin's portal container. Direct and constant-aliased global document body targets in createPortal fail. Static private Code-OSS imports, re-exports, require and literal dynamic imports fail. Use the public host adapter. |
| LNT-REQ-005 · `gui3/deprecated-token` | A registry deprecation emits a warning with the replacement when supplied. Set `--max-warnings 0` in migration-complete build jobs. |
| LNT-REQ-006 | The included cold-process benchmark checks 12 TSX and 12 CSS files three times. It includes startup, discovery, parsing, rule execution and serialization. Median budget is 2,000 ms. |

N03's generated `dist/tokens.css` contains the token definitions themselves. This exception and the native button boundaries require a matching nearest package.json and node.graph.json. The package applies no automatic rewrites. Selecting the correct role or host container requires the consumer's context.

For a dynamic icon, narrow it at the call site. This also validates externally supplied names at runtime.

```tsx
import { Icon, isIconName } from '@gui3/ux-core';

export function ToolbarGlyph({ input }: { input: unknown }) {
  if (isIconName(input)) {
    if (input === 'search' || input === 'filter') return <Icon name={input} />;
  }
  return <Icon name="inspect" />;
}
```

The explicit `<Icon name={candidate} />` check recognizes a positive `isIconName(candidate)` branch from N05. A fully typed ESLint pass can also prove a union of registered literal names. Static rules cover visible source constructs. Runtime-generated module names, arbitrary wrapper calls, implicit JSX prop spreads, CSS-in-JS and interprocedural dataflow require consumer typing or runtime checks. The CSS scope rule recognizes explicit .gui3-root anchors, positive :is/:where branches and native nested selectors. Use explicit anchors in stylesheets using alternative scoping syntaxes.

## Registry inputs

Resolution uses the selected project, with explicit registry paths taking precedence. The CLI accepts `--tokens path/to/tokens.registry.json` and `--icons path/to/icons.registry.json`. For editor overrides set ESLint `settings.gui3` to `{cwd, tokens, icons}`; use `styleConfig({cwd,tokens,icons})` from the Stylelint configuration export.

| Source | Contract used |
|---|---|
| [N01 standards 0.4.1](https://drive.google.com/drive/folders/17GJvgd2-68h99d-ElGO4umbTFqNGlIop) | The installed `@gui3/standards/workbench.json` or a projection of eight toolbar glyphs and three engineering placements. |
| [N02 Icon Atlas 6.5.1](https://drive.google.com/drive/folders/1PBe2bincLFDJEe80E9D_2MdPHHWLn85R) | Installed `@gui3/icons-meta/registry` or registry JSON export. The distributed projection contains 1,300 canonical slugs from glyphs.json. Search synonyms and artwork are excluded. |
| [N03 tokens 0.4.0](https://drive.google.com/drive/folders/1tQaPPcfHqDOwY0HLDB3CeU5uQBDCiCUM) | Installed `@gui3/tokens/registry` or the registry JSON export. The distributed projection contains the 100 canonical CSS identifiers. |
| [N04 normative spec](https://docs.google.com/document/d/1VWcmmd-CEQRXLwbeWdtt2qLfy_UHgTQbOfjpDrWNN0w/edit) | N00 runtime graph edges remain N01, N02 and N03. Optional npm peers resolve live local packages. The small checked-in projections permit a standalone installation before the private GUI3 packages are published. |

Registry JSON accepts a `tokens` array with `css` keys and an `icons` or `glyphs` array with `slug`/`n`/`name` keys (or the atlas array itself). A deprecation may be recorded with `deprecated` or `status: "deprecated"`, and a replacement with `replacement`, `replacedBy` or `deprecated.replacement`. Explicit invalid registry files stop lint. A baseline install validates all N01 contractual placements against the selected icon metadata.

To refresh a projection, run the same command without `--check` and review the resulting data diff and source hashes.

```sh
node scripts/snapshot.mjs --check path/to/workbench.json path/to/tokens.registry.json path/to/glyphs.json 6.5.1
```

## Release verification

The release source includes executable native-engine rule tests, CLI fixtures for all 12 downstream node identities, a workflow for Node 20.19 and 24, and an independent benchmark. The downstream matrix contains 48 files with one accepted and one rejected TSX/CSS pair per node. Its CLI run denies socket, datagram and fetch access. The fixture asserts exactly 48 intended errors and no findings in accepted files.

The measured linux x64 run on Node 24.22.3 passed the 24-file benchmark in 1,240, 1,200 and 999 ms (median 1,200 ms). Those timings apply to this fixture. Full workspace graph and native host integration belong to the graph controller and fork release respectively.
