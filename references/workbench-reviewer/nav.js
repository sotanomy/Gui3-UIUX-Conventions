// Shared host layout. Each editor contributes its own content through named slots.
(() => {
  'use strict';
  const routes = [
    {id:'standards', name:'Standards', icon:'verified-filled', file:'index.html', view:'standards'},
    {id:'tokens', name:'Tokens', icon:'symbol-color', file:'tokens.html', view:'tokens'},
    {id:'checks', name:'Geometry checks', section:'Checks', icon:'checklist', file:'checks.html', view:'checks'},
    {id:'contrast', name:'Contrast', section:'Checks', icon:'color-mode', file:'contrast.html', view:'checks'},
    {id:'guides', name:'Reference guides', icon:'book', file:'guides.html', view:'guides'},
    {id:'icons', name:'Icon atlas', icon:'cloud-download', file:'icons.html', view:'icons'},
    {id:'chip', name:'Chip engineering', icon:'register-database', file:'icons.html?collection=chip', view:'chip'}
  ];
  const routeId = document.body.dataset.view === 'icons' && new URLSearchParams(location.search).get('collection') === 'chip'
    ? 'chip' : document.body.dataset.view;
  const route = routes.find(item => item.id === routeId) || routes[0];
  const body=document.body;
  const storage={
    read(key, fallback) { try {return sessionStorage.getItem('gui3.review.'+key) ?? fallback;}catch{return fallback;} },
    write(key,value) {try{sessionStorage.setItem('gui3.review.'+key,value);}catch{}}
  };
  const el=(tag,cls,text) => {
    const n=document.createElement(tag); if(cls)n.className=cls;if(text!=null)n.textContent=text;return n;
  };
  const glyph=(name,slot='command') => GUI3Icons.create(name,{slot});
  function iconButton(command, name, box='command') {
    const b=el('button','wb-icon-button'); b.type='button'; b.title=command;b.setAttribute('aria-label',command);b.append(glyph(name,box));return b;
  }
  function link(item, cls) {
    const a=el('a',cls); a.href=item.file; return a;
  }
  const nodes={};
  for(const n of document.querySelectorAll('[data-wb-slot]')) (nodes[n.dataset.wbSlot]??=[]).push(n);
  const move=(slot,into)=>{for(const n of nodes[slot]||[]) into.append(n);};
  const localProfile = [['density','gui3Density','compact'],['rail','gui3Chrome','regular'],['tabs','gui3Tabs','regular']];
  for(const [key,attr,def] of localProfile) body.dataset[attr]=storage.read(key,body.dataset[attr]||def);
  const shell=el('div','wb-window');shell.id='workbench';
  document.getElementById('review-nav')?.remove();
  const skip=el('a','wb-skip','Skip to editor');skip.href='#wb-editor';shell.append(skip);
  const title=el('header','wb-titlebar');
  const brand=el('div','wb-brand');brand.append(glyph('layout'),el('strong','','GUI3'),el('span','wb-brand-divider'),el('span','wb-brand-name','Workbench Reviewer'));
  brand.title='GUI3 Workbench Reviewer 0.4.3';
  const open=el('button','wb-quick-button');open.type='button';open.setAttribute('aria-label','Quick open workspace views');open.title='Quick open (Ctrl+K)';open.append(glyph('search'),el('span','','Quick open…'),el('kbd','','Ctrl K'));
  const titleActions=el('div','wb-title-actions');
  const primaryToggle=iconButton('Toggle primary side bar','layout-sidebar-left'),auxToggle=iconButton('Toggle inspector','layout-sidebar-right');
  titleActions.append(primaryToggle,auxToggle);title.append(brand,open,titleActions);shell.append(title);
  const rail=el('nav','wb-rail');rail.setAttribute('aria-label','Activity Bar');
  for(const item of routes.filter(item=>item.id!=='contrast')) {
    const a=link(item,'wb-activity');const name=item.section||item.name;a.title=name;a.setAttribute('aria-label',name);
    if(item.view===route.view) {
      a.setAttribute('aria-current','page');
      a.addEventListener('click',e=>{
        if(e.ctrlKey||e.metaKey||e.shiftKey||e.altKey)return;
        e.preventDefault();
        showPanel('primary',primaryToggle.getAttribute('aria-expanded')!=='true');
      });
    }
    a.append(glyph(item.icon,'rail'));rail.append(a);
  }
  const settingsBtn=iconButton('Review settings','settings-gear','rail');settingsBtn.className='wb-activity wb-settings-button';rail.append(settingsBtn);shell.append(rail);
  const small=matchMedia('(max-width: 740px)'), medium=matchMedia('(max-width: 1000px)');
  const panelMap={};
  function panel(key,heading,toggle,menuQuery) {
    const pane=el('aside','wb-pane wb-'+key);pane.id='wb-'+key;pane.setAttribute('aria-label',heading);
    const head=el('div','wb-pane-head'), cap=el('span','',heading), close=iconButton('Close '+heading,'close','compact');head.append(cap,close);
    const content=el('div','wb-pane-inner');move(key,content);pane.append(head,content);shell.append(pane);
    toggle.setAttribute('aria-controls',pane.id);
    const openDesktop=storage.read(key+'-visible','true')==='true';
    const state=panelMap[key]={pane,toggle,menuQuery,openDesktop,hasContent:content.childElementCount>0};
    function sync(){
      if (!state.hasContent){pane.hidden=true;toggle.hidden=true;shell.dataset[key]='closed';return;}
      const overlay=menuQuery.matches;
      if(overlay){pane.hidden=false;pane.setAttribute('popover','auto');}
      else {if(pane.matches(':popover-open'))pane.hidePopover();pane.removeAttribute('popover');pane.hidden=!state.openDesktop;}
      const shown=overlay?pane.matches(':popover-open'):state.openDesktop;
      shell.dataset[key]=overlay?'overlay':shown?'open':'closed';
      const side=key==='primary'?'left':'right';
      const slug='layout-sidebar-'+side+(shown?'':'-off');
      if(toggle.firstElementChild?.dataset.glyph!==slug)toggle.replaceChildren(glyph(slug));
      toggle.setAttribute('aria-expanded',String(shown));toggle.setAttribute('aria-pressed',String(shown));
    }
    state.sync=sync;menuQuery.addEventListener('change',sync);pane.addEventListener('toggle',sync);
    toggle.addEventListener('click',()=>showPanel(key,toggle.getAttribute('aria-expanded')!=='true'));
    close.addEventListener('click',()=>{showPanel(key,false);toggle.focus();});
    sync();return pane;
  }
  function showPanel(key, yes=true) {
    const s=panelMap[key];if(!s||!s.hasContent)return;
    if(s.menuQuery.matches){
      const other=Object.entries(panelMap).find(([k,o])=>k!==key&&o.pane.matches(':popover-open'));
      if(yes&&other)other[1].pane.hidePopover();
      if(yes&&!s.pane.matches(':popover-open')){s.pane.showPopover();s.pane.querySelector('.wb-pane-head button').focus();}
      else if(!yes&&s.pane.matches(':popover-open'))s.pane.hidePopover();
    }else{s.openDesktop=yes;storage.write(key+'-visible',String(yes));}
    s.sync();
  }
  const primary=panel('primary',route.section||route.name,primaryToggle,small);
  const editor=el('main','wb-editor');editor.id='wb-editor';editor.tabIndex=-1;editor.setAttribute('aria-label','Editor');
  const tabbar=el('nav','wb-tabs');tabbar.setAttribute('aria-label','Open editors');
  let tabs=[];
  try{tabs=JSON.parse(storage.read('open-editors','[]')).filter(id=>routes.some(x=>x.id===id));}catch{}
  if(!tabs.includes(route.id))tabs.push(route.id);
  // Restore the exact selected resource when returning to its editor.
  const localLocation = () => route.file.split('?')[0]+location.search+location.hash;
  function remember(){storage.write('route-'+route.id,localLocation());}
  remember();window.addEventListener('pagehide',remember);
  function tabUrl(item) {
    const remembered=storage.read('route-'+item.id,item.file);
    return remembered.split(/[?#]/)[0]===item.file.split('?')[0]?remembered:item.file;
  }
  function drawTabs() {
    tabbar.replaceChildren();storage.write('open-editors',JSON.stringify(tabs));
    for(const id of tabs){
      const item=routes.find(x=>x.id===id),cell=el('div','wb-tab');const a=link(item,'wb-tab-link');
      a.href=tabUrl(item);a.append(glyph(item.icon,'file'),el('span','',item.name));
      if(id===route.id){a.setAttribute('aria-current','page');cell.classList.add('wb-current');}
      cell.append(a);
      if(tabs.length>1){
        const close=iconButton('Close '+item.name,'close-compact','compact');close.classList.add('wb-tab-close');
        close.addEventListener('click',()=>{
          const index=tabs.indexOf(id);tabs.splice(index,1);
          storage.write('open-editors',JSON.stringify(tabs));
          if(id===route.id)location.href=GUI3Theme.urlFor(tabUrl(routes.find(x=>x.id===tabs[Math.min(index,tabs.length-1)])));
          else {drawTabs();tabbar.querySelector('[aria-current]')?.focus();}
        });cell.append(close);
      }
      tabbar.append(cell);
    }
  }
  drawTabs();
  const crumbs=el('div','wb-crumbs');crumbs.setAttribute('aria-label','Editor breadcrumb');
  function setContext(label,group) {
    const pieces=[route.section||route.name,group,label].filter((s,i,a)=>s&&s!==a[i-1]);
    crumbs.replaceChildren();pieces.forEach((s,i)=>{if(i)crumbs.append(glyph('chevron-right','compact'));crumbs.append(el('span','',s));});
    if(label){body.dataset.wbContext=label;if(group)body.dataset.wbGroup=group;}
  }
  setContext(body.dataset.wbContext,body.dataset.wbGroup);
  const workspace=el('div','wb-document');move('editor',workspace);editor.append(tabbar,crumbs,workspace);shell.append(editor);
  const aux=panel('auxiliary','Inspector',auxToggle,medium);
  const widthControls = [];
  // Native separator semantics also expose pane resizing to keyboard users.
  for (const [key,pane,opposite] of [['primary',primary,aux],['auxiliary',aux,primary]]) {
    const split=el('div','wb-sash');split.setAttribute('role','separator');
    split.setAttribute('aria-orientation','vertical');split.setAttribute('aria-controls',pane.id);
    split.setAttribute('aria-label','Resize '+(key==='primary'?'primary side bar':'inspector'));split.tabIndex=0;
    const sizeVar=key==='primary'?'--wb-user-left':'--wb-user-right';
    const direction=key==='primary'?1:-1;
    let drag;
    function limits(){
      const side=opposite.hasAttribute('popover')?0:opposite.getBoundingClientRect().width;
      const min=parseInt(getComputedStyle(body).getPropertyValue('--gui3-sidebar-min-width'),10)||170;
      const cap=key==='primary'?0.39:0.36;
      const max=Math.max(min,Math.min(Math.floor(innerWidth*cap),shell.clientWidth-rail.clientWidth-side-290));
      return {min,max};
    }
    const field=el('div','wb-pane-width'), caption=el('label','',key==='primary'?'Navigator width (px)':'Inspector width (px)');
    const input=el('input'), reset=el('button','','Reset');
    input.id='wb-width-'+key;input.type='number';input.step='1';caption.htmlFor=input.id;
    reset.type='button';reset.setAttribute('aria-label','Reset '+caption.textContent.toLowerCase());
    field.append(caption,input,reset);widthControls.push(field);
    function report(){
      const {min,max}=limits();
      const current=Math.round(pane.getBoundingClientRect().width);
      split.setAttribute('aria-valuemin',min);split.setAttribute('aria-valuemax',max);
      split.setAttribute('aria-valuenow',current);
      input.min=min;input.max=max;
      if(document.activeElement!==input)input.value=current;
      field.hidden=!panelMap[key].hasContent||!panelMap[key].openDesktop||panelMap[key].menuQuery.matches;
    }
    function resize(width){
      const {min,max}=limits();const px=Math.round(Math.max(min,Math.min(max,width)));
      shell.style.setProperty(sizeVar,px+'px');storage.write(key+'-width',String(px));report();
    }
    input.addEventListener('change',()=>{
      if(input.value!==''&&Number.isFinite(input.valueAsNumber))resize(input.valueAsNumber);
      input.value=Math.round(pane.getBoundingClientRect().width);
    });
    function resetWidth(){shell.style.removeProperty(sizeVar);storage.write(key+'-width','');report();}
    reset.addEventListener('click',resetWidth);
    const saved=Number(storage.read(key+'-width',0));if(saved>0)shell.style.setProperty(sizeVar,saved+'px');
    split.addEventListener('pointerdown',e=>{if(e.button!==0)return;e.preventDefault();split.setPointerCapture(e.pointerId);
      drag={x:e.clientX,width:pane.getBoundingClientRect().width};split.classList.add('dragging');});
    split.addEventListener('pointermove',e=>{if(drag)resize(drag.width+(e.clientX-drag.x)*direction);});
    split.addEventListener('lostpointercapture',()=>{drag=null;split.classList.remove('dragging');});
    split.addEventListener('dblclick',resetWidth);
    split.addEventListener('keydown',e=>{
      if(!['ArrowLeft','ArrowRight','Home','End'].includes(e.key))return;e.preventDefault();
      const {min,max}=limits();resize(e.key==='Home'?min:e.key==='End'?max:pane.getBoundingClientRect().width+(e.key==='ArrowLeft'?-16:16)*direction);
    });
    pane.append(split);new ResizeObserver(report).observe(pane);
  }
  const footer=el('footer','wb-status');footer.setAttribute('aria-label','Status Bar');
  const left=el('div','wb-status-context');move('status-context',left);
  if(!(nodes['status-context']?.length))left.append(glyph(route.icon,'status'),document.createTextNode(route.name));const right=el('div','wb-status-mode');move('status-mode',right);footer.append(left,right);shell.append(footer);
  const profile=el('div','wb-settings');profile.id='wb-profile';profile.setAttribute('popover','auto');
  settingsBtn.setAttribute('popovertarget','wb-profile');settingsBtn.setAttribute('aria-label','Review settings');
  profile.append(el('h2','','Review settings'));move('profile',profile);
  if(!nodes.profile?.length){
    for(const [key,attr,choices] of [['theme','gui3Theme',[]],['density','gui3Density',[['compact','Compact'],['comfortable','Comfortable'],['touch','Touch']]],['rail','gui3Chrome',[['regular','Regular'],['compact','Compact']]],['tabs','gui3Tabs',[['regular','Regular'],['compact','Compact']]]]){
      const label=el('label','',({theme:'Theme',density:'Studio density',rail:'Activity Bar',tabs:'Editor tabs'})[key]),select=el('select');
      select.setAttribute('aria-label', label.textContent);
      if(key === 'theme') GUI3Theme.bind(select);
      else {
        for(const [v,t] of choices) select.add(new Option(t,v));
        select.value=body.dataset[attr];
        select.addEventListener('change',()=>{body.dataset[attr]=select.value;storage.write(key,select.value);});
      }
      label.append(select);profile.append(label);
    }
  }
  profile.append(...widthControls);
  function modeStatus(){if(!nodes['status-mode']?.length){right.textContent=GUI3Theme.label+' · '+body.dataset.gui3Density;}}
  modeStatus();new MutationObserver(modeStatus).observe(body,{attributes:true,attributeFilter:['data-gui3-theme','data-gui3-density']});
  shell.append(profile);
  const dialog=el('dialog','wb-launcher'),form=el('form');form.method='dialog';
  dialog.setAttribute('aria-label','Quick open workspace views');
  const bar=el('div','wb-quick-input');bar.append(glyph('search'));const input=el('input');input.type='search';input.placeholder='Find a workbench view…';input.setAttribute('aria-label','Find a workbench view');bar.append(input);
  const dismiss=iconButton('Close quick open','close','compact');dismiss.addEventListener('click',()=>dialog.close());bar.append(dismiss);const results=el('div','wb-quick-results');form.append(bar,results);dialog.append(form);shell.append(dialog);
  function updateResults(){
    results.replaceChildren();
    for(const item of routes.filter(i=>(i.name+' '+(i.section||'')).toLowerCase().includes(input.value.trim().toLowerCase()))){
      const a=link(item,'wb-quick-row');a.append(glyph(item.icon),el('span','',item.name));results.append(a);
    }
    if(!results.childElementCount)results.append(el('p','','No matching views.'));
  }
  function quick(){if(dialog.open)return;input.value='';updateResults();dialog.showModal();input.focus();}
  open.addEventListener('click',quick);input.addEventListener('input',updateResults);
  form.addEventListener('submit',e=>{e.preventDefault();results.querySelector('a')?.click();});
  dialog.addEventListener('click',e=>{if(e.target===dialog)dialog.close();});
  dialog.addEventListener('keydown',e=>{
    if(e.isComposing||!['ArrowDown','ArrowUp'].includes(e.key))return;
    const options=[input,...results.querySelectorAll('a')];let pos=options.indexOf(document.activeElement);pos=(pos+(e.key==='ArrowDown'?1:-1)+options.length)%options.length;
    e.preventDefault();options[pos].focus();
  });
  document.addEventListener('keydown',e=>{if(!e.isComposing&&(e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='k'){e.preventDefault();quick();}});
  body.append(shell);body.classList.add('wb-host');GUI3Icons.mount(shell);
  for(const key of ['primary','auxiliary'])panelMap[key].sync();
  const active=tabbar.querySelector('[aria-current]');if(active)active.scrollIntoView({block:'nearest',inline:'nearest'});
  window.GUI3Workbench={showPanel,setContext,isOverlay:key=>!!panelMap[key]?.menuQuery.matches};
  document.addEventListener('gui3:context',e=>setContext(e.detail.label,e.detail.group));
  document.dispatchEvent(new Event('gui3:ready'));
})();
