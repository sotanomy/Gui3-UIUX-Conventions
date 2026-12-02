import {
  useEffect,
  useMemo,
  useRef,
  useState,
  type KeyboardEvent,
  type ReactElement,
  type RefObject,
} from "react";
import { BasePressable } from "@gui3/ux-core";
import { Gui3Icon, ICON_ID } from "../atlas-icons/index.js";
import {
  applyHashChange,
  clearSearchQuery,
  createStateBrowserMachine,
  getActiveEntry,
  getPinSnapshot,
  selectStateByKey,
  setActionNotice,
  setSearchQuery,
  setSpecimenViewMode,
  togglePinActiveState,
  unpinState,
} from "./pin-model.js";
import { createStateRegistryIndex, formatFixtureDatum } from "./registry-model.js";
import { resolveSearchEnterCommit, searchStateEntries } from "./search.js";
import { copyExactTsxSource, resolveCaseTsxSource } from "./source-copy.js";
import type {
  CaseRegistryDocument,
  CaseStateKey,
  PinSnapshot,
  SearchMatch,
  SpecimenRenderer,
  SpecimenViewMode,
  StateBrowserEntry,
  StateBrowserMachineState,
  StateRegistryIndex,
} from "./types.js";

export interface StateBrowserActivityViewSpec {
  readonly id: string;
  readonly label: string;
  readonly icon: ReactElement;
  readonly defaultPinned?: boolean;
}

export interface StateBrowserActivityGroupSpec {
  readonly id: string;
  readonly label: string;
  readonly icon: ReactElement;
  readonly views: readonly StateBrowserActivityViewSpec[];
}

export function createStateBrowserActivityGroups(): readonly StateBrowserActivityGroupSpec[] {
  return [
    {
      id: "conventions",
      label: "Conventions",
      icon: <Gui3Icon iconId={ICON_ID.FILES} slot="activity" />,
      views: [
        {
          id: "all",
          label: "Find a state",
          icon: <Gui3Icon iconId={ICON_ID.SEARCH} slot="standard" />,
        },
        {
          id: "cases",
          label: "Browse cases",
          icon: <Gui3Icon iconId={ICON_ID.LIST_TREE} slot="standard" />,
        },
      ],
    },
    {
      id: "review",
      label: "Review",
      icon: <Gui3Icon iconId={ICON_ID.INSPECT} slot="activity" />,
      views: [
        {
          id: "pinned",
          label: "Pinned state",
          icon: <Gui3Icon iconId={ICON_ID.PINNED} slot="standard" />,
        },
        {
          id: "recent",
          label: "Visited states",
          icon: <Gui3Icon iconId={ICON_ID.HISTORY} slot="standard" />,
        },
      ],
    },
  ];
}

export interface UseAtlasStateBrowserOptions {
  readonly registry: CaseRegistryDocument | StateRegistryIndex;
  readonly sources: Readonly<Record<string, string>>;
  readonly syncWindowHash?: boolean;
  readonly onAfterSelectEntry?: (entry: StateBrowserEntry) => void;
}

export interface AtlasStateBrowserBinding {
  readonly index: StateRegistryIndex;
  readonly machine: StateBrowserMachineState;
  readonly activeEntry: StateBrowserEntry;
  readonly pin: PinSnapshot;
  readonly matches: readonly SearchMatch[];
  readonly results: readonly StateBrowserEntry[];
  readonly visitedEntries: readonly StateBrowserEntry[];
  readonly activeSource: string;
  readonly searchInputRef: RefObject<HTMLInputElement | null>;
  readonly stateHeadingRef: RefObject<HTMLHeadingElement | null>;
  readonly sourceTextareaRef: RefObject<HTMLTextAreaElement | null>;
  selectEntry(entryOrKey: StateBrowserEntry | CaseStateKey): void;
  setQuery(query: string): void;
  clearQuery(focusSearch?: boolean): void;
  handleSearchKeyDown(event: KeyboardEvent<HTMLInputElement>): void;
  togglePin(): void;
  releasePin(): void;
  setViewMode(mode: SpecimenViewMode): void;
  copyActiveSource(): Promise<void>;
  focusSearchInput(): void;
}

function isRegistryIndex(value: CaseRegistryDocument | StateRegistryIndex): value is StateRegistryIndex {
  return "byKey" in value && "entries" in value;
}

