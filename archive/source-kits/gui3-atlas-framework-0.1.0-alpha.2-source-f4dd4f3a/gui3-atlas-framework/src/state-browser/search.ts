import type { MatchedField, SearchMatch, StateBrowserEntry, StateRegistryIndex } from "./types.js";

export interface KeyDownLike {
  readonly key: string;
  readonly isComposing?: boolean;
  readonly keyCode?: number;
  readonly which?: number;
  readonly nativeEvent?: {
    readonly isComposing?: boolean;
    readonly keyCode?: number;
    readonly which?: number;
  };
}

export function isImeComposingKeyEvent(event: KeyDownLike): boolean {
  if (event.isComposing === true || event.nativeEvent?.isComposing === true) {
    return true;
  }
  const code = event.keyCode ?? event.nativeEvent?.keyCode ?? event.which ?? event.nativeEvent?.which;
  return code === 229;
}

function normalizeQuery(query: string): string {
  return query.trim().toLowerCase().replace(/\s+/g, " ");
}

function computeSpecificity(entry: StateBrowserEntry, normalizedQuery: string, tokens: readonly string[]): SearchMatch | null {
  const keyLower = entry.key.toLowerCase();
  const casebookLower = entry.casebookId.toLowerCase();
  const routeLower = entry.routeHash.toLowerCase();
  const stateTitleLower = entry.state.title.toLowerCase();
  const stateIdLower = entry.state.id.toLowerCase();
  const sourceLower = entry.caseRecord.source.toLowerCase();
  const basenameLower = entry.sourceBasename.toLowerCase();
  const caseTitleLower = entry.caseRecord.title.toLowerCase();
  const caseIdLower = entry.caseRecord.id.toLowerCase();
  const groupLower = entry.caseRecord.group.toLowerCase();

  const combined = [
    keyLower,
    casebookLower,
    routeLower,
    stateTitleLower,
    stateIdLower,
    sourceLower,
    basenameLower,
    caseTitleLower,
    caseIdLower,
    groupLower,
  ].join(" ");

  if (!tokens.every((token) => combined.includes(token))) {
    return null;
  }

  const matchedFields: MatchedField[] = [];
  if (tokens.some((t) => keyLower.includes(t) || casebookLower.includes(t) || routeLower.includes(t))) {
    matchedFields.push("key");
  }
  if (tokens.some((t) => stateTitleLower.includes(t))) {
    matchedFields.push("stateTitle");
  }
  if (tokens.some((t) => stateIdLower.includes(t))) {
    matchedFields.push("stateId");
  }
  if (tokens.some((t) => sourceLower.includes(t) || basenameLower.includes(t))) {
    matchedFields.push("source");
  }
  if (tokens.some((t) => caseTitleLower.includes(t))) {
    matchedFields.push("caseTitle");
  }
  if (tokens.some((t) => caseIdLower.includes(t))) {
    matchedFields.push("caseId");
  }
  if (tokens.some((t) => groupLower.includes(t))) {
    matchedFields.push("group");
  }

  let score = 100;
  if (keyLower === normalizedQuery || casebookLower === normalizedQuery || routeLower === normalizedQuery) {
    score = 1000;
  } else if (stateTitleLower === normalizedQuery) {
    score = 950;
  } else if (stateIdLower === normalizedQuery) {
    score = 900;
  } else if (basenameLower === normalizedQuery || sourceLower === normalizedQuery) {
    score = 850;
  } else if (caseIdLower === normalizedQuery || caseTitleLower === normalizedQuery) {
    score = 800;
  } else if (stateTitleLower.startsWith(normalizedQuery) || stateIdLower.startsWith(normalizedQuery)) {
    score = 700;
  } else if (tokens.every((t) => stateTitleLower.includes(t) || stateIdLower.includes(t))) {
    score = 600;
  } else if (tokens.every((t) => sourceLower.includes(t) || basenameLower.includes(t))) {
    score = 500;
  } else if (tokens.every((t) => caseTitleLower.includes(t) || caseIdLower.includes(t))) {
    score = 400;
  } else if (tokens.every((t) => groupLower.includes(t))) {
    score = 300;
  }

  return {
    entry,
    score,
    matchedFields,
  };
}

export function searchStateEntries(index: StateRegistryIndex, query: string): readonly SearchMatch[] {
  const normalized = normalizeQuery(query);
  if (!normalized) {
    return index.entries.map((entry) => ({
      entry,
      score: 0,
      matchedFields: [],
    }));
  }

  const tokens = normalized.split(" ").filter(Boolean);
  const matches: SearchMatch[] = [];
  for (const entry of index.entries) {
    const match = computeSpecificity(entry, normalized, tokens);
    if (match) {
      matches.push(match);
    }
  }

  matches.sort((a, b) => {
    if (b.score !== a.score) {
      return b.score - a.score;
    }
    return a.entry.registryIndex - b.entry.registryIndex;
  });

  return matches;
}

export function filterStateEntries(index: StateRegistryIndex, query: string): readonly StateBrowserEntry[] {
  return searchStateEntries(index, query).map((match) => match.entry);
}

export function resolveSearchEnterCommit(
  results: readonly StateBrowserEntry[],
  event: KeyDownLike,
): StateBrowserEntry | null {
  if (event.key !== "Enter" || isImeComposingKeyEvent(event) || results.length === 0) {
    return null;
  }
  return results[0];
}
