// Hosted adapter. Specimen data, markup, measurement semantics and table behavior match N01.
// The shared workbench manages all navigation chrome and both sidebars.
const byId = id => document.getElementById(id);
const root = document.body;
const current = {surface:'activity', row:2, collapsed:new Set()};
const groupFor = id => groups.find(group => group.items.includes(id));
const tokenValue = key => getComputedStyle(root).getPropertyValue('--gui3-' + key).trim();
function icon(name, slot = 'command') {
  const svg = GUI3Icons.create(name, {slot});
  svg.classList.add('i');
  return svg.outerHTML;
}
const markedIcon = (name, token, slot = 'command') => '<span data-marker="' + token + '" class="glyph-mark">' + icon(name,slot) + '</span>';
const sample = {
  states: stateSemanticsFixture,
  activity: () => '<div class="rail-context"><div class="demo-nav" data-marker="activity-bar-width"><div class="demo-nav-item on" role="img" aria-label="Chip engineering" data-marker="activity-item-size">' + markedIcon('register-database','activity-icon-size','rail') + '</div><div class="demo-nav-item" role="img" aria-label="Atlas downloads">' + icon('cloud-download','rail') + '</div></div><div class="rail-context-outline"><div class="pane-title">Chip engineering</div><div class="sample-line context-section">' + icon('chevron-down-compact','compact') + ' Register maps</div><div class="sample-line context-row">' + icon('systemrdl-spec','file') + ' registers.rdl</div></div></div>',
  sidebar: () => '<div class="example-sidebar" data-marker="sidebar-width sidebar-min-width"><div class="pane-title" data-marker="view-title-height">Explorer</div><div class="sample-line sample-section" data-marker="pane-header-height">' + icon('chevron-down-compact','compact') + ' Workspace</div><div class="sample-line tree-line">' + icon('folder') + ' Analysis</div></div>',
  tabs: () => '<div class="mini-tabs"><div class="sample-line mini-tab active" data-marker="tab-height">' + markedIcon('systemrdl-spec','icon-size','file') + ' registers.rdl' + markedIcon('close-compact','icon-compact-size','compact') + '</div><div class="sample-line mini-tab">' + icon('file','file') + ' Events</div></div>',
  status: () => '<div class="sample-line mini-status" data-marker="status-bar-height">' + markedIcon('pass','icon-status-size','status') + ' Ready</div>',
  tree: () => '<div class="mini-tree"><div class="sample-line tree-line" data-marker="row-height">' + icon('chevron-down-compact','compact') + markedIcon('folder-opened','icon-size') + ' Workspace</div><div class="sample-line tree-line child selected" data-marker="indent-size">' + icon('systemrdl-spec','file') + ' registers.rdl</div><div class="sample-line tree-line child">' + icon('file','file') + ' Events</div></div>',
  toolbar: ribbonFixture,
  table: () => '<table class="mini-table"><thead><tr><th data-marker="table-header-height">Resource</th><th>Format</th></tr></thead><tbody><tr data-marker="table-row-height"><td>' + markedIcon('address-map-table','icon-size') + ' Address map</td><td>Table</td></tr><tr><td>' + icon('systemrdl-spec','file') + ' registers.rdl</td><td>SystemRDL</td></tr></tbody></table>',
  fields: () => '<div class="mini-field"><small>Signal name</small><div class="sample-line"><span class="mini-input" data-marker="control-height"><code>CLK</code></span><span class="mini-action" data-marker="action-target-size">' + markedIcon('copy','icon-size') + '</span></div></div>',
  surfaces: () => '<div class="swatches"><span class="swatch swatch-editor" data-marker="editor-bg editor-fg">Editor</span><span class="swatch swatch-sidebar" data-marker="sidebar-bg sidebar-fg">Side Bar</span><span class="swatch swatch-rail" data-marker="activity-bg activity-fg">Activity Bar</span></div>',
  actions: () => '<div class="swatches"><span class="swatch swatch-select" data-marker="selection-bg selection-fg">Selected row</span><span class="swatch swatch-button" data-marker="button-bg button-fg">Apply</span><span class="swatch swatch-focus" data-marker="focus-ring">Keyboard focus</span></div>'
};

