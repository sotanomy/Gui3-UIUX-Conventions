import type { ContainerNode, ElementSpec, InteractionDetails, Pattern, UIState } from '../types';

export type AnatomyDefinition = Pick<ElementSpec, 'id'|'name'|'role'|'description'|'placement'|'interaction'> & Partial<Omit<ElementSpec, 'id'|'name'|'role'|'description'|'placement'|'interaction'>>;
export interface DetailedDefinition {
  id:string; app:string; title:string; description:string; purpose:string;
  parentId?:string; pattern:Pattern; details:InteractionDetails;
  anatomy:AnatomyDefinition[]; states:UIState[]; tokens:string[]; related?:string[];
  sizing?:string;
}
/** Source assertions remain in details.facts. Element geometry is an authored specimen contract. */
export function defineDetailedNode(def:DetailedDefinition):ContainerNode {
  const elements:ElementSpec[]=def.anatomy.map(part=>({
    ...part,
    geometry:part.geometry ?? (part.role==='separator'?'Suggested specimen: a 1 px separator with 8 px vertical breathing room.':part.role==='dialog'?'Suggested specimen: 460 px wide, bounded by the allocated preview.':part.role==='menu'?'Suggested specimen: 248 px width, local vertical scrolling after the available height.':'Suggested specimen: a 28–32 px row or action target; exact upstream geometry is not asserted.'),
    keyboard:part.keyboard ?? def.details.focus,
    accessibility:part.accessibility ?? `Expose ${part.name.toLowerCase()} with its ${part.role} role and a clear accessible name. Keep the represented source behavior separate from this authored HTML specimen.`,
    sourceIds:part.sourceIds ?? def.details.sourceAnchors.map(a=>a.id),
    stateIds:part.stateIds ?? def.states.map(s=>s.id),
    tokens:part.tokens ?? def.tokens,
  }));
  return {
    id:def.id, app:def.app, title:def.title, group:'Transient UI', parentId:def.parentId,
    pattern:def.pattern, description:def.description, purpose:def.purpose,
    states:def.states, elements, sources:def.details.sourceAnchors.map(a=>({title:`${a.symbol} · ${a.path.split('/').at(-1)}:${a.startLine}–${a.endLine}`,url:a.url,note:`Read at ${a.revisionKind} ${a.revision}; the behavior claim is identified in Source trace.`})),
    evidence:def.details.sourceStatus==='source-traced'?'documented':'curated',
    details:def.details,
    contract:{placement:def.details.positioning,sizing:def.sizing??'Authored specimen: parent owns the stage allocation; transient UI stays within the available viewport.',overflow:def.details.scroll,keyboard:def.details.focus,accessibility:'The accessible role, keyboard entry and dismissal contract belongs to this particular surface. Source facts and specimen interaction design are labelled separately.',implementation:def.details.owner},
    tokens:def.tokens,related:def.related,
  };
}
