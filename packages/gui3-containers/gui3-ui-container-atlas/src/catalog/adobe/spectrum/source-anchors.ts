import type { SourceAnchor } from "../../types";

const repository = "adobe/react-spectrum";
const revision = "b1e8cf579fcc4cda0031f09d7d4e3bdff299fc3a";
const ranges: Record<string, [path: string, symbol: string, startLine: number, endLine: number]> = {
  "menu-compose": ["packages/@react-spectrum/s2/src/ActionMenu.tsx","ActionMenu",53,90],
  "menu-key": ["packages/react-aria/src/menu/useMenuTrigger.ts","useMenuTrigger",63,106],
  "menu-pointer": ["packages/react-aria/src/menu/useMenuTrigger.ts","useMenuTrigger",123,143],
  "submenu-delay": ["packages/react-aria/src/menu/useSubmenuTrigger.ts","useSubmenuTrigger",88,104],
  "submenu-hover": ["packages/react-aria/src/menu/useSubmenuTrigger.ts","onHoverChange",248,271],
  "submenu-in": ["packages/react-aria/src/menu/useSubmenuTrigger.ts","submenuTriggerKeyboardProps",188,230],
  "submenu-out": ["packages/react-aria/src/menu/useSubmenuTrigger.ts","useSubmenuTrigger keyboardProps",131,175],
  "submenu-aria": ["packages/react-aria/src/menu/useSubmenuTrigger.ts","useSubmenuTrigger",282,306],
  "popover-anchor": ["packages/react-aria/src/overlays/usePopover.ts","usePopover",98,126],
  "popover-mode": ["packages/react-aria/src/overlays/usePopover.ts","usePopover",128,149],
  "popover-default": ["packages/react-aria/src/overlays/useOverlayPosition.ts","useOverlayPosition",181,195],
  "popover-flip": ["packages/react-aria/src/overlays/calculatePosition.ts","calculatePositionInternal",465,501],
  "popover-focus": ["packages/react-aria-components/src/Popover.tsx","PopoverInner",299,324],
  "modal-isolate": ["packages/react-aria/src/overlays/useModalOverlay.ts","useModalOverlay",69,98],
  "dialog-initial": ["packages/react-aria/src/dialog/useDialog.ts","useDialog",61,75],
  "dialog-label": ["packages/react-aria/src/dialog/useDialog.ts","useDialog",120,144],
  "overlay-stack": ["packages/react-aria/src/overlays/useOverlay.ts","useOverlay",68,97],
  "overlay-dismiss": ["packages/react-aria/src/overlays/useOverlay.ts","useOverlay",128,145],
  "tooltip-default": ["packages/react-stately/src/tooltip/useTooltipTriggerState.ts","useTooltipTriggerState defaults",53,86],
  "tooltip-warm": ["packages/react-stately/src/tooltip/useTooltipTriggerState.ts","warmupTooltip",164,181],
  "tooltip-close": ["packages/react-stately/src/tooltip/useTooltipTriggerState.ts","hideTooltip",130,160],
  "tooltip-open": ["packages/react-aria/src/tooltip/useTooltipTrigger.ts","handleShow",47,60],
  "tooltip-esc": ["packages/react-aria/src/tooltip/useTooltipTrigger.ts","useTooltipTrigger",62,79],
  "tooltip-focus": ["packages/react-aria/src/tooltip/useTooltipTrigger.ts","useTooltipTrigger",118,153],
  "bar-condition": ["packages/@react-spectrum/s2/src/ActionBar.tsx","ActionBar",115,129],
  "bar-count": ["packages/@react-spectrum/s2/src/ActionBar.tsx","ActionBarInner",148,167],
  "bar-clear": ["packages/@react-spectrum/s2/src/ActionBar.tsx","ActionBarInner",169,195],
  "bar-elements": ["packages/@react-spectrum/s2/src/ActionBar.tsx","ActionBarInner",199,227],
  "bar-collection": ["packages/@react-spectrum/s2/src/ActionBar.tsx","useActionBarContainer",249,280],
};

export function sourceAnchor(id: string): SourceAnchor {
  const [path, symbol, startLine, endLine] = ranges[id];
  return { id, repository, revision, revisionKind: "commit", path, symbol, startLine, endLine,
    url: `https://github.com/${repository}/blob/${revision}/${path}#L${startLine}-L${endLine}` };
}
