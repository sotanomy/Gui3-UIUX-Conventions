// The shell owns available space. This lab varies the allocated table width independently.
const ribbonState = { pane: 320, query: '', buses: false, sort: 'listed', group: false, width: true };
const signalRows = [
  { id: 1, name: 'CLK', bits: 1 }, { id: 2, name: 'DATA', bits: 8 },
  { id: 3, name: 'READY', bits: 1 }, { id: 4, name: 'SELECT', bits: 4 }
];
const ribbonPresets = [320, 530, 735, 1020];

function ribbonFixture() {
  function command(id, label, name, glyph, popup) {
    const target = popup ? 'popovertarget="ribbon-pop-' + id + '"' : 'aria-pressed="false"';
    return '<button type="button" id="ribbon-' + id + '" class="mini-action" aria-label="' + name + '" title="' + name + '" ' + target + '>' +
      icon(glyph) + '<span class="command-label">' + label + '</span><span class="command-count" hidden aria-hidden="true"></span></button>';
  }
  const presets = ribbonPresets.map(width => '<button type="button" data-pane-width="' + width + '" aria-label="Set pane to ' + width + ' pixels">' + width + '</button>').join('');
  const sortChoices = [['listed','As listed'],['asc','Name A–Z'],['desc','Name Z–A'],['bits','Width, smallest first']]
    .map(([value, label]) => '<label><input type="radio" name="ribbon-sort-order" value="' + value + '">' + label + '</label>').join('');
  return '<div class="ribbon-lab"><div class="pane-allocation"><label for="ribbon-width-range">Pane width</label>' +
    '<div class="pane-presets" role="group" aria-label="Pane width presets">' + presets + '</div>' +
    '<input id="ribbon-width-range" type="range" min="320" max="1020" step="1"><output for="ribbon-width-range"></output></div>' +
    '<div class="ribbon-scroll" role="region" aria-label="Signal table pane" tabindex="0"><div class="ribbon-fixture"><div class="mini-ribbon" data-marker="toolbar-height">' +
    '<strong class="ribbon-identity"><span class="long-name">Signal collection</span><span class="short-name">Signals</span></strong>' +
    '<label class="mini-input" data-marker="control-height">' + markedIcon('search','icon-size') + '<input id="ribbon-search" type="search" aria-label="Search signals" placeholder="Search"></label>' +
    '<span class="ribbon-action-wrap" data-marker="action-target-size">' + command('filter','Filter','Filter signals','filter',true) + '</span>' +
    command('sort','Sort','Sort signals','sort-precedence',true) + command('group','Group','Group by signal type','list-tree',false) +
    command('width','Display','Show width column','settings',false) + command('more','More','More actions','ellipsis',true) +
    '</div><table class="mini-table ribbon-table" aria-label="Sample signals"><thead><tr><th scope="col">Signal</th><th class="width-col" scope="col">Width</th></tr></thead><tbody id="sample-signals"></tbody></table>' +
    '<div id="ribbon-pop-filter" class="command-pop" popover role="group" aria-label="Filter signals"><strong>Filter signals</strong><label><input id="ribbon-buses" type="checkbox" autofocus> Buses only</label></div>' +
    '<div id="ribbon-pop-sort" class="command-pop" popover role="group" aria-label="Sort signals"><fieldset><legend>Sort signals</legend>' + sortChoices + '</fieldset></div>' +
    '<div id="ribbon-pop-more" class="command-pop" popover role="group" aria-label="Table actions"><strong>Table actions</strong><button id="ribbon-reset" type="button" autofocus>Reset table</button>' +
    '<div class="touch-more-actions"><label><input type="checkbox" data-setting="group"> Group by signal type</label>' +
    '<label><input type="checkbox" data-setting="width"> Show width column</label></div></div></div></div></div>';
}

