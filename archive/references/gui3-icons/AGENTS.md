# GUI3 App Icon Atlas v6 — Engineering Rules (Ponytail + Modern Web Guidance)

Follow [DietrichGebert/ponytail](https://github.com/dietrichgebert/ponytail) (`AGENTS.md`) and [GoogleChrome/modern-web-guidance-src](https://github.com/GoogleChrome/modern-web-guidance-src) before writing code.

## Before you write
Read the task and trace every caller, style rule, GUI3 template (`src/templates/*`), and verification gate (`scripts/verify-gui3-v6.mjs`).

## The 6-Rung Ponytail Ladder (stop at the first rung that holds)
1. **Does it need to exist?** Skip unrequested options, wrappers, and speculative config.
2. **Already in this codebase?** Reuse `src/components/Icon.tsx`, `src/lib/platform.ts`, `src/templates/types.ts`, and `Code-OSS` theme tokens.
3. **Native Web Platform feature (`Modern Web Guidance`)?**
   - Modal overlays: `<dialog closedby="any">` + `.showModal()` + `::backdrop` + `@starting-style` (`transition-behavior: allow-discrete`). Never build `div` modal backdrops or custom Escape/focus-trap loops.
   - Non-modal menus: `popover="auto"` + `popovertarget` + CSS Anchor Positioning (`position-area` with `beforetoggle` fallback).
   - Disclosures: `<details>` + `<summary>`, never custom boolean/Set accordion state.
   - Search & IME: `<search>` landmarks + `<label htmlFor>` + `isImeComposing(e)` (`e.nativeEvent.isComposing || e.keyCode === 229`) on every custom `Enter` handler.
   - Scrollbars & Color Scheme: `scrollbar-width: auto; scrollbar-color: ...` + `@media (prefers-contrast: more)` (zero `::-webkit-scrollbar` rules); `color-scheme` + `light-dark()` + `color-scheme: only dark` on the Activity Bar rail.
   - Large grids & highlights: `content-visibility: auto` and `CSS.highlights` (`::highlight(atlas-match)`).
4. **Installed dependency?** React 19 + TypeScript + Vite only. Never add UI wrapper packages for native HTML elements.
5. **Clear one-liner?** Write the clearest direct expression; never split into single-caller pass-through helpers.
6. **Minimum code + verification:** Run `node scripts/verify-gui3-v6.mjs` after every change. Mark deliberate trade-offs with `// shortcut: <the limit>, <when to upgrade>`.
