export {
  MasterDetail,
  MasterDetailShell,
  RegisterChartDetail,
  RegisterGrid,
  RegisterInspector,
  RegisterTree,
  type MasterDetailProps,
  type MasterDetailShellProps,
  type MasterDetailTheme,
} from './MasterDetail.js';
export {
  REGISTER_BANKS,
  SAMPLE_TIMES_MS,
  TREE_ROOT_ID,
  createRegisterTreeNodes,
  createSyntheticRegisters,
  type RailSeries,
  type RegisterRecord,
} from './registers.js';
export {
  DEFAULT_STACK_BREAKPOINT,
  isEntityId,
  resolveEffectiveLayout,
  returnFocusToMaster,
  useContainerLayout,
  useMasterDetailState,
  useScrollMemory,
  type EffectiveLayout,
  type FieldDraft,
  type Invoker,
  type LayoutMode,
  type MasterDetailState,
  type MasterDetailStateOptions,
} from './state.js';
export { FilterBarLayout, filterBarMode, usePaneWidth, type FilterBarLayoutProps, type FilterBarMode, type FilterCommand } from './FilterBarLayout.js';
export { DiffViewerShell, diffLines, type DiffLine, type DiffViewerShellProps } from './DiffViewerShell.js';
export { LogStreamViewer, filterLog, formatLogTime, type LogEntry, type LogLevel, type LogStreamViewerProps } from './LogStreamViewer.js';
export { SettingsShell, searchSettings, type SettingDefinition, type SettingSection, type SettingsShellProps } from './SettingsShell.js';
export { EmptyState, type EmptyStateProps } from './EmptyState.js';
export { ErrorBoundary, type ErrorBoundaryProps } from './ErrorBoundary.js';
export { ToastCenter, enqueueToast, useToasts, type Toast, type ToastCenterProps, type ToastSeverity } from './ToastCenter.js';
export const CANONICAL_PATTERNS = Object.freeze(['FilterBarLayout', 'MasterDetail', 'DiffViewerShell', 'LogStreamViewer', 'SettingsShell', 'EmptyState', 'ErrorBoundary', 'ToastCenter'] as const);