export function useAtlasStateBrowser(options: UseAtlasStateBrowserOptions): AtlasStateBrowserBinding {
  const index = useMemo(
    () => (isRegistryIndex(options.registry) ? options.registry : createStateRegistryIndex(options.registry)),
    [options.registry],
  );
  const syncHash = options.syncWindowHash !== false;
  const [machine, setMachine] = useState<StateBrowserMachineState>(() =>
    createStateBrowserMachine(index, syncHash && typeof window !== "undefined" ? window.location.hash : ""),
  );

  const searchInputRef = useRef<HTMLInputElement | null>(null);
  const stateHeadingRef = useRef<HTMLHeadingElement | null>(null);
  const sourceTextareaRef = useRef<HTMLTextAreaElement | null>(null);

  useEffect(() => {
    if (!syncHash || typeof window === "undefined") {
      return;
    }
    function handleHashChange() {
      setMachine((prev) => applyHashChange(index, prev, window.location.hash));
    }
    window.addEventListener("hashchange", handleHashChange);
    return () => window.removeEventListener("hashchange", handleHashChange);
  }, [index, syncHash]);

  const activeEntry = getActiveEntry(index, machine);
  const pin = getPinSnapshot(index, machine);
  const matches = useMemo(() => searchStateEntries(index, machine.query), [index, machine.query]);
  const results = useMemo(() => matches.map((item) => item.entry), [matches]);
  const visitedEntries = useMemo(
    () =>
      machine.visitedKeys
        .map((key) => index.byKey.get(key))
        .filter((entry): entry is StateBrowserEntry => entry !== undefined),
    [index, machine.visitedKeys],
  );
  const activeSource = resolveCaseTsxSource(options.sources, activeEntry) ?? "";

  function selectEntry(entryOrKey: StateBrowserEntry | CaseStateKey) {
    const key = typeof entryOrKey === "string" ? entryOrKey : entryOrKey.key;
    const target = index.byKey.get(key) ?? index.entries[0];
    setMachine((prev) => selectStateByKey(index, prev, target.key));
    if (syncHash && typeof window !== "undefined" && window.location.hash !== target.routeHash) {
      window.location.hash = target.routeHash;
    }
    options.onAfterSelectEntry?.(target);
    if (typeof window !== "undefined" && typeof window.requestAnimationFrame === "function") {
      window.requestAnimationFrame(() => {
        const doc = stateHeadingRef.current?.ownerDocument;
        if (!doc?.querySelector("dialog[open]") && target.state.id !== "open" && target.state.id !== "invalid") {
          stateHeadingRef.current?.focus();
        }
      });
    }
  }

  function focusSearchInput() {
    if (typeof window !== "undefined" && typeof window.requestAnimationFrame === "function") {
      window.requestAnimationFrame(() => {
        searchInputRef.current?.focus();
        searchInputRef.current?.select();
      });
    } else {
      searchInputRef.current?.focus();
      searchInputRef.current?.select();
    }
  }

  function clearQuery(focusSearch = true) {
    setMachine((prev) => clearSearchQuery(prev));
    if (focusSearch) {
      searchInputRef.current?.focus();
    }
  }

  function handleSearchKeyDown(event: KeyboardEvent<HTMLInputElement>) {
    const committed = resolveSearchEnterCommit(results, event);
    if (committed) {
      event.preventDefault();
      selectEntry(committed);
    }
  }

  async function copyActiveSource() {
    const clipboard = typeof navigator !== "undefined" ? navigator.clipboard : undefined;
    const outcome = await copyExactTsxSource({
      source: activeSource,
      clipboard,
      fallbackTarget: sourceTextareaRef.current,
    });
    setMachine((prev) => setActionNotice(prev, outcome.message));
  }

  return {
    index,
    machine,
    activeEntry,
    pin,
    matches,
    results,
    visitedEntries,
    activeSource,
    searchInputRef,
    stateHeadingRef,
    sourceTextareaRef,
    selectEntry,
    setQuery: (query: string) => setMachine((prev) => setSearchQuery(prev, query)),
    clearQuery,
    handleSearchKeyDown,
    togglePin: () => setMachine((prev) => togglePinActiveState(index, prev)),
    releasePin: () => setMachine((prev) => unpinState(prev)),
    setViewMode: (mode: SpecimenViewMode) => setMachine((prev) => setSpecimenViewMode(prev, mode)),
    copyActiveSource,
    focusSearchInput,
  };
}

export function FindStateActionButton({
  buttonRef,
  onActivate,
  label = "Find state",
}: {
  readonly buttonRef?: RefObject<HTMLButtonElement | null>;
  readonly onActivate: () => void;
  readonly label?: string;
}): ReactElement {
  return (
    <BasePressable ref={buttonRef} className="g3sb-action-btn" onCommand={onActivate}>
      <Gui3Icon iconId={ICON_ID.SEARCH} slot="standard" />
      <span>{label}</span>
    </BasePressable>
  );
}

