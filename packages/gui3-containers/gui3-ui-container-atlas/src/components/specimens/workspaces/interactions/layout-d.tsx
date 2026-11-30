import type { SceneProps } from './scene-types';
import './layout-d.css';

function Glyph({name}: {name: string}) {
  return <i aria-hidden="true" className={`codicon codicon-${name}`} />;
}

function PenpotLayers({scene, bind}: SceneProps) {
  const hidden = scene.id === 'layer-hidden';
  const showActions = hidden || scene.id === 'row-hover';
  return <div className="ald pen-board">
    <header {...bind(0)}><Glyph name="layout" />{scene.context}</header>
    <div className="ald-split">
      <div className="ald-rail" {...bind(1)}>
        <strong>Layers</strong>
        <div className="ald-row"><Glyph name="chevron-down" /><Glyph name="layout" />Card</div>
        <div className={'ald-row ald-indent' + (showActions ? ' ald-highlight' : '')} {...bind(2)}>
          <Glyph name="text-size" /><span>Caption</span>
          {showActions && <Glyph name={hidden ? 'eye-closed' : 'eye'} />}
        </div>
        <div className="ald-row ald-indent"><Glyph name="symbol-color" />Background</div>
      </div>
      <div className="ald-board" aria-label="Card preview">
        <div className="ald-card"><div className="ald-swatch" />{!hidden && <b>Caption</b>}</div>
      </div>
    </div>
  </div>;
}

function MotiffExport({scene, bind}: SceneProps) {
  const output = scene.id === 'fig-exported';
  const submenu = scene.id === 'file-submenu';
  return <div className="ald mot-export">
    <header {...bind(0)}><Glyph name="file" />{scene.context}</header>
    <div className="ald-exportview" {...bind(1)}>
      {output ? <div className="ald-result" {...bind(2)}>
        <Glyph name="file-zip" /><strong>Checkout.fig</strong>
        <span>Instances retained</span><span>Library links need relinking</span>
      </div> : <>
        <div className="ald-docmenu" {...(!submenu ? bind(2) : {})}><Glyph name="menu" /> Menu</div>
        <div className="ald-payment"><strong>Checkout</strong><span>Payment summary</span><i/><i/></div>
        {submenu && <div className="ald-flyouts" {...bind(2)}>
          <div>File <Glyph name="chevron-right" /></div><div>Save as Figma file…</div>
        </div>}
      </>}
    </div>
  </div>;
}

function DrawingLock({scene, bind}: SceneProps) {
  const locked = scene.id === 'shape-locked';
  const menu = scene.id === 'context-edit';
  return <div className="ald draw-lock">
    <header {...bind(0)}><Glyph name="symbol-rectangle" />{scene.context}</header>
    <div className="ald-drawsurface" {...bind(1)}>
      <div className={'ald-drawshape' + (locked ? ' is-locked' : '')} {...(!menu ? bind(2) : {})}>
        {!locked && <><i/><i/><i/><i/></>}
        {locked && <Glyph name="lock" />}Rectangle
      </div>
      {menu && <div className="ald-drawmenu" {...bind(2)}>
        <div>Edit <Glyph name="chevron-right" /></div>
        <div><Glyph name="lock" /> Toggle locked <kbd>⇧L</kbd></div>
      </div>}
    </div>
  </div>;
}

export function LayoutD(props: SceneProps) {
  if (props.app === 'penpot') return <PenpotLayers {...props} />;
  if (props.app === 'motiff') return <MotiffExport {...props} />;
  return <DrawingLock {...props} />;
}
