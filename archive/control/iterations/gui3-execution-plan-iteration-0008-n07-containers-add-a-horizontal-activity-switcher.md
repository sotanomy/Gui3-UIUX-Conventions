# GUI3 Iteration 0008

## N07 Containers · Two-level Activity Bar

First Dev pass · 1 December 2026 (ICT). Follow the delivery and review record below for its verified scope.

The Code-OSS vertical rail selects a workbench activity group. A horizontal switcher at the top of that group’s primary sidebar selects a child view. The editor keeps its file, selection and draft while users switch views or entire groups. Open the [nested Activity Bar contract](../../dev/gui3-containers/0.1.0-alpha.5/n07-two-level-activity-bar-layout-interaction-and-host-contract.md) and the [alpha.5 design and wireframe](../../dev/gui3-containers/0.1.0-alpha.5).

# User route and wireframe

Workspace → Search → Analysis → Signals → Workspace. Search should reopen with this group’s own pins. In the narrow sidebar open the chevron, pin Run and Debug without changing the current panel, then choose it. Escape on a later chooser visit returns focus to the same chevron. Widen the pane and check which pinned views reappear.

The user’s Cursor photograph shows a row of icons, an all-views chevron, labelled rows, shortcut hints and separate pin actions. GUI3 adds the outer/inner ownership model. Show the first vertical rail, the horizontal strip inside the selected sidebar, the child panel and the independently retained editor in the wireframe. Human visual review covers this proposed layout and its density.

# Container contract

L1 is global and vertical. Use [N01 workbench geometry](../../latest-standard/gui3-plans-specs/gui3-wave-summary-rollups/n01.-gui3-standards-sota-high-quality-performance-ponytail-spec.md): 48 px rail / 48 px item / 24 px glyph by default and 36 / 28 / 16 with chromeCompact. Content density is independent. In primaryRail='host' the host provides the outer rail and command routing; a standalone host may use primaryRail='render'.

L2 is local and horizontal. The proposed N07 row is 35 px high with 28 px icon controls. Reserve the chooser before laying out pinned views; display the active unpinned child when space permits. The chooser lists every registered child, including hidden or unpinned entries. Use distinct select and pin controls and retain per-group state. See [N03 semantic tokens](../../latest-standard/gui3-plans-specs/gui3-wave-summary-rollups/n03.-gui3-tokens-sota-high-quality-performance-ponytail-spec.md) and the [N02 Icon Atlas](../../latest-standard/gui3-icons/gui3-app-icon-atlas-v6.5.2.html).

Both toolbars are named and oriented. Arrow keys move focus along their toolbar, Home/End reach bounds and Enter/Space activate. Show focus and selection separately. The chooser is an anchored nonmodal dialog and Escape restores its opener. Host-supplied shortcut hints require the host’s command service. A synthetic host-mode specimen verifies composition only.

N07 owns layout and navigation mechanics. Feature panels and the editor own their domain selection, draft and scroll. The consumer may persist controlled group/view/pin state. The editable React/TSX sample belongs in the developer kit and the standalone Atlas is built from the packed public entry point.

# Baseline and publication authority

