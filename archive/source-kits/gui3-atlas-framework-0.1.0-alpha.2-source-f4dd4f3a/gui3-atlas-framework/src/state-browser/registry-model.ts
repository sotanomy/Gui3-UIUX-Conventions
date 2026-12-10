import type {
  CaseRegistryDocument,
  CaseStateKey,
  CatalogCaseRecord,
  CatalogStateRecord,
  StateBrowserEntry,
  StateRegistryIndex,
} from "./types.js";

function deepFreezeRecord<T>(value: T): T {
  if (value === null || typeof value !== "object" || Object.isFrozen(value)) {
    return value;
  }
  if (Array.isArray(value)) {
    for (const item of value) {
      deepFreezeRecord(item);
    }
    return Object.freeze(value);
  }
  for (const prop of Object.values(value as Record<string, unknown>)) {
    deepFreezeRecord(prop);
  }
  return Object.freeze(value);
}

export function makeCaseStateKey(caseId: string, stateId: string): CaseStateKey {
  return `${caseId}/${stateId}`;
}

export function extractSourceBasename(sourcePath: string): string {
  const normalized = sourcePath.replaceAll("\\", "/");
  const idx = normalized.lastIndexOf("/");
  return idx >= 0 ? normalized.slice(idx + 1) : normalized;
}

export function formatFixtureDatum(value: unknown): string {
  if (typeof value === "number") {
    return Object.is(value, -0) ? "0" : String(value);
  }
  if (typeof value === "boolean" || typeof value === "string") {
    return String(value);
  }
  if (value === null || value === undefined) {
    return "";
  }
  return JSON.stringify(value);
}

function cloneAndFreezeState(state: CatalogStateRecord): CatalogStateRecord {
  if (!state.id || !state.title) {
    throw new Error(`Registry state requires non-empty id and title (got id="${String(state.id)}").`);
  }
  const clonedData: Record<string, unknown> = {};
  for (const [k, v] of Object.entries(state.data ?? {})) {
    clonedData[k] = v;
  }
  return deepFreezeRecord({
    id: state.id,
    title: state.title,
    setup: state.setup,
    action: state.action,
    expected: state.expected,
    focus: {
      before: state.focus.before,
      after: state.focus.after,
    },
    data: clonedData,
    ...(state.url !== undefined ? { url: state.url } : {}),
    ...(state.live !== undefined ? { live: state.live } : {}),
  });
}

function cloneAndFreezeCase(record: CatalogCaseRecord): CatalogCaseRecord {
  if (!record.id || !record.title || !record.source) {
    throw new Error(`Registry case requires non-empty id, title and source (got id="${String(record.id)}").`);
  }
  if (!Array.isArray(record.states) || record.states.length === 0) {
    throw new Error(`Registry case "${record.id}" must declare at least one state.`);
  }
  return deepFreezeRecord({
    id: record.id,
    title: record.title,
    group: record.group,
    target: record.target,
    source: record.source,
    ...(record.component !== undefined ? { component: record.component } : {}),
    ...(record.presentation !== undefined ? { presentation: record.presentation } : {}),
    ...(record.parts !== undefined ? { parts: record.parts.map(([a, b]) => [a, b] as const) } : {}),
    states: record.states.map(cloneAndFreezeState),
  });
}

export function createStateRegistryIndex(document: CaseRegistryDocument): StateRegistryIndex {
  if (!document || !Array.isArray(document.cases) || document.cases.length === 0) {
    throw new Error("Case registry must contain a non-empty cases array.");
  }

  const frozenCases = document.cases.map(cloneAndFreezeCase);
  const entries: StateBrowserEntry[] = [];
  const keys: CaseStateKey[] = [];
  const byKey = new Map<CaseStateKey, StateBrowserEntry>();
  const byCaseId = new Map<string, StateBrowserEntry[]>();
  const seenCaseIds = new Set<string>();

  let registryIndex = 0;
  for (const caseRecord of frozenCases) {
    if (seenCaseIds.has(caseRecord.id)) {
      throw new Error(`Duplicate case ID "${caseRecord.id}" in registry.`);
    }
    seenCaseIds.add(caseRecord.id);

    const caseEntries: StateBrowserEntry[] = [];
    const seenStateIds = new Set<string>();
    const sourceBasename = extractSourceBasename(caseRecord.source);

    for (const state of caseRecord.states) {
      if (seenStateIds.has(state.id)) {
        throw new Error(`Duplicate state ID "${state.id}" in case "${caseRecord.id}".`);
      }
      seenStateIds.add(state.id);

      const key = makeCaseStateKey(caseRecord.id, state.id);
      const casebookId = `${caseRecord.id}--${state.id}`;
      const routeHash = `#case=${caseRecord.id}&state=${state.id}`;
      const staticPageUrl = state.url ?? `pages/${casebookId}.html`;

      const entry: StateBrowserEntry = Object.freeze({
        key,
        casebookId,
        routeHash,
        staticPageUrl,
        sourceBasename,
        registryIndex,
        caseRecord,
        state,
      });

      entries.push(entry);
      keys.push(key);
      byKey.set(key, entry);
      caseEntries.push(entry);
      registryIndex += 1;
    }

    byCaseId.set(caseRecord.id, Object.freeze(caseEntries) as unknown as StateBrowserEntry[]);
  }

  return Object.freeze({
    schemaVersion: document.schemaVersion,
    packageName: document.package,
    version: document.version,
    cases: Object.freeze(frozenCases),
    entries: Object.freeze(entries),
    keys: Object.freeze(keys),
    byKey,
    byCaseId,
  });
}
