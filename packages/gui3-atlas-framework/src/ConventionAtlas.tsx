import { useEffect, useId, useRef, useState, type ReactNode } from "react";
import { Icon } from "@gui3/ux-core/icons";
import { AtlasFrame } from "./AtlasFrame.js";

export interface AtlasState {
  id: string;
  title: string;
  action: string;
  expected: string;
  focus: { before: string; after: string };
  staticUrl: string;
}

export interface AtlasCase {
  id: string;
  title: string;
  group: string;
  convention: string;
  action?: string;
  expected: string;
  keyboard: string;
  source: string;
  render: (stateId?: string) => ReactNode;
  states?: readonly AtlasState[];
  references?: readonly { label: string; url: string }[];
}

export interface ConventionAtlasProps {
  title: string;
  cases: readonly AtlasCase[];
  defaultCaseId?: string;
}

const standardUrl =
  "https://drive.google.com/drive/folders/1s97RD0pDoPURMr7JSxC_NrBhMBsBHNbK";
const specimensUrl = "https://ui-container-atlas.duongtu.chatgpt.site";
function StateViews({
  states,
  initialState,
  caseId,
  onPreview,
}: {
  states: readonly AtlasState[];
  initialState?: string;
  caseId: string;
  onPreview: () => void;
}) {
  const [id, setId] = useState(initialState ?? states[0]?.id);
  const state = states.find((item) => item.id === id) ?? states[0];
  if (!state) return null;
  return (
    <section className="g3af-stateview" aria-label="Authored states">
      <label>
        State
        <select
          value={state.id}
          onChange={(event) => setId(event.target.value)}
        >
          {states.map((item) => (
            <option key={item.id} value={item.id}>
              {item.title}
            </option>
          ))}
        </select>
      </label>
      <dl>
        <dt>Action</dt>
        <dd>{state.action}</dd>
        <dt>Expected</dt>
        <dd>{state.expected}</dd>
        <dt>Focus before</dt>
        <dd>{state.focus.before}</dd>
        <dt>Focus after</dt>
        <dd>{state.focus.after}</dd>
      </dl>
      <div className="g3af-state-links">
        <a href={caseHash(caseId, state.id)} onClick={onPreview}>
          Open live state
        </a>
        <a href={state.staticUrl}>Open static state</a>
      </div>
    </section>
  );
}

function readRoute() {
  const params = new URLSearchParams(
    typeof window === "undefined" ? "" : window.location.hash.slice(1),
  );
  return {
    caseId: params.get("case") ?? "",
    stateId: params.get("state") ?? "",
  };
}
function caseHash(id: string, stateId?: string) {
  const params = new URLSearchParams({ case: id });
  if (stateId) params.set("state", stateId);
  return "#" + params.toString();
}
function wide() {
  return (
    typeof window !== "undefined" &&
    window.matchMedia("(min-width: 901px)").matches
  );
}

function MountedCase({
  render,
  stateId,
}: {
  render: AtlasCase["render"];
  stateId?: string;
}) {
  return render(stateId);
}

function SourceView({ source }: { source: string }) {
  const [message, setMessage] = useState("");
  const output = useRef<HTMLElement>(null);
  async function copy() {
    try {
      await navigator.clipboard.writeText(source);
      setMessage("Copied");
    } catch {
      if (!output.current) return;
      const selection = window.getSelection();
      const range = document.createRange();
      range.selectNodeContents(output.current);
      selection?.removeAllRanges();
      selection?.addRange(range);
      setMessage("Source selected. Use your browser’s Copy command.");
    }
  }
  return (
    <div className="g3af-codepane">
      <div className="g3af-codeactions">
        <span aria-live="polite">{message}</span>
        <button onClick={copy}>Copy source</button>
      </div>
      <pre tabIndex={0}>
        <code ref={output}>{source}</code>
      </pre>
    </div>
  );
}

