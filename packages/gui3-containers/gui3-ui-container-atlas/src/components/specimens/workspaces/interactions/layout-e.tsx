import type {SceneProps} from './scene-types';
import './layout-e.css';

function Icon({name}: {name: string}) {
  return <i className={'codicon codicon-' + name} aria-hidden="true" />;
}

function TelemetryTile({name, selected}: {name: string; selected?: boolean}) {
  const plot = name === 'Plot' || name === 'Time series';
  return <div className="ale-tile" data-selected={!!selected}>
    <b><Icon name={plot ? 'graph-line' : 'symbol-cube'}/>{name}</b>
    <svg viewBox="0 0 100 58" aria-hidden="true" preserveAspectRatio="xMidYMid meet">
      {plot ? <><path d="M5 8V51H96" className="ale-axis"/><path d="M6 41L15 36L23 38L30 24L38 27L46 21L57 34L66 32L74 18L82 21L93 9"/></> :
        <><path d="M0 52L50 26L100 52M11 58L63 32M36 58L75 38M64 58L24 38M87 58L36 32" className="ale-axis"/><path d="M32 25L50 16L68 25L50 35ZM32 25V42L50 51L68 42V25M50 35V51"/></>}
    </svg>
  </div>;
}

export function LayoutE({scene,bind,app}: SceneProps) {
  const title = <div className="ale-bar"><div {...bind(0)}>{scene.context}</div></div>;
  if (app === 'affine') {
    return <section className="ale">{title}<div className="ale-paper">
      <div {...bind(1)}><h4>Trial notes</h4></div>
      <div {...bind(2)}>
        {scene.id === 'table-view' ? <table className="ale-table"><caption>Table View</caption>
          <thead><tr><th>Title</th></tr></thead><tbody>{[1,2,3].map(i=><tr key={i}><td aria-label={'Empty row '+i}>&nbsp;</td></tr>)}</tbody></table> :
          <><div className="ale-caret">{scene.id === 'slash-menu' ? '/' : ''}<i/></div>
          {scene.id === 'slash-menu' && <div className="ale-menu"><strong>{scene.layerTitle}</strong>{scene.layerItems.map(item=><div key={item}><Icon name="table"/>{item}</div>)}</div>}</>}
      </div></div></section>;
  }
  if (app === 'craft') {
    const before = scene.id === 'blocks';
    return <section className="ale">{title}<div className="ale-paper ale-craft">
      <div {...bind(1)}><h4>{scene.id === 'inside-page' ? 'Survey' : 'Field notes'}</h4></div>
      <div {...bind(2)}>{scene.items.map((item,i)=><div key={item} className={'ale-block '+(item==='Survey' ? 'ale-page' : '')} data-selected={before && i < 2}>
        <Icon name={item==='Survey' ? 'file-submodule' : 'gripper'}/>{item}{item==='Survey' && <Icon name="chevron-right"/>}
      </div>)}</div></div></section>;
  }
  if (app === 'foxglove') {
    const inspector = scene.id !== 'panel-layout';
    return <section className="ale">{title}<div className="ale-mosaic">
      {inspector && <aside {...bind(2)}><b>Panel settings</b><div>{scene.selected}</div></aside>}
      <div className="ale-tiles" {...bind(1)}>{scene.items.map(name=><TelemetryTile key={name} name={name} selected={scene.selected===name}/>)}</div>
      {!inspector && <div className="ale-cog"><div {...bind(2)}><Icon name="settings-gear"/> Settings</div></div>}
    </div></section>;
  }
  const hover = scene.id === 'eye-control', hidden = scene.id === 'view-hidden';
  return <section className="ale">{title}<div className="ale-blueprint">
    <aside {...bind(1)}><b>Blueprint</b><div><Icon name="chevron-down"/> Viewport</div>
      <div className="ale-tree" data-hidden={hidden}><Icon name="symbol-cube"/> 3D scene
      {(hover || hidden) && <Icon name={hidden ? 'eye-closed' : 'eye'}/>}
      {hover && <Icon name="remove"/>}</div><div className="ale-tree"><Icon name="graph-line"/> Time series</div>
    </aside>
    <div className="ale-tiles" {...bind(2)}>{!hidden && <TelemetryTile name="3D scene"/>}<TelemetryTile name="Time series"/></div>
  </div></section>;
}
