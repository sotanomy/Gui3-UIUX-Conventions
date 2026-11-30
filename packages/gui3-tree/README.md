# @gui3/tree

N08 is a virtualized React explorer for flat, immutable hierarchies. It renders files, register maps and state trees with the same component. Import `Tree` and its TypeScript types from `@gui3/tree`, and load `@gui3/tree/styles.css` after the GUI3 token, primitive and container styles.

Use it inside a `.gui3-root` surface. Give the host a definite block size and allow it to shrink in a split pane. The parent owns the pane, committed selection, expansion, filtering and application actions. Stable numeric IDs identify rows. ID zero is valid. A null parent denotes a root. Input order defines sibling order. Duplicate IDs, missing parents, cycles and blank labels are rejected when indexing the snapshot.

## Controlled React integration

```tsx
import {useState} from 'react';
import {Tree} from '@gui3/tree';
import type {TreeCommand, TreeNode} from '@gui3/tree';
import '@gui3/tokens/tokens.css';
import '@gui3/primitives/styles.css';
import '@gui3/containers/styles.css';
import '@gui3/tree/styles.css';

const nodes: readonly TreeNode[] = [
  {id: 700, parentId: null, label: 'Clock control'},
  {id: 0, parentId: 700, label: 'CONTROL'},
  {id: 1, parentId: 700, label: 'STATUS'}
];

export function RegisterTree() {
  const [expanded, setExpanded] = useState<readonly number[]>([700]);
  const [selected, setSelected] = useState<readonly number[]>([0]);
  const [active, setActive] = useState<number | null>(0);
  function apply(command: TreeCommand) {
    switch (command.type) {
      case 'focus': setActive(command.id); break;
      case 'select': setSelected(command.selectedIds); break;
      case 'expand':
        setExpanded(ids => command.expanded
          ? [...new Set([...ids, command.id])]
          : ids.filter(id => id !== command.id));
        break;
    }
  }
  return <Tree label="Registers" nodes={nodes} expandedIds={expanded}
    selectedIds={selected} activeId={active} onCommand={apply}/>;
}
```

Use `query` for an externally controlled literal label filter. Matching paths keep their ancestors. Use `contextActions` to supply numerical action IDs and accessible labels. A `context` command carries the invoked node and action IDs. An `activate` command identifies the node to open. Type declarations in the package document the exact public API.

## Keyboard and identity

Arrow keys, Home, End and typeahead navigate visible rows. Space selects and Enter activates. Shift selects a visible range. Ctrl/Cmd interactions toggle individual selections. Invoke available node actions by right-click or Shift+F10. Escape closes the menu. A hidden selected descendant retains its ID when a branch collapses. Keyboard focus moves to a visible row. Reopening a pane reveals its active target.

To connect N09, keep the inspector’s entity ID and field drafts in the consuming controller. Selection of register 0 is distinct from an empty selection. A focus-only command or a change in the rendered row window must preserve the inspector’s selected entity and draft. Resolve multi-selection explicitly in the consumer. The Dev Atlas includes a read-only inspector to exercise this boundary.

## Packaging

Install from the version-pinned N08 developer kit. It includes the local foundation tarballs, lockfiles and packed browser consumer. The N01 workbench governs visual placement. N03 governs the row pitch and theme tokens. N05 supplies icons and overlay mechanics, N06 supplies primitive actions and N07 supplies the feature’s parent layout. The canonical graph and M5 registry are exported from the package.
