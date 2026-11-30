import {useCallback, useEffect, useRef, useState, type CSSProperties} from 'react';
import {Icon} from '@gui3/ux-core/icons';
import {AtlasGlyph} from './AtlasGlyph.js';
import {Button, Input} from '@gui3/primitives';
import {SidebarViewFrame, SplitPane, Toolbar, type ToolbarAction} from '@gui3/containers';
import {Tree, type TreeCommand} from '@gui3/tree';
import {DATASETS, fmt, lineage, type DatasetId} from './fixtures.js';
import {Settings} from './Settings.js';
import {Inspector, type Entry} from './Inspector.js';
import {scenarios, currentScenario, type ScenarioId} from './scenarios.js';

const actions = [{id: 0, label: 'Inspect node'}] as const;
export function Atlas() {
  const [scenario, setScenario] = useState<ScenarioId>(currentScenario);
  const [theme, setTheme] = useState('light');
  const [density, setDensity] = useState('compact');
  const [width, setWidth] = useState(360);
  const [datasetId, setDataset] = useState<DatasetId>('registers');
  useEffect(()=>{
    const onHash = () => {setScenario(currentScenario()); setDataset('registers');};
    window.addEventListener('hashchange', onHash);
    return ()=>window.removeEventListener('hashchange', onHash);
  },[]);
  function changeDataset(value: DatasetId) {
    // Named review routes use the register fixture. A dataset change starts free exploration.
    if (value !== datasetId) {
      if (scenario !== 'explore') {
        history.replaceState(null, '', '#explore');
        setScenario('explore');
      }
      setDataset(value);
    }
  }
  return <main className="gui3-root n8-atlas" data-gui3-theme={theme} data-gui3-density={density}>
    <header className="n8-mast"><div className="n8-mast-inner"><span className="n8-brand"><AtlasGlyph name="circuit-board" size="standard"/> GUI3</span><span className="n8-mast-label">Component Atlas</span><code>@gui3/tree <span>0.1.0-alpha.1</span></code></div></header>
    <div className="n8-page">
      <div className="n8-heading"><div><p className="n8-eyebrow">N08 / Tree</p><h1>Hierarchy explorer</h1></div>
      <p>Inspect a register map, file tree or state hierarchy by stable node ID.</p></div>
      <Settings scenario={scenario} dataset={datasetId} theme={theme} density={density} width={width}
        changeScenario={id=>{if (id!==scenario) location.hash=id;}} changeDataset={changeDataset} changeTheme={setTheme} changeDensity={setDensity} changeWidth={setWidth}/>
      <Workbench key={datasetId+'-'+scenario} scenario={scenario} datasetId={datasetId} width={width} setWidth={setWidth}/>
    </div>
  </main>;
}

