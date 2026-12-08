# GUI3 N13 Conformance Harness Guide

## 1. Dual-Mode Verification

1. **Standalone Browser Mode (`@gui3/qa/browser` + `@gui3/qa/matrix`)**:
   - Evaluates all 48 N03 token combinations (`light`, `dark`, `hc-light`, `hc-dark` × `compact`, `comfortable`, `touch` × `regular`/`compact` rail × `regular`/`compact` tabs).
   - Verifies `prefers-reduced-motion: reduce` (`0ms` motion tokens) and `forced-colors: active` media overrides.
   - Audits `>= 4.5:1` text contrast, `>= 3.0:1` indicator/focus-ring contrast, accessible names, and ARIA role ownership.
   - Measures `0px` header displacement during popover/combobox/dropdown opening and Escape dismissal, `320×40px` single-row compact ribbon geometry, and `736/735px` + `531/530px` toolbar reflow.
   - Compares Light+ and Dark+ screenshots rendered with the offline `@gui3/icons` `.woff2` font against deterministic baselines (`< 0.1%` total image area drift).

2. **Code-OSS Host Mode (`@gui3/qa/host` — `ui.inspect` & `engine.execute`)**:
   - Registers `ui.inspect` and `engine.execute` on a Code-OSS `ICommandService` (or deterministic browser/multi-window bridge).
   - Evaluates live focus restoration vectors across nested overlays, `IDisposable.dispose()` zero-leak cleanup, `ownerDocument.body` portal isolation in secondary windows, and `gui3InputFocus` single-key shortcut suppression.

## 2. Honest Scope Reporting (`QA-REQ-004`)

Every generated conformance report strictly distinguishes:
- **Standalone Browser**: Executed headless browser engine, OS/arch, viewport, DPR, and zero external HTTP verification.
- **Browser Secondary Window**: `window.open` same-origin `ownerDocument` isolation (distinct from native Electron `AuxiliaryWindow`).
- **Native Code-OSS Host**: Real Code-OSS 1.140.0 Electron host runs (`pending_native_host` until executed inside N15/N16).
