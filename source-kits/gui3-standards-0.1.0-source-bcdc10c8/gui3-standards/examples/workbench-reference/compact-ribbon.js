// A small, working 320 px table fixture. No secondary header row is allocated for filters.
const ribbonState = {query:'', buses:false, descending:false, group:false, width:true};
const signalRows = [['CLK',1],['DATA',8],['READY',1],['SELECT',4]];

function ribbonFixture() {
  const command = (id,label,slug,popup) => '<button id="ribbon-' + id + '" type="button" class="mini-action" aria-label="' + label + '" title="' + label + '"' + (popup ? ' popovertarget="ribbon-pop-' + id + '"' : ' aria-pressed="' + String(ribbonState[id]) + '"') + '>' + icon(slug) + '</button>';
  return '<div class="ribbon-fixture"><div class="mini-ribbon" data-marker="toolbar-height"><label class="mini-input" data-marker="control-height">' + markedIcon('search','icon-size') + '<input id="ribbon-search" type="search" aria-label="Search signals" placeholder="Search"></label>' +
    '<span class="ribbon-action-wrap" data-marker="action-target-size">' + command('filter','Filter signals','filter',true) + '</span>' +
    command('descending','Reverse sort order','sort-precedence',false) + command('group','Group by signal type','list-tree',false) + command('width','Show width column','settings',false) + command('more','More actions','ellipsis',true) +
    '</div><table class="mini-table ribbon-table"><thead><tr><th>Signal</th><th class="width-col">Width</th></tr></thead><tbody id="sample-signals"></tbody></table>' +
    '<div id="ribbon-pop-filter" class="command-pop" popover><strong>Filter signals</strong><label><input id="ribbon-buses" type="checkbox" autofocus> Buses only</label></div>' +
    '<div id="ribbon-pop-more" class="command-pop" popover><strong>Table actions</strong><button id="ribbon-reset" type="button" autofocus>Reset view</button></div></div>';
}
function refreshSignals() {
  const filtered = signalRows.filter(([name,bits]) => name.toLowerCase().includes(ribbonState.query.toLowerCase()) && (!ribbonState.buses || bits > 1));
  filtered.sort((a,b) => (ribbonState.group ? Number(a[1]>1) - Number(b[1]>1) : 0) || (ribbonState.descending ? -1 : 1) * a[0].localeCompare(b[0]));
  let last = null;
  const data = [];
  for (const [signal,bits] of filtered) {
    const family = bits > 1 ? 'Buses' : 'Single bit';
    if (ribbonState.group && last !== family) data.push('<tr class="group-caption"><td colspan="' + (ribbonState.width ? 2 : 1) + '">' + family + '</td></tr>');
    last = family;
    data.push('<tr><td>' + signal + '</td>' + (ribbonState.width ? '<td>' + bits + (bits === 1 ? ' bit' : ' bits') + '</td>' : '') + '</tr>');
  }
  byId('sample-signals').innerHTML = data.join('') || '<tr><td colspan="' + (ribbonState.width ? 2 : 1) + '">No matching signals</td></tr>';
  byId('drawing').querySelector('.width-col').hidden = !ribbonState.width;
  for (const id of ['descending','group','width']) byId('ribbon-' + id).setAttribute('aria-pressed',String(ribbonState[id]));
  byId('ribbon-filter').dataset.count = ribbonState.buses ? '1' : '';
  byId('ribbon-filter').setAttribute('aria-label',ribbonState.buses ? 'Filter signals, 1 active rule' : 'Filter signals');
  byId('ribbon-buses').checked = ribbonState.buses;
}
function wireRibbon() {
  const search = byId('ribbon-search');
  search.value = ribbonState.query;
  search.addEventListener('input',() => {ribbonState.query=search.value;refreshSignals()});
  byId('ribbon-buses').addEventListener('change',e => {ribbonState.buses=e.target.checked;refreshSignals()});
  for (const id of ['descending','group','width']) byId('ribbon-' + id).addEventListener('click',() => {
    ribbonState[id] = !ribbonState[id];
    refreshSignals();
  });
  byId('ribbon-reset').addEventListener('click',() => {
    Object.assign(ribbonState,{query:'',buses:false,descending:false,group:false,width:true});
    search.value='';
    refreshSignals();
    byId('ribbon-pop-more').hidePopover();
    byId('ribbon-more').focus();
  });
  for (const id of ['filter','more']) {
    const pop = byId('ribbon-pop-' + id);
    const trigger = byId('ribbon-' + id);
    pop.addEventListener('beforetoggle',e => {
      if (e.newState !== 'open') return;
      const anchor = trigger.getBoundingClientRect();
      pop.style.left = Math.max(4,Math.min(anchor.left,innerWidth - 180)) + 'px';
      pop.style.top = Math.max(4,Math.min(anchor.bottom + 3,innerHeight - 84)) + 'px';
    });
    pop.addEventListener('keydown',e => {
      if(e.key === 'Escape') {e.preventDefault();pop.hidePopover();trigger.focus();}
    });
  }
  refreshSignals();
}
