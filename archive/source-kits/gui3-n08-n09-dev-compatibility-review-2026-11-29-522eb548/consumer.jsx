import React, {useState} from 'react';
import {createRoot} from 'react-dom/client';
import {Tree} from '@gui3/tree';
import {InspectorRow, NumericField, PropertyInspector, fieldErrorId} from '@gui3/forms';
import '@gui3/tokens/tokens.css';
import '@gui3/primitives/styles.css';
import '@gui3/containers/styles.css';
import '@gui3/tree/styles.css';
import '@gui3/forms/styles.css';

const nodes = [
  {id: 100, parentId: null, label:'Registers'},
  {id: 101, parentId:100, label:'Clock bank'},
  {id:0, parentId:101, label:'CONTROL'},
  {id:1, parentId:101, label:'STATUS'}
];
const fields = new Map([[0, 3], [1, 6]]);
function App() {
  const [expanded, setExpanded] = useState([100,101]);
  const [active,setActive] = useState(0);
  const [selection,setSelection] = useState([0]);
  const [committed,setCommitted] = useState(fields);
  const [drafts,setDrafts] = useState(new Map());
  const [lastCommand,setLastCommand] = useState(null);
  const selected = selection.at(-1) ?? null;
  const draft = drafts.get(selected);
  const controlId = 'divider-' + selected;
  const issue = draft?.error ? {fieldId:'divider', controlId, entityId:selected, label:'Divider', message:draft.error} : null;

  function treeCommand(event) {
    if (event.type === 'focus') setActive(event.id);
    if (event.type === 'select') setSelection(event.selectedIds);
    if (event.type === 'expand') setExpanded(ids => event.expanded ? [...new Set([...ids,event.id])] : ids.filter(id=>id!==event.id));
  }
  function fieldCommand(event) {
    if (event.type === 'draftNumber') {
      setDrafts(before=>new Map(before).set(event.entityId,{raw:event.raw,error:event.error}));
    } else if (event.type === 'commitNumber' || event.type === 'revertDraft') {
      if (event.type === 'commitNumber') setCommitted(before=>new Map(before).set(event.entityId,event.value));
      setDrafts(before=>{const result=new Map(before); result.delete(event.entityId);return result;});
    }
  }
  const row = <InspectorRow controlId={controlId} label="Divider" error={issue?.message} dirty={Boolean(draft)}>
    <NumericField id={controlId} fieldId="divider" entityId={selected} label="Divider" value={committed.get(selected)}
      draft={draft?.raw ?? null} integer min={0} max={15} aria-invalid={Boolean(issue)}
      aria-describedby={issue ? fieldErrorId(controlId) : undefined} onCommand={fieldCommand}/>
  </InspectorRow>;
  return <main>
    <p className="build-label">{__REVIEW_PATCH__ ? 'Review build · N09 section-focus correction' : 'Dev packages · N08 and N09 alpha.1'}</p>
    <h1>Register handoff review</h1>
    <p className="instruction">Select CONTROL and enter 99 in Divider. Collapse and reopen Clock bank. Choose the validation message to return to the draft.</p>
    <p className="instruction">To test a hidden field, collapse Clock settings while the error is visible, then choose the same validation message.</p>
    <div className="workspace"><section aria-label="Explorer"><Tree label="Registers" nodes={nodes} expandedIds={expanded} selectedIds={selection} activeId={active} onCommand={treeCommand}/></section>
    {fields.has(selected) && <PropertyInspector title={nodes.find(n=>n.id===selected).label} subjectId={selected} entityId={selected}
      issues={issue ? [issue] : []} sections={[{id:'clock',title:'Clock settings',children:row}]} onCommand={setLastCommand}/>}</div>
    <dl><dt>Inspected register</dt><dd id="selected">{selected}</dd><dt>Focused tree node</dt><dd id="active">{active}</dd>
    <dt>Committed divider</dt><dd id="committed">{committed.get(selected)}</dd><dt>Last inspector command</dt><dd id="last">{lastCommand && JSON.stringify(lastCommand)}</dd></dl>
  </main>;
}
createRoot(document.querySelector('#app')).render(<App/>);
