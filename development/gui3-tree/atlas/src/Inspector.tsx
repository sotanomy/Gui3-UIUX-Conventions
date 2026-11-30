import {Button, CopyButton} from '@gui3/primitives';
import {Icon} from '@gui3/ux-core/icons';
import {AtlasGlyph} from './AtlasGlyph.js';
import {fmt, lineage, type Dataset} from './fixtures.js';

export interface Entry {seq: number; action: string; target: number | null}
interface InspectorProps {
  dataset: Dataset; selected: readonly number[]; inspectedId: number | null; activeId: number | null;
  history: readonly Entry[]; reveal: (id: number) => void;
}
export function Inspector({dataset, selected, inspectedId, activeId, history, reveal}: InspectorProps) {
  const path = inspectedId === null ? [] : lineage(dataset, inspectedId);
  const item = path.at(-1);
  const bank = dataset.id === 'registers' && path.length > 1 ? path[1].id - 51000 : null;
  return <section className="n8-inspector" aria-label="Node inspector">
    <header className="n8-editor-header"><Icon name="inspect"/><span>Node inspector</span><code>{dataset.name}</code></header>
    <div className="n8-editor-content">
      <div className="n8-node-head">
        <div><p className="n8-eyebrow">Inspected node</p><h2>{item?.label ?? 'No selection'}</h2></div>
        {item && <CopyButton text={String(item.id)} aria-label="Copy inspected ID"><Icon name="copy"/> Copy ID</CopyButton>}
      </div>
      {item && <nav className="n8-path" aria-label="Node path">
        {path.map((node,i)=><span key={node.id}>{i > 0 && <AtlasGlyph name="chevron-right" size="compact"/>}
          <Button title={'Focus '+node.label} onCommand={()=>reveal(node.id)}>{node.label}</Button></span>)}
      </nav>}
      {dataset.id==='registers' && <div className="n8-map"><div className="n8-map-title">
        <strong>Bank map</strong><span>{bank===null?'100 banks':path[1].label}</span></div>
        <div className="n8-strip" aria-hidden="true">{Array.from({length:100},(_,b)=><i key={b} data-active={bank===b||undefined}/>)}</div>
        <div className="n8-scale" aria-hidden="true"><span>00</span><span>25</span><span>50</span><span>75</span><span>99</span></div>
      </div>}
      <h3>Selection state</h3>
      <dl className="n8-properties">
        <dt>Inspected ID</dt><dd data-testid="inspected-id">{inspectedId ?? '—'}</dd>
        <dt>Keyboard focus ID</dt><dd data-testid="active-id">{activeId ?? '—'}</dd>
        <dt>Selected IDs</dt><dd data-testid="selected-ids">{selected.length ? selected.slice(0,8).join(', ') + (selected.length>8?' +'+fmt(selected.length-8):'') : '—'}</dd>
        <dt>Parent ID</dt><dd>{item?.parentId ?? '—'}</dd>
      </dl>
      <div className="n8-history"><h3>Recent commands</h3>
        <ol aria-label="Recent tree commands">{history.map(entry=><li key={entry.seq}><span>{entry.action}</span><code>{entry.target === null ? '—' : 'ID '+entry.target}</code></li>)}</ol>
      </div>
    </div>
  </section>;
}
