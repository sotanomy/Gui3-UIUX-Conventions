import type { RouteResolution, StateBrowserEntry, StateRegistryIndex } from "./types.js";

export function formatStateHash(caseId: string, stateId?: string): string {
  if (!stateId) {
    return `#case=${caseId}`;
  }
  return `#case=${caseId}&state=${stateId}`;
}

export function parseStateHash(rawHash: string): { readonly caseId: string; readonly stateId: string } {
  const trimmed = (rawHash ?? "").trim();
  const withoutHash = trimmed.startsWith("#") ? trimmed.slice(1) : trimmed;
  if (!withoutHash) {
    return { caseId: "", stateId: "" };
  }
  const params = new URLSearchParams(withoutHash);
  return {
    caseId: params.get("case")?.trim() ?? "",
    stateId: params.get("state")?.trim() ?? "",
  };
}

export function resolveStateRoute(index: StateRegistryIndex, rawHash: string): RouteResolution {
  const { caseId, stateId } = parseStateHash(rawHash);
  const defaultEntry: StateBrowserEntry = index.entries[0];

  if (!caseId && !stateId) {
    return {
      entry: defaultEntry,
      requestedCaseId: "",
      requestedStateId: "",
      fallbackUsed: false,
      fallbackReason: "empty-hash",
    };
  }

  const caseEntries = caseId ? index.byCaseId.get(caseId) : undefined;
  if (!caseEntries || caseEntries.length === 0) {
    return {
      entry: defaultEntry,
      requestedCaseId: caseId,
      requestedStateId: stateId,
      fallbackUsed: true,
      fallbackReason: "unknown-case",
    };
  }

  if (!stateId) {
    return {
      entry: caseEntries[0],
      requestedCaseId: caseId,
      requestedStateId: "",
      fallbackUsed: false,
      fallbackReason: "none",
    };
  }

  const exact = caseEntries.find((candidate) => candidate.state.id === stateId);
  if (exact) {
    return {
      entry: exact,
      requestedCaseId: caseId,
      requestedStateId: stateId,
      fallbackUsed: false,
      fallbackReason: "none",
    };
  }

  return {
    entry: caseEntries[0],
    requestedCaseId: caseId,
    requestedStateId: stateId,
    fallbackUsed: true,
    fallbackReason: "unknown-state",
  };
}
