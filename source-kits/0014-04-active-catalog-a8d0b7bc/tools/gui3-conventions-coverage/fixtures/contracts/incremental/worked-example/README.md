# Worked Example: Adding a New GUI3 Convention (`PRM-CONV-007`) Under `GOV-COV-001`

This directory demonstrates how a new UI/UX convention enters the repository together with its positive contract case, deliberate fault case, browser journey observation, and automatic consumer impact analysis in **one atomic Dev change**.

## 1. What Changes Together in the Same Handoff

1. **Convention Source**:
   - Latest Standard spec `source:1NewConvPrm007TooltipEscapeDoc` (`PRM-CONV-007 — Tooltip Escape dismissal without host command activation`) and Git doc `packages/gui3-primitives/docs/control-standard.md`.
2. **Positive & Deliberate-Fault Contract Fixtures**:
   - `pass.tooltip-escape.contract.json` (`CONTRACT.PRIMITIVES.TOOLTIP_ESC.PASS` -> `PASS`, `findingId: null`)
   - `fault.tooltip-escape.contract.json` (`CONTRACT.PRIMITIVES.TOOLTIP_ESC.FAULT` -> `FAIL`, `findingId: "FINDING.N06.TOOLTIP_ESCAPE_ACTIVATES_TRIGGER"`)
3. **Browser UI Journey**:
   - `N06.TOOLTIP.ESCAPE_DISMISS` registered on `@gui3/primitives@0.1.0-alpha.2` (`n06TooltipEscapeRetainedTriggerFocus`, `n06TooltipEscapeDidNotActivateTrigger`) in both `chromium` and `firefox`.
4. **Automatic Consumer Identification (`gui3Peers` Reverse Graph)**:
   - Direct/transitive consumers automatically selected (`7` total affected packages):
     `@gui3/primitives` (owner) -> `@gui3/charts`, `@gui3/containers`, `@gui3/forms`, `@gui3/qa`, `@gui3/table`, `@gui3/tree`.
   - Unrelated packages automatically excluded from `coverage:changed` (`6` packages):
     `@gui3/atlas-framework`, `@gui3/echarts-offline-bridge`, `@gui3/lint`, `@gui3/standards`, `@gui3/tokens`, `@gui3/ux-core`.
   - All prior case IDs (`N07.WORKSPACE`, `STARTER.REGISTER`, `CONTRACT.PRIMITIVES.PASS`, etc.) and their r5 evidence digests remain intact.
