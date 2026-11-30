import type { SceneProps } from './scene-types';
import './layout-f.css';

function Glyph({name}: {name:string}) {
  return <i aria-hidden="true" className={'codicon codicon-' + name} />;
}

function FileTree({scene,bind}:SceneProps) {
  const menu = scene.id === 'row-menu';
  const editing = scene.id === 'inline-edit';
  return <section className="atf atf-zed">
    <header className="atf-context" {...bind(0)}><Glyph name="folder-opened"/>{scene.context}</header>
    <div className="atf-panes">
      <div className="atf-tree" {...bind(1)}>
        <div className="atf-dir"><Glyph name="chevron-down"/> src</div>
        {scene.items.map(name => {
          const selected = scene.selected === name;
          return <div key={name} className={'atf-file' + (selected?' atf-current':'')} {...(selected && !menu ? bind(2):{})}>
            <Glyph name="file-code"/>
            {selected && editing ? <span className="atf-editing">layout<span className="atf-caret"/>.rs</span>:name}
          </div>;
        })}
        {menu && <div className="atf-menu" {...bind(2)}>
          {scene.layerItems.map(item=><div key={item}>{item} <kbd>F2</kbd></div>)}
        </div>}
      </div>
      <div className="atf-editor">
        <div className="atf-tab"><Glyph name="file-code"/>main.rs</div>
        <pre><span>1</span> fn main() {'{'}{'\n'}<span>2</span>     render();{'\n'}<span>3</span> {'}'}</pre>
      </div>
    </div>
  </section>;
}

function ArtifactComment({scene,bind}:SceneProps) {
  const commenting = scene.id !== 'preview';
  const composer = scene.id === 'composer';
  const saved = scene.id === 'saved';
  return <section className="atf atf-artifact">
    <header className="atf-context" {...bind(0)}><Glyph name="browser"/>{scene.context}</header>
    <div className="atf-toolbar" {...bind(1)}><span><Glyph name="open-preview"/>Preview</span>
      <span className={commenting?'atf-tool-on':''}><Glyph name="comment"/>Comment</span>
    </div>
    <div className="atf-paper">
      <div className={'atf-heading'+(composer?' atf-outline':'')} {...(!composer&&!saved?bind(2):{})}>Field notes</div>
      <div className="atf-rule"/><div className="atf-rule atf-short"/>
      {composer && <div className="atf-composer" {...bind(2)}>
        <strong><Glyph name="comment"/>{scene.layerTitle}</strong>
        <div className="atf-note">{scene.layerItems[0]}</div>
        <div className="atf-ctas"><span>{scene.layerItems[1]}</span><span>{scene.layerItems[2]}</span></div>
      </div>}
      {saved && <div className="atf-saved" {...bind(2)}><span className="atf-pin">1</span><span>Saved marker</span></div>}
    </div>
  </section>;
}

export function LayoutF(props:SceneProps) {
  return props.app === 'zed' ? <FileTree {...props}/> : <ArtifactComment {...props}/>;
}