export function ConventionAtlas({
  title,
  cases,
  defaultCaseId,
}: ConventionAtlasProps) {
  const prefix = useId();
  const [route, setRoute] = useState(readRoute);
  const [replay, setReplay] = useState(0);
  const [tab, setTab] = useState(0);
  const [theme, setTheme] = useState("light");
  const [density, setDensity] = useState("compact");
  const [query, setQuery] = useState("");
  const [isWide, setIsWide] = useState(wide);
  const [explorer, setExplorer] = useState(wide);
  const [inspector, setInspector] = useState(wide);
  const search = useRef<HTMLInputElement>(null);
  const explorerButton = useRef<HTMLButtonElement>(null);
  const inspectorButton = useRef<HTMLButtonElement>(null);
  const previewHeading = useRef<HTMLHeadingElement>(null);
  const tabRefs = useRef<(HTMLButtonElement | null)[]>([]);
  useEffect(() => {
    const onHash = () => {
      setRoute(readRoute());
      setReplay(0);
      setTab(0);
    };
    const changeSize = () => {
      const next = wide();
      setIsWide(next);
      setExplorer(next);
      setInspector(next);
    };
    const media = window.matchMedia("(min-width: 901px)");
    window.addEventListener("hashchange", onHash);
    media.addEventListener("change", changeSize);
    return () => {
      window.removeEventListener("hashchange", onHash);
      media.removeEventListener("change", changeSize);
    };
  }, []);
  const active =
    cases.find((item) => item.id === route.caseId) ??
    cases.find((item) => item.id === defaultCaseId) ??
    cases[0];
  const seed = active?.states?.find((state) => state.id === route.stateId)?.id;
  const tabs = active?.states?.length
    ? ["Live preview", "React source", "States"]
    : ["Live preview", "React source"];
  const filtered = cases.filter((item) =>
    (item.title + " " + item.group + " " + item.convention)
      .toLowerCase()
      .includes(query.trim().toLowerCase()),
  );
  const groups = [...new Set(filtered.map((item) => item.group))];

  function showSearch() {
    setExplorer(true);
    if (!wide()) setInspector(false);
    requestAnimationFrame(() => search.current?.focus());
  }
  const titlebar = (
    <header>
      <strong>{title}</strong>
      <div className="g3af-selects">
        <select
          aria-label="Theme"
          title="Theme"
          value={theme}
          onChange={(event) => setTheme(event.target.value)}
        >
          <option value="light">GitHub Light Default</option>
          <option value="dark">One Dark Pro</option>
          <option value="hc-light">High Contrast Light</option>
          <option value="hc-dark">High Contrast Dark</option>
        </select>
        <select
          aria-label="Density"
          title="Density"
          value={density}
          onChange={(event) => setDensity(event.target.value)}
        >
          <option value="compact">Compact</option>
          <option value="comfortable">Comfortable</option>
          <option value="touch">Touch</option>
        </select>
      </div>
    </header>
  );
  const rail = (
    <nav aria-label="Activity bar">
      <button
        ref={explorerButton}
        title="Case explorer"
        aria-label="Case explorer"
        aria-controls={prefix + "-explorer"}
        aria-expanded={explorer}
        onClick={() => {
          setExplorer(!explorer);
          if (!wide()) setInspector(false);
        }}
      >
        <Icon name="list-tree" size="activity" />
      </button>
      <button
        title="Search cases"
        aria-label="Search cases"
        onClick={showSearch}
      >
        <Icon name="search" size="activity" />
      </button>
      <button
        ref={inspectorButton}
        title="Case inspector"
        aria-label="Case inspector"
        aria-controls={prefix + "-inspector"}
        aria-expanded={inspector}
        onClick={() => {
          setInspector(!inspector);
          if (!wide()) setExplorer(false);
        }}
      >
        <Icon name="inspect" size="activity" />
      </button>
    </nav>
  );
  const tree = (
    <aside
      id={prefix + "-explorer"}
      aria-label="Case explorer"
      onKeyDown={(event) => {
        if (event.key === "Escape") {
          setExplorer(false);
          explorerButton.current?.focus();
        }
      }}
    >
      <h2 className="g3af-view-title">Explorer</h2>
      <div className="g3af-query">
        <Icon name="search" size={14} />
        <input
          ref={search}
          type="search"
          value={query}
          placeholder="Filter cases…"
          aria-label="Filter cases"
          onChange={(event) => setQuery(event.target.value)}
        />
      </div>
      <nav aria-label="Cases">
        {groups.map((group) => (
          <details open key={group}>
            <summary>{group}</summary>
            {filtered
              .filter((item) => item.group === group)
              .map((item) => (
                <a
                  key={item.id}
                  href={caseHash(item.id)}
                  aria-current={item.id === active?.id ? "page" : undefined}
                  onClick={() => {
                    setTab(0);
                    if (!wide()) {
                      setExplorer(false);
                      requestAnimationFrame(() =>
                        previewHeading.current?.focus(),
                      );
                    }
                  }}
                >
                  {item.title}
                </a>
              ))}
          </details>
        ))}
      </nav>
      {!filtered.length && <p className="g3af-empty">No matching cases.</p>}
    </aside>
  );
  const editor = (
    <section
      aria-label="Case editor"
      inert={!isWide && (explorer || inspector)}
    >
      {active ? (
        <>
          <div role="tablist" aria-label="Case views" className="g3af-tabs">
            {tabs.map((label, i) => (
              <button
                key={label}
                ref={(element) => {
                  tabRefs.current[i] = element;
                }}
                role="tab"
                id={prefix + "-tab-" + i}
                aria-controls={prefix + "-panel-" + i}
                aria-selected={tab === i}
                tabIndex={tab === i ? 0 : -1}
                onClick={() => setTab(i)}
                onKeyDown={(event) => {
                  if (
                    !["ArrowRight", "ArrowLeft", "Home", "End"].includes(
                      event.key,
                    )
                  )
                    return;
                  event.preventDefault();
                  const next =
                    event.key === "Home"
                      ? 0
                      : event.key === "End"
                        ? tabs.length - 1
                        : (i +
                            (event.key === "ArrowRight"
                              ? 1
                              : tabs.length - 1)) %
                          tabs.length;
                  setTab(next);
                  tabRefs.current[next]?.focus();
                }}
              >
                {label}
              </button>
            ))}
          </div>
          <div className="g3af-path">
            <span>{title}</span> / {active.group} / {active.title}
          </div>
          <div
            role="tabpanel"
            id={prefix + "-panel-0"}
            aria-labelledby={prefix + "-tab-0"}
            hidden={tab !== 0}
          >
            <h1 ref={previewHeading} tabIndex={-1}>
              {active.title}
            </h1>
            {!!active.states?.length && (
              <div className="g3af-seed-controls">
                <label>
                  Specimen state
                  <select
                    value={seed ?? ""}
                    onChange={(event) => {
                      window.location.hash = caseHash(
                        active.id,
                        event.target.value,
                      );
                    }}
                  >
                    <option value="">Initial state</option>
                    {active.states.map((state) => (
                      <option key={state.id} value={state.id}>
                        {state.title}
                      </option>
                    ))}
                  </select>
                </label>
                <button onClick={() => setReplay((value) => value + 1)}>
                  Reset specimen
                </button>
              </div>
            )}
            <div className="g3af-live">
              <MountedCase
                key={JSON.stringify([active.id, seed, replay])}
                render={active.render}
                stateId={seed}
              />
            </div>
          </div>
          <div
            role="tabpanel"
            id={prefix + "-panel-1"}
            aria-labelledby={prefix + "-tab-1"}
            hidden={tab !== 1}
          >
            <SourceView key={active.id} source={active.source} />
          </div>
          {!!active.states?.length && (
            <div
              hidden={tab !== 2}
              role="tabpanel"
              id={prefix + "-panel-2"}
              aria-labelledby={prefix + "-tab-2"}
            >
              <StateViews
                key={JSON.stringify([active.id, seed])}
                caseId={active.id}
                initialState={seed}
                states={active.states}
                onPreview={() => setTab(0)}
              />
            </div>
          )}
        </>
      ) : (
        <p className="g3af-empty">No cases registered.</p>
      )}
    </section>
  );
  const inspectorPanel = (
    <aside
      id={prefix + "-inspector"}
      aria-label="Case inspector"
      onKeyDown={(event) => {
        if (event.key === "Escape") {
          setInspector(false);
          inspectorButton.current?.focus();
        }
      }}
    >
      <h2 className="g3af-view-title">Case inspector</h2>
      {active && (
        <>
          <section className="g3af-notes">
            <h3>Convention</h3>
            <p>{active.convention}</p>
            {active.action && (
              <>
                <h3>Try</h3>
                <p>{active.action}</p>
              </>
            )}
            <h3>Expected behavior</h3>
            <p>{active.expected}</p>
          </section>
          <details open>
            <summary>Keyboard</summary>
            <p>{active.keyboard}</p>
          </details>
          <details open>
            <summary>References</summary>
            <dl>
              <dt>Binding standard</dt>
              <dd>
                <a href={standardUrl} target="_blank" rel="noreferrer">
                  GUI3 Latest Standard
                </a>
              </dd>
              <dt>Design specimens</dt>
              <dd>
                <a href={specimensUrl} target="_blank" rel="noreferrer">
                  UI Container Atlas
                </a>
              </dd>
              {active.references?.map((ref) => (
                <dd key={ref.url}>
                  <a href={ref.url} target="_blank" rel="noreferrer">
                    {ref.label}
                  </a>
                </dd>
              ))}
            </dl>
          </details>
        </>
      )}
    </aside>
  );
  return (
    <AtlasFrame
      theme={theme}
      density={density}
      className="g3af-catalog"
      titlebar={titlebar}
      activitybar={rail}
      explorer={tree}
      explorerOpen={explorer}
      editor={editor}
      inspector={inspectorPanel}
      inspectorOpen={inspector}
      statusbar={
        <footer>
          <span>{active?.group}</span>
          <span>{active?.title}</span>
          <span>{cases.length} cases</span>
        </footer>
      }
    />
  );
}
