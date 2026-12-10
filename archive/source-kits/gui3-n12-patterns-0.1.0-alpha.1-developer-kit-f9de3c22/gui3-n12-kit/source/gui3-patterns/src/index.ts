export { MasterDetail } from './MasterDetail.js';
export {
  SYNTHETIC_ROOT_NODE_ID,
  SYNTHETIC_BANK_BASE_ID,
  REGISTER_BANKS,
  REGISTER_BANK_NAMES,
  DEFAULT_EXPANDED_BANK_IDS,
  createSyntheticRegisters,
  buildRegisterTreeNodes,
} from './fixtures.js';
export {
  isValidRegisterId,
  resolveEffectiveLayout,
  hasActiveFieldDraft,
  ensureSubjectAncestorsExpanded,
  checkSelectedVisibility,
} from './state.js';
export type {
  MasterDetailDockMode,
  MasterDetailEffectiveLayout,
  RegisterAccess,
  RegisterClockSource,
  RegisterRecord,
  FieldDraftEntry,
  RegisterFieldDrafts,
  InvokingControlSource,
  InvokingControlDescriptor,
  EscapeResolutionKind,
  MasterDetailCommand,
  MasterDetailStateSnapshot,
  MasterDetailProps,
} from './types.js';
