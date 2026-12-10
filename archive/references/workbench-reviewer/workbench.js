const byId = id => document.getElementById(id);
const root = document.body;
const icon = name => '<svg aria-hidden="true" focusable="false" class="i codicon codicon-' + name + '"><use href="#atlas-' + name + '"></use></svg>';
const markedIcon = (name, token) => '<span data-marker="' + token + '" class="glyph-mark">' + icon(name) + '</span>';
const current = { surface: 'activity', row: 2, collapsed: new Set(), lastGeometry: 'activity', lastColor: 'surfaces' };
const groupFor = id => groups.find(group => group.items.includes(id));
const tokenValue = key => getComputedStyle(root).getPropertyValue('--gui3-' + key).trim();
const sample = {
  activity: () => '<div class="rail-context"><div class="demo-nav" data-marker="activity-bar-width"><div class="demo-nav-item on" role="img" aria-label="Chip engineering" data-marker="activity-item-size">' + markedIcon('register-database','activity-icon-size') + '</div><div class="demo-nav-item" role="img" aria-label="Atlas downloads">' + icon('cloud-download') + '</div></div><div class="rail-context-outline"><div class="pane-title">Chip engineering</div><div class="sample-line context-section">' + icon('chevron-down-compact') + ' Register maps</div><div class="sample-line context-row">' + icon('systemrdl-spec') + ' registers.rdl</div></div></div>',
  sidebar: () => '<div class="example-sidebar" data-marker="sidebar-width sidebar-min-width"><div class="pane-title" data-marker="view-title-height">Explorer</div><div class="sample-line sample-section" data-marker="pane-header-height">' + icon('chevron-down-compact') + ' Workspace</div><div class="sample-line tree-line">' + icon('folder') + ' Analysis</div></div>',
  tabs: () => '<div class="mini-tabs"><div class="sample-line mini-tab active" data-marker="tab-height">' + markedIcon('systemrdl-spec','icon-size') + ' registers.rdl' + markedIcon('close-compact','icon-compact-size') + '</div><div class="sample-line mini-tab">' + icon('file') + ' Events</div></div>',
  status: () => '<div class="sample-line mini-status" data-marker="status-bar-height">' + markedIcon('pass','icon-status-size') + ' Ready</div>',
  tree: () => '<div class="mini-tree"><div class="sample-line tree-line" data-marker="row-height">' + icon('chevron-down-compact') + markedIcon('folder-opened','icon-size') + ' Workspace</div><div class="sample-line tree-line child selected" data-marker="indent-size">' + icon('systemrdl-spec') + ' registers.rdl</div><div class="sample-line tree-line child">' + icon('file') + ' Events</div></div>',
  toolbar: ribbonFixture,
  states: stateSemanticsFixture,
  table: () => '<table class="mini-table"><thead><tr><th data-marker="table-header-height">Resource</th><th>Format</th></tr></thead><tbody><tr data-marker="table-row-height"><td>' + markedIcon('address-map-table','icon-size') + ' Address map</td><td>Table</td></tr><tr><td>' + icon('systemrdl-spec') + ' registers.rdl</td><td>SystemRDL</td></tr></tbody></table>',
  fields: () => '<div class="mini-field"><small>Signal name</small><div class="sample-line"><span class="mini-input" data-marker="control-height"><code>CLK</code></span><span class="mini-action" data-marker="action-target-size">' + markedIcon('copy','icon-size') + '</span></div></div>',
  surfaces: () => '<div class="swatches"><span class="swatch swatch-editor" data-marker="editor-bg editor-fg">Editor</span><span class="swatch swatch-sidebar" data-marker="sidebar-bg sidebar-fg">Side Bar</span><span class="swatch swatch-rail" data-marker="activity-bg activity-fg">Activity Bar</span></div>',
  actions: () => '<div class="swatches"><span class="swatch swatch-select" data-marker="selection-bg selection-fg">Selected row</span><span class="swatch swatch-button" data-marker="button-bg button-fg">Apply</span><span class="swatch swatch-focus" data-marker="focus-ring">Keyboard focus</span></div>'
};

