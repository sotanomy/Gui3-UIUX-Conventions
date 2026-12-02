# **N07 Containers 0.1.0-alpha.3 for shared workbenches**

Use @gui3/containers 0.1.0-alpha.3 in a shared workbench with the selected Charts, Tree, Table or Forms builds. Their published peer ranges support alpha.3. For a standalone Containers workspace, use the selected alpha.5 build. The keyboard limitation of alpha.3 is documented below.

> * [Installable npm tarball](https://github.com/duongtu-codex/Gui3-UIUX-Conventions/blob/55a4765c82d532320e2c4af08d26336fa4cbbff9/archives/gui3-containers-0.1.0-alpha.3.tgz)  
> * [Source, lockfiles and consumer tests](https://github.com/duongtu-codex/Gui3-UIUX-Conventions/blob/55a4765c82d532320e2c4af08d26336fa4cbbff9/archives/GUI3-N07-Containers-0.1.0-alpha.3.zip)  
> * [Live N07 workbench Atlas](https://gui3-ux-core-atlas.duongtu.chatgpt.site/n07-container-atlas.html)   \|   [Download the offline N07 workbench Atlas](../../dev/gui3-containers/GUI3-N07-Container-Atlas.html)

## **Choose N07 for a workspace surface**

Use N07 for a sidebar, split pane, toolbar, collapsible section, tabs, card, scroll area, modal, drawer, pinned preview or command palette. The parent controls slot size, collapse and overflow. Use N05 UX Core 0.1.0, N06 Primitives 0.1.0-alpha.2 and N03 Tokens 0.4.0. Use the [UI Container Atlas](https://ui-container-atlas.duongtu.chatgpt.site) to compare a container’s states and interactions. Implement the chosen behavior against [GUI3 Latest Standard](..). Its [release index](../00.-gui3-latest-standard-release-index.md) identifies the applicable geometry, tokens, icon roles, and UX Core keyboard and focus contracts. If a specimen differs, follow the standard and record the difference in the candidate review.

## **Pinned preview review**

At 960 × 540, pin capture A, select B, and expand the pinned preview. The editor should keep B selected while the preview shows A. The published alpha.3 passes that identity check but its overflowing static preview cannot be reached and scrolled by keyboard. In the separate corrected demo, Tab reaches the named scroll surface, Page Down scrolls A, and Escape restores focus to the trigger. The fix was verified in Chrome 156, Chromium 158 and Firefox 146\. The alpha.3 tarball still contains the original behavior.

## **M5 status**

N08 Tree and N09 Forms own their domain state. The combined selection and draft workflow requires a run against both packed packages. N13 provides standalone replay coverage. Integrated findings, approved visual baselines and real primary and auxiliary Code-OSS windows remain part of M5.

## **References**

> * [Try the corrected keyboard preview](https://gui3-ux-core-atlas.duongtu.chatgpt.site/n07-keyboard-review.html#preview)  
> * [Compatibility review and patches](https://github.com/duongtu-codex/Gui3-UIUX-Conventions/blob/55a4765c82d532320e2c4af08d26336fa4cbbff9/archives/GUI3-N13-N07-alpha.3-compatibility-review.zip)  
> * [N13 original execution report](../../dev/gui3-qa/gui3-n13-qa-0.1.0-alpha.1-verification.md.md)  
> * [Latest Standard release index](../00.-gui3-latest-standard-release-index.md)
