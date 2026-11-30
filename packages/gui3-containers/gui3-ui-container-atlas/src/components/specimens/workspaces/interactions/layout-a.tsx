import type {SceneProps} from './scene-types';
import './layout-a.css';

export function LayoutA({scene, bind, app}: SceneProps) {
  const header = <div className="ala-header"><div {...bind(0)}>{scene.context}</div></div>;
  const details = <div className="ala-details">
    <div {...bind(2)}>
      <strong>{scene.layerTitle || scene.selected}</strong>
      {scene.layerItems.map(item => <div className="ala-property" key={item}>{item}</div>)}
    </div>
  </div>;
  if (app === 'spline-hana') {
    const rings = ['pivot-rings','tilted-card'].includes(scene.id);
    return <section className="ala">{header}<div className="ala-split">
      <div className="ala-art" data-turned={scene.id === 'tilted-card'}>
        <div {...bind(1)}><div className="ala-card">Card</div>
          {rings && <div className="ala-rings" aria-label="X, Y and Z rotation rings"><i/><i/><i/></div>}
        </div>
      </div>{details}
    </div></section>;
  }
  if (app === 'jitter') {
    const moved = scene.id === 'move-action';
    return <section className="ala">{header}<div className="ala-split">
      <div className="ala-jitter"><div className="ala-logo"><span>Logo</span></div>
        <div className="ala-track"><div {...bind(1)}><strong>Timeline</strong><div className="ala-time"><span>Logo</span>{moved && <b>Move</b>}</div></div></div>
      </div>{details}
    </div></section>;
  }
  if (app === 'graphite') {
    const inserted = scene.id === 'rectangle-inserted';
    return <section className="ala">{header}<div className="ala-graph"><div className="ala-grid-label"><div {...bind(1)}>Graph background</div></div>
      {scene.id === 'node-catalog' ? details : <div className={inserted ? 'ala-node' : 'ala-point'}><div {...bind(2)}>{inserted ? 'Rectangle' : 'Insertion point'}</div></div>}
    </div></section>;
  }
  const grouped = scene.id === 'group-selected';
  return <section className="ala">{header}<div className="ala-board">
    <div className="ala-selection" data-grouped={grouped}><div {...bind(1)}>
      <span className="ala-rectangle" aria-label="Rectangle"/><span className="ala-ellipse" aria-label="Ellipse"/>
    </div></div>
    {scene.id === 'selection-menu' ? details : <div className="ala-caption"><div {...bind(2)}>{grouped ? 'Group 1' : '2 selected'}</div></div>}
  </div></section>;
}
