import type {SceneProps} from './scene-types';
import './layout-c.css';

function Glyph({name}: {name: string}) {
  return <span aria-hidden="true" className={'codicon codicon-' + name} />;
}

export function LayoutC({scene, bind, app}: SceneProps) {
  const {items, selected, layerItems, layerTitle} = scene;
  const context = <div className="lc-context" {...bind(0)}>{scene.context}</div>;
  const layer = <div className="lc-layer" {...bind(2)}>
    <strong>{layerTitle || selected}</strong>
    {layerItems.map(item => <div key={item}>{item}</div>)}
  </div>;
  const rows = items.map(item => <div className={item === selected ? 'lc-active' : ''} key={item}>{item}</div>);
  if (app === 'plasticity') {
    const rounded = selected.startsWith('Rounded');
    return <section className="lc lc-cad">{context}<div className="lc-viewport">
      <div className="lc-model" {...bind(1)}>
        <svg viewBox="0 0 240 140" role="img" aria-label={selected}>
          <path className="lc-solid" d="M40 55 L123 20 L200 53 L200 101 L122 135 L40 99 Z" />
          <path d={rounded ? 'M40 55 L115 86 Q122 90 129 86 L200 53 M122 90 L122 135' : 'M40 55 L122 90 L200 53 M122 90 L122 135'}/>
          <path className="lc-edge" d={rounded ? 'M40 55 L115 86 Q122 90 129 86 L200 53 M40 61 L114 92 Q122 96 130 92 L200 59' : 'M40 55 L122 90'}/>
          {layerTitle && <circle cx="83" cy={rounded ? '78' : '73'} r="4" className="lc-handle"/>}
        </svg>
        <div>{selected}</div>
      </div>{layer}</div></section>;
  }
  if (app === 'bitwig-studio') {
    return <section className="lc lc-daw">{context}<div className="lc-browser">
      <div className="lc-caption"><Glyph name="search"/> Pop-up Browser</div>
      <div className="lc-browser-body"><div className="lc-result-list" {...bind(1)}>
        <strong>{selected === 'Category' ? 'Sources' : 'Results'}</strong>{rows}
      </div>{layer}</div></div></section>;
  }
  if (app === 'rive') {
    return <section className="lc lc-animation">{context}
      <div className="lc-tabs" {...bind(1)}>{items.map((item, i) => <span key={item} className={item === selected ? 'lc-active' : ''}>
        <Glyph name={i ? 'code' : 'symbol-namespace'}/>{item.endsWith('(preview)') ? <i>Motion script</i> : item}</span>)}</div>
      <div className="lc-script">
        <div className="lc-script-file" {...(!layerTitle ? bind(2) : {})}><Glyph name="file-code"/> Motion script</div>
        {layerTitle && layer}
      </div></section>;
  }
  return <section className="lc lc-type">{context}<div className="lc-typesheet">
    <div className="lc-style-list" {...bind(1)}><strong>{items.includes('Body') ? 'Styles' : 'Breakpoints'}</strong>{rows}</div>
    <div className="lc-typeboard"><span className="lc-sample" aria-label="Typography sample">Aa</span>{layer}</div>
  </div></section>;
}
