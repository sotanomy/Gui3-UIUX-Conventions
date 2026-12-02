import type { ReactNode } from "react";

export type CaseStateKey = `${string}/${string}`;

export interface CaseStateFocus {
  readonly before: string;
  readonly after: string;
}

export interface CatalogStateRecord {
  readonly id: string;
  readonly title: string;
  readonly setup: string;
  readonly action: string;
  readonly expected: string;
  readonly focus: CaseStateFocus;
  readonly data: Readonly<Record<string, unknown>>;
  readonly url?: string;
  readonly live?: string;
}

export interface CatalogCaseRecord {
  readonly id: string;
  readonly title: string;
  readonly group: string;
  readonly target: string;
  readonly source: string;
  readonly component?: string;
  readonly presentation?: string;
  readonly parts?: readonly (readonly [string, string])[];
  readonly states: readonly CatalogStateRecord[];
}

export interface CaseRegistryDocument {
  readonly schemaVersion: number;
  readonly package: string;
  readonly version: string;
  readonly cases: readonly CatalogCaseRecord[];
}

export interface StateBrowserEntry {
  readonly key: CaseStateKey;
  readonly casebookId: string;
  readonly routeHash: string;
  readonly staticPageUrl: string;
  readonly sourceBasename: string;
  readonly registryIndex: number;
  readonly caseRecord: CatalogCaseRecord;
  readonly state: CatalogStateRecord;
}

export interface StateRegistryIndex {
  readonly schemaVersion: number;
  readonly packageName: string;
  readonly version: string;
  readonly cases: readonly CatalogCaseRecord[];
  readonly entries: readonly StateBrowserEntry[];
  readonly keys: readonly CaseStateKey[];
  readonly byKey: ReadonlyMap<CaseStateKey, StateBrowserEntry>;
  readonly byCaseId: ReadonlyMap<string, readonly StateBrowserEntry[]>;
}

export type RouteFallbackReason = "none" | "empty-hash" | "unknown-case" | "unknown-state";

export interface RouteResolution {
  readonly entry: StateBrowserEntry;
  readonly requestedCaseId: string;
  readonly requestedStateId: string;
  readonly fallbackUsed: boolean;
  readonly fallbackReason: RouteFallbackReason;
}

export type MatchedField =
  | "key"
  | "stateTitle"
  | "stateId"
  | "source"
  | "caseTitle"
  | "caseId"
  | "group";

export interface SearchMatch {
  readonly entry: StateBrowserEntry;
  readonly score: number;
  readonly matchedFields: readonly MatchedField[];
}

export type SpecimenViewMode = "live" | "source";

export interface PinSnapshot {
  readonly pinnedKey: CaseStateKey | null;
  readonly pinnedEntry: StateBrowserEntry | null;
  readonly inspectedEntry: StateBrowserEntry;
  readonly isPinned: boolean;
  readonly isActivePinned: boolean;
}

export interface StateBrowserMachineState {
  readonly activeKey: CaseStateKey;
  readonly pinnedKey: CaseStateKey | null;
  readonly query: string;
  readonly viewMode: SpecimenViewMode;
  readonly visitedKeys: readonly CaseStateKey[];
  readonly notice: string;
  readonly lastFallbackReason: RouteFallbackReason;
}

export interface SourceVerificationIssue {
  readonly code:
    | "MISSING_TSX_SOURCE"
    | "EMPTY_TSX_SOURCE"
    | "MISSING_TRAILING_NEWLINE"
    | "CRLF_LINE_ENDINGS"
    | "SOURCE_BYTES_MISMATCH"
    | "SOURCE_SHA256_MISMATCH";
  readonly caseId: string;
  readonly sourcePath: string;
  readonly detail: string;
}

export interface SourceVerificationResult {
  readonly ok: boolean;
  readonly checkedCases: number;
  readonly issues: readonly SourceVerificationIssue[];
}

export interface ExpectedSourceDigest {
  readonly bytes: number;
  readonly sha256: string;
}

export interface ClipboardWriterLike {
  writeText(text: string): Promise<void>;
}

export interface SelectableTextTargetLike {
  value?: string;
  focus(): void;
  select?(): void;
  setSelectionRange?(start: number, end: number): void;
}

export interface CopyTsxOutcome {
  readonly status: "copied" | "selected-fallback";
  readonly message: string;
  readonly charLength: number;
  readonly byteLength: number;
  readonly endsWithNewline: boolean;
}

export type SpecimenRenderer = (entry: StateBrowserEntry) => ReactNode;
