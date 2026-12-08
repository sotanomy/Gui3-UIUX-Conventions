// @gui3/atlas-framework · SpecimenPane: the Component Atlas specimens of one package (or all 16), hosted as an
// EditorPane body inside the single GUI3 workbench. Specimens render real @gui3/* exports; drafts live in a pane bag.
import { createElement, useCallback, useMemo, useState } from "react";
import { Badge, Button } from "@gui3/primitives";
import { records } from "../component-atlas/shell/registry.mjs";
import { BagCtx, SPECIMENS } from "../component-atlas/react/specimens";
import { ENTITIES } from "../component-atlas/react/data";

export interface SpecimenPaneProps { readonly packageName?: string; readonly title?: string }
const key = (id: unknown) => String(id);

export function SpecimenPane({ packageName, title }: SpecimenPaneProps) {
  const list = useMemo(() => records.filter((r: any) => packageName === undefined || r.package === packageName), [packageName]);
  const [componentAt, setComponentAt] = useState(0);
  const [stateAt, setStateAt] = useState(0);
  const [entity, setEntity] = useState<number | null>(null);
  const [bag, setBag] = useState<Record<string, any>>({});
  const set = useCallback((k: string, next: any, init: any) => setBag(b => ({ ...b, [k]: typeof next === "function" ? next(k in b ? b[k] : init) : next })), []);
  const ctx = useMemo(() => ({ bag, set }), [bag, set]);
  const component: any = list[Math.min(componentAt, list.length - 1)];
  if (component === undefined) return <p className="g3wb-empty">No Component Atlas specimens for {packageName}.</p>;
  const state: any = component.states[Math.min(stateAt, component.states.length - 1)];
  const id = key(component.id);
  const names: string[] = ENTITIES[id] ?? [];
  return (
    <BagCtx.Provider value={ctx}>
      <section className="g3wb-specimens" aria-label={title ?? `${packageName ?? "GUI3"} specimens`}>
        <div role="toolbar" aria-label="Specimens" className="g3wb-chips">
          {list.map((r: any, at: number) => (
            <Button key={key(r.id)} className="g3wb-chip" aria-pressed={at === componentAt} data-specimen={key(r.id)}
              onCommand={() => { setComponentAt(at); setStateAt(0); setEntity(null); }}>{r.title}</Button>
          ))}
        </div>
        <div role="toolbar" aria-label={`${component.title} states`} className="g3wb-chips">
          {component.states.map((s: any, at: number) => (
            <Button key={key(s.id)} className="g3wb-chip" aria-pressed={at === stateAt} data-state={key(s.id)} onCommand={() => setStateAt(at)}>{key(s.id)}</Button>
          ))}
          <Badge>{component.package}</Badge>
        </div>
        <div className="atlas-component g3wb-stage" data-part="live-preview" data-component={id} data-state={key(state.id)} aria-label={`${component.title} live preview`} role="group">
          {createElement(SPECIMENS[id], { key: `${id}/${key(state.id)}`, state: key(state.id), entity })}
        </div>
        {names.length > 0 && (
          <div role="toolbar" aria-label="Entities" className="g3wb-chips">
            {names.map((name, at) => (
              <Button key={at} className="g3wb-chip" aria-pressed={entity === at} data-entity-id={at} onCommand={() => setEntity(at)}>{at} · {name}</Button>
            ))}
          </div>
        )}
        <dl className="g3wb-facts">
          <dt>Action</dt><dd>{state.action}</dd><dt>Expected</dt><dd>{state.expected}</dd><dt>Focus</dt><dd>{state.focusBefore} → {state.focusAfter}</dd>
        </dl>
      </section>
    </BagCtx.Provider>
  );
}