Build on [the alpha.4 tarball](https://github.com/duongtu-codex/Gui3-UIUX-Conventions/blob/55a4765c82d532320e2c4af08d26336fa4cbbff9/archives/gui3-containers-0.1.0-alpha.4.tgz) and [developer kit](https://github.com/duongtu-codex/Gui3-UIUX-Conventions/blob/55a4765c82d532320e2c4af08d26336fa4cbbff9/archives/GUI3-N07-Containers-0.1.0-alpha.4-Developer-Kit.zip). Preserve the prior [offline Atlas](../../dev/gui3-containers/0.1.0-alpha.4/GUI3-N07-Container-Atlas-0.1.0-alpha.4.html) and [pinned-preview regression evidence](../../dev/gui3-containers/0.1.0-alpha.4/N07-Containers-0.1.0-alpha.4-Verification.md). Use N05 UX Core 0.1.0, N06 Primitives alpha.2 and N03 Tokens 0.4.0. Scope the new npm version to @gui3/containers 0.1.0-alpha.5 in Dev.

The [r4 Distribution register](../00.-gui3-package-reconciliation-dev-and-latest-standard.xlsx) selects Containers alpha.4 for standalone use and alpha.3 for the shared Charts/Tree/Table/Forms host. Repository edition r4.1 supplies the current sources. The [N07 Current Dev entry](../../dev/gui3-containers/00.-n07-containers-current-dev-candidate.md) and [N07 Dev family](../../dev/gui3-containers) own candidate navigation. A release owner must make a separate decision before any later change to those consumer selections.

[N07 package plan](../../latest-standard/gui3-plans-specs/gui3-containers/N07-containers-implementation-plan.md)   [N07 node graph](../../latest-standard/gui3-plans-specs/gui3-containers/node.graph.json)   [Package approval criteria](../../latest-standard/gui3-plans-specs/05.-gui3-package-approval-quality-plan-working-builds-evidence-and-package-decisions.md)   [Native Code-OSS bridge and fork requirements](../../latest-standard/gui3-plans-specs/04.-gui3-code-oss-bridge-fork-delivery-specs-n15n16.md)

# Four executor prompts

Copy the full prompt from the assigned document. All four start with the same [shared context v6](../skills/01.-gui3-shared-prompt-context-v6-workbench-conventions-and-selected-consumer-package.md). Store receipts and handoffs in the existing [iteration workspace](0008). Resume from the version already filed on retries.

## 01 · Gemini Carbon A — Design the two-level navigation contract

Own the wireframe and interaction contract. Specify selection, pinning, narrow overflow, focus restoration and the host boundary. Hand the expected user routes to 02 and 03\. [Copy full prompt](0008/executor-01/gui3-iteration-0008-executor-01-gemini-carbon-a-design-the-two-level-navigation-contr.md)   [Open slot folder](0008/executor-01)

## 02 · Gemini Carbon B — Build the nested Activity Bar and its Atlas

Own the React/TypeScript export, state model, packed consumer and dedicated offline Atlas. Produce the .tgz, editable kit, reproducible commands, lock and hashes, then freeze them for independent review. [Copy full prompt](0008/executor-02/gui3-iteration-0008-executor-02-gemini-carbon-b-build-the-nested-activity-bar-and-its.md)   [Open slot folder](0008/executor-02)

## 03 · Opus 5.5 — Replay focus, overflow and state independently

Independently replay the frozen public API and offline browser routes. Record environment, actual observations, regression pass/fail and the separate native and assistive-technology gates. [Copy full prompt](0008/executor-03/gui3-iteration-0008-executor-03-opus-5.5-replay-focus-overflow-and-state-independentl.md)   [Open slot folder](0008/executor-03)

## 04 · GPT Sol 6.2 — File the verified standalone Dev candidate

Own Dev filing and the family index. Re-list the package folder, read back artifact identities and hashes and align the verified scope with the accepted QA result. Record outstanding owners. [Copy full prompt](0008/executor-04/gui3-iteration-0008-executor-04-gpt-sol-6.2-file-the-verified-standalone-dev-candidat.md)   [Open slot folder](0008/executor-04)

# Dispatch, acceptance and continuation

01 and 02 may start concurrently on the existing contract and source; 03 can prepare scenarios while 02 builds. 03 binds its decision to frozen package and demo hashes. 04 is the only shared Dev filing writer. It reconciles the actual links after the independent verdict. A changed artifact returns to 03\. The planner checks active claims in 0005–0007 before dispatch and keeps at most four external executors active across GUI3.

Check the four standalone themes, 320 px and narrower allocated sidebar widths, overflow and widening, per-parent state, hidden views and zero-pin/empty configurations. Test keyboard entry, roving focus, activation, pinning, Escape and stable editor state. Exercise an existing alpha.4 route separately. Record the platform, browser versions, exact files and the observed result. If the host or screen reader is unavailable, identify the owner and required fixture.

Human approval belongs to the product owner. Native validation belongs to the Code-OSS host owner and QA: supply a fork build/commit and OS, the actual contribution route and a real primary/AuxiliaryWindow. The accessibility owner records target screen reader/version, announcements for both levels and return focus in each window. These gates keep their individual status.

# Delivery and review record

The verified standalone Dev files are listed in the N07 Current Dev entry above. The design contract and wireframe are in the [alpha.5 version folder](../../dev/gui3-containers/0.1.0-alpha.5). The N07 family folder holds the downloadable Atlas, tarball, developer kit, independent QA report and checksums. A clean build reproduced both the tarball and HTML. Independent replay of the downloaded files passed in Chromium and Firefox. Product-owner visual review, native Windows Code-OSS primary and auxiliary windows, command bindings and screen-reader testing remain open.