function wireRibbon(lab, onGeometryChange) {
  const find = selector => lab.querySelector(selector);
  const doc = lab.ownerDocument;
  const view = doc.defaultView;
  const pane = find('.ribbon-fixture');
  const range = find('#ribbon-width-range');
  const output = find('output');
  const presets = [...lab.querySelectorAll('[data-pane-width]')];
  const search = find('#ribbon-search');
  const body = find('#sample-signals');
  const filterCheck = find('#ribbon-buses');
  let frame = 0;

  function setWidth(width) {
    ribbonState.pane = width;
    pane.style.setProperty('--sample-pane-width', width + 'px');
    range.value = String(width);
    range.setAttribute('aria-valuetext',width + ' pixels');
    output.value = width + ' px';
    for (const button of presets) button.setAttribute('aria-pressed', String(Number(button.dataset.paneWidth) === width));
    if (!frame) frame = view.requestAnimationFrame(() => {
      frame = 0;
      if (lab.isConnected) onGeometryChange();
    });
  }

  const rowById = new Map(signalRows.map(({id,name,bits}) => {
    const tr = doc.createElement('tr');
    tr.dataset.signalId = String(id);
    tr.insertCell().textContent = name;
    tr.insertCell().textContent = bits + (bits === 1 ? ' bit' : ' bits');
    return [id,tr];
  }));
  function groupRow(label) {
    const row = doc.createElement('tr');
    row.className = 'group-caption';
    row.insertCell().textContent = label;
    return row;
  }
  const headings = [groupRow('Single bit'), groupRow('Buses')];
  const empty = groupRow('No matching signals');
  function setRule(id, active, name) {
    const trigger = find('#ribbon-' + id);
    const count = trigger.querySelector('.command-count');
    count.textContent = active ? '1' : '';
    count.hidden = !active;
    trigger.setAttribute('aria-label',name + (active ? ', 1 active rule' : ''));
  }
  function renderRows() {
    const query = ribbonState.query.toLowerCase();
    const rows = signalRows.filter(row => row.name.toLowerCase().includes(query) && (!ribbonState.buses || row.bits > 1));
    rows.sort((a,b) => {
      const group = ribbonState.group ? Number(a.bits > 1) - Number(b.bits > 1) : 0;
      if (group) return group;
      if (ribbonState.sort === 'asc') return a.name.localeCompare(b.name);
      if (ribbonState.sort === 'desc') return b.name.localeCompare(a.name);
      if (ribbonState.sort === 'bits') return a.bits - b.bits || a.id - b.id;
      return a.id - b.id;
    });
    const desired = [];
    let lastGroup = -1;
    for (const row of rows) {
      const group = Number(row.bits > 1);
      if (ribbonState.group && lastGroup !== group) desired.push(headings[group]);
      lastGroup = group;
      desired.push(rowById.get(row.id));
    }
    if (desired.length === 0) desired.push(empty);
    // Keep surviving nodes and their identity. Only move a row when its position changed.
    let cursor = body.firstChild;
    for (const row of desired) {
      if (row !== cursor) body.insertBefore(row, cursor);
      cursor = row.nextSibling;
    }
    while (cursor) {
      const next = cursor.nextSibling;
      cursor.remove();
      cursor = next;
    }
    for (const row of rowById.values()) row.cells[1].hidden = !ribbonState.width;
    for (const row of [...headings,empty]) row.cells[0].colSpan = ribbonState.width ? 2 : 1;
    find('.width-col').hidden = !ribbonState.width;
    for (const id of ['group','width']) {
      find('#ribbon-' + id).setAttribute('aria-pressed',String(ribbonState[id]));
      find('[data-setting="' + id + '"]').checked = ribbonState[id];
    }
    filterCheck.checked = ribbonState.buses;
    find('input[name=ribbon-sort-order][value="' + ribbonState.sort + '"]').checked = true;
    setRule('filter',ribbonState.buses,'Filter signals');
    setRule('sort',ribbonState.sort !== 'listed','Sort signals');
  }
  range.addEventListener('input',() => setWidth(range.valueAsNumber));
  for (const button of presets) button.addEventListener('click',() => setWidth(Number(button.dataset.paneWidth)));
  search.value = ribbonState.query;
  search.addEventListener('input',() => {ribbonState.query = search.value;renderRows()});
  filterCheck.addEventListener('change',() => {ribbonState.buses = filterCheck.checked;renderRows()});
  find('#ribbon-pop-sort').addEventListener('change',event => {ribbonState.sort = event.target.value;renderRows()});
  for (const id of ['group','width']) find('#ribbon-' + id).addEventListener('click',() => {
    ribbonState[id] = !ribbonState[id];
    renderRows();
  });
  find('.touch-more-actions').addEventListener('change',event => {
    ribbonState[event.target.dataset.setting] = event.target.checked;
    renderRows();
  });
  find('#ribbon-reset').addEventListener('click',() => {
    Object.assign(ribbonState,{query:'',buses:false,sort:'listed',group:false,width:true});
    search.value = '';
    renderRows();
    find('#ribbon-pop-more').hidePopover();
    find('#ribbon-more').focus();
  });
  for (const id of ['filter','sort','more']) {
    const pop = find('#ribbon-pop-' + id);
    const trigger = find('#ribbon-' + id);
    const supportsAnchor = view.CSS.supports('position-area','bottom span-right');
    pop.addEventListener('toggle',event => {
      if (event.newState !== 'open') return;
      if (!supportsAnchor) {
        const anchor = trigger.getBoundingClientRect();
        const box = pop.getBoundingClientRect();
        const below = anchor.bottom + 3;
        const top = below + box.height <= view.innerHeight - 4 ? below : anchor.top - box.height - 3;
        pop.style.left = Math.max(4,Math.min(anchor.left,view.innerWidth - box.width - 4)) + 'px';
        pop.style.top = Math.max(4,top) + 'px';
      }
      if (id === 'sort') pop.querySelector(':checked').focus({preventScroll:true});
    });
    pop.addEventListener('keydown',event => {
      if (event.key === 'Escape') {event.preventDefault();pop.hidePopover();trigger.focus({preventScroll:true})}
    });
  }
  setWidth(ribbonState.pane);
  renderRows();
}
