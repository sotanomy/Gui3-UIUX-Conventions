# GUI3 Containers 0.2.0

N07 supplies the frame, pane layout, grouped content and overlay surfaces inside a GUI3 workbench. The consuming feature owns the selected subject, its data and its commands. The host supplies the available space, theme and density.

Version 0.13.0 adds eight Tier-2 specialized workspace frames (29 registered runtime containers). Version 0.2.0 added the eight Tier-1 Core Workbench containers (`WorkbenchShell`, `TitleBar`, `StatusBar`, `ActivityBar`, `DockPanel`, `EditorGroupContainer`, `ContextMenu`/`MenuBar` and `QuickPick`), for 21 registered runtime containers. Version 0.1.0 shipped the standalone React workbench package, including independent `CollapsibleSection` disclosures and `NestedActivityBar`. Alpha.3 added eight containers to the three available in alpha.2; shared workbenches combining Charts, Tree, Table or Forms continue to use `0.1.0-alpha.3`. Existing sidebar, sash and toolbar consumers can keep their imports and callbacks.

## Install and use

Download the four tarballs first. Install them together in a React application so npm can resolve the private package graph.

```sh
npm install ./gui3-tokens-0.4.0.tgz ./gui3-ux-core-0.1.0.tgz ./gui3-primitives-0.1.0-alpha.2.tgz ./gui3-containers-0.2.0.tgz react@19 react-dom@19
```

```tsx
import {useState} from 'react';
import {SidebarViewFrame, SplitPane, Toolbar} from '@gui3/containers';
import '@gui3/tokens/tokens.css';
import '@gui3/primitives/styles.css';
import '@gui3/containers/styles.css';

export function SignalWorkspace() {
  const [signal, select] = useState(0);
  const names = ['Capture clock', 'Stream ready'];
  return <section className="gui3-root" data-gui3-theme="light" data-gui3-density="compact">
    <Toolbar label="Signal actions"
      actions={[{id: 'next', label: 'Inspect next signal', shortLabel: 'Next', icon: 'inspect'}]}
      onCommand={command => { if (command.id === 'next') select(i => 1 - i); }}/>
    <SplitPane primaryLabel="Signals pane width" defaultSize={240} storageKey="signals.explorer"
      minSecondarySize={120}
      primary={<SidebarViewFrame title="Signals">{names[signal]}</SidebarViewFrame>}>
      <article aria-label="Signal inspector">{names[signal]}</article>
    </SplitPane>
  </section>;
}
```

### NestedActivityBar

Alpha.5 adds a feature-owned sidebar with a vertical activity rail and a horizontal child-view row. A sibling editor slot stays mounted while users switch tools. Supply stable group and view IDs and descriptive labels. The example uses host-supplied icons and shortcut hints.

```tsx
import {useState} from 'react';
import {NestedActivityBar, type ActivityGroup, type NestedActivityState} from '@gui3/containers';
import {Icon} from '@gui3/ux-core/icons';

const groups: ActivityGroup[] = [
  {id: 'workspace', label: 'Workspace', icon: <Icon name="inspect"/>, views: [
    {id: 'files', label: 'Files', icon: <Icon name="inspect"/>},
    {id: 'search', label: 'Search', icon: <Icon name="search"/>, shortcut: 'Ctrl+Shift+F'}
  ]},
  {id: 'analysis', label: 'Analysis', icon: <Icon name="filter"/>, views: [
    {id: 'signals', label: 'Signals', icon: <Icon name="filter"/>}
  ]}
];

export function EngineeringWorkspace() {
  const [state, setState] = useState<NestedActivityState>();
  return <section className="gui3-root" style={{height: 420}}>
    <NestedActivityBar groups={groups} state={state} onStateChange={setState}
      renderPanel={(group, view) => <h2>{view?.label ?? group.label}</h2>}
      editor={<textarea aria-label="Editor draft"/>}/>
  </section>;
}
```

The state contains the current group, last selected child per group and pinned view IDs per group. Supply `defaultState` to seed uncontrolled use, or `state` and `onStateChange` for controlled use. Save the returned state per workspace when cross-session persistence is desired. Duplicate IDs within a scope are invalid. A removed selection falls back to the first registered item. An empty group passes an undefined view to the panel renderer. Set `defaultPinned: false` to register a child in the chooser only. Selecting it temporarily reveals its icon without changing its pin.

