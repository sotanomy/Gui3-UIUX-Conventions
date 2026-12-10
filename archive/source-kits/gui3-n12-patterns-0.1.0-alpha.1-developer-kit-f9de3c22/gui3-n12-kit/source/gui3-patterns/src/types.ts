import type { CSSProperties } from 'react';
import type { ChartRendererMode } from '@gui3/charts';
import type { TableQuery } from '@gui3/table';

export type MasterDetailDockMode = 'auto' | 'split' | 'drawer';
export type MasterDetailEffectiveLayout = 'split' | 'drawer';
export type RegisterAccess = 'RW' | 'RO';
export type RegisterClockSource = 'pll_core' | 'pll_bus' | 'ref_xtal' | 'bypass';

export interface RegisterRecord {
  readonly id: number;
  readonly name: string;
  readonly bank: string;
  readonly bankNodeId: number;
  readonly address: string;
  readonly access: RegisterAccess;
  readonly divider: number;
  readonly thresholdMv: number;
  readonly clockSource: RegisterClockSource;
  readonly bits: 8 | 16 | 32 | 64;
  readonly resetValue: number;
  readonly seriesLabel: string;
  readonly x: readonly number[];
  readonly pointIds: readonly number[];
  readonly samples: readonly (number | null)[];
  readonly description: string;
}

export interface FieldDraftEntry {
  readonly raw: string;
  readonly valid: boolean;
  readonly error?: string;
}

export interface RegisterFieldDrafts {
  readonly divider?: FieldDraftEntry;
  readonly thresholdMv?: FieldDraftEntry;
  readonly address?: FieldDraftEntry;
}

export type InvokingControlSource = 'tree' | 'grid-button' | 'grid-cell' | 'toolbar-reopen' | 'retained-banner';

export interface InvokingControlDescriptor {
  readonly source: InvokingControlSource;
  readonly registerId: number | null;
  readonly columnId?: string;
  readonly elementTag?: string;
  readonly ariaLabel?: string;
}

export type EscapeResolutionKind =
  | 'none'
  | 'field-revert'
  | 'child-overlay-dismiss'
  | 'detail-dismiss-drawer'
  | 'detail-return-split';

export type MasterDetailCommand =
  | {
      readonly type: 'selectRegister';
      readonly id: number;
      readonly source: InvokingControlSource;
    }
  | {
      readonly type: 'commitField';
      readonly id: number;
      readonly fieldId: 'divider' | 'thresholdMv' | 'address' | 'clockSource';
      readonly value: number | string;
    }
  | {
      readonly type: 'revertFieldDraft';
      readonly id: number;
      readonly fieldId: 'divider' | 'thresholdMv' | 'address';
    }
  | {
      readonly type: 'toggleDetail';
      readonly open: boolean;
      readonly reason: 'invoke' | 'escape' | 'collapse-button' | 'reopen-button' | 'drawer-close';
    }
  | {
      readonly type: 'changeDockMode';
      readonly dockMode: MasterDetailDockMode;
    }
  | {
      readonly type: 'changeSplitSize';
      readonly size: number;
    }
  | {
      readonly type: 'revealHiddenSelection';
      readonly id: number;
    };

export interface MasterDetailStateSnapshot {
  readonly selectedId: number | null;
  readonly effectiveLayout: MasterDetailEffectiveLayout;
  readonly dockMode: MasterDetailDockMode;
  readonly detailOpen: boolean;
  readonly expandedIds: readonly number[];
  readonly treeFilter: string;
  readonly gridQuery: TableQuery;
  readonly treeScrollTop: number;
  readonly gridScrollTop: number;
  readonly selectedHiddenByFilter: boolean;
  readonly hasActiveDraft: boolean;
  readonly lastEscapeKind: EscapeResolutionKind;
  readonly lastInvokingControl: InvokingControlDescriptor;
}

export interface MasterDetailProps {
  readonly label?: string;
  readonly registers?: readonly RegisterRecord[];
  readonly initialSelectedId?: number | null;
  readonly selectedId?: number | null;
  readonly onSelectedIdChange?: (id: number | null) => void;
  readonly initialExpandedIds?: readonly number[];
  readonly expandedIds?: readonly number[];
  readonly onExpandedIdsChange?: (ids: readonly number[]) => void;
  readonly dockMode?: MasterDetailDockMode;
  readonly defaultDockMode?: MasterDetailDockMode;
  readonly onDockModeChange?: (mode: MasterDetailDockMode) => void;
  readonly detailOpen?: boolean;
  readonly defaultDetailOpen?: boolean;
  readonly onDetailOpenChange?: (open: boolean) => void;
  readonly narrowBreakpointPx?: number;
  readonly defaultSplitSize?: number;
  readonly chartRenderer?: ChartRendererMode;
  readonly showDockControls?: boolean;
  readonly showProvenanceBanner?: boolean;
  readonly provenanceLabel?: string;
  readonly className?: string;
  readonly style?: CSSProperties;
  readonly onCommand?: (command: MasterDetailCommand) => void;
  readonly onStateSnapshot?: (snapshot: MasterDetailStateSnapshot) => void;
}