function updateInspector() {
  const rows = surfaces[current.surface].rows;
  const [role,key,owner,property,usage] = rows[current.row];
  // N02 defines standard, compact and toolbar-row roles in DTCG. The other slot measurements live in its fixtures.
  const reviewedOwner = owner.replace(atlas, 'GUI3 App Icon Atlas ' + GUI3Icons.version);
  const cssName = '--gui3-' + key;
  const value = tokenValue(key);
  const unit = value.endsWith('px') ? value.replace('px',' px') : value;
  byId('details').innerHTML = '<div><p class="inspector-kicker" id="metric-term">' + role + '</p><strong class="inspector-value" id="metric-reading">' + unit + '</strong><code class="inspector-token">' + cssName + '</code></div><dl><dt>Contract</dt><dd>' + reviewedOwner + '</dd><dt>Surface</dt><dd>' + surfaces[current.surface].title + '</dd></dl><div class="inspection-usage"><h3>Usage</h3><p>' + usage + '</p><h3>CSS</h3><div class="code-rule">' + property + ': var(' + cssName + ');</div></div>';
  const surface = surfaces[current.surface];
  const group = groupFor(current.surface);
  const diagram = byId('drawing');
  if (diagram.dataset.surface !== current.surface) {
    diagram.dataset.surface = current.surface;
    diagram.innerHTML = '<div class="stage"><div class="specimen">' + sample[current.surface]() + '</div><div class="diagram-key"><b></b><span></span></div></div>';
    if (current.surface === 'states') wireStateSemantics(diagram.querySelector('.state-semantics'));
    if (current.surface === 'toolbar') wireRibbon(diagram.querySelector('.ribbon-lab'), updateMeasurement);
  }
  diagram.querySelector('.diagram-key b').textContent = unit;
  diagram.querySelector('.diagram-key span').textContent = role;
  diagram.querySelector('.measured')?.classList.remove('measured');
  const mark = diagram.querySelector('[data-marker~="' + key + '"]');
  if (mark) mark.classList.add('measured');
  if (mark && group.id !== 'color' && surface.register !== 'color') {
    const metric = document.createElement('dt');
    metric.id = 'measurement-label';
    const reading = document.createElement('dd');
    reading.id = 'rendered-measurement';
    byId('details').querySelector('dl').append(metric, reading);
    updateMeasurement();
  }
  byId('plate-note').textContent = surface.caption;
  byId('metrics').querySelectorAll('[data-row]').forEach(tr => {
    const selected = Number(tr.dataset.row) === current.row;
    tr.classList.toggle('selected',selected);
    tr.querySelector('button').setAttribute('aria-pressed',String(selected));
  });
  byId('foot-context').textContent = surface.title + ' / ' + role;
}

function updateMeasurement() {
  const reading = byId('rendered-measurement');
  const diagram = byId('drawing');
  const mark = diagram.querySelector('.measured');
  if (!mark || !reading) return;
  const [,key,,property] = surfaces[current.surface].rows[current.row];
  let value;
  let label;
  if (key === 'indent-size') {
    const parent = diagram.querySelector('.tree-line');
    value = parseFloat(getComputedStyle(mark).paddingInlineStart) - parseFloat(getComputedStyle(parent).paddingInlineStart);
    label = 'Rendered indent step';
  } else {
    const rect = mark.getBoundingClientRect();
    const horizontal = property.includes('inline') || property === 'width';
    value = horizontal ? rect.width : rect.height;
    label = horizontal ? 'Rendered width' : 'Rendered height';
  }
  byId('measurement-label').textContent = label;
  reading.textContent = Number(value.toFixed(2)) + ' CSS px';
}

function buildOutline() {
  byId('sections').innerHTML = groups.map(group =>
    '<div class="std-group" role="treeitem" aria-labelledby="label-' + group.id + '" aria-expanded="true" aria-level="1" tabindex="-1" data-disclose="' + group.id + '">' +
      '<div class="std-branch"><span class="std-chevron">' + icon('chevron-right','compact') + '</span><span class="std-folder">' + icon('folder-opened','file') + '</span>' +
      '<span class="std-branch-label" id="label-' + group.id + '">' + group.title + '</span></div>' +
      '<div role="group" id="group-' + group.id + '">' + group.items.map(id =>
        '<button type="button" class="std-leaf" role="treeitem" tabindex="-1" aria-level="2" data-id="' + id + '">' + icon(surfaces[id].icon,'file') + '<span class="std-leaf-label">' + surfaces[id].title + '</span></button>'
      ).join('') + '</div></div>'
  ).join('');
}

function focusItem(item, moveFocus) {
  const tree = byId('sections');
  tree.querySelector('[tabindex="0"]')?.setAttribute('tabindex','-1');
  item.tabIndex = 0;
  if (moveFocus) item.focus({preventScroll:true});
  if (moveFocus) item.scrollIntoView({block:'nearest',inline:'nearest'});
}

function showBranch(branch, expanded) {
  const key = branch.dataset.disclose;
  if (expanded) current.collapsed.delete(key);
  else current.collapsed.add(key);
  branch.setAttribute('aria-expanded',String(expanded));
  branch.querySelector('.std-folder').innerHTML = icon(expanded ? 'folder-opened' : 'folder','file');
  byId('group-' + key).hidden = !expanded;
}

function updateSelection() {
  const tree = byId('sections');
  for (const button of tree.querySelectorAll('.std-leaf')) {
    const selected = button.dataset.id === current.surface;
    button.setAttribute('aria-selected',String(selected));
    if (selected) button.setAttribute('aria-current','page');
    else button.removeAttribute('aria-current');
  }
  const selected = tree.querySelector('[aria-selected=true]');
  const branch = selected.closest('.std-group');
  if (current.collapsed.has(branch.dataset.disclose)) showBranch(branch,true);
  if (!tree.contains(document.activeElement)) focusItem(selected,false);
}

