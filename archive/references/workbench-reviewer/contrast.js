const profileKeys = {light:'light', dark:'dark', hcDark:'hc-dark', hcLight:'hc-light'};
const kindLabels = {text:'Text', indicator:'Indicator'};
const statusNames = { pass: 'Pass', watch: 'Pass · watch', fail: 'Fail', unscored: 'Unscored' };

function luminance(hex) {
  if (typeof hex !== 'string' || !/^#(?:[0-9a-f]{3,4}|[0-9a-f]{6}|[0-9a-f]{8})$/i.test(hex)) return null;
  let digits = hex.slice(1);
  if (digits.length <= 4) digits = [...digits].map(value => value + value).join('');
  if (digits.length === 8 && digits.slice(6).toLowerCase() !== 'ff') return null;
  const [r, g, b] = [0, 2, 4].map(index => {
    const channel = parseInt(digits.slice(index, index + 2), 16) / 255;
    return channel <= 0.04045 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

export function contrastRatio(foreground, background) {
  const a = luminance(foreground);
  const b = luminance(background);
  if (a === null || b === null) return null;
  return (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
}

export function classify(ratio, minimum = 4.5) {
  if (ratio === null) return 'unscored';
  if (ratio < minimum) return 'fail';
  return minimum === 4.5 && ratio < 5 ? 'watch' : 'pass';
}

export function displayRatio(ratio, precision = 2) {
  if (ratio === null) return '—';
  const rounded = ratio.toFixed(precision);
  for (const boundary of [3, 4.5, 5]) {
    if (ratio < boundary && Number(rounded) >= boundary) return '<' + boundary.toFixed(precision) + ':1';
  }
  return rounded + ':1';
}

function fallback(token, palette) {
  return token?.modes?.[palette] ?? token?.fallback;
}

function buildPairs(registry) {
  if (!registry.textPairs?.length || !registry.indicatorPairs?.length) {
    throw new Error('The registry is missing its text or indicator contrast pairs.');
  }
  const tokens = new Map(registry.tokens.map(token => [token.name, token]));
  const definitions = [
    ...registry.textPairs.map(pair => ({...pair, kind:'text', minimum:registry.contrastPolicy.minimum})),
    ...registry.indicatorPairs.map(pair => ({...pair, kind:'indicator'}))
  ];
  return definitions.map(pair => {
    if (!pair || typeof pair.foreground !== 'string' || typeof pair.background !== 'string' || typeof pair.usage !== 'string' || !Number.isFinite(pair.minimum)) {
      throw new Error('A registry pair is missing its foreground, background or usage.');
    }
    const readings = {};
    for (const palette of Object.keys(profileKeys)) {
      const fg = fallback(tokens.get(pair.foreground), palette);
      const bg = fallback(tokens.get(pair.background), palette);
      const ratio = contrastRatio(fg, bg);
      readings[palette] = { fg, bg, ratio, status: classify(ratio,pair.minimum) };
    }
    return { ...pair, readings, search: [pair.foreground, pair.background, pair.usage].join(' ').toLowerCase() };
  });
}

function mount() {
  const byId = id => document.getElementById(id);
  const find = byId('contrast-query'), kind = byId('contrast-kind'), result = byId('contrast-result'), palette = byId('contrast-palette'), exact = byId('contrast-exact');
  const body = byId('contrast-body'), count = byId('contrast-count'), empty = byId('contrast-empty'), scroll = document.querySelector('.contrast-scroll');
  const detail = byId('contrast-reading-detail'), recover = byId('contrast-recover');
  const icons = {pass:'pass', watch:'warning', fail:'error', unscored:'question'};
  const storageKey = 'gui3.review.contrast.filters';
  let palettes = {}, pairs = [], visible = [], modes = [], currentKey = '', currentMode = 'light', ready = false;
  const pairKey = pair => [pair.kind,pair.foreground,pair.background].join('/');
  function node(tag,text,className) {
    const el = document.createElement(tag);
    if (text !== undefined) el.textContent = text;
    if (className) el.className = className;
    return el;
  }
  function icon(status) {
    const result = GUI3Icons.create(icons[status], {slot:'status'});
    result.classList.add('result-icon');
    return result;
  }
  function tokenLink(name) {
    const link = node('a',name);
    link.href = 'tokens.html?token=' + encodeURIComponent(name);
    link.setAttribute('aria-label','Inspect ' + name);
    return link;
  }
  function sample(reading, kind) {
    const square = node('span',kind === 'text' ? 'Aa' : undefined,'contrast-sample');
    if (kind === 'indicator') square.append(node('i',undefined,'contrast-indicator'));
    square.style.color = reading.fg;
    square.style.backgroundColor = reading.bg;
    square.setAttribute('aria-hidden','true');
    return square;
  }
  function restoreFilters() {
    let saved;
    try { saved = JSON.parse(sessionStorage.getItem(storageKey) || '{}'); } catch { saved = {}; }
    const params = new URLSearchParams(location.search);
    find.value = params.get('q') ?? saved?.q ?? '';
    for (const [key,ctl] of [['result',result],['palette',palette],['kind',kind]]) {
      const value = params.get(key) ?? saved?.[key];
      if (Array.from(ctl.options).some(option=>option.value === value)) ctl.value = value;
    }
    exact.checked = params.has('exact') ? params.get('exact') === '1' : saved?.exact === true;
    currentKey = saved?.pair || ''; currentMode = saved?.mode || 'light';
  }
  function saveFilters() {
    try { sessionStorage.setItem(storageKey, JSON.stringify({q:find.value,result:result.value,palette:palette.value,kind:kind.value,exact:exact.checked,pair:currentKey,mode:currentMode})); } catch { /* File previews can disable session storage. */ }
  }
  function projectFilters() {
    saveFilters();
    // Update existing deep-link filters so reloading restores the visible values.
    const url = new URL(location.href);
    for (const [key,value] of [['q',find.value],['kind',kind.value === 'all' ? '' : kind.value],['result',result.value === 'all' ? '' : result.value],['palette',palette.value === 'all' ? '' : palette.value],['exact',exact.checked ? '1' : '']]) {
      if (value) url.searchParams.set(key,value); else url.searchParams.delete(key);
    }
    try { history.replaceState(null,'',url); } catch { /* A restrictive local host can still use session storage. */ }
  }
  function renderDetail(pair, mode) {
    if (!pair) {
      detail.textContent = 'No matching readings.';
      return;
    }
    const reading = pair.readings[mode], state = node('p',undefined,'inspection-result');
    state.dataset.state = reading.status;
    state.append(icon(reading.status), displayRatio(reading.ratio) + ' · ' + statusNames[reading.status]);
    const info = node('dl',undefined,'pair-properties');
    for (const [label,value,name] of [['Foreground',reading.fg,pair.foreground],['Background',reading.bg,pair.background]]) {
      const valueLine = node('dd');
      valueLine.append(tokenLink(name), node('code',value ?? 'Missing'));
      info.append(node('dt',label),valueLine);
    }
    const preview = node('p',undefined,'detail-palette');
    if (reading.ratio !== null) preview.append(sample(reading,pair.kind));
    preview.append(palettes[mode]);
    info.prepend(node('dt','Criterion'),node('dd',kindLabels[pair.kind] + ' ≥ ' + pair.minimum + ':1'));
    detail.replaceChildren(node('p',pair.usage,'inspection-name'), preview, state, info);
    if (reading.ratio !== null) detail.append(node('p','Calculated ratio: ' + reading.ratio + ':1','exact-ratio'));
  }
  function select(rowIndex, mode, focus) {
    const pair = visible[rowIndex];
    if (!pair || !modes.includes(mode)) return;
    currentKey = pairKey(pair); currentMode = mode;
    for (const button of body.querySelectorAll('button.contrast-cell')) {
      const active = Number(button.dataset.row) === rowIndex && button.dataset.mode === mode;
      button.setAttribute('aria-pressed',String(active));
      button.tabIndex = active ? 0 : -1;
      if (active && focus) button.focus();
    }
    renderDetail(pair,mode);
    window.GUI3Workbench?.setContext(pair.usage,'Contrast');
    saveFilters();
  }
  function readingCell(pair, index, mode) {
    const reading = pair.readings[mode], cell = node('td');
    const button = node('button',undefined,'contrast-cell');
    button.type = 'button'; button.dataset.row = String(index); button.dataset.mode = mode;
    button.dataset.state = cell.dataset.contrastStatus = reading.status;
    button.setAttribute('aria-label',pair.usage + ', ' + kindLabels[pair.kind] + ' minimum ' + pair.minimum + ':1, ' + palettes[mode] + ', ' + displayRatio(reading.ratio) + ', ' + statusNames[reading.status] + '. Inspect reading');
    const top = node('span',undefined,'ratio-line');
    if (reading.ratio !== null) top.append(sample(reading,pair.kind));
    top.append(node('span',displayRatio(reading.ratio),'contrast-score'));
    const outcome = node('span',undefined,'contrast-state');
    outcome.append(icon(reading.status),statusNames[reading.status]);
    button.append(top,outcome);
    if (exact.checked || reading.ratio === null) {
      button.append(node('small',(reading.fg ?? 'Missing') + ' on ' + (reading.bg ?? 'missing'),'contrast-raw'));
      button.append(node('small',reading.ratio === null ? 'Requires opaque colors' : String(reading.ratio) + ':1','contrast-raw'));
    }
    cell.append(button);
    return cell;
  }
  function render() {
    if (!ready) return;
    modes = palette.value === 'all' ? Object.keys(palettes) : [palette.value];
    body.closest('table').toggleAttribute('data-single-palette',modes.length === 1);
    const words = find.value.trim().toLowerCase().split(/\s+/).filter(Boolean);
    visible = pairs.filter(pair => (kind.value === 'all' || kind.value === pair.kind) && words.every(word => pair.search.includes(word)) &&
      (result.value === 'all' || modes.some(mode => pair.readings[mode].status === result.value)));
    byId('contrast-head').replaceChildren(...['Pair on surface',...modes.map(mode=>palettes[mode])].map(label => {
      const th=node('th',label); th.scope='col'; return th;
    }));
    const rows=document.createDocumentFragment(), tally={pass:0,watch:0,fail:0,unscored:0};
    visible.forEach((pair,index) => {
      if (visible[index-1]?.kind !== pair.kind) {
        const group = node('tr',undefined,'criterion-row'), label=node('th',kindLabels[pair.kind] + ' ≥ ' + pair.minimum + ':1');
        label.colSpan = modes.length + 1;
        group.append(label);rows.append(group);
      }
      const row=node('tr'), heading=node('th');
      heading.scope='row';
      const names=node('span',undefined,'contrast-pair');
      names.append(tokenLink(pair.foreground),' on ',tokenLink(pair.background));
      heading.append(node('span',pair.usage,'contrast-usage'),names);
      row.append(heading);
      for (const mode of modes) {row.append(readingCell(pair,index,mode)); tally[pair.readings[mode].status]++;}
      rows.append(row);
    });
    body.replaceChildren(rows);
    const matched=tally.pass + tally.watch;
    const label=visible.length + ' of ' + pairs.length + ' pairs · ' + matched + ' pass (' + tally.watch + ' watch), ' + tally.fail + ' fail, ' + tally.unscored + ' unscored';
    const batchState=tally.fail ? 'fail' : tally.unscored ? 'unscored' : visible.length ? 'pass' : null;
    count.replaceChildren();
    if (batchState) count.append(icon(batchState));
    count.append(label); count.dataset.state=batchState || '';
    byId('contrast-summary').textContent = (visible.length*modes.length) + ' contrast checks';
    empty.hidden = visible.length !== 0;
    scroll.hidden = visible.length === 0;
    if (!visible.length) {
      empty.querySelector('p').textContent='No pairs match these filters.';
      renderDetail(null);
      window.GUI3Workbench?.setContext('No matches','Contrast');
      return;
    }
    const chosen=visible.findIndex(pair => pairKey(pair) === currentKey);
    const first=visible[Math.max(chosen,0)];
    const mode=modes.includes(currentMode) && (result.value === 'all' || first.readings[currentMode].status === result.value) ? currentMode :
      modes.find(key=>result.value === 'all' || first.readings[key].status === result.value) ?? modes[0];
    select(Math.max(chosen,0),mode,false);
  }
  body.addEventListener('click',event => {
    const button = event.target.closest('button.contrast-cell');
    if (button) {
      select(Number(button.dataset.row),button.dataset.mode,true);
      window.GUI3Workbench?.showPanel('auxiliary',true);
    }
  });
  body.addEventListener('keydown', event => {
    const button=event.target.closest('button.contrast-cell');
    if (!button || !['ArrowLeft','ArrowRight','ArrowUp','ArrowDown'].includes(event.key)) return;
    event.preventDefault();
    const col=modes.indexOf(button.dataset.mode), r=Number(button.dataset.row);
    const nextRow = Math.max(0,Math.min(visible.length-1,r + (event.key==='ArrowDown' ? 1 : event.key==='ArrowUp' ? -1 : 0)));
    const nextCol = Math.max(0,Math.min(modes.length-1,col + (event.key==='ArrowRight' ? 1 : event.key==='ArrowLeft' ? -1 : 0)));
    select(nextRow,modes[nextCol],true);
  });
  function update() {render();projectFilters();}
  find.addEventListener('input',update);
  for (const control of [kind,result,palette,exact]) control.addEventListener('change',update);
  recover.addEventListener('click',() => {
    if (!ready) {load();return;}
    find.value='';kind.value=result.value=palette.value='all';exact.checked=false;
    update();find.focus();
  });
  async function load() {
    empty.hidden=true;count.textContent='Loading registry…';
    try {
      const registry=await loadReviewData('registry.json');
      palettes = Object.fromEntries(Object.entries(profileKeys).map(([mode,key]) => [mode,registry.themeProfiles[key].label]));
      pairs=buildPairs(registry);
      palette.length=1;
      for (const [mode,label] of Object.entries(palettes)) palette.add(new Option(label,mode));
      restoreFilters();
      ready=true;
      byId('contrast-release').textContent='v' + registry.version + ' · ' + pairs.length + ' pairs across ' + Object.keys(palettes).length + ' standalone palettes.';
      const minima = byId('contrast-minima');
      minima.replaceChildren();
      for (const [name,label] of Object.entries(kindLabels)) {
        const group=pairs.filter(pair=>pair.kind===name);
        const readings=group.flatMap(pair=>Object.entries(pair.readings).map(([mode,r])=>({...r,mode,usage:pair.usage})));
        const passed=readings.filter(r=>r.status==='pass' || r.status==='watch').length;
        const lowest=readings.filter(r=>r.ratio!==null).sort((a,b)=>a.ratio-b.ratio)[0];
        const item=node('li',label + ' · ' + passed + ' / ' + readings.length + ' pass');
        if (lowest) item.append(node('small','Lowest ' + displayRatio(lowest.ratio,3) + ' · ' + lowest.usage + ' · ' + palettes[lowest.mode]));
        minima.append(item);
      }
      recover.textContent='Clear filters';render();
    } catch (error) {
      ready=false;count.dataset.state='fail';
      count.replaceChildren(icon('fail'),'Contrast data unavailable.');
      empty.querySelector('p').textContent=error.message;empty.hidden=false;
      detail.textContent='No readings available.';recover.textContent='Retry';
    }
  }
  load();
}
if (typeof document !== 'undefined') mount();
