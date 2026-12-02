import { resolveStateRoute } from "./routing.js";
import type {
  CaseStateKey,
  PinSnapshot,
  SpecimenViewMode,
  StateBrowserEntry,
  StateBrowserMachineState,
  StateRegistryIndex,
} from "./types.js";

const MAX_VISITED_STATES = 11;

function prependVisited(visited: readonly CaseStateKey[], nextKey: CaseStateKey): readonly CaseStateKey[] {
  return Object.freeze([nextKey, ...visited.filter((existing) => existing !== nextKey)].slice(0, MAX_VISITED_STATES));
}

export function createStateBrowserMachine(
  index: StateRegistryIndex,
  initialHash = "",
): StateBrowserMachineState {
  const resolved = resolveStateRoute(index, initialHash);
  return Object.freeze({
    activeKey: resolved.entry.key,
    pinnedKey: null,
    query: "",
    viewMode: "live",
    visitedKeys: Object.freeze([resolved.entry.key]),
    notice: "",
    lastFallbackReason: resolved.fallbackReason,
  });
}

export function getActiveEntry(index: StateRegistryIndex, state: StateBrowserMachineState): StateBrowserEntry {
  return index.byKey.get(state.activeKey) ?? index.entries[0];
}

export function getPinSnapshot(index: StateRegistryIndex, state: StateBrowserMachineState): PinSnapshot {
  const activeEntry = getActiveEntry(index, state);
  const pinnedEntry = state.pinnedKey !== null ? (index.byKey.get(state.pinnedKey) ?? null) : null;
  const effectivePinnedKey = pinnedEntry ? pinnedEntry.key : null;
  const inspectedEntry = pinnedEntry ?? activeEntry;

  return Object.freeze({
    pinnedKey: effectivePinnedKey,
    pinnedEntry,
    inspectedEntry,
    isPinned: pinnedEntry !== null,
    isActivePinned: effectivePinnedKey !== null && effectivePinnedKey === activeEntry.key,
  });
}

export function selectStateByKey(
  index: StateRegistryIndex,
  state: StateBrowserMachineState,
  targetKey: CaseStateKey,
): StateBrowserMachineState {
  const entry = index.byKey.get(targetKey) ?? index.entries[0];
  return Object.freeze({
    ...state,
    activeKey: entry.key,
    viewMode: "live",
    visitedKeys: prependVisited(state.visitedKeys, entry.key),
    notice: "",
    lastFallbackReason: entry.key === targetKey ? "none" : "unknown-state",
  });
}

export function applyHashChange(
  index: StateRegistryIndex,
  state: StateBrowserMachineState,
  rawHash: string,
): StateBrowserMachineState {
  const resolved = resolveStateRoute(index, rawHash);
  return Object.freeze({
    ...state,
    activeKey: resolved.entry.key,
    viewMode: "live",
    visitedKeys: prependVisited(state.visitedKeys, resolved.entry.key),
    notice: "",
    lastFallbackReason: resolved.fallbackReason,
  });
}

export function pinStateByKey(
  index: StateRegistryIndex,
  state: StateBrowserMachineState,
  targetKey: CaseStateKey = state.activeKey,
): StateBrowserMachineState {
  const entry = index.byKey.get(targetKey);
  if (!entry) {
    throw new Error(`Cannot pin unknown case/state key "${targetKey}".`);
  }
  return Object.freeze({
    ...state,
    pinnedKey: entry.key,
    notice: `Pinned ${entry.state.title}`,
  });
}

export function unpinState(state: StateBrowserMachineState): StateBrowserMachineState {
  if (state.pinnedKey === null) {
    return state;
  }
  return Object.freeze({
    ...state,
    pinnedKey: null,
    notice: "Pin removed",
  });
}

export function togglePinActiveState(
  index: StateRegistryIndex,
  state: StateBrowserMachineState,
): StateBrowserMachineState {
  const activeEntry = getActiveEntry(index, state);
  if (state.pinnedKey === activeEntry.key) {
    return unpinState(state);
  }
  return pinStateByKey(index, state, activeEntry.key);
}

export function setSearchQuery(state: StateBrowserMachineState, query: string): StateBrowserMachineState {
  return Object.freeze({
    ...state,
    query,
  });
}

export function clearSearchQuery(state: StateBrowserMachineState): StateBrowserMachineState {
  return Object.freeze({
    ...state,
    query: "",
  });
}

export function setSpecimenViewMode(
  state: StateBrowserMachineState,
  viewMode: SpecimenViewMode,
): StateBrowserMachineState {
  return Object.freeze({
    ...state,
    viewMode,
  });
}

export function setActionNotice(state: StateBrowserMachineState, notice: string): StateBrowserMachineState {
  return Object.freeze({
    ...state,
    notice,
  });
}
