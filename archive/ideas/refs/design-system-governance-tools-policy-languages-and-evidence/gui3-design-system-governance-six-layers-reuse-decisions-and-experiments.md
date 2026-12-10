# GUI3 design governance \| Six layers and experiments

## Decision

Use the six-layer architecture in the shared Gemini research as a map. GUI3 already publishes the inputs needed for a first executable slice. Start on release/repo-2026-12-01-r5 and extend it with small adapters around standards and tools the project uses. The runnable pilot is owned in Dev. [Gemini research](https://share.gemini.google/LWDhlb5wQGJh) · [Dev operator guide](../../../dev/repository-tooling-gui3-consistency/design-system-governance-0.1.0-alpha.1-runnable-pilot/gui3-design-system-governance-0.1.0-alpha.1-operator-guide-and-verification.md)

## Six adoption decisions

1\. Token ownership. Keep the released @gui3/tokens DTCG data and Code-OSS CSS variables as the starting point. Resolve aliases and reject broken references or cycles with Style Dictionary. Pilot a read-only Figma Variables or Tokens Studio export and compare semantic token paths, units and modes before choosing one write authority. [DTCG format](https://www.designtokens.org/tr/2025.10/format/) · [Style Dictionary](https://styledictionary.com/info/tokens/)  
2\. Typed consumption. Keep React/TSX, current GUI3 CSS and semantic theme roles. Check the TypeScript contract, packed CSS and owned style rules. Evaluate Panda strict tokens or Vanilla Extract only on a leaf consumer with a measured migration cost. Preserve host overrides and compact/high-contrast modes.  
3\. Architecture. Reuse @gui3/lint with ESLint public import restrictions, Stylelint and the actual package manifests. Add graph or cycle checks only where a real boundary case is missing. Preserve Charts' distinct npm identity and the specific Containers compatibility copy. [ESLint import restrictions](https://eslint.org/docs/latest/rules/no-restricted-imports)  
4\. Agent context. Compile short work orders from the same JSON rules. Give each slot a write scope, stable case IDs, replay and output destination. Pilot Code Connect links for two public primitives. A Storybook MCP index or Lefthook hook can expose these facts earlier in development. Each still feeds the same repository checks. [Code Connect](https://github.com/figma/code-connect) · [Lefthook](https://lefthook.dev/)  
5\. Browser behavior, accessibility and visual review. Reuse packed Atlases, Playwright, axe and @gui3/qa. Capture an end-user action, resulting state, focus destination, theme, viewport and trace. Use existing stories for interactive cases if a package already has them. Ask a designer to review intentional changes against an approved design or wireframe. Give screen readers and native Code-OSS auxiliary windows their own evidence rows. [Playwright accessibility](https://playwright.dev/docs/accessibility-testing) · [Storybook accessibility](https://storybook.js.org/docs/writing-tests/accessibility-testing)  
6\. Debt and adoption. Use Knip and versioned exceptions keyed by finding, owner, issue and expiry. Reconcile retired entries. Rehearse a codemod on one package, then replay the same behavioral fixtures. Compare ESLint bulk suppressions to the preceding approved baseline before a broad rollout. [Knip](https://knip.dev/) · [ESLint suppressions](https://eslint.org/docs/latest/use/suppressions)

## Four experiments to delegate

Coverage inventory — map each selected r5 package to observed evidence and one concrete next story. Publish the numerator and denominator separately for archive identity, real interaction, visual and native verification.  
Mutation sensitivity — introduce one controlled fault per rule, including a broken alias, private import, unnamed control, lost focus or orphaned source. The gate must catch it and pass again after restoration. Keep fault injection inside fixtures.  
Renderer qualification — retain the old PNG, new PNG, browser details and exact mismatch ratio. Review an intentional change on both approved themes and high-contrast variants. Keep the original baseline available for rollback.  
Evidence identity — bind the review kit bytes, Git commit and tree, policy inputs and report digest. Test stale receipts, skipped or duplicate rows, missing matrix logs and different queue trees. Store local, hosted, native and manual results as separate evidence.

## Decision points

Use Iteration 0012 to qualify the pilot after 0011 freezes its runner and case register. Extend each affected package through its own Atlas and test a clean consumer. Add hosted visual review such as Chromatic only if the team wants a service and agrees who approves baseline changes. Track review turnaround and false positives using real observations after rollout. [Four-executor plan](../../../control/iterations/gui3-execution-plan-iteration-0012-design-system-governance-qualify-the-six-layer-pip.md) · [Existing rule and CI examples](https://drive.google.com/drive/folders/1zW6VrCoqtl6IlP9MZIIHjgwge-uXkN-A)
