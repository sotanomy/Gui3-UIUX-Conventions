# Specimen render coverage

Measured at **2026-11-19** against the current authored catalog. This check renders React to HTML on the server. It validates renderability and inspection markup; it does not establish pixel parity with upstream applications or replace browser review.

Run it from the repository root:

```sh
node scripts/check-specimen-coverage.mjs --summary
# Omit --summary for the complete JSON report.
```

The script bundles the current TypeScript catalog and specimen renderers in a temporary directory, ignores CSS imports for server rendering, emits a JSON report, and removes the temporary bundle. It exits with a failure status for render exceptions, unexpectedly short specimens, missing full-size inspection targets, compact inspection targets, missing compact `inert`, or nested buttons.

## Observed results

| Check                                       | Result |
| ------------------------------------------- | ------ |
| Container pages                             | 86     |
| Authored states                             | 416    |
| Full-size state renders                     | 416    |
| Compact state renders                       | 416    |
| Render exceptions                           | 0      |
| Full specimens without inspection targets   | 0      |
| Inspection targets in a full specimen       | 2–46   |
| Compact specimens with inspection targets   | 0      |
| Compact specimens missing inert root        | 0      |
| Nested buttons                              | 0      |
| Advisory equal-markup groups                | 33     |
| Equal-markup groups with state-specific CSS | 52     |

Every state was rendered twice: once as an inspectable full specimen and once as an inert compact thumbnail. The markup scanner checks nested buttons, rather than assuming that React will reject invalid nesting during server rendering.

## State differentiation review

The report groups equal HTML after removing state selector tokens from class attributes. Two states with equal HTML may still differ through a `.state-*` CSS rule. The `classStylePairs` report names those cases. The check does not execute CSS or measure browser geometry.

Some authored state names intentionally describe the baseline specimen, such as `default` and `expanded` for an already expanded tree. Identical markup is expected for these aliases. The `duplicateCandidates` report identifies groups with at least two members that lack explicit `.state-*` CSS selectors. Review their descriptions to distinguish baseline aliases from states that need an additional visual branch.

At the final measured revision, **70 candidate groups** remain across the expanded v0.2.0 catalog, which includes 38 detailed interaction profiles. Another **74 groups** contain state-specific CSS selectors, so equal server-rendered HTML alone does not establish visual equality.

Known baseline aliases include:

| Container                                 | Equivalent baseline labels |
| ----------------------------------------- | -------------------------- |
| Primary sidebar, View, Tree View          | `default`, `expanded`      |
| Secondary sidebar                         | `default`, `visible`       |
| Editor area                               | `default`, `single-group`  |
| Quick Pick, Command Palette, Context menu | `default`, `open`          |
| Notification                              | `default`, `information`   |
| Slack sidebar/section, ChatGPT sidebar    | `default`, `expanded`      |
| Surfer hierarchy/groups, Vaporview groups | `default`, `expanded`      |

Other candidates are similar authored specimens that need semantic or browser review rather than automatic acceptance. Examples include ChatGPT's `streaming`/`loading`, open versus hovered menus, filtered collections, changed adjustment values. This report **does not certify 616 visually unique screens**. The full JSON report lists every candidate and every class-dependent group so future refinement can target a specific container and state.

## Verification boundaries

- Full and compact HTML rendered successfully for every catalog state.
- Compact markup is inert and exposes no inspection targets.
- State-specific CSS is authored but is not evaluated by this server-render check.
- Pointer hover, keyboard traversal, clipboard behavior, scrolling and responsive geometry require browser verification.
- Inspectable target counts establish available inspection markup; they do not prove every product control or every upstream container is represented.
- Application names and documented structures are source-backed where recorded. These HTML specimens are curated references, not captured native application screens.

Final refinement: settings uses its table renderer; log and memory empty/closed states render the corresponding absence of content. The waveform toolbar has its own Vaporview contract rather than inheriting unrelated editor command names.

The v0.2.0 comparison ignores the specimen status footer and `tx-state-*` tokens, so a changed state label alone cannot establish a distinct UI. The associated transient CSS is included when identifying class-dependent variants. Detailed source and parent integrity are checked separately by `npm run validate:deep`.
