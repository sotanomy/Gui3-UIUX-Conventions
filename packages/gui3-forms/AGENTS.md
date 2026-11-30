# Working on @gui3/forms

N09 (`@gui3/forms`) supplies dense two-column property inspectors (`--gui3-inspector-width`: `280px`), draft-retaining numeric and hexadecimal register fields, `aria-live="polite"` validation summary banners with direct field focus jumps, dynamic array handlers, and progressive JSON-Schema layout rendering.

- Scope every CSS selector inside `.gui3-root` (`src/inspector.css`, `src/fields.css`) and regenerate `src/styles.css` via `node scripts/build-styles.mjs`. Never introduce raw `px` or `#hex` values.
- Use N05 (`@gui3/ux-core`) for AuxiliaryWindow-safe `ownerDocument` portals and hover-intent bridges, N06 (`@gui3/primitives`) for interactive buttons/inputs/selects/comboboxes/toggles, and N07 (`@gui3/containers`) for collapsible sections and scroll regions.
- Validate numeric and hexadecimal drafts at the trust boundary (`src/validation.ts`). Retain invalid user drafts without overwriting the previous committed value.
- Keep JSON Schema runtime scope to progressive draft primitives (`string`, `number`, `integer`, `boolean`, `enum`, `array`, `object`) per Ponytail (`FRM-REQ-004`), marking deferred schema composition features with `shortcut: <limit>, <when to upgrade>`.
- Run `npm run check` before `npm pack` so manifest parity, unit tests, TypeScript declarations, and `gui3-lint --max-warnings 0 src` stay green.