function renderPage() {
  const surface = surfaces[current.surface];
  const group = groupFor(current.surface);
  byId('surface-title').textContent = surface.title;
  byId('purpose').textContent = surface.desc;
  byId('chrome-wrap').hidden = !['activity','tabs'].includes(current.surface);
  const tabs = current.surface === 'tabs';
  byId('chrome-label').textContent = tabs ? 'Tab strip' : 'Rail';
  byId('chrome').value = root.dataset[tabs ? 'gui3Tabs' : 'gui3Chrome'] || 'regular';
  byId('register-heading').textContent = (group.id === 'color' || surface.register === 'color') ? 'Color register' : 'Dimension register';
  byId('metrics').innerHTML = surface.rows.map(([role,key],index) =>
    '<tr class="metric" data-row="' + index + '"><td><button type="button" aria-label="Inspect ' + role + '">' + role + '</button></td><td>--gui3-' + key + '</td><td>' + tokenValue(key) + '</td></tr>'
  ).join('');
  byId('foot-mode').textContent = byId('density').selectedOptions[0].text + ' · ' + GUI3Theme.label;
  updateSelection();
  updateInspector();
  root.dataset.wbContext = surface.title;
  root.dataset.wbGroup = group.title;
  window.GUI3Workbench?.setContext(surface.title,group.title);
}

function chooseSurface(id, userAction = false) {
  if (!Object.hasOwn(surfaces,id)) return;
  current.surface = id;
  current.row = id === 'activity' ? 2 : 0;
  renderPage();
  if (!userAction) return;
  rememberSelection();
  const workbench = window.GUI3Workbench;
  if (workbench?.isOverlay('primary')) {
    workbench.showPanel('primary',false);
    byId('surface-title').focus({preventScroll:true});
  }
  byId('reference-page').scrollIntoView({block:'start',inline:'nearest'});
  byId('announce').textContent = surfaces[id].title + ' selected';
}

function rememberSelection() {
  const url = new URL(location.href);
  const role = surfaces[current.surface].rows[current.row][1];
  url.searchParams.set('surface',current.surface);
  url.searchParams.set('metric',role);
  url.searchParams.delete('token');
  try {history.replaceState(history.state,'',url)} catch {}
}

function chooseMetric(index, userAction = true) {
  current.row = index;
  updateInspector();
  const [role,key] = surfaces[current.surface].rows[index];
  if (userAction) rememberSelection();
  byId('announce').textContent = role + ', ' + tokenValue(key);
}

const tree = byId('sections');
tree.addEventListener('click',event => {
  const item = event.target.closest('[role=treeitem]');
  if (!item) return;
  focusItem(item,true);
  if (item.dataset.id) chooseSurface(item.dataset.id,true);
  else showBranch(item, item.getAttribute('aria-expanded') !== 'true');
});
tree.addEventListener('keydown',event => {
  const item = event.target.closest('[role=treeitem]');
  if (!item) return;
  const isBranch = item.classList.contains('std-group');
  const expanded = item.getAttribute('aria-expanded') === 'true';
  const list = [...tree.querySelectorAll('[role=treeitem]')].filter(node => !node.closest('[hidden]'));
  const index = list.indexOf(item);
  let next;
  switch (event.key) {
    case 'Home': next = list[0]; break;
    case 'End': next = list.at(-1); break;
    case 'ArrowDown': next = list[Math.min(list.length-1,index+1)]; break;
    case 'ArrowUp': next = list[Math.max(0,index-1)]; break;
    case 'ArrowLeft':
      if (isBranch && expanded) showBranch(item,false);
      if (!isBranch) next = item.closest('.std-group');
      break;
    case 'ArrowRight':
      if (isBranch && !expanded) showBranch(item,true);
      else if (isBranch) next = item.querySelector('.std-leaf');
      break;
    case 'Enter': case ' ':
      if (!isBranch) return;
      showBranch(item,!expanded);
      break;
    default: return;
  }
  event.preventDefault();
  if (next) focusItem(next,true);
});
byId('metrics').addEventListener('click',event => {
  const row = event.target.closest('[data-row]');
  if (row) chooseMetric(Number(row.dataset.row));
});
byId('drawing').addEventListener('click',event => {
  const marker = event.target.closest('[data-marker]');
  if (!marker || event.target.closest('button,input,label,[popover]')) return;
  const index = surfaces[current.surface].rows.findIndex(row => row[1] === marker.dataset.marker.split(' ')[0]);
  if (index >= 0) chooseMetric(index);
});
byId('show-metric').addEventListener('click',() => {
  window.GUI3Workbench?.showPanel('auxiliary',true);
  byId('standard-inspector').focus({preventScroll:true});
});
buildOutline();