function Workbench({scenario,datasetId,width,setWidth}: {scenario: ScenarioId; datasetId: DatasetId; width:number; setWidth:(value:number)=>void}) {
  const data = DATASETS[datasetId];
  const [expanded,setExpanded] = useState<readonly number[]>(scenario==='scale' ? data.branches : data.firstOpen);
  const [selected,setSelected] = useState<readonly number[]>([data.first]);
  const [inspected,setInspected] = useState<number|null>(data.first);
  const [active,setActive] = useState<number|null>(data.first);
  const [filter,setFilter] = useState('');
  const [hidden,setHidden] = useState(false);
  const [history,setHistory] = useState<readonly Entry[]>([{seq:0,action:'Load fixture',target:data.first}]);
  const seq = useRef(0);
  const tree = useRef<HTMLDivElement>(null);
  const scenarioInfo = scenarios.find(s=>s.id===scenario)!;
  const registerSet = datasetId==='registers';
  const branch = inspected===null?null:(data.byId.get(inspected)?.parentId ?? null);
  const isBranchOpen = branch !== null && expanded.includes(branch);
  const log = useCallback((action:string,target:number|null)=>{
    const entry = {seq:++seq.current,action,target};
    setHistory(old=>[entry,...old.slice(0,3)]);
  },[]);
  const updateBranch = (id:number,open:boolean) => {
    setExpanded(old=>open ? old.includes(id) ? old : [...old,id] : old.filter(a=>a!==id));
    log(open?'Expand':'Collapse',id);
  };
  const reveal = (id:number) => {
    setFilter('');
    setHidden(false);
    const parents = lineage(data,id).slice(0,-1).map(n=>n.id);
    setExpanded(old=>[...new Set([...old,...parents])]);
    setActive(id);
    log('Focus',id);
    requestAnimationFrame(()=>tree.current?.focus({preventScroll:true}));
  };
  const command = (cmd:TreeCommand) => {
    switch(cmd.type) {
      case 'focus': setActive(cmd.id); log('Focus',cmd.id); break;
      case 'select':
        setSelected(cmd.selectedIds);
        setInspected(cmd.selectedIds.includes(cmd.id) ? cmd.id : cmd.selectedIds.at(-1) ?? null);
        log('Select',cmd.id);
        break;
      case 'expand': updateBranch(cmd.id,cmd.expanded); break;
      case 'activate':
      case 'context': setSelected([cmd.id]); setInspected(cmd.id); log(cmd.type==='context'?'Inspect node':'Activate',cmd.id); break;
    }
  };
  const bar: ToolbarAction[] = [
    {id:'open',label:'Expand all',icon:'list-tree'},
    {id:'close',label:'Collapse all',icon:'sort-precedence'},
    {id:'last',label:registerSet?'Focus last register':'Focus last node',shortLabel:'Focus last',icon:'inspect'},
    {id:'show',label:hidden?'Show explorer':'Hide explorer',icon:'settings'},
  ];
  function toolbar(id: string | number) {
    if (id==='last') reveal(data.last);
    else if (id==='open' || id==='close') { setExpanded(id==='open'?data.branches:[]); log(id==='open'?'Expand all':'Collapse all',null); }
    else if (id==='show') {
      setHidden(!hidden);
      if (hidden) requestAnimationFrame(()=>tree.current?.focus({preventScroll:true}));
    }
  }
  const inspector=<Inspector dataset={data} selected={selected} inspectedId={inspected} activeId={active} history={history} reveal={reveal}/>;
  const primary=<SidebarViewFrame title={data.treeLabel} actions={<code className="n8-node-count">{fmt(data.nodes.length)} nodes</code>}>
    <div className="n8-tree-panel"><div className="n8-filter"><Icon name="search"/>
      <Input aria-label="Filter nodes" type="search" placeholder="Filter nodes…" value={filter} onCommand={cmd=>setFilter(cmd.value)}/>
      {filter && <Button aria-label="Clear filter" title="Clear filter" className="n8-clear" onCommand={()=>{setFilter(''); requestAnimationFrame(()=>tree.current?.focus({preventScroll:true}));}}>Clear</Button>}
    </div>
    <div className="n8-tree-area"><Tree label={data.treeLabel} nodes={data.nodes} selectedIds={selected} expandedIds={expanded} activeId={active}
      ref={tree} query={filter} contextActions={actions} onCommand={command}/></div></div>
  </SidebarViewFrame>;
  return <>
    <div className="n8-guidance"><AtlasGlyph name="book"/><div><strong>{scenarioInfo.title}</strong><p>{!registerSet && scenario==='explore' ? 'Move through the hierarchy with the arrow keys. Press Space to select the focused row.' : scenarioInfo.task}</p></div></div>
    <section className="n8-workspace" aria-label="Tree workbench">
      <Toolbar label="Explorer commands" actions={bar} onCommand={cmd=>toolbar(cmd.id)}/>
      <div className="n8-work-panes" data-hidden={hidden||undefined} style={{'--n8-width':width+'px'} as CSSProperties}>
        <SplitPane primaryLabel="Resize explorer" primary={primary} size={width} minSize={170} maxSize={720} minSecondarySize={220}
          onCommand={cmd=>setWidth(cmd.size)}>{inspector}</SplitPane>
      </div>
      <div className="n8-context-bar">
        <Button disabled={inspected===null} onCommand={()=>{if (inspected!==null) reveal(inspected);}}>Focus selection</Button>
        <Button disabled={branch===null} onCommand={()=>{if(branch!==null) updateBranch(branch,!isBranchOpen);}}>{isBranchOpen?'Collapse selected branch':'Expand selected branch'}</Button>
        <Button disabled={active===null} onCommand={()=>{if(active!==null){setSelected([active]); setInspected(active); log('Inspect node',active);}}}>Inspect focused node</Button>
      </div>
    </section>
    <div className="n8-result"><AtlasGlyph name="checklist"/><p><strong>Expected</strong> {scenarioInfo.expect}</p></div>
    <footer className="n8-foot"><span>Source fixture · {data.name}</span><span>N05 UX Core · N06 Primitives · N07 Containers</span></footer>
  </>;
}
