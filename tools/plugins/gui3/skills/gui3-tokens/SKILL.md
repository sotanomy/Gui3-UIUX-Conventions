---
name: gui3-tokens
description: List GUI3 @gui3/tokens roles with their values at each density, so code uses var(--gui3-*) roles instead of literal sizes and colors. Use when someone asks which token to use, how tall or wide something is, or what a --gui3-* role is worth.
argument-hint: "[filter, e.g. row, toolbar, focus]"
---

# GUI3 token roles

The filter is: $ARGUMENTS

If that line is empty or still reads `$ARGUMENTS`, take the filter from what the user wrote after the command or in their message.

## The GUI3 tools

The measured checks run from a checkout of the GUI3 repository (https://github.com/sotanomy/Gui3-UIUX-Conventions). They need Node 22.13 or newer and nothing installed. Check these two folders in order; the first that exists is called TOOLS below:

1. `tools/conventions` in the workspace, when you are in the GUI3 repository
2. `$GUI3_CONVENTIONS_HOME/tools/conventions`, when the user set that variable to a checkout

If neither exists, or you can't run commands, work from the rules in this skill and say under "Not checked" that the measured checks did not run. Don't clone or install anything unless the user asks. Tell them once that a checkout and `GUI3_CONVENTIONS_HOME` turn the measured checks on.

With TOOLS, run `node TOOLS/gui3-conventions.mjs tokens <filter>` (add `--group density`, `layout`, `type` or `palette` to narrow it). Without TOOLS, use the table below.

In the table, the first value is the default (Compact for sizes, the light theme for colors), and the bracket holds the other densities or themes. Answer with the role and its value at each density ("`--gui3-table-row-height`: 24 px in Dense, 32 in Compact, 36 in Comfortable, 44 in Touch"). In code, write the role (`var(--gui3-table-row-height)`), never the number. If no role fits, say so; never invent a `--gui3-*` name.

## @gui3/tokens 0.13.0

| Role | Group | Value (by density or theme) | Use |
| --- | --- | --- | --- |
| `--gui3-activity-bar-width` | shell | 48px (chromeCompact 36px) | Width of the vertical rail. |
| `--gui3-activity-item-size` | shell | 48px (chromeCompact 28px) | Vertical item height. Its hit area spans the entire rail width. |
| `--gui3-activity-icon-size` | shell | 24px (chromeCompact 16px) | Rendered activity glyph, centered in the rail cell. |
| `--gui3-tab-height` | shell | 35px (tabsCompact 22px) | Editor tab-strip height, controlled by the independent compact-tabs setting. |
| `--gui3-activity-indicator-width` | shell | 2px | Selected activity item leading-edge marker, independent of its keyboard focus outline. |
| `--gui3-sidebar-width` | layout | 320px | Initial width for a standalone workbench. Preserve the user resize. |
| `--gui3-sidebar-min-width` | layout | 170px | Native minimum inline size when visible. A narrow feature may require a larger content area. |
| `--gui3-view-title-height` | layout | 35px | Title of a view container in the sidebar. |
| `--gui3-pane-header-height` | layout | 22px | Header of a collapsible pane. |
| `--gui3-status-bar-height` | layout | 22px | Height of the native status bar. |
| `--gui3-title-bar-height` | layout | 35px | Custom title bar with the Command Center. Other platforms and configurations may use different heights. |
| `--gui3-data-line-height` | layout | 24px | Read-only telemetry line with no embedded buttons. |
| `--gui3-indent-size` | layout | 8px | Horizontal increment for each nested tree level. |
| `--gui3-border-width` | layout | 1px | Divider and control stroke. |
| `--gui3-focus-width` | layout | 2px | Width of a visible keyboard-focus outline. |
| `--gui3-radius-control` | layout | 4px | Corner radius for a field or text button: Code-OSS cornerRadius-small. |
| `--gui3-radius-widget` | layout | 8px | Corner radius for an overlay surface such as a menu, dropdown or dialog: Code-OSS cornerRadius-large. |
| `--gui3-popover-header-shift` | layout | 0px | Amount the toolbar may grow when its popover opens. |
| `--gui3-inspector-width` | layout | 280px | Initial auxiliary pane width when shown. |
| `--gui3-splitter-hit-size` | layout | 6px | Hit strip surrounding a visible one-pixel divider. |
| `--gui3-space-1` | layout | 2px | Spacing step for padding and gaps. |
| `--gui3-space-2` | layout | 4px | Spacing step for padding and gaps. |
| `--gui3-space-3` | layout | 6px | Spacing step for padding and gaps. |
| `--gui3-space-4` | layout | 8px | Spacing step for padding and gaps. |
| `--gui3-space-5` | layout | 12px | Spacing step for padding and gaps. |
| `--gui3-space-6` | layout | 16px | Spacing step for padding and gaps. |
| `--gui3-space-8` | layout | 24px | Spacing step for padding and gaps. |
| `--gui3-label-column-width` | layout | 112px | Inside-page label column. Every control in an inspector or property grid starts on this line. |
| `--gui3-dialog-button-min-width` | layout | 84px | Minimum width of a dialog footer button, so the buttons share one width. |
| `--gui3-menu-min-width` | layout | 200px | Minimum width of a menu or context menu, leaving room for shortcuts. |
| `--gui3-tooltip-max-width` | layout | 320px | Widest a tooltip grows before it wraps. |
| `--gui3-ruler-size` | layout | 18px | Thickness of a canvas ruler. |
| `--gui3-icon-size` | icon | 16px | Canonical inline/action glyph. |
| `--gui3-icon-compact-size` | icon | 12px | Compact adornment or secondary marker. |
| `--gui3-icon-status-size` | icon | 14px | Glyph in a status item. |
| `--gui3-font-size` | type | 13px | Workbench UI text. |
| `--gui3-font-size-small` | type | 12px | Supporting information such as units. |
| `--gui3-font-size-status` | type | 12px | Status bar text. |
| `--gui3-line-height` | type | 18px | Default line box for compact content. |
| `--gui3-font-ui` | type | Inter, "Segoe UI", Arial, sans-serif | Host UI typeface with the atlas offline system stack. |
| `--gui3-font-mono` | type | SFMono-Regular, Consolas, "Liberation Mono", monospace | Monospace stack for identifiers, register values and numeric comparison. |
| `--gui3-font-icon` | type | AtlasCustomIcons, codicon | N02 icon face for a font-backed glyph specimen or workbench command. Load the approved local icon font before painting the glyph. |
| `--gui3-row-height` | density | 22px (dense 22px, comfortable 32px, touch 44px) | Custom tree item. Native Explorer rows remain host-managed. |
| `--gui3-table-row-height` | density | 32px (dense 24px, comfortable 36px, touch 44px) | Minimum single-line body row in an interactive data table. |
| `--gui3-control-height` | density | 28px (dense 24px, comfortable 32px, touch 44px) | Standalone field, picker or toolbar button. |
| `--gui3-action-target-size` | density | 24px (dense 24px, comfortable 32px, touch 44px) | Square minimum command hit area outside compressed native trees. |
| `--gui3-toolbar-height` | density | 40px (dense 32px, comfortable 44px, touch 52px) | Minimum feature toolbar height when closed or showing a popover. |
| `--gui3-table-header-height` | density | 28px (dense 24px, comfortable 36px, touch 44px) | Column-header band. Taller content can grow. |
| `--gui3-motion-fast` | motion | 80ms (reducedMotion 0ms) | Cosmetic transition duration. Reduced-motion mode sets it to zero. |
| `--gui3-motion-enter` | motion | 120ms (reducedMotion 0ms) | Cosmetic transition duration. Reduced-motion mode sets it to zero. |
| `--gui3-motion-exit` | motion | 80ms (reducedMotion 0ms) | Cosmetic transition duration. Reduced-motion mode sets it to zero. |
| `--gui3-tooltip-delay` | motion | 500ms | Hover or keyboard-focus delay before a tooltip shows. Reduced motion keeps the delay. |
| `--gui3-z-content` | layer | 0 | Relative stack index inside one GUI3 stacking context. |
| `--gui3-z-sticky` | layer | 1 | Relative stack index inside one GUI3 stacking context. |
| `--gui3-z-popover` | layer | 10 | Relative stack index inside one GUI3 stacking context. |
| `--gui3-z-dialog` | layer | 20 | Relative stack index inside one GUI3 stacking context. |
| `--gui3-z-tooltip` | layer | 30 | Relative stack index inside one GUI3 stacking context. |
| `--gui3-elevation-popover` | layer | 0px 2px 8px 0px var(--gui3-shadow-color) | Overlay shadow uses the host widget shadow color. Draw an explicit border in high contrast. |
| `--gui3-elevation-dialog` | layer | 0px 8px 24px 0px var(--gui3-shadow-color) | Overlay shadow uses the host widget shadow color. Draw an explicit border in high contrast. |
| `--gui3-editor-bg` | palette | #ffffff (dark #282c34, hcDark #000000, hcLight #ffffff) | Editor bg. |
| `--gui3-editor-fg` | palette | #1f2328 (dark #abb2bf, hcDark #ffffff, hcLight #000000) | Editor fg. |
| `--gui3-sidebar-bg` | palette | #f6f8fa (dark #21252b, hcDark #000000, hcLight #ffffff) | Sidebar bg. |
| `--gui3-sidebar-fg` | palette | #1f2328 (dark #abb2bf, hcDark #ffffff, hcLight #000000) | Sidebar fg. |
| `--gui3-activity-bg` | palette | #ffffff (dark #282c34, hcDark #000000, hcLight #ffffff) | Activity bg. |
| `--gui3-activity-fg` | palette | #1f2328 (dark #d7dae0, hcDark #ffffff, hcLight #000000) | Activity fg. |
| `--gui3-activity-inactive-fg` | palette | #656d76 (dark #71757c, hcDark #e0e0e0, hcLight #333333) | Activity inactive fg. |
| `--gui3-activity-active-border` | palette | #0969da (dark #d7dae0, hcDark #fce100, hcLight #0000aa) | Activity active border. |
| `--gui3-status-bg` | palette | #ffffff (dark #21252b, hcDark #000000, hcLight #ffffff) | Status bg. |
| `--gui3-status-fg` | palette | #656d76 (dark #9da5b4, hcDark #ffffff, hcLight #000000) | Status fg. |
| `--gui3-status-focus-ring` | palette | #0969da (dark #9da5b4, hcDark #fce100, hcLight #0000aa) | Status focus ring. |
| `--gui3-tab-active-bg` | palette | #ffffff (dark #282c34, hcDark #000000, hcLight #ffffff) | Tab active bg. |
| `--gui3-tab-active-fg` | palette | #1f2328 (dark #dcdcdc, hcDark #ffffff, hcLight #000000) | Tab active fg. |
| `--gui3-tab-inactive-bg` | palette | #f6f8fa (dark #21252b, hcDark #000000, hcLight #ffffff) | Tab inactive bg. |
| `--gui3-tab-inactive-fg` | palette | #656d76 (dark #898b8e, hcDark #e0e0e0, hcLight #333333) | Tab inactive fg. |
| `--gui3-title-bg` | palette | #ffffff (dark #282c34, hcDark #000000, hcLight #ffffff) | Title bg. |
| `--gui3-title-fg` | palette | #656d76 (dark #9da5b4, hcDark #ffffff, hcLight #000000) | Title fg. |
| `--gui3-border` | palette | #d0d7de (dark #3e4452, hcDark #ffffff, hcLight #000000) | Border. |
| `--gui3-muted-fg` | palette | #656d76 (dark #abb2bf, hcDark #e0e0e0, hcLight #333333) | Muted fg. |
| `--gui3-hover-bg` | palette | #f4f6f8 (dark #2c313a, hcDark #171717, hcLight #eeeeee) | Hover bg. |
| `--gui3-hover-fg` | palette | #1f2328 (dark #abb2bf, hcDark #ffffff, hcLight #000000) | Hover fg. |
| `--gui3-selection-bg` | palette | #eff1f3 (dark #2c313a, hcDark #ffffff, hcLight #102d7b) | Selection bg. |
| `--gui3-selection-fg` | palette | #1f2328 (dark #d7dae0, hcDark #000000, hcLight #ffffff) | Selection fg. |
| `--gui3-selection-inactive-bg` | palette | #eff1f3 (dark #323842, hcDark #262626, hcLight #dddddd) | Selection inactive bg. |
| `--gui3-selection-inactive-fg` | palette | #1f2328 (dark #d7dae0, hcDark #ffffff, hcLight #000000) | Selection inactive fg. |
| `--gui3-focus-ring` | palette | #0969da (dark #61afef, hcDark #fce100, hcLight #0000aa) | Focus ring. |
| `--gui3-input-bg` | palette | #ffffff (dark #1d1f23, hcDark #000000, hcLight #ffffff) | Input bg. |
| `--gui3-input-fg` | palette | #1f2328 (dark #abb2bf, hcDark #ffffff, hcLight #000000) | Input fg. |
| `--gui3-input-border` | palette | #8b9095 (dark #737578, hcDark #ffffff, hcLight #000000) | Input border. |
| `--gui3-button-bg` | palette | #1f883d (dark #404754, hcDark #ffffff, hcLight #102d7b) | Button bg. |
| `--gui3-button-fg` | palette | #ffffff (dark #ffffff, hcDark #000000, hcLight #ffffff) | Button fg. |
| `--gui3-button-hover-bg` | palette | #1a7f37 (dark #4d5565, hcDark #e6e6e6, hcLight #001f66) | Button hover bg. |
| `--gui3-link-fg` | palette | #0969da (dark #61afef, hcDark #6fcfff, hcLight #0000aa) | Link fg. |
| `--gui3-widget-bg` | palette | #ffffff (dark #21252b, hcDark #000000, hcLight #ffffff) | Widget bg. |
| `--gui3-widget-fg` | palette | #1f2328 (dark #cccccc, hcDark #ffffff, hcLight #000000) | Widget fg. |
| `--gui3-widget-border` | palette | #d0d7de (dark #181a1f, hcDark #ffffff, hcLight #000000) | Widget border. |
| `--gui3-shadow-color` | palette | #00000029 (dark #0000005c, hcDark #00000000, hcLight #00000000) | Shadow color. |
| `--gui3-error-fg` | palette | #cf222e (dark #f48771, hcDark #ff9d9d, hcLight #8b0000) | Error fg. |
| `--gui3-warning-fg` | palette | #966400 (dark #d19a66, hcDark #ffe15e, hcLight #584100) | Warning fg. |
| `--gui3-info-fg` | palette | #0969da (dark #61afef, hcDark #6fcfff, hcLight #002080) | Info fg. |
| `--gui3-badge-bg` | palette | #0969da (dark #282c34, hcDark #ffffff, hcLight #000000) | Badge bg. |
| `--gui3-badge-fg` | palette | #ffffff (dark #d7dae0, hcDark #000000, hcLight #ffffff) | Badge fg. |
| `--gui3-success-fg` | palette | #1a7f37 (dark #8cc265, hcDark #82f79d, hcLight #075700) | Passing executable check, paired with a checkmark and a status label. |
| `--gui3-disabled-fg` | palette | #b0b0b0 (dark #7a7c80, hcDark #a5a5a5, hcLight #767676) | Unavailable command label and icon. Use a native disabled state and explain the prerequisite where it can be read. |
| `--gui3-syntax-keyword-fg` | palette | #cf222e (dark #c678dd, hcDark #d8adff, hcLight #5f157f) | A keyword in the token inspector’s code sample. |
| `--gui3-syntax-string-fg` | palette | #0a3069 (dark #98c379, hcDark #9cf0b4, hcLight #145c21) | A string in the token inspector’s code sample. |
| `--gui3-syntax-comment-fg` | palette | #6e7781 (dark #8f939c, hcDark #c2c2c2, hcLight #535353) | A comment in the token inspector’s code sample. |