function buildNavigation() {
  byId('rail').innerHTML = groups.map(g => '<button type="button" data-group="' + g.id + '" title="' + g.title + '" aria-label="' + g.title + '">' + icon(g.icon) + '</button>').join('');
  byId('sections').innerHTML = groups.map(g =>
    '<section><button class="section-toggle" data-disclose="' + g.id + '" aria-controls="group-' + g.id + '" aria-expanded="true">' + icon('chevron-down-compact') + icon('folder-opened') + g.title + '</button><div class="section-items" id="group-' + g.id + '">' +
    g.items.map(id => '<button data-id="' + id + '" class="node" type="button">' + icon(surfaces[id].icon) + surfaces[id].title + '</button>').join('') + '</div></section>').join('');
  byId('geometry-tab').innerHTML = icon('symbol-ruler') + 'Geometry';
  byId('color-tab').innerHTML = icon('symbol-color') + 'Color roles';
  byId('outline-open').innerHTML = icon('menu');
  byId('outline-close').innerHTML = icon('close-compact');
  byId('inspect-icon').innerHTML = icon('inspect');
}

function updateNavigation() {
  const owner = groupFor(current.surface);
  const activeTab = byId(owner.id === 'color' ? 'color-tab':'geometry-tab');
  document.querySelectorAll('[role=tab]').forEach(tab => {
    tab.setAttribute('aria-selected',String(tab === activeTab));
    tab.tabIndex = tab === activeTab ? 0 : -1;
  });
  byId('reference-page').setAttribute('aria-labelledby',activeTab.id);
  document.querySelectorAll('[data-id],[data-group]').forEach(button => {
    const selected = button.dataset.id === current.surface || button.dataset.group === owner.id;
    if (selected) button.setAttribute('aria-current','page');
    else button.removeAttribute('aria-current');
  });
  document.querySelectorAll('[data-disclose]').forEach(button => {
    const key = button.dataset.disclose;
    const expanded = !current.collapsed.has(key);
    button.setAttribute('aria-expanded',String(expanded));
    const [twistie, folder] = button.querySelectorAll('use');
    twistie.setAttribute('href', expanded ? '#atlas-chevron-down-compact' : '#atlas-chevron-right-compact');
    folder.setAttribute('href', expanded ? '#atlas-folder-opened' : '#atlas-folder');
    byId('group-' + key).hidden = !expanded;
  });
}