function StateResultRow({
  entry,
  isCurrent,
  onSelect,
}: {
  readonly entry: StateBrowserEntry;
  readonly isCurrent: boolean;
  readonly onSelect: (entry: StateBrowserEntry) => void;
}): ReactElement {
  return (
    <BasePressable
      className="result g3sb-result-row"
      entityId={entry.registryIndex}
      aria-current={isCurrent ? "true" : undefined}
      onCommand={() => onSelect(entry)}
    >
      <span>{entry.state.title}</span>
      <small>{entry.caseRecord.title}</small>
    </BasePressable>
  );
}

export function StateExplorerPanel({
  viewId = "all",
  binding,
}: {
  readonly viewId?: string;
  readonly binding: AtlasStateBrowserBinding;
}): ReactElement {
  const { index, machine, activeEntry, pin, results, visitedEntries } = binding;

  if (viewId === "pinned") {
    return (
      <div className="catalog-tree g3sb-explorer">
        <h2>Pinned state</h2>
        {pin.pinnedEntry ? (
          <StateResultRow
            entry={pin.pinnedEntry}
            isCurrent={activeEntry.key === pin.pinnedEntry.key}
            onSelect={binding.selectEntry}
          />
        ) : (
          <p className="g3sb-empty-hint">Pin a state in the editor to keep its expected result here.</p>
        )}
      </div>
    );
  }

  if (viewId === "recent") {
    return (
      <div className="catalog-tree g3sb-explorer">
        <h2>Visited states</h2>
        {visitedEntries.map((entry) => (
          <StateResultRow
            key={entry.key}
            entry={entry}
            isCurrent={activeEntry.key === entry.key}
            onSelect={binding.selectEntry}
          />
        ))}
      </div>
    );
  }

  if (viewId === "cases") {
    return (
      <div className="catalog-tree g3sb-explorer">
        <h2>Cases</h2>
        {index.cases.map((caseItem) => (
          <details key={caseItem.id} open={caseItem.id === activeEntry.caseRecord.id}>
            <summary>{caseItem.title}</summary>
            {(index.byCaseId.get(caseItem.id) ?? []).map((entry) => (
              <StateResultRow
                key={entry.key}
                entry={entry}
                isCurrent={activeEntry.key === entry.key}
                onSelect={binding.selectEntry}
              />
            ))}
          </details>
        ))}
      </div>
    );
  }

  return (
    <div className="catalog-tree g3sb-explorer">
      <h2>State explorer</h2>
      <div className="filter g3sb-filter">
        <Gui3Icon iconId={ICON_ID.SEARCH} slot="standard" />
        <input
          type="search"
          ref={binding.searchInputRef}
          aria-label="Filter cases and states"
          value={machine.query}
          onChange={(event) => binding.setQuery(event.target.value)}
          onKeyDown={binding.handleSearchKeyDown}
          placeholder="Find a case, state or file"
        />
        {machine.query.length > 0 && (
          <BasePressable
            className="g3sb-clear-compact"
            aria-label="Clear filter query"
            title="Clear filter query"
            onCommand={() => binding.clearQuery(true)}
          >
            <Gui3Icon iconId={ICON_ID.CLOSE} slot="compact" />
          </BasePressable>
        )}
      </div>
      <p className="result-count g3sb-result-count" aria-live="polite">
        {results.length} {results.length === 1 ? "state" : "states"}
      </p>
      {results.map((entry) => (
        <StateResultRow
          key={entry.key}
          entry={entry}
          isCurrent={activeEntry.key === entry.key}
          onSelect={binding.selectEntry}
        />
      ))}
      {results.length === 0 && (
        <p className="g3sb-no-results">
          No matching states.{" "}
          <BasePressable className="g3sb-action-btn" onCommand={() => binding.clearQuery(true)}>
            <span>Clear filter</span>
          </BasePressable>
        </p>
      )}
    </div>
  );
}

