import { CodiconName } from './editor';
import { ThemeId } from './layout';

export interface MenuEntry {
  id: string;
  label: string;
  mnemonic?: string;
  shortcut?: string[];
  checked?: boolean;
  disabled?: boolean;
  separator?: boolean;
  action?: string;
  submenu?: MenuEntry[];
}

export interface ContextMenuRequest {
  x: number;
  y: number;
  entries: MenuEntry[];
  ariaLabel?: string;
}

export type QuickInputPrefix = '' | '>' | '?' | '@' | '#' | ':' | 'view ' | 'theme:';

export interface QuickPickEntry {
  id: string;
  label: string;
  description?: string;
  detail?: string;
  groupLabel?: string;
  icon?: CodiconName;
  shortcut?: string[];
  checked?: boolean;
  buttons?: Array<{ icon: CodiconName; tooltip: string; action: string }>;
  themePreviewId?: ThemeId;
  action: string;
}

export interface StatusBarEntry {
  id: string;
  name: string;
  alignment: 'left' | 'right';
  priority: number;
  text: string;
  icon?: CodiconName;
  spinIcon?: boolean;
  tooltip: string;
  kind?: 'default' | 'remote' | 'warning' | 'error' | 'prominent';
  compactLeft?: boolean;
  compactRight?: boolean;
  visible: boolean;
  action?: string;
}

export interface NotificationEntry {
  id: string;
  severity: 'info' | 'warning' | 'error';
  message: string;
  detail?: string;
  source: string;
  progress?: 'infinite' | number;
  actions?: Array<{ label: string; primary?: boolean; action: string }>;
  autoHideMs?: number;
  createdAt: string;
}

export interface DialogRequest {
  severity: 'info' | 'warning' | 'error';
  title: string;
  detail: string;
  checkboxLabel?: string;
  inputPlaceholder?: string;
  initialInputValue?: string;
  buttons: Array<{ label: string; primary?: boolean; action: string }>;
  targetTabId?: string;
  targetGroupId?: string;
}

export interface HoverRequest {
  text: string;
  shortcut?: string;
  x: number;
  y: number;
  placement?: 'top' | 'bottom' | 'right' | 'left';
}
