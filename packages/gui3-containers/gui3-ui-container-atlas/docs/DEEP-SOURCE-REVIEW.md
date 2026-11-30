# Deep source review and evidence integrity

The deeper catalog describes transient UI as owned components with child anatomy, lifecycle, focus and positioning rules. A context menu, hover card, popover host and modal dialog have different contracts. The source-trace view keeps those differences visible alongside authored HTML examples.

## Evidence scope

| Application | Implementation inspected                                                                                                                                           | Evidence boundary                                                                                                                                                    |
| ----------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------ | -------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Code-OSS    | `microsoft/vscode` at `9b61e7d80599cef2f14c6f3b1c286a9f611686db`; 24 source files                                                                                  | Browser widgets and services plus the reviewed Electron routing. This is not a running copy of the full workbench.                                                   |
| PhotoCraft  | `storytold/photocraft` at `9d9b465e0892208f1cf4293c1ee8cdb97667901e` and its pinned `storytold/craft-libs` framework at `18ffc07519b15f5ef39e752aa0f405261fec8ebb` | App-owned menu/dialog state is distinguished from shared Craft menu/modal host behavior.                                                                             |
| Vaporview   | `Lramseyer/vaporview` at `31cc4fd68713556aac64f80d18ff16d8fa79fd8c`                                                                                                | The webview supplies signal context and VS Code hosts contributed menus and quick inputs. A custom inner-webview popup is not automatically the same implementation. |
| Surfer      | `surfer-project/surfer` at `77d9d36f984d72e240ad22f9d58d52e512da8b4c` on GitLab                                                                                    | egui menu/window/tooltip code and file-dialog host differences were inspected; native app execution was not performed.                                               |
| Slack       | No implementation files inspected in this review                                                                                                                   | Existing official-documentation and authored specimen references remain identified accordingly.                                                                      |
| ChatGPT     | No implementation files inspected in this review                                                                                                                   | Do not upgrade official help documentation or a visual reconstruction into a source-code claim.                                                                      |
| Claude Code | No terminal/IDE implementation files inspected in this review                                                                                                      | The public repository README supplies product guidance; it does not establish private terminal or IDE widget internals.                                              |

The detailed source inventories live in `research/deep-codeoss-source.json`, `research/deep-photocraft-source.json` and `research/deep-waveform-source.json`. Their Markdown companions are the readable research record. Code-OSS also has an inspected-file manifest with the full fetched file lengths and Git blob identifiers.

## How a source claim is added

1. Resolve an immutable repository commit. Record a dependency commit separately when behavior belongs to a shared framework.
2. Read the actual implementation at that revision. API guidance and README feature lists can guide discovery, but they do not establish an internal focus loop or dismissal branch.
3. Trace the caller, state owner, child widget, presenter and teardown. Follow the code into the host layer when the app delegates menus, file pickers or dialogs.
4. Record each claim with a symbol and a precise source range. Keep observed implementation facts separate from documentation, inference and authored specimen behavior.
5. Author named visual states and transitions. Those review names do not imply that upstream defines matching enum names. A specimen can demonstrate a useful acceptance case without claiming a source transition that was not observed.
6. Bind represented elements to their own contract, local state IDs and source anchors. Parent containers own allocation; child components own local anatomy and interaction descriptions.

## Classifications used by the site

| Field                              | Meaning                                                                                   |
| ---------------------------------- | ----------------------------------------------------------------------------------------- |
| `sourceStatus: source-traced`      | The profile contains actual implementation facts anchored to inspected immutable source.  |
| `sourceStatus: documentation-only` | The behavior is based on the supplied documentation; implementation was not inspected.    |
| `sourceStatus: curated`            | The profile is an authored design reference rather than an upstream implementation claim. |
| `evidence: source`                 | This specific fact or transition is supported by its source anchors.                      |
| `evidence: documentation`          | Documentation supports the statement; it is not an internal-code observation.             |
| `evidence: inference`              | The statement is a reasoned implication and is explicitly marked as such.                 |
| `evidence: specimen`               | The statement describes the atlas's authored review example or acceptance case.           |

A profile can contain more than one evidence class. Source-traced structure does not make its sample dimensions, colors, content, state names or browser reconstruction exact upstream behavior.

## Concrete source distinctions to preserve

- Code-OSS's browser modal backdrop refocuses the dialog. It does not dismiss the dialog. Escape handling and close-action options are separate branches.
- A Code-OSS hover with actions permits pointer entry into its body, so the actions remain reachable. Ordinary text hover, sticky hover and nested hover have different lifetime rules.
- At the reviewed Code-OSS revision, submenu open/close schedulers are 250/750 ms. Workbench hover delay is separately configurable, with platform-specific defaults. These are not universal timings for every popup or application.
- Base dialog text/password rows and validated Quick Input use different primitives. Quick Input has a debounced validation controller and error-gated acceptance; the base dialog input descriptor does not supply that controller.
- Menu checkmarks are `menuitemcheckbox` state, not a separate form checkbox participating in a modal's Tab order. Menu separators and group headers are presentational.
- A context-view host owns anchoring, collision, top-layer/fixed mounting and disposal; the hosted menu or picker supplies its semantic interaction rules.
- A Vaporview signal-row context payload is interpreted by VS Code menu contributions. An extension's context calculation should not be cited as proof of native menu focus behavior.
- PhotoCraft app dialogs, the Craft modal stack, and native file-dialog requests belong to different owners. Surfer's custom egui windows and native/bridge file selection also require separate host descriptions.

The exact claims and line links are attached to individual profiles. Treat these distinctions as reasons to consult that profile rather than a global rule to copy into every design.

## Validation

Run:

```sh
node scripts/validate-deep-catalog.mjs
```

The validator bundles the current catalog in a temporary directory and checks:

- Unique container, local element, state, fact and anchor identities.
- Container and element parent graphs without cycles or missing parents.
- Full 40-character SHA values for commit references.
- Agreement between a source URL and its repository, exact revision, file path and line fragment, including GitLab's line-range form.
- Provenance against the actual-source research records. Code-OSS references must fit a fetched full file; other references must fit recorded inspected ranges. Renamed source IDs and narrowed ranges remain valid.
- Source facts and source transitions have resolvable anchors. Inference and specimen transitions can have no anchor when their evidence class says so.
- Transition endpoints and element state/source references resolve within the owning profile.

The script removes its temporary bundle and returns a failing exit code for integrity errors. It does not fetch current upstream content, silently replace pinned evidence, or mutate catalog files.

### Observed integrity check — 19 November 2026

The current source review passes with 38 interaction profiles, 208 nested element contracts and 152 transitions. It contains 134 source-classified facts and 100 unique inspected source anchors across five repositories. The check found an orphan container parent and repeated local fact IDs during authoring; both were corrected before the successful run. These counts describe evidence and reference integrity, not native-runtime execution or a count of visually unique screens.

## What passing validation does not establish

Evidence integrity cannot prove that a paraphrase is correct, that a cited range proves every word in a claim, or that a native app behaves exactly like a browser specimen. It also does not run CSS, pointer travel, focus restoration, OS dialogs, network transports or app commands. Those require source review and appropriate browser/native runtime checks.

The browser atlas uses authored HTML specimens. Its interaction lab can verify the atlas's own trigger, menu and modal handling; it does not execute the upstream widgets. Keep authored lab behavior identified as specimen behavior where it differs from a source branch. A reviewer accepting a design is a separate event from compilation, source validation or browser QA.
