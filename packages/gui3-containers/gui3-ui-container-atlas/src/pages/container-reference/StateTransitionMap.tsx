import { useId, useRef, useState } from "react";
import type { ContainerNode, StateTransition } from "../../catalog/types";
import { Icon } from "../../components/Icon";
import "./state-transition-map.css";

type Scope = "current" | "all";
type RouteGroup = { title: string; routes: StateTransition[] };

const evidenceLabels: Record<StateTransition["evidence"], string> = {
  source: "Source verified",
  specimen: "Atlas fixture",
  documentation: "Product documentation",
  inference: "Inferred behavior",
};

function routeGroups(routes: StateTransition[], state: string, scope: Scope): RouteGroup[] {
  if (scope === "all") return [{ title: "All recorded paths", routes }];
  return [
    { title: "Outgoing", routes: routes.filter((path) => path.from === state && path.to !== state) },
    { title: "Incoming", routes: routes.filter((path) => path.to === state && path.from !== state) },
    { title: "Within this state", routes: routes.filter((path) => path.to === state && path.from === state) },
  ];
}

export function StateTransitionMap({ node, state, onState }: {
  node: ContainerNode;
  state: string;
  onState: (id: string) => void;
}) {
  const [scope, setScope] = useState<Scope>("current");
  const [pinned, setPinned] = useState<StateTransition | null>(null);
  const [highlighted, setHighlighted] = useState<StateTransition | null>(null);
  const picker = useRef<HTMLSelectElement>(null);
  const detailsId = useId();
  const titleId = useId();
  const groups = routeGroups(node.details?.transitions ?? [], state, scope).filter(group => group.routes.length);
  const visible = groups.flatMap(group => group.routes);
  const preview = highlighted && visible.includes(highlighted) ? highlighted : visible[0];
  const active = pinned && visible.includes(pinned) ? pinned : preview;
  const sources = node.details?.sourceAnchors.filter(anchor => active?.sourceIds.includes(anchor.id)) ?? [];
  const label = (id: string) => node.states.find(item => item.id === id)?.label ?? id;

  function selectState(id: string) {
    setPinned(null);
    setHighlighted(null);
    onState(id);
    picker.current?.focus({ preventScroll: true });
  }

  function endpoint(id: string) {
    if (id === state) return <span className="st-endpoint" aria-current="true"><Icon name="circle-filled" />{label(id)}</span>;
    return (
      <button className="st-endpoint" type="button" onClick={() => selectState(id)} aria-label={`Inspect state ${label(id)}`}>
        <Icon name="circle-outline" />{label(id)}
      </button>
    );
  }

  return (
    <section className="st-map" aria-labelledby={titleId}>
      <div className="st-map-head">
        <h3 id={titleId}><Icon name="git-compare" /> State transitions</h3>
        <div className="st-scope" role="group" aria-label="Transition scope">
          {(["current", "all"] as const).map(value => (
            <button type="button" key={value} aria-pressed={scope === value} onClick={() => { setPinned(null); setHighlighted(null); setScope(value); }}>
              {value === "current" ? "Current state" : "All states"}
            </button>
          ))}
        </div>
      </div>
      <label className="st-picker">
        <span>Inspect state</span>
        <select ref={picker} value={state} onChange={event => selectState(event.target.value)}>
          {node.states.map(item => <option key={item.id} value={item.id}>{item.label}</option>)}
        </select>
      </label>
      {groups.map(group => (
        <div className="st-route-group" key={group.title}>
          <h4>{group.title} <span>{group.routes.length}</span></h4>
          <ul>
            {group.routes.map((route, index) => (
              <li key={route.from + "/" + route.to + "/" + index}
                data-route-from={route.from} data-route-to={route.to}
                className={active === route ? "st-active-route" : undefined}
                onPointerEnter={() => setHighlighted(route)} onFocus={() => setHighlighted(route)}>
                {endpoint(route.from)}
                <button type="button" className="st-event"
                  aria-label={`${route.event}, ${label(route.from)} to ${label(route.to)}. ${pinned === route ? "Unpin" : "Pin"} event details`}
                  title={pinned === route ? "Unpin event details" : "Pin event details"}
                  aria-pressed={pinned === route} aria-controls={detailsId} onClick={() => setPinned(pinned === route ? null : route)}>
                  <span>{route.event}</span><Icon name="arrow-right" />
                </button>
                {endpoint(route.to)}
              </li>
            ))}
          </ul>
        </div>
      ))}
      {!visible.length && (
        <p className="st-empty">
          {scope === "current" ? `No recorded paths enter or leave ${label(state)}.` : "This container has no recorded transition paths."}
        </p>
      )}
      {active && (
        <div className="st-event-detail" id={detailsId}>
          <div><strong>{active.event}</strong><span>{evidenceLabels[active.evidence]}</span></div>
          <p>{active.effect}</p>
          {sources.length > 0 && (
            <ul aria-label="Sources for this transition">
              {sources.map(source => (
                <li key={source.id}><a href={source.url} target="_blank" rel="noreferrer">
                  {source.path.split("/").pop()} · {source.startLine}–{source.endLine}
                </a></li>
              ))}
            </ul>
          )}
        </div>
      )}
    </section>
  );
}