Arrow keys move focus in each toolbar's orientation. Home and End move to its ends. Enter or Space activates the focused item. The chooser lists every registered child, its optional shortcut hint and a separate pin control. Up/Down move within the choice or pin column. Escape returns to the chooser trigger. Resizing the sidebar preserves state and reserves room for that trigger. The active child takes priority over excess pins. N01 horizontal-strip targets use the compact 28 px control metric in the 35 px header. N03 controls larger content density profiles independently from primary chrome geometry.

Set `--gui3-sidebar-width` on the host to size the sidebar when an editor slot is present. Set `primaryRail="host"` when the Code-OSS host already owns the primary rail, feed its current activity through controlled `state.activeGroupId` and place the existing primary rail outside this container. The host owns actual commands and shortcuts, durable storage, and feature drafts. Slot content can manage several mounted child panels when their local state should survive switching. Code-OSS extension or fork integration requires separate native QA.

### SplitPane

The first slot occupies the logical inline-start edge. The separator points to that pane through `aria-controls`, announces its current width in CSS pixels and accepts pointer, touch and keyboard input. Left and Right arrows move 8 px. Shift increases the step to 32 px. Home and End select the current bounds. In a right-to-left workbench the arrows still move the sash in the direction pressed. Escape or loss of pointer capture cancels a drag. The parent retains selection and inspector state while the layout changes.

Set `defaultSize` for an uncontrolled pane. An optional, workspace-specific `storageKey` remembers the last committed size in the owning window's local storage. Restricted storage falls back to memory. The N03 sidebar width and minimum supply the defaults. Set `minSecondarySize` to reserve space for the content. If both requested minimums exceed the available width, the primary pane yields. The requested width returns when the host grows again.

Set `size` and handle `onCommand={({size}) => setWidth(size)}` for a controlled pane. A numeric input can write to the same state for direct entry. The live drag preview writes one CSS property per animation frame and updates the separator value. Keyboard changes and the end of a drag emit `{type: 'resizePane', size}`. Controlled mode leaves persistence to its owner.

### Toolbar and ActionBar

Both names reference the same component. Supply ordered actions with unique stable IDs, an accessible full label and an N05 workbench glyph. N06 Button owns activation. N05 roving focus owns Left, Right, Home and End. A disabled action is skipped. The toolbar emits `{type: 'invokeAction', id}`.

| Measured toolbar width | Rendering |
| --- | --- |
| Above 735 px | Glyph and full label |
| 531 through 735 px | Glyph and short label, falling back to the full label |
| 530 px and below | Glyph, optional badge and full accessible name |

The inline row uses the N03 toolbar height for its active density. A badge remains visible and associated with its action. If a long action list exceeds the available space, the row scrolls horizontally. Focused actions scroll into view. For the eight names accepted by the built-in renderer, use N05's `WorkbenchIconName` type.

### SidebarViewFrame

Use the title and optional actions in the header, and pass the feature's scrolling content as children. The surrounding host sets the available height. To pin the toolbar above the remaining space, give the host two grid rows, `auto minmax(0, 1fr)`.

## Tier-1 Core Workbench containers (0.2.0)

```tsx
import {WorkbenchShell, TitleBar, ActivityBar, EditorGroupContainer, DockPanel, StatusBar} from '@gui3/containers';

<WorkbenchShell label="GUI3 workbench"
  titleBar={<TitleBar title="GUI3" commandLabel="Search GUI3" onCommandTrigger={openQuickPick}/>}
  activityBar={<ActivityBar items={activities} activeId={0} onActivate={setActivity}/>}
  primarySidebar={<ExplorerView/>}
  editor={<EditorGroupContainer tabs={tabs} activeId={active} onActivate={setActive}
    onClose={(id, next) => closeTab(id, next)} renderEditor={tab => <Editor file={tab.id}/>}/>}
  panel={<DockPanel views={[{id: 0, label: 'Problems', content: <Problems/>}]}/>}
  statusBar={<StatusBar items={[{id: 0, label: 'main', align: 'start', actionable: true}]} onItemCommand={runStatus}/>}/>
```

