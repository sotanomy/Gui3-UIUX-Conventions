import type { SceneProps } from './scene-types';
import './layout-b.css';

function Glyph({ name }: { name: string }) {
  return <span aria-hidden="true" className={`codicon codicon-${name}`} />;
}

export function LayoutB({ app, scene, bind }: SceneProps) {
  const { id, context, items, selected, layerTitle, layerItems } = scene;
  const icons: Record<string, string> = { heptabase: 'notebook', obsidian: 'symbol-file', linear: 'issues', blender: 'layout' };
  const headerIcon = icons[app] || 'layout';
  const header = <div className="atlas-b__header" {...bind(0)}><Glyph name={headerIcon} />{context}</div>;

  if (app === 'heptabase') {
    const tab = id === 'card-tab';
    return <section className="atlas-b">{header}
      <div className={tab ? 'atlas-b__paper' : 'atlas-b__board'}>
        <div className={tab ? 'atlas-b__outline' : 'atlas-b__cards'} {...bind(1)}>
          {items.map(item => <div className={item === selected ? 'atlas-b__active' : ''} key={item}><Glyph name={tab ? 'list-unordered' : 'note'} />{item}</div>)}
        </div>
        {layerTitle ? <aside className="atlas-b__popup" {...bind(2)}><strong>{layerTitle}</strong>{layerItems.map(item => <div key={item}>{item}</div>)}</aside>
          : <div className="atlas-b__caption" {...bind(2)}><Glyph name={tab ? 'book' : 'check'} />{selected}</div>}
      </div>
    </section>;
  }

  if (app === 'obsidian') {
    const connected = id !== 'edge-handle';
    return <section className="atlas-b">{header}
      <div className="atlas-b__board">
        <div className="atlas-b__graph" {...bind(1)}>
          <div className="atlas-b__node"><Glyph name="note" />Estuary survey</div>
          <div className={connected ? 'atlas-b__wire connected' : 'atlas-b__wire'} aria-hidden="true" />
          <div className="atlas-b__node"><Glyph name="note" />Water samples</div>
        </div>
        <div className="atlas-b__graph-inspection" {...bind(2)}>
          {id === 'edge-handle' ? <><i className="atlas-b__handle" />Connection handle</>
            : id === 'editing-label' ? <><Glyph name="edit" />{layerTitle}<span className="atlas-b__edit">{layerItems[0]}</span></>
            : id === 'labeled-edge' ? <><Glyph name="tag" />requires</> : <><Glyph name="arrow-right" />Directed connection</>}
        </div>
      </div>
    </section>;
  }

  if (app === 'linear') {
    const saved = id === 'saved-draft';
    return <section className="atlas-b">{header}
      <div className="atlas-b__issue-grid">
        <div className="atlas-b__issue-nav" {...bind(1)}><div><Glyph name="issues" />My issues</div><div className={saved ? 'atlas-b__active' : ''}><Glyph name="edit" />Drafts</div></div>
        <div className={saved ? 'atlas-b__draft-list' : 'atlas-b__modal-stage'}>
          <div className={saved ? 'atlas-b__draft' : 'atlas-b__issue-modal'} {...bind(2)}>
            <strong><Glyph name={saved ? 'edit' : 'issues'} />{saved ? 'Drafts' : layerTitle}</strong>
            {id === 'draft-prompt' && <div className="atlas-b__muted">{selected}</div>}
            {(saved ? items : layerItems).map(item => <div className={id === 'draft-prompt' ? 'atlas-b__primary' : 'atlas-b__field'} key={item}>{item}</div>)}
          </div>
        </div>
      </div>
    </section>;
  }

  return <section className="atlas-b">{header}
    <div className="atlas-b__viewport">
      <div className="atlas-b__toolbar" {...bind(1)}>{items.map(item => <span key={item} className={item === selected ? 'atlas-b__active' : ''}>{item}</span>)}</div>
      {layerTitle ? <div className="atlas-b__search" {...bind(2)}><strong><Glyph name={id === 'menu-search' ? 'search' : 'list-unordered'} />{layerTitle}</strong>
        <div className="atlas-b__results">{layerItems.map(item => <div key={item}><Glyph name={id === 'workspace-menu' ? 'chevron-right' : 'symbol-misc'} />{item}</div>)}</div>
      </div> : <div className="atlas-b__animation" {...bind(2)}><Glyph name="play" />{selected}<div className="atlas-b__ruler" aria-hidden="true" /></div>}
    </div>
  </section>;
}
