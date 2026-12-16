import type React from 'react';
import { AnatomyPage, CanvasPage, MasterDetailPage, SplitEditorPage } from './pages-layout';
import { DataTablePage, LiveLogPage, PropertyGridPage, ReorderListPage, TreePage } from './pages-data';
import { DialogFormPage, DraftStatePage, InspectorPage, NumberFieldsPage } from './pages-forms';
import { KeyboardPage, MenusPage, ToolbarOverflowPage } from './pages-commands';
import { DialogsPage, FilterPopoverPage, NotificationsPage, TooltipsPage } from './pages-overlays';
import { ProgressPage, ReadoutPage, StatesPage } from './pages-feedback';

export interface PageEntry {
  id: string;
  label: string;
  icon: string;
  Component: React.ComponentType;
  /** What the page demonstrates, one rule a line. */
  rules: readonly string[];
  /** IDs from packages/gui3-standards/contracts/pro-desktop-checklist.json. */
  checks: readonly string[];
}

export interface Family {
  id: string;
  title: string;
  /** One short word under the Activity Bar icon; it must fit the 56 px labeled tile. Defaults to the title. */
  railLabel?: string;
  icon: string;
  blurb: string;
  pages: readonly PageEntry[];
}

export const FAMILIES: readonly Family[] = [
  {
    id: 'layout',
    title: 'Layout',
    icon: 'layout',
    blurb: 'How a page divides the editor: toolbar, data, inspector, readout.',
    pages: [
      {
        id: 'anatomy',
        label: 'Page anatomy',
        icon: 'layout',
        Component: AnatomyPage,
        rules: [
          'One toolbar row at the toolbar height, then the data, then a readout line.',
          'The inspector starts at the 280 px token width and resizes with a splitter.',
          'Search, filter and refresh sit together; view toggles sit at the far end.',
        ],
        checks: ['page-anatomy', 'page-density', 'page-type-scale', 'layout-shell'],
      },
      {
        id: 'master-detail',
        label: 'Master and detail',
        icon: 'split-horizontal',
        Component: MasterDetailPage,
        rules: [
          'A narrow list on the left drives the detail on the right.',
          'With nothing selected, the detail says what to do instead of staying blank.',
          'Changing the block filter keeps the page in place and clears only the selection.',
        ],
        checks: ['navigation-view-state', 'layout-data-alignment'],
      },
      {
        id: 'split-editor',
        label: 'Split editor',
        icon: 'split-horizontal',
        Component: SplitEditorPage,
        rules: [
          'Each half has its own toolbar sized to its own width.',
          'Filters and selection are per pane, never shared.',
          'The divider is a focusable splitter with keyboard steps.',
        ],
        checks: ['layout-split-toolbar', 'resize-splitter'],
      },
      {
        id: 'canvas',
        label: 'Canvas with rulers',
        icon: 'symbol-ruler',
        Component: CanvasPage,
        rules: [
          'Tools live in a narrow palette with one Tab stop and arrow keys.',
          'Zoom sits at the end of the toolbar with its value between minus and plus.',
          'The readout shows the pointer position in real units and the snap step.',
        ],
        checks: ['input-precision', 'page-toggles', 'feedback-telemetry', 'page-overlay-geometry'],
      },
    ],
  },
  {
    id: 'data',
    title: 'Data',
    icon: 'table',
    blurb: 'Rows, trees and logs at desktop density with keyboard focus.',
    pages: [
      {
        id: 'data-table',
        label: 'Data table',
        icon: 'table',
        Component: DataTablePage,
        rules: [
          'Header cells sort and show direction with aria-sort and an arrow.',
          'Numbers are mono and right-aligned; units are muted beside them.',
          'Ctrl-click and Shift-arrow multi-select; Shift+F10 opens the row menu.',
        ],
        checks: ['density-row-purpose', 'layout-data-alignment', 'command-discovery'],
      },
      {
        id: 'tree',
        label: 'Tree outline',
        icon: 'list-tree',
        Component: TreePage,
        rules: [
          'The tree is one Tab stop; arrows move, Right opens, Left closes or goes to the parent.',
          'Rows use the list row height, indented by the indent-size token a level.',
          'A count beside each group replaces decorative badges.',
        ],
        checks: ['navigation-hierarchy', 'density-badges'],
      },
      {
        id: 'reorder-list',
        label: 'Reorderable list',
        icon: 'list-ordered',
        Component: ReorderListPage,
        rules: [
          'F2 renames, Delete removes, Ctrl+] and Ctrl+[ move, Space toggles visibility.',
          'Rename, delete and the moves have a toolbar button and a context menu item.',
          'F2 renames in place: Enter keeps, Escape restores. Delete can be undone with Ctrl+Z.',
          'Each move and delete is announced with the new position.',
        ],
        checks: ['page-list-editing', 'input-shortcuts', 'command-discovery'],
      },
      {
        id: 'property-grid',
        label: 'Property grid',
        icon: 'symbol-property',
        Component: PropertyGridPage,
        rules: [
          'One label column, so every control starts on the same line.',
          'Units sit after the value, not inside the label.',
          'Read-only values are selectable facts, not disabled inputs.',
        ],
        checks: ['page-label-column', 'page-facts', 'layout-forms'],
      },
      {
        id: 'live-log',
        label: 'Live log',
        icon: 'output',
        Component: LiveLogPage,
        rules: [
          'New lines follow only while Follow is on; scrolling back turns it off.',
          'Severity is a glyph and a word, never color alone.',
          'The log never takes focus from what you are doing.',
        ],
        checks: ['feedback-stream', 'feedback-severity'],
      },
    ],
  },
  {
    id: 'forms',
    title: 'Forms and inspectors',
    railLabel: 'Forms',
    icon: 'symbol-property',
    blurb: 'Fields, number entry and committing changes without surprises.',
    pages: [
      {
        id: 'inspector',
        label: 'Inspector panel',
        icon: 'layout-sidebar-right',
        Component: InspectorPage,
        rules: [
          'Collapsible sections with a 22 px header; two short controls can share a row.',
          'On and off state is an icon toggle with aria-pressed, never a switch or text button.',
          'Locking keeps fields in place so the layout does not jump.',
        ],
        checks: ['page-toggles', 'page-label-column', 'layout-forms'],
      },
      {
        id: 'dialog-form',
        label: 'Dialog form',
        icon: 'note',
        Component: DialogFormPage,
        rules: [
          'Labels are right-aligned with colons in a dialog.',
          'Each error sits beside its field and names the fix.',
          'The default button stays disabled until the form is valid.',
        ],
        checks: ['feedback-severity', 'overlay-modality'],
      },
      {
        id: 'number-fields',
        label: 'Number fields and units',
        icon: 'symbol-numeric',
        Component: NumberFieldsPage,
        rules: [
          'Arrow keys step, Shift steps by ten, Enter evaluates arithmetic such as 64*2.',
          'A slider pairs with the field for coarse moves; the field is for exact values.',
          'Hex and decimal are a view choice, not a second field.',
        ],
        checks: ['input-precision'],
      },
      {
        id: 'draft-state',
        label: 'Validation and draft state',
        icon: 'git-compare',
        Component: DraftStatePage,
        rules: [
          'Editing makes a draft; Apply commits once and shows Applying while it runs.',
          'The page shows applied and draft values side by side.',
          'An invalid draft explains the limit and blocks Apply.',
        ],
        checks: ['feedback-draft', 'feedback-commit'],
      },
    ],
  },
  {
    id: 'commands',
    title: 'Commands',
    railLabel: 'Menus',
    icon: 'tools',
    blurb: 'Toolbars, menus and keys that scale to small panes.',
    pages: [
      {
        id: 'toolbar-overflow',
        label: 'Toolbar and overflow',
        icon: 'ellipsis',
        Component: ToolbarOverflowPage,
        rules: [
          'Actions that do not fit move into More, last first.',
          'The toolbar never wraps to a second row.',
          'Icon actions use the action target size with a tooltip.',
        ],
        checks: ['layout-split-toolbar', 'density-target', 'command-emphasis'],
      },
      {
        id: 'menus',
        label: 'Menus and context menus',
        icon: 'menu',
        Component: MenusPage,
        rules: [
          'Menus show shortcuts at the right and check marks for state.',
          'Disabled items stay visible so users learn where commands live.',
          'Shift+F10 opens the context menu from the keyboard.',
        ],
        checks: ['command-discovery', 'command-scope', 'page-overlay-geometry'],
      },
      {
        id: 'keyboard',
        label: 'Keyboard map',
        icon: 'keyboard',
        Component: KeyboardPage,
        rules: [
          'Page keys never take the workbench keys such as Ctrl+P.',
          'Every key on this list has a visible command elsewhere.',
          'The tester shows what a key press is bound to.',
        ],
        checks: ['input-shortcuts'],
      },
    ],
  },
  {
    id: 'overlays',
    title: 'Overlays',
    railLabel: 'Popups',
    icon: 'multiple-windows',
    blurb: 'Dialogs, popovers, tooltips and message bars.',
    pages: [
      {
        id: 'dialogs',
        label: 'Dialogs',
        icon: 'window',
        Component: DialogsPage,
        rules: [
          'The default button names the act; buttons follow the platform order, Cancel last on Windows and first on macOS and Linux.',
          'Buttons share one width of at least 84 px.',
          'Escape cancels and focus returns to the opener.',
        ],
        checks: ['overlay-modality', 'command-emphasis', 'page-overlay-geometry'],
      },
      {
        id: 'filter-popover',
        label: 'Filter popover',
        icon: 'filter',
        Component: FilterPopoverPage,
        rules: [
          'Filters open in a popover anchored to the toolbar, so the header does not move.',
          'An active filter shows on the button itself.',
          'Escape or a click outside closes it.',
        ],
        checks: ['overlay-header-shift'],
      },
      {
        id: 'tooltips',
        label: 'Tooltips and truncation',
        icon: 'comment',
        Component: TooltipsPage,
        rules: [
          'Tooltips appear on keyboard focus as well as hover.',
          'A value cut off with an ellipsis shows its full text in the tooltip.',
          'Icon buttons carry a name and their shortcut.',
        ],
        checks: ['access-discovery', 'page-overlay-geometry'],
      },
      {
        id: 'notifications',
        label: 'Notifications',
        icon: 'bell',
        Component: NotificationsPage,
        rules: [
          'Messages about this page stay in this page, not in a floating toast.',
          'Each bar has a severity word, one action and a dismiss button.',
          'Bars do not time out.',
        ],
        checks: ['feedback-severity', 'density-scroll-budget'],
      },
    ],
  },
  {
    id: 'feedback',
    title: 'Feedback',
    railLabel: 'Status',
    icon: 'pulse',
    blurb: 'Readouts, progress and the states between data.',
    pages: [
      {
        id: 'readout',
        label: 'Readout and status',
        icon: 'dashboard',
        Component: ReadoutPage,
        rules: [
          'A stale reading says how old it is; a missing one says unknown, never 0.',
          'The readout line belongs to the page, separate from the workbench Status Bar.',
          'Values are mono with units.',
        ],
        checks: ['feedback-telemetry'],
      },
      {
        id: 'progress',
        label: 'Progress',
        icon: 'loading',
        Component: ProgressPage,
        rules: [
          'A known length shows a percent and Cancel.',
          'An unknown wait shows a thin bar under the toolbar.',
          'Neither blocks the rest of the page.',
        ],
        checks: ['feedback-commit', 'overlay-modality', 'page-states'],
      },
      {
        id: 'states',
        label: 'Empty and error states',
        icon: 'circle-slash',
        Component: StatesPage,
        rules: [
          'Empty says what to do next and offers the action.',
          'No match names the filter and offers to clear it.',
          'An error says what failed and offers Retry; rows that loaded stay usable.',
        ],
        checks: ['page-states', 'feedback-severity'],
      },
    ],
  },
];

export const ALL_PAGES: readonly (PageEntry & { family: Family })[] = FAMILIES.flatMap((f) => f.pages.map((p) => ({ ...p, family: f })));