| Container | Owns | Keyboard |
|---|---|---|
| `WorkbenchShell` | Title, Activity, Primary/Secondary side bar, Editor, Panel and Status slots; `compact` (< 600 CSS px, overlay side bar), `medium` and `wide` (>= 1200) layouts | F6 / Shift+F6 cycle parts; Escape closes the compact overlay side bar and returns focus |
| `TitleBar` | 35px bar (`--gui3-title-bar-height`): window identity, command trigger, layout toggles | Roving layout toggles |
| `StatusBar` | 22px bar (`--gui3-status-bar-height`): start/end items, `progress` / `warning` / `error` tones | Roving actionable items |
| `ActivityBar` | 48px rail: active indicator, badges, overflow, footer items | Arrow / Home / End roving tabindex |
| `DockPanel` | Bottom, start or end dock: tabbed views, collapse, maximize, sash clamped by `pane-model` | Arrow tabs; sash Arrow (Shift = coarse), Home, End; Escape restores a maximized dock |
| `EditorGroupContainer` | Tab strip + editor pane: pinned-first order, dirty marker, split request, empty state | Arrow / Home / End; Delete or Ctrl/Cmd+W closes and focuses the neighbour |
| `ContextMenu` / `MenuBar` | Portal menu with submenus, checkable items, separators; menubar wrapper | Arrows, typeahead, ArrowRight/Left for submenus and sibling menus, Escape returns focus to the opener |
| `QuickPick` | Filterable single/multi-select picker in the palette dialog surface, empty state | Arrows, Home/End, PageUp/PageDown, Space toggles (multi), Enter accepts, Escape returns focus |

Every identifier accepts `0` (ID 0 safety): presence checks use `!= null` and keys distinguish `0` from `'0'`.

## Build and check

Unzip the source, open its package directory, then supply the released foundation and candidate tarballs alongside the project. Substitute the actual download paths in this command.

```sh
npm install --no-save ../gui3-tokens-0.4.0.tgz ../gui3-lint-0.1.0.tgz ../gui3-ux-core-0.1.0.tgz ../gui3-primitives-0.1.0-alpha.2.tgz react@19 react-dom@19
npm run check
npm pack
```

The source includes AGENTS.md, TypeScript, CSS, the registry, Node regression tests and the canonical N07 graph record. The check command builds and type-checks the package, exercises the registry and controls, and runs N04 lint with zero warnings allowed. TypeScript emits ESM and declarations. Installable tarballs contain the compiled modules. The package exports the registry at `@gui3/containers/registry`.

## Structural containers

| Export | Consumer contract |
| --- | --- |
| CollapsibleSection | Supply a title and children. Use `open` with `onOpenChange` for a controlled section, or `defaultOpen` for local disclosure. Its children remain mounted when collapsed. |
| Tabs | Supply a label and items with stable unique `id`, `label` and `content`. `value` and `onValueChange` control selection. Arrow keys move focus in manual mode, then Enter or Space selects. In automatic mode, moving focus selects. Switching tabs preserves mounted panels. |
| Card | Group related content with an optional title and adjacent actions. |
| ScrollArea | Supply a descriptive label and choose a vertical, horizontal or two-axis viewport. A forwarded ref exposes its scrolling element. |

## Dialogs, previews and commands

`Modal`, `Drawer` and `CommandPalette` take an opening control's `triggerRef`, a controlled `open` value and `onClose`. Modal and Drawer accept a title, content, initial focus and a return-focus ref. Use the optional return target when the command removes its opening control. Set the drawer's logical side to `start` or `end`. The palette accepts commands with stable IDs, labels, optional searchable keywords, and a `run` callback. Share that callback with the toolbar so both paths perform the same operation.

```tsx
import {useRef, useState} from 'react';
import {PreviewModal} from '@gui3/containers';

export function SignalPreview() {
  const trigger = useRef<HTMLButtonElement>(null);
  const [signal, setSignal] = useState('Capture clock');
  return <section className="gui3-root">
    <button onClick={() => setSignal('Capture clock')}>Capture clock</button>
    <button onClick={() => setSignal('Data ready')}>Data ready</button>
    <button ref={trigger}>Preview signal</button>
    <PreviewModal title="Signal preview" subjectId={signal} triggerRef={trigger}
      renderSubject={id => <article>{id}</article>}/>
  </section>;
}
```

With the token, primitive and container styles loaded as above, open the preview with the pointer or keyboard. Pin it on the first signal, select another signal in the editor, then expand or close the preview. A pinned preview keeps its original subject and mounted content. Closing the expanded dialog returns focus to the trigger or the consumer-provided return target. The browser fixture includes separate owning documents and nested dialogs.

## M5 status

This is a developer candidate. Native Code-OSS primary and auxiliary-window verification, N08 Tree and N09 Forms integrated under the N13 harness, and the named-device performance acceptance run remain open. See the verification evidence in the developer kit for checks run on the packed build.