function updateInspector() {
  const rows = surfaces[current.surface].rows;
  const [role,key,owner,property,usage] = rows[current.row];
  const cssName = '--gui3-' + key;
  const value = tokenValue(key);
  const unit = value.endsWith('px') ? value.replace('px',' px') : value;
  byId('details').innerHTML = '<div><p class="inspector-kicker">' + role + '</p><strong class="inspector-value">' + unit + '</strong><code class="inspector-token">' + cssName + '</code></div><dl><dt>Contract</dt><dd>' + owner + '</dd><dt>Surface</dt><dd>' + surfaces[current.surface].title + '</dd></dl><div class="inspection-usage"><h3>Usage</h3><p>' + usage + '</p><h3>CSS</h3><div class="code-rule">' + property + ': var(' + cssName + ');</div></div>';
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
  byId('foot-context').innerHTML = icon(group.icon) + surface.title + ' / ' + role;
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

function renderPage() {
  const surface = surfaces[current.surface];
  const group = groupFor(current.surface);
  byId('breadcrumb').innerHTML = 'GUI3 ' + icon('chevron-right') + ' ' + group.title;
  byId('surface-title').textContent = surface.title;
  byId('purpose').textContent = surface.desc;
  byId('chrome-wrap').hidden = !['activity','tabs'].includes(current.surface);
  const tabPage = current.surface === 'tabs';
  byId('chrome-label').textContent = tabPage ? 'Tab strip' : 'Rail';
  byId('chrome').value = root.dataset[tabPage ? 'gui3Tabs' : 'gui3Chrome'] || 'regular';
  byId('register-heading').textContent = surface.register === 'color' || group.id === 'color' ? 'Color register' : 'Dimension register';
  byId('metrics').innerHTML = surface.rows.map(([role,key],index) =>
    '<tr class="metric" data-row="' + index + '"><td><button type="button" aria-label="Inspect ' + role + '">' + role + '</button></td><td>--gui3-' + key + '</td><td>' + tokenValue(key) + '</td></tr>').join('');
  const density = byId('density').selectedOptions[0].text;
  const theme = byId('theme').selectedOptions[0].text;
  byId('foot-mode').textContent = density + ' studio  ·  ' + theme;
  updateNavigation();
  updateInspector();
}

function toggleOutline(open, focusTarget) {
  byId('outline').classList.toggle('is-open',open);
  byId('outline-open').setAttribute('aria-expanded',String(open));
  if (focusTarget) focusTarget.focus();
}
function chooseSurface(id, source) {
  current.surface = id;
  current.row = id === 'activity' ? 2 : 0;
  const group = groupFor(id);
  current.collapsed.delete(group.id);
  if (group.id === 'color') current.lastColor = id;
  else current.lastGeometry = id;
  const wasOpen = byId('outline').classList.contains('is-open');
  toggleOutline(false);
  renderPage();
  byId('reference-page').scrollTop = 0;
  if (wasOpen && source === 'outline') byId('main').focus();
  byId('announce').textContent = surfaces[id].title + ' reference selected';
}
function chooseMetric(index) {
  current.row = index;
  updateInspector();
  const [role,key] = surfaces[current.surface].rows[index];
  byId('announce').textContent = role + ', ' + tokenValue(key);
}
byId('sections').addEventListener('click',event => {
  const item = event.target.closest('[data-id]');
  if (item) return chooseSurface(item.dataset.id,'outline');
  const control = event.target.closest('[data-disclose]');
  if (!control) return;
  const key = control.dataset.disclose;
  if (current.collapsed.has(key)) current.collapsed.delete(key);
  else current.collapsed.add(key);
  updateNavigation();
});
byId('rail').addEventListener('click',event => {
  const button = event.target.closest('[data-group]');
  if (button) chooseSurface(groups.find(g => g.id === button.dataset.group).items[0]);
});
byId('metrics').addEventListener('click',event => {
  const row = event.target.closest('[data-row]');
  if (row) chooseMetric(Number(row.dataset.row));
});
byId('drawing').addEventListener('click',event => {
  const marker = event.target.closest('[data-marker]');
  if (!marker || event.target.closest('button,input,label,[popover]')) return;
  const keys = marker.dataset.marker.split(' ');
  const index = surfaces[current.surface].rows.findIndex(row => row[1] === keys[0]);
  if (index !== -1) chooseMetric(index);
});
byId('tabs').addEventListener('click',event => {
  const tab = event.target.closest('[role=tab]');
  if (tab) chooseSurface(tab.id === 'color-tab' ? current.lastColor : current.lastGeometry);
});
byId('tabs').addEventListener('keydown',event => {
  if (!['ArrowLeft','ArrowRight','Home','End'].includes(event.key)) return;
  event.preventDefault();
  const target = event.key === 'Home' ? 'geometry-tab' : event.key === 'End' ? 'color-tab' : document.activeElement.id === 'geometry-tab' ? 'color-tab' : 'geometry-tab';
  byId(target).click(); byId(target).focus();
});
for (const [id,attribute] of [['theme','gui3Theme'],['density','gui3Density'],['chrome','gui3Chrome']]) {
  byId(id).addEventListener('change',event => {
    const mode = id === 'chrome' && current.surface === 'tabs' ? 'gui3Tabs' : attribute;
    root.dataset[mode] = event.target.value;
    renderPage();
    byId('announce').textContent = event.target.selectedOptions[0].text + ' applied';
  });
}
byId('outline-open').addEventListener('click',() => toggleOutline(true, byId('outline').querySelector('[aria-current="page"]')));
byId('outline-close').addEventListener('click',() => toggleOutline(false, byId('outline-open')));
document.addEventListener('keydown',event => {
  if (event.key === 'Escape' && byId('outline').classList.contains('is-open')) toggleOutline(false, byId('outline-open'));
});
document.addEventListener('click',event => {
  if (byId('outline').classList.contains('is-open') && !event.target.closest('#outline,#outline-open')) toggleOutline(false);
});
const narrow = matchMedia('(max-width:740px)');
narrow.addEventListener('change',() => toggleOutline(false));
matchMedia('(prefers-color-scheme: dark)').addEventListener('change', () => {
  if (root.dataset.gui3Theme === 'auto') renderPage();
});
buildNavigation();
const initialSurface = new URLSearchParams(location.search).get('surface');
if (Object.hasOwn(surfaces, initialSurface)) chooseSurface(initialSurface);
else renderPage();