export function StateSpecimenEditor({
  binding,
  renderSpecimen,
}: {
  readonly binding: AtlasStateBrowserBinding;
  readonly renderSpecimen: SpecimenRenderer;
}): ReactElement {
  const { activeEntry, machine, pin, activeSource } = binding;

  return (
    <div className="specimen-editor g3sb-editor">
      <div className="editor-top g3sb-editor-top">
        <span>
          <Gui3Icon iconId={ICON_ID.BOOK} slot="standard" /> {activeEntry.caseRecord.title}
        </span>
        <BasePressable
          className="g3sb-action-btn"
          aria-pressed={pin.isActivePinned}
          onCommand={binding.togglePin}
        >
          <Gui3Icon iconId={pin.isActivePinned ? ICON_ID.PINNED : ICON_ID.PIN} slot="standard" />
          <span>{pin.isActivePinned ? "Unpin state" : "Pin state"}</span>
        </BasePressable>
      </div>
      <article className="workarea g3sb-workarea">
        <div className="state-heading g3sb-state-heading">
          <small>{activeEntry.caseRecord.group}</small>
          <h1 ref={binding.stateHeadingRef} tabIndex={-1}>
            {activeEntry.state.title}
          </h1>
          <p>{activeEntry.caseRecord.target}</p>
        </div>
        <div className="editor-views g3sb-editor-views" role="group" aria-label="Specimen view">
          <BasePressable
            className="g3sb-view-tab"
            aria-pressed={machine.viewMode === "live"}
            onCommand={() => binding.setViewMode("live")}
          >
            <Gui3Icon iconId={ICON_ID.EYE} slot="standard" />
            <span>Live specimen</span>
          </BasePressable>
          <BasePressable
            className="g3sb-view-tab"
            aria-pressed={machine.viewMode === "source"}
            onCommand={() => binding.setViewMode("source")}
          >
            <Gui3Icon iconId={ICON_ID.CODE} slot="standard" />
            <span>TSX source</span>
          </BasePressable>
        </div>
        <div hidden={machine.viewMode !== "live"}>
          <div key={activeEntry.key}>{renderSpecimen(activeEntry)}</div>
        </div>
        <div className="source-pane g3sb-source-pane" hidden={machine.viewMode !== "source"}>
          <header>
            <code>{activeEntry.caseRecord.source}</code>
            <BasePressable className="g3sb-action-btn" onCommand={() => void binding.copyActiveSource()}>
              <Gui3Icon iconId={ICON_ID.COPY} slot="standard" />
              <span>Copy TSX</span>
            </BasePressable>
          </header>
          <textarea
            ref={binding.sourceTextareaRef}
            aria-label="Specimen TSX source"
            value={activeSource}
            readOnly
            wrap="off"
            spellCheck={false}
          />
        </div>
        <section className="instructions g3sb-instructions">
          <h2>Review this state</h2>
          <dl>
            <dt>Start</dt>
            <dd>{activeEntry.state.setup}</dd>
            <dt>Action</dt>
            <dd>{activeEntry.state.action}</dd>
            <dt>Expected</dt>
            <dd>{activeEntry.state.expected}</dd>
          </dl>
        </section>
      </article>
    </div>
  );
}

export function StateInspectorPanel({
  binding,
}: {
  readonly binding: AtlasStateBrowserBinding;
}): ReactElement {
  const { pin } = binding;
  const inspected = pin.inspectedEntry;

  return (
    <aside className="inspection g3sb-inspector" aria-label="State inspector">
      <div className="inspector-head g3sb-inspector-head">
        <Gui3Icon iconId={pin.isPinned ? ICON_ID.PINNED : ICON_ID.INSPECT} slot="standard" />
        <h2>{pin.isPinned ? "Pinned inspector" : "State inspector"}</h2>
      </div>
      <p className="inspector-case g3sb-inspector-case">{inspected.caseRecord.title}</p>
      <h3 data-testid="inspected">{inspected.state.title}</h3>
      {pin.isPinned && (
        <BasePressable className="release-pin g3sb-action-btn" onCommand={binding.releasePin}>
          <Gui3Icon iconId={ICON_ID.PIN} slot="standard" />
          <span>Release pin</span>
        </BasePressable>
      )}
      <h4>Expected result</h4>
      <p data-testid="inspected-expected">{inspected.state.expected}</p>
      <h4>Focus</h4>
      <p data-testid="inspected-focus">
        {inspected.state.focus.before} → {inspected.state.focus.after}
      </p>
      <h4>Fixture data</h4>
      <dl data-testid="inspected-data">
        {Object.entries(inspected.state.data).map(([k, v]) => (
          <div key={k}>
            <dt>{k}</dt>
            <dd data-fixture-key={k}>{formatFixtureDatum(v)}</dd>
          </div>
        ))}
      </dl>
      <h4>Implementation</h4>
      <code data-testid="inspected-source">{inspected.caseRecord.source}</code>
    </aside>
  );
}

export function StateBrowserStatus({
  binding,
  defaultStatusText = "Catalog v1 · @gui3/atlas-framework",
}: {
  readonly binding: AtlasStateBrowserBinding;
  readonly defaultStatusText?: string;
}): ReactElement {
  const { index, machine, pin } = binding;
  const statusText =
    machine.notice ||
    (pin.pinnedEntry ? `Pinned · ${pin.pinnedEntry.state.title}` : defaultStatusText);

  return (
    <footer className="g3sb-statusbar">
      <span className="g3sb-statusbar-item">
        <Gui3Icon iconId={ICON_ID.BOOK} slot="status" /> {index.cases.length} cases · {index.entries.length} states
      </span>
      <span role="status">{statusText}</span>
    </footer>
  );
}
