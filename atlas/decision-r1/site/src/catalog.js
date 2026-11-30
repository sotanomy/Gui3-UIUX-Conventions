// Public names and behavior correspond to @gui3/ux-core 0.1.0.
export const groups = [
  {
    id: 'input',
    title: 'Input & focus',
    icon: 'input',
    primary: 'BasePressable',
    description:
      'Activate commands and move keyboard focus within a group of controls.',
  },
  {
    id: 'overlays',
    title: 'Overlays & portals',
    icon: 'layers',
    primary: 'registerOverlay',
    description:
      'Open an inspector in the right document, dismiss it and return to the trigger.',
  },
  {
    id: 'pointer',
    title: 'Pointer intent',
    icon: 'pointer',
    primary: 'attachHoverIntent',
    description:
      'Keep a preview open while the pointer crosses the gap to its panel.',
  },
  {
    id: 'icons',
    title: 'Icons & adapters',
    icon: 'icons',
    primary: 'Icon',
    description:
      'Render atlas glyphs and translate between GUI3 names, numeric IDs and host icons.',
  },
];

const param = (name, type, description) => ({ name, type, description });
const key = (key, action) => ({ key, action });
const state = (name, description) => ({ name, description });

export const entries = [
  {
    id: 'BasePressable',
    title: 'Command button',
    group: 'input',
    description:
      'Turn a native button press into a command with an optional entity ID. Your controller executes the command.',
    signature:
      '<BasePressable onCommand={handler} entityId={id} pending={busy}>…</BasePressable>',
    params: [
      param(
        'onCommand',
        '(command: PressCommand) => void',
        'Required. Receives { type: "press" } and the numeric entityId when supplied.'
      ),
      param(
        'entityId',
        'number',
        'Optional identity for the object the action targets. Zero is a valid ID.'
      ),
      param(
        'pending',
        'boolean',
        'Keeps the button focusable while blocking activation. Defaults to false.'
      ),
      param(
        'disabled',
        'boolean',
        'Applies native button disabling. Defaults to false.'
      ),
      param(
        'button props / ref',
        'ButtonHTMLAttributes / ref',
        'Pass children, accessible names, form attributes and a button ref. The default type is "button".'
      ),
    ],
    example: `import { BasePressable, Icon } from '@gui3/ux-core';

export function InspectButton({ id, busy, inspect }: {
  id: number; busy: boolean; inspect: (id: number) => void;
}) {
  return (
    <BasePressable entityId={id} pending={busy} aria-label="Inspect row"
      onCommand={command => {
        if (command.entityId !== undefined) inspect(command.entityId);
      }}>
      <Icon name="inspect" />
    </BasePressable>
  );
}`,
    keys: [
      key('Tab', 'Focus an enabled button.'),
      key('Enter', 'Activate the focused button.'),
      key('Space', 'Activate on release using native button behavior.'),
    ],
    states: [
      state(
        'Ready',
        'A pointer click or keyboard activation emits a press command.'
      ),
      state(
        'Pending',
        'aria-busy and aria-disabled are true. Repeated activation is suppressed.'
      ),
      state(
        'Disabled',
        'The browser removes the disabled button from sequential focus.'
      ),
    ],
    related: ['attachRovingFocus', 'Icon'],
  },
  {
    id: 'attachRovingFocus',
    title: 'Roving focus',
    group: 'input',
    description:
      'Give a toolbar one Tab stop. Arrow keys move among eligible controls while the feature owns selection.',
    signature: 'attachRovingFocus(container, options?) → { refresh, dispose }',
    params: [
      param(
        'container',
        'HTMLElement',
        'The common parent of the controls. Give a toolbar its role and accessible name.'
      ),
      param(
        'selector',
        'string',
        'Matches eligible descendants. Defaults to [data-gui3-roving-item].'
      ),
      param(
        'orientation',
        '"horizontal" | "vertical" | "both"',
        'Chooses the active arrow keys. Defaults to horizontal.'
      ),
      param(
        'loop',
        'boolean',
        'Wraps at the first and last item by default. Set false to stop at an edge.'
      ),
    ],
    example: `import { attachRovingFocus } from '@gui3/ux-core/dom';

// Mark the toolbar role and accessible name in its markup.
// <div role="toolbar" aria-label="Tools"><button>Inspect</button>…</div>
export function bindToolbar(toolbar: HTMLElement) {
  const focus = attachRovingFocus(toolbar, {
    selector: 'button',
    orientation: 'horizontal',
    loop: false,
  });
  return () => focus.dispose();
}`,
    keys: [
      key(
        'Tab',
        'Enter the group at its current tab stop, or move on to the next control.'
      ),
      key(
        '← / →',
        'Move through a horizontal group, respecting text direction.'
      ),
      key('↑ / ↓', 'Move through a vertical group.'),
      key('Home / End', 'Focus the first or last eligible item.'),
    ],
    states: [
      state(
        'Current',
        'One eligible item has tabindex="0". Other items in this group get -1.'
      ),
      state(
        'Collection changed',
        'The observer refreshes eligibility after controls are added, removed, hidden or disabled. Call refresh() for other changes.'
      ),
      state(
        'Editing',
        'Arrow keys used by text inputs and editable descendants retain their native behavior.'
      ),
      state('Disposed', 'Original tabindex attributes are restored.'),
    ],
    related: ['BasePressable', 'registerOverlay'],
  },
  {
    id: 'registerOverlay',
    title: 'Overlay stack',
    group: 'overlays',
    description:
      'Dismiss the frontmost panel in its document and restore focus to its trigger. A modal uses a native dialog.',
    signature:
      'registerOverlay({ trigger, element, modal?, onDismiss? }) → { dismiss, dispose }',
    params: [
      param(
        'trigger',
        'HTMLElement',
        'Connected invoking control. It must belong to the same document as the panel.'
      ),
      param(
        'element',
        'HTMLElement',
        'Connected panel. For a modal, pass a closed native <dialog>.'
      ),
      param(
        'modal',
        'boolean',
        'Calls showModal() when true. Defaults to false.'
      ),
      param(
        'onDismiss',
        '(reason: DismissReason) => void',
        'Receives "escape", "outside" or "programmatic". Remove or hide an ordinary panel here.'
      ),
    ],
    example: `import { registerOverlay } from '@gui3/ux-core/dom';

// Provide a connected, closed <dialog aria-label="Inspector"> with a close button.
export function openInspector(trigger: HTMLButtonElement,
  dialog: HTMLDialogElement, closeButton: HTMLButtonElement) {
  const close = () => overlay.dismiss();
  const release = () => closeButton.removeEventListener('click', close);
  const overlay = registerOverlay({
    trigger, element: dialog, modal: true, onDismiss: release,
  });
  closeButton.addEventListener('click', close);
  return () => {
    release();
    overlay.dispose();
  };
}`,
    keys: [
      key(
        'Escape',
        'Dismiss the top overlay and attempt to focus its trigger.'
      ),
      key(
        'Tab / Shift+Tab',
        'In a modal dialog, the browser contains focus inside the dialog.'
      ),
    ],
    states: [
      state(
        'Open',
        'A primary pointer press outside the top overlay dismisses it. The trigger itself is excluded.'
      ),
      state(
        'Nested',
        'Dismissing the top panel leaves the underlying registration active.'
      ),
      state(
        'Dismissed',
        'dismiss() closes a native modal and calls onDismiss. An eligible trigger regains focus.'
      ),
      state(
        'Disposed',
        'dispose() releases the registration without calling onDismiss. Dispose nested overlays from the inside out.'
      ),
    ],
    related: ['Portal', 'createPortalHost', 'attachHoverIntent'],
  },
  {
    id: 'Portal',
    title: 'React portal',
    group: 'overlays',
    description:
      'Render React children in a host attached to the trigger’s document, with its theme and density.',
    signature: '<Portal trigger={element} tokensHref={url}>…</Portal>',
    params: [
      param(
        'trigger',
        'Element | null',
        'A connected element anchors document and theme ownership. Pass null until it is available.'
      ),
      param(
        'tokensHref',
        'string',
        'Optional URL for a token stylesheet to install in the owning document.'
      ),
      param(
        'children',
        'ReactNode',
        'The content to render. The feature provides its placement and interactions.'
      ),
    ],
    example: `import { useState } from 'react';
import { Portal } from '@gui3/ux-core';

export function RenderLocation() {
  const [anchor, setAnchor] = useState<HTMLSpanElement | null>(null);
  return <>
    <span ref={setAnchor}>Scene inspector</span>
    <Portal trigger={anchor}>
      <p>Rendered in the inspector’s document.</p>
    </Portal>
  </>;
}`,
    keys: [],
    states: [
      state(
        'Awaiting trigger',
        'With a null trigger, including during server rendering, the portal renders nothing.'
      ),
      state(
        'Mounted',
        'Children share a .gui3-root in the owning document or inside the nearest open ancestor dialog.'
      ),
      state(
        'Trigger changed',
        'A new trigger or token URL recreates the host. Unmounting removes it.'
      ),
    ],
    related: ['createPortalHost', 'registerOverlay'],
  },
  {
    id: 'createPortalHost',
    title: 'DOM portal host',
    group: 'overlays',
    description:
      'Create a themed container for DOM content, including controls launched from a secondary document or an open dialog.',
    signature:
      'createPortalHost(trigger, { tokensHref? }?) → { element, dispose }',
    params: [
      param(
        'trigger',
        'Element',
        'A connected element in a live document with a body.'
      ),
      param(
        'tokensHref',
        'string',
        'Optional token stylesheet URL. A matching link is reused in this document.'
      ),
    ],
    example: `import { createPortalHost } from '@gui3/ux-core/dom';

export function mountReadout(trigger: HTMLElement, text: string) {
  const host = createPortalHost(trigger);
  const output = trigger.ownerDocument.createElement('output');
  output.textContent = text;
  host.element.append(output);
  return () => host.dispose();
}`,
    keys: [],
    states: [
      state(
        'Mounted',
        'The host is placed in the document body or the nearest open ancestor dialog.'
      ),
      state(
        'Theme changed',
        'Changes to context attributes, classes and inline styles along the trigger’s original ancestor path update the host.'
      ),
      state(
        'Moved trigger',
        'Recreate the host after moving the trigger to another parent or document.'
      ),
      state(
        'Disposed',
        'The container and its observer are removed. A token stylesheet installed in the document is retained.'
      ),
    ],
    related: ['Portal', 'registerOverlay'],
  },
  {
    id: 'attachHoverIntent',
    title: 'Hover intent',
    group: 'pointer',
    description:
      'Delay accidental openings and let a pointer cross the gap to a preview. Explicit open() and close() calls work immediately.',
    signature: 'attachHoverIntent(trigger, options) → { open, close, dispose }',
    params: [
      param(
        'trigger',
        'HTMLElement',
        'The element that receives pointer-enter and pointer-leave events.'
      ),
      param(
        'getPanel',
        '() => HTMLElement | null',
        'Return the current panel. Make it visible synchronously in onOpen when possible.'
      ),
      param(
        'onOpen / onClose',
        '() => void',
        'Show or hide the application’s preview and update its accessible state.'
      ),
      param(
        'openDelay / closeDelay',
        'number (ms)',
        'Open after 180 ms and close after 140 ms by default.'
      ),
      param(
        'transitDelay',
        'number (ms)',
        'Bounds the trip across the gap. Defaults to 650 ms, with closeDelay as the minimum.'
      ),
    ],
    example: `import { attachHoverIntent } from '@gui3/ux-core/dom';

// Give the preview a unique id and the button an accessible name.
export function bindPreview(button: HTMLButtonElement, panel: HTMLElement) {
  const show = (visible: boolean) => {
    panel.hidden = !visible;
    button.setAttribute('aria-expanded', String(visible));
  };
  show(false);
  button.setAttribute('aria-controls', panel.id);
  const hover = attachHoverIntent(button, {
    getPanel: () => panel,
    onOpen: () => show(true), onClose: () => show(false),
  });
  const toggle = () => panel.hidden ? hover.open() : hover.close();
  const escape = (event: KeyboardEvent) => {
    if (event.key === 'Escape' && !event.defaultPrevented && !panel.hidden) {
      hover.close();
    }
  };
  button.addEventListener('click', toggle);
  button.ownerDocument.addEventListener('keydown', escape);
  return () => {
    button.removeEventListener('click', toggle);
    button.ownerDocument.removeEventListener('keydown', escape);
    hover.close();
    hover.dispose();
  };
}`,
    keys: [
      key(
        'Enter / Space',
        'The example’s native button toggles the preview through its click handler.'
      ),
      key('Escape', 'The example’s key handler closes an open preview.'),
    ],
    states: [
      state(
        'Waiting',
        'Leaving the trigger before openDelay expires cancels opening. Touch pointer events do not start a hover.'
      ),
      state(
        'In transit',
        'Pointer travel toward the panel keeps it open for the bounded transit interval.'
      ),
      state(
        'Inside panel',
        'Entering cancels a pending close. Leaving a panel that contains keyboard focus preserves the preview.'
      ),
      state(
        'Disposed',
        'Timers and listeners are released. Call close() first when the application also needs onClose.'
      ),
    ],
    related: ['inSafeTriangle', 'registerOverlay', 'BasePressable'],
  },
  {
    id: 'inSafeTriangle',
    title: 'Safe triangle',
    group: 'pointer',
    description:
      'Test whether a pointer point lies in the corridor from a departure point to the panel’s facing edge.',
    signature: 'inSafeTriangle(origin, point, box) → boolean',
    params: [
      param(
        'origin',
        '{ x: number; y: number }',
        'Pointer position when it left the trigger, in client coordinates.'
      ),
      param(
        'point',
        '{ x: number; y: number }',
        'Pointer position to test, in the same coordinate system.'
      ),
      param(
        'box',
        '{ top; bottom; left; right }',
        'Panel edges in client coordinates. A DOMRect from getBoundingClientRect() is compatible.'
      ),
    ],
    example: `import { inSafeTriangle } from '@gui3/ux-core/dom';

const origin = { x: 0, y: 30 };
const box = { left: 100, right: 160, top: 10, bottom: 50 };
const towardPanel = inSafeTriangle(origin, { x: 50, y: 30 }, box); // true
const awayFromPanel = inSafeTriangle(origin, { x: 50, y: 70 }, box); // false`,
    keys: [],
    states: [
      state(
        'Inside',
        'A point inside or on the boundary of a nonzero-area corridor returns true.'
      ),
      state('Outside', 'A point beyond the corridor returns false.'),
      state(
        'No gap',
        'An origin inside the panel produces no corridor. A zero-area triangle also returns false.'
      ),
    ],
    related: ['attachHoverIntent'],
  },
  {
    id: 'Icon',
    title: 'Workbench icon',
    group: 'icons',
    description:
      'Render one of the eight workbench glyphs as an SVG that follows the current foreground color.',
    signature: '<Icon name="inspect" size="standard" label="Inspector" />',
    params: [
      param(
        'name',
        'WorkbenchIconName',
        'search, filter, sort-precedence, list-tree, settings, ellipsis, inspect or copy.'
      ),
      param(
        'size',
        'IconSize',
        'compact, standard, status or activity, or 12, 14, 16, 20, 24, 28 or 36. Defaults to standard.'
      ),
      param(
        'label',
        'string | null',
        'Give an informative image a nonblank name. Omit the label for a decorative glyph.'
      ),
      param('className', 'string', 'Optional class applied to the SVG.'),
    ],
    example: `import { Icon } from '@gui3/ux-core/icons';

export function InspectionStatus() {
  return <span>
    <Icon name="inspect" size="status" /> Inspection ready
  </span>;
}`,
    keys: [],
    states: [
      state(
        'Decorative',
        'An unlabeled SVG has aria-hidden="true". Put the accessible action name on its button.'
      ),
      state(
        'Informative',
        'A labeled SVG has role="img" and uses the trimmed label as its accessible name.'
      ),
      state(
        'Unsupported input',
        'A missing vector or unknown size throws RangeError. A blank label throws TypeError.'
      ),
    ],
    related: ['CommercialIcon', 'createIconAdapter', 'BasePressable'],
  },
  {
    id: 'CommercialIcon',
    title: 'Commercial icon',
    group: 'icons',
    description:
      'Opt into the 1,228 redistributable vectors from the GUI3 Icon Atlas, including the empty blank glyph.',
    signature: '<CommercialIcon name="register-database" size="activity" />',
    params: [
      param(
        'name',
        'CommercialIconName',
        'A canonical name with a vector in the commercial catalog.'
      ),
      param(
        'size',
        'IconSize',
        'Uses the same named slots and numeric sizes as Icon. Defaults to standard.'
      ),
      param(
        'label',
        'string | null',
        'A nonblank label names the SVG. Omission makes it decorative.'
      ),
      param('className', 'string', 'Optional class applied to the SVG.'),
    ],
    example: `import { CommercialIcon } from '@gui3/ux-core/icons/commercial';

export function RegisterSource() {
  return <CommercialIcon name="register-database"
    size="activity" label="Register database" />;
}`,
    keys: [],
    states: [
      state(
        'Rendered',
        'Importing this entry brings in the full commercial vector table.'
      ),
      state(
        'Blank',
        'The canonical blank name intentionally renders an SVG with no path.'
      ),
      state(
        'Unavailable vector',
        'Internal-only names may pass isIconName() but cannot be rendered by this adapter.'
      ),
    ],
    related: ['Icon', 'isIconName', 'createIconAdapter'],
  },
  {
    id: 'createIconAdapter',
    title: 'Custom icon set',
    group: 'icons',
    description:
      'Bind a chosen set of trusted SVG paths to canonical atlas names and get a React component for that subset.',
    signature:
      'createIconAdapter(paths) → (props: IconProps<Name>) => ReactElement',
    params: [
      param(
        'paths',
        'Readonly<Record<Name, string>>',
        'Maps atlas names to SVG path data in the 1200 × 1200 atlas coordinate system.'
      ),
      param(
        'returned component',
        'IconProps<Name>',
        'Accepts only the bound names and supports the standard size, label and className props.'
      ),
    ],
    example: `import { createIconAdapter } from '@gui3/ux-core/icons';

// Bind the GUI3 atlas "filter" path once, at module scope.
const FilterGlyph = createIconAdapter({
  filter: 'M1124 148V276L752 632V1048H452V632L76 276V148ZM524 600V976H676V600L1052 244V224H152V244Z',
});

export function FilterIndicator() {
  return <FilterGlyph name="filter" size="compact" label="Filter applied" />;
}`,
    keys: [],
    states: [
      state(
        'Bound',
        'The adapter copies the map, so later changes to the original map have no effect.'
      ),
      state(
        'Invalid map',
        'Unknown atlas names and missing path data are rejected during construction. Only blank may use an empty path.'
      ),
      state(
        'Unknown to subset',
        'Rendering a name absent from this map throws RangeError.'
      ),
    ],
    related: ['Icon', 'CommercialIcon', 'isIconName'],
  },
  {
    id: 'isIconName',
    title: 'Name validation',
    group: 'icons',
    description:
      'Narrow an unknown value to a canonical GUI3 atlas name before accepting it from a host or saved setting.',
    signature: 'isIconName(value: unknown): value is IconName',
    params: [
      param(
        'value',
        'unknown',
        'An exact, case-sensitive atlas identifier. A wrapper object or decorated label is not an identifier.'
      ),
    ],
    example: `import { isIconName, toThemeIcon } from '@gui3/ux-core/icons';

export function readIconPreference(value: unknown) {
  return isIconName(value) ? toThemeIcon(value) : toThemeIcon('inspect');
}`,
    keys: [],
    states: [
      state(
        'Recognized',
        'Returns true for an exact name in the 1,300-name catalog, including internal-only names.'
      ),
      state(
        'Unrecognized',
        'Returns false for other strings and non-string values.'
      ),
    ],
    related: ['fromThemeIcon', 'iconNameById', 'createIconAdapter'],
  },
  {
    id: 'iconNameById',
    title: 'Numeric ID lookup',
    group: 'icons',
    description:
      'Resolve a stored numeric atlas ID to its canonical name using the pinned catalog.',
    signature: 'iconNameById(id: number): IconName | undefined',
    params: [
      param(
        'id',
        'number',
        'Zero-based index into GUI3 Icon Atlas 6.5.1. Valid IDs in this release are 0 through 1299.'
      ),
    ],
    example: `import { iconNameById } from '@gui3/ux-core/icons';

const savedName = iconNameById(1236); // "register-database"
const unknownName = iconNameById(-1); // undefined
export const restoredName = savedName ?? 'inspect';`,
    keys: [],
    states: [
      state('Found', 'Returns the name at the exact catalog position.'),
      state(
        'Invalid ID',
        'A negative, fractional or out-of-range number returns undefined. Numeric strings are not converted.'
      ),
    ],
    related: ['isIconName', 'toThemeIcon'],
  },
  {
    id: 'toThemeIcon',
    title: 'Create a theme icon',
    group: 'icons',
    description:
      'Pass a canonical name to a host as a plain { id } descriptor or construct the host’s own icon type.',
    signature: 'toThemeIcon(name, create?) → { id: name } | Result',
    params: [
      param('name', 'IconName', 'A canonical GUI3 atlas ID.'),
      param(
        'create',
        '(id: Name) => Result',
        'Optional factory called with the validated name. Its return value passes through.'
      ),
    ],
    example: `import { toThemeIcon } from '@gui3/ux-core/icons';

export const descriptor = toThemeIcon('inspect'); // { id: "inspect" }

// An extension can pass id => new vscode.ThemeIcon(id).
export function copyActionIcon<T>(makeHostIcon: (id: string) => T) {
  return toThemeIcon('copy', makeHostIcon);
}`,
    keys: [],
    states: [
      state(
        'Descriptor',
        'A plain object containing the canonical id is returned by default.'
      ),
      state(
        'Native instance',
        'With a factory, the result has the type returned by the host constructor.'
      ),
      state(
        'Unknown ID',
        'An unrecognized name throws RangeError before the factory runs.'
      ),
    ],
    related: ['fromThemeIcon', 'isIconName', 'iconNameById'],
  },
  {
    id: 'fromThemeIcon',
    title: 'Read a theme icon',
    group: 'icons',
    description:
      'Extract a canonical GUI3 name from a theme icon supplied by a host.',
    signature:
      'fromThemeIcon(icon: ThemeIconLike | null | undefined): IconName | undefined',
    params: [
      param(
        'icon',
        '{ readonly id: string } | null | undefined',
        'A host icon or structural descriptor with an id property.'
      ),
    ],
    example: `import { fromThemeIcon } from '@gui3/ux-core/icons';

const canonical = fromThemeIcon({ id: 'copy' }); // "copy"
const decorated = fromThemeIcon({ id: '$(copy)' }); // undefined
export const menuIconName = canonical ?? 'ellipsis';`,
    keys: [],
    states: [
      state(
        'Recognized',
        'Returns the canonical name when the descriptor’s id is in the atlas.'
      ),
      state(
        'Unrecognized',
        'Null, an unknown ID or decorated label syntax produces undefined. Choose a fallback in the consumer.'
      ),
    ],
    related: ['toThemeIcon', 'isIconName'],
  },
];
