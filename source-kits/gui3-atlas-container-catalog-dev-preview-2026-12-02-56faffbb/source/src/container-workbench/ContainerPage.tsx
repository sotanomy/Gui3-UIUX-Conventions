import React, { useState } from "react";
import { ContainerSpecimen } from "@gui3/container-reference-source/src/components/specimens/ContainerSpecimen";
import type { ElementSpec } from "@gui3/container-reference-source/src/catalog/types";
import {
  artSource,
  benchmark,
  collectionLabels,
  directoryHref,
  entryHref,
  labNodes,
  referenceNodes,
  referenceSite,
  type Entry,
} from "./catalog";
import { labComponents } from "./labs";
import { Icon } from "./parts";

export function ContainerPage({
  entry,
  stateId,
  tab,
  quick,
  status,
}: {
  entry: Entry;
  stateId: string | null;
  tab: string | null;
  quick: () => void;
  status: () => void;
}) {
  const [element, setElement] = useState<ElementSpec | null>(null),
    [pinned, pin] = useState(false);
  const node = referenceNodes.get(entry.id),
    lab = labNodes.get(entry.id);
  const state = node?.states.find((s) => s.id === stateId) ?? node?.states[0];
  const Lab = lab
    ? labComponents[entry.id as keyof typeof labComponents]
    : undefined;
  const chosen = element ?? node?.elements[0];
  const related = benchmark.filter((r) => r.target === entry.id);
  function inspect(part: ElementSpec, lock = false) {
    if (lock) {
      setElement(part);
      pin(true);
    } else if (!pinned) setElement(part);
  }
  const info = (label: string, value?: string) =>
    value ? (
      <div className="cw-contract-field">
        <h3>{label}</h3>
        <p>{value}</p>
      </div>
    ) : null;
  return (
    <article className="cw-page cw-entry">
      <div className="cw-kicker">
        <a href={directoryHref(entry.collection)}>
          {collectionLabels[entry.collection]}
        </a>{" "}
        / {entry.pattern}
      </div>
      <h1>{entry.title}</h1>
      <p className="cw-intro">{entry.description}</p>
      <nav className="cw-entry-tabs" aria-label="Container detail">
        <a
          aria-current={tab !== "contract" ? "page" : undefined}
          href={entryHref(entry.id, state?.id)}
        >
          Preview
        </a>
        <a
          aria-current={tab === "contract" ? "page" : undefined}
          href={entryHref(entry.id, state?.id, "contract")}
        >
          Interaction contract
        </a>
      </nav>
      {tab === "contract" ? (
        <section className="cw-contract">
          <div className="cw-kicker">{entry.id}</div>
          {info("Purpose", node?.purpose ?? lab?.brief)}
          {info("Action", lab?.gesture ?? state?.trigger)}
          {info("Expected result", lab?.expected ?? state?.acceptance)}
          {info("Keyboard", lab?.keys ?? node?.contract.keyboard)}
          {info("Accessibility", node?.contract.accessibility)}
          {info("Placement", node?.contract.placement)}
          {info(
            "Sizing and overflow",
            node
              ? [node.contract.sizing, node.contract.overflow].join(" ")
              : undefined,
          )}
          {info("Implementation", node?.contract.implementation)}
          {lab && info("Parts", lab.parts.join(" · "))}
          <h3>Sources</h3>
          <div className="cw-links">
            {node?.sources.map((s, i) => (
              <a href={s.url} key={i}>
                {s.title} <Icon name="link-external" />
              </a>
            ))}
            {lab && (
              <a
                href={
                  lab.id.startsWith("artcraft.")
                    ? artSource
                    : lab.id === "gui3.nested-activity" ||
                        lab.id === "gui3.problems-panel"
                      ? "https://code.visualstudio.com/docs/getstarted/userinterface"
                      : "#view=benchmark"
                }
              >
                {lab.id.startsWith("artcraft.")
                  ? "ArtCraft composition reference"
                  : lab.id === "gui3.nested-activity" ||
                      lab.id === "gui3.problems-panel"
                    ? "VS Code workbench reference"
                    : "Chip-GW view map"}
              </a>
            )}
          </div>
        </section>
      ) : (
        <div className="cw-detail-grid">
          <section className="cw-preview" aria-label="Container preview">
            <div className="cw-preview-header">
              <b>
                <Icon name={Lab ? "play" : "inspect"} />
                {Lab ? "Interactive lab" : "State specimen"}
              </b>
              {node && state && (
                <label>
                  State{" "}
                  <select
                    aria-label="Specimen state"
                    value={state.id}
                    onChange={(e) =>
                      (location.hash = entryHref(entry.id, e.target.value))
                    }
                  >
                    {node.states.map((s) => (
                      <option key={s.id} value={s.id}>
                        {s.label}
                      </option>
                    ))}
                  </select>
                </label>
              )}
            </div>
            {Lab ? (
              <Lab />
            ) : node && state ? (
              <div className="cw-rendered">
                <ContainerSpecimen
                  key={entry.id + "/" + state.id}
                  node={node}
                  state={state.id}
                  inspect
                  onInspect={inspect}
                />
              </div>
            ) : null}
            {entry.id === "codeoss.title-bar" && (
              <div className="cw-live-action">
                <button className="cw-outline" onClick={quick}>
                  <Icon name="search" /> Try Quick Open
                </button>
                <span>Search this Atlas from the title bar.</span>
              </div>
            )}
            {entry.id === "codeoss.status-bar" && (
              <div className="cw-live-action">
                <button className="cw-outline" onClick={status}>
                  <Icon name="info" /> Inspect workbench status
                </button>
                <span>Inspect the active view and its coverage.</span>
              </div>
            )}
            {node && state && (
              <p className="cw-state-summary">{state.description}</p>
            )}
          </section>
          <aside className="cw-inspect" aria-label="Interaction inspector">
            <h2>
              <Icon name={Lab ? "beaker" : "inspect"} />
              {Lab ? "Try this workflow" : "Element inspector"}
            </h2>
            {lab ? (
              <>
                {info("Action", lab.gesture)}
                {info("Expected result", lab.expected)}
                {info("Keyboard", lab.keys)}
                {info("Parts", lab.parts.join(" · "))}
              </>
            ) : (
              chosen && (
                <>
                  <div className="cw-inspect-controls">
                    <b>{chosen.name}</b>
                    {pinned && (
                      <button onClick={() => pin(false)}>Unpin</button>
                    )}
                  </div>
                  {info("Interaction", chosen.interaction)}
                  {info("Keyboard", chosen.keyboard)}
                  {info("Placement", chosen.placement)}
                  {node && state && (
                    <a
                      className="cw-text-link"
                      href={
                        referenceSite +
                        entryHref(entry.id, state.id) +
                        "&tab=preview"
                      }
                    >
                      Full design reference <Icon name="link-external" />
                    </a>
                  )}
                </>
              )
            )}
          </aside>
        </div>
      )}
      {related.length > 0 && (
        <div className="cw-related">
          <h2>
            Chip-GW references <small>{related.length}</small>
          </h2>
          <div>
            {related.map((r) => (
              <a
                key={r.id}
                title={r.title}
                href={"#view=benchmark&q=" + encodeURIComponent(r.id)}
              >
                {r.badge} · {r.id}
              </a>
            ))}
          </div>
        </div>
      )}
    </article>
  );
}
