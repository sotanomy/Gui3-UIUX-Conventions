import type { ContainerNode } from '../types';
import { node as node0 } from './codeoss/hover-card';
import { node as node1 } from './codeoss/hover-actions';
import { node as node2 } from './codeoss/sticky-hover';
import { node as node3 } from './codeoss/context-menu';
import { node as node4 } from './codeoss/context-menu-item';
import { node as node5 } from './codeoss/context-menu-checkbox';
import { node as node6 } from './codeoss/context-menu-submenu';
import { node as node7 } from './codeoss/context-menu-separator';
import { node as node8 } from './codeoss/context-view';
import { node as node9 } from './codeoss/modal-dialog';
import { node as node10 } from './codeoss/dialog-input';
import { node as node11 } from './codeoss/dialog-checkbox';
import { node as node12 } from './codeoss/dialog-actions';
import { node as node13 } from './codeoss/quick-pick';
import { node as node14 } from './codeoss/quick-input-validation';
import { node as node15 } from './codeoss/tree-item-context-menu';
import { node as node16 } from './codeoss/dropdown-menu';
import { node as node17 } from './vaporview/signal-context-menu';
import { node as node18 } from './vaporview/ruler-settings-menu';
import { node as node19 } from './vaporview/value-format-submenu';
import { node as node20 } from './vaporview/toolbar-tooltip';
import { node as node21 } from './vaporview/signal-name-tooltip';
import { node as node22 } from './vaporview/remote';
import { node as node23 } from './vaporview/time-unit-picker';
import { node as node24 } from './surfer/item-context-menu';
import { node as node25 } from './surfer/variable-tooltip';
import { node as node26 } from './surfer/reload-dialog';
import { node as node27 } from './surfer/server-file-window';
import { node as node28 } from './surfer/command';
import { node as node29 } from './photocraft/canvas-context-menu';
import { node as node30 } from './photocraft/hover-submenu';
import { node as node31 } from './photocraft/document-tab-context';
import { node as node32 } from './photocraft/layer-style';
import { node as node33 } from './photocraft/layer-style-color-picker';
import { node as node34 } from './photocraft/contour-editor';
import { node as node35 } from './photocraft/color-picker';
import { node as node36 } from './photocraft/unsaved-changes';
import { node as node37 } from './photocraft/tooltip';

export const overrides:Record<string,ContainerNode> = {
  'codeoss.hover-card': node0,
  'codeoss.context-menu': node3,
  'codeoss.quick-pick': node13,
  'vaporview.remote': node22,
  'surfer.command': node28,
  'photocraft.layer-style': node32,
};
export const deepContainers:ContainerNode[] = [
  node1,
  node2,
  node4,
  node5,
  node6,
  node7,
  node8,
  node9,
  node10,
  node11,
  node12,
  node14,
  node15,
  node16,
  node17,
  node18,
  node19,
  node20,
  node21,
  node23,
  node24,
  node25,
  node26,
  node27,
  node29,
  node30,
  node31,
  node33,
  node34,
  node35,
  node36,
  node37,
];
