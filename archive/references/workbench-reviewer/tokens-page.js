(() => {
  'use strict';

  const $ = id => document.getElementById(id);
  const root = $('token-root');
  const query = $('token-query');
  const group = $('token-group');
  const list = $('token-list');
  const detail = $('token-detail');
  const workbench = () => window.GUI3Workbench;
  const overlay = name => workbench()?.isOverlay(name) ?? matchMedia('(max-width: 760px)').matches;
  const icon = (name,slot = 'command') => window.GUI3Icons.create(name,{ slot });
  const groupIcons = { shell:'layout', layout:'dimensions', density:'layout-density-compact', icon:'symbol-misc',
    type:'text-size', motion:'watch', layer:'layers', palette:'symbol-color' };
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const forced = matchMedia('(forced-colors: active)');
  const groupNames = {
    shell: 'Shell', layout: 'Layout', density: 'Density', icon: 'Icons',
    type: 'Typography', motion: 'Motion', layer: 'Layers', palette: 'Palette',
  };
  const typeNames = { dimension: 'Dimension', fontFamily: 'Font family', duration: 'Duration', number: 'Number', shadow: 'Shadow', color: 'Color' };
  const sourceNames = {
    'codeoss-1.140.0': 'Code-OSS 1.140.0',
    'gui3-icon-atlas-6.5.0': 'GUI3 App Icon Atlas 6.5.0',
    'gui3-compact-react-table-2.6.0': 'GUI3 Compact React Table 2.6.0',
    'gui3-workbench-0.1.0': 'GUI3 Workbench 0.1.0',
  };
  const modeNames = {
    dark: GUI3Theme.labels.dark, hcDark: GUI3Theme.labels['hc-dark'], hcLight: GUI3Theme.labels['hc-light'],
    comfortable: 'Comfortable', touch: 'Touch', chromeCompact: 'Compact Activity Bar',
    tabsCompact: 'Compact editor tabs', reducedMotion: 'Reduced motion',
  };
  let data, selected, visible = [], selectedGroup = '';
  let values = new Map();
  let pendingCopy;
  const element = (tag, text, className) => {
    const el = document.createElement(tag);
    if (text !== undefined) el.textContent = text;
    if (className) el.className = className;
    return el;
  };
  const displayGroup = name => groupNames[name] || name;
  function stored(key, fallback) {
    try { return sessionStorage.getItem('gui3.review.' + key) || fallback; } catch { return fallback; }
  }
  function save(key, value) {
    try { sessionStorage.setItem('gui3.review.' + key, value); } catch { /* Storage can be disabled. */ }
  }
  function initSelect(id, key, fallback) {
    const control = $(id);
    const value = stored(key, fallback);
    control.value = Array.from(control.options).some(opt => opt.value === value) ? value : fallback;
  }
  GUI3Theme.bind($('token-theme'));
  initSelect('token-density', 'density', 'compact');
  $('compact-chrome').checked = stored('rail','regular') === 'compact';
  $('compact-tabs').checked = stored('tabs','regular') === 'compact';

  function profile() {
    const density = $('token-density').value;
    const rail = $('compact-chrome').checked ? 'compact' : 'regular';
    const tabs = $('compact-tabs').checked ? 'compact' : 'regular';
    Object.assign(root.dataset, { gui3Density: density, gui3Chrome: rail, gui3Tabs: tabs });
    $('token-status-mode').textContent = GUI3Theme.label + ' · ' + $('token-density').selectedOptions[0].text;
    for (const [key,val] of Object.entries({ density, rail, tabs })) save(key,val);
    if (!data) return;
    const style = getComputedStyle(root);
    values = new Map(data.tokens.map(t => [t.name, style.getPropertyValue(t.css).trim()]));
    filterList(false);
  }
  function getTokenFromUrl() {
    const param = new URL(location.href).searchParams.get('token');
    return param && data.tokens.find(t => t.name === param || t.css === param);
  }
  function updateUrl() {
    if (!selected) return;
    const url = new URL(location.href);
    url.searchParams.set('token', selected.name);
    history.replaceState(history.state, '', url);
  }
  function select(token, { open = false, scroll = false, focus = false, write = true } = {}) {
    if (!token) return;
    const old = selected;
    selected = token;
    if (old) $('option-' + old.name)?.setAttribute('aria-selected','false');
    const row = $('option-' + token.name);
    if (row) {
      row.setAttribute('aria-selected','true');
      list.setAttribute('aria-activedescendant', row.id);
      if (scroll) row.scrollIntoView({ block: 'nearest' });
    }
    if (open) workbench()?.showPanel('auxiliary',true);
    workbench()?.setContext(token.name, displayGroup(token.group));
    showDetails();
    if (open && focus) $('token-inspector').focus({ preventScroll: true });
    if (write) updateUrl();
  }
  function filterList(write) {
    if (!data) return;
    const words = query.value.trim().toLowerCase().split(/\s+/).filter(Boolean);
    visible = data.tokens.filter(token => {
      if (selectedGroup && token.group !== selectedGroup) return false;
      const haystack = [token.name, token.css, token.group, displayGroup(token.group), token.description,
        token.type, token.source, token.atlasPath, token.atlasFixture?.id, token.atlasFixture?.file, token.previousAtlasPath, token.fallback, values.get(token.name), ...token.host].join(' ').toLowerCase();
      return words.every(word => haystack.includes(word));
    });
    const fragment = document.createDocumentFragment();
    for (const token of visible) {
      const row = element('div', undefined, 'token-option');
      row.id = 'option-' + token.name;
      row.setAttribute('role','option');
      row.setAttribute('aria-selected','false');
      row.dataset.token = token.name;
      const label = element('code', token.name);
      label.title = token.css;
      const cell = element('div', undefined, 'option-value');
      const cssValue = values.get(token.name) || token.fallback;
      if (token.type === 'color') {
        const swatch = element('span', undefined, 'token-swatch');
        swatch.style.background = cssValue;
        swatch.setAttribute('aria-hidden','true');
        cell.append(swatch);
      }
      const value = element('code', cssValue);
      value.title = cssValue;
      cell.append(value);
      row.append(label,element('span',typeNames[token.type] || token.type,'token-type-cell'),cell);
      fragment.append(row);
    }
    const oldScroll = list.scrollTop;
    list.replaceChildren(fragment);
    list.scrollTop = oldScroll;
    const total = data.tokens.length;
    $('token-count').textContent = visible.length === total ? total + ' tokens' : visible.length + ' of ' + total;
    $('token-empty').hidden = visible.length !== 0;
    if (!visible.length) {
      selected = undefined;
      list.removeAttribute('aria-activedescendant');
      workbench()?.setContext('No matching tokens', displayGroup(selectedGroup) || 'All tokens');
      detail.replaceChildren(element('p','Choose a matching token to inspect its value.'));
      return;
    }
    const chosen = visible.find(t => t.name === selected?.name) || visible[0];
    select(chosen, { write });
  }
  function filterChanged() {
    list.scrollTop = 0;
    filterList(true);
    if (selected) $('option-' + selected.name)?.scrollIntoView({ block: 'nearest' });
  }
  function showGroup(value, moveFocus = false) {
    selectedGroup = value;
    for (const btn of group.querySelectorAll('button')) {
      const active = btn.dataset.group === value;
      btn.setAttribute('aria-pressed',String(active));
      btn.tabIndex = active ? 0 : -1;
    }
    filterChanged();
    if (overlay('primary')) {
      workbench()?.showPanel('primary',false);
      if (moveFocus) list.focus({preventScroll:true});
    }
  }
  function buildGroups() {
    const counts = new Map();
    for (const token of data.tokens) counts.set(token.group,(counts.get(token.group) || 0) + 1);
    const groups = ['', ...[...counts.keys()].sort((a,b) => displayGroup(a).localeCompare(displayGroup(b)))];
    for (const name of groups) {
      const button = element('button');
      button.type = 'button'; button.dataset.group = name;
      button.setAttribute('aria-pressed',String(name === selectedGroup)); button.tabIndex = name === selectedGroup ? 0 : -1;
      const label = name ? displayGroup(name) : 'All tokens';
      const count = name ? counts.get(name) : data.tokens.length;
      button.setAttribute('aria-label',label + ', ' + count + ' tokens');
      button.append(icon(groupIcons[name] || 'tokens'),element('span',label),element('span',String(count),'token-group-count'));
      button.addEventListener('click',() => showGroup(name,true));
      group.append(button);
    }
  }
  group.addEventListener('keydown', event => {
    const buttons = [...group.querySelectorAll('button')];
    const i = buttons.indexOf(event.target);
    if (i < 0) return;
    const next = { ArrowUp:i-1, ArrowDown:i+1, Home:0, End:buttons.length-1 }[event.key];
    if (next === undefined) return;
    event.preventDefault();
    // Arrow navigation moves focus; Enter or Space applies the group.
    buttons[Math.max(0,Math.min(buttons.length-1,next))].focus();
  });
  function activeModes() {
    return new Set([
      { dark:'dark', 'hc-dark':'hcDark', 'hc-light':'hcLight' }[root.dataset.gui3Theme],
      root.dataset.gui3Density,
      root.dataset.gui3Chrome === 'compact' ? 'chromeCompact' : undefined,
      root.dataset.gui3Tabs === 'compact' ? 'tabsCompact' : undefined,
      reduced.matches ? 'reducedMotion' : undefined,
    ].filter(Boolean));
  }
  function sample(token, value) {
    const box = element('figure', undefined, 'sample-block');
    box.setAttribute('aria-label','Value sample');
    if (token.name.startsWith('syntax-')) {
      const code = element('code');
      for (const [text, role] of [['// Capture setup', 'comment'], ['\n', ''], ['const', 'keyword'], [' channel = ', ''], ['"A"', 'string'], [';', '']]) {
        const part = element('span',text);
        if (role) part.style.color = 'var(--gui3-syntax-' + role + '-fg)';
        code.append(part);
      }
      const pre = element('pre',undefined,'syntax-sample');
      pre.append(code);
      box.append(pre);
      return box;
    }
    if (token.name === 'font-icon') {
      // N02 assigns U+F6D0 to the register database in both SVG and font outputs.
      const drawing = element('span', String.fromCodePoint(0xF6D0), 'sample-atlas-glyph');
      drawing.setAttribute('aria-hidden','true');
      const caption = element('figcaption');
      const link = element('a','Register database · U+F6D0');
      link.href = 'icons.html?collection=chip&glyph=register-database';
      caption.append(link);
      box.append(drawing,caption);
      return box;
    }
    let interior;
    switch (token.type) {
      case 'dimension':
        interior = element('div', undefined, 'sample-dimension');
        interior.style.width = value;
        interior.title = 'Actual CSS length: ' + value;
        break;
      case 'color':
        interior = element('div', undefined, 'sample-color');
        interior.style.background = value;
        break;
      case 'fontFamily':
        interior = element('div', 'Channel 07 · CLK_EN · 0123456789', 'sample-font');
        interior.style.fontFamily = value;
        break;
      case 'shadow':
        interior = element('div', 'Overlay surface', 'sample-shadow');
        interior.style.boxShadow = value;
        break;
      default: return undefined;
    }
    box.append(interior);
    return box;
  }
  function fact(dl, label, value) {
    const dd = element('dd');
    dd.append(value);
    dl.append(element('dt',label),dd);
  }
  function showDetails() {
    const token = selected;
    if (!token) return;
    clearTimeout(pendingCopy);
    const fragment = document.createDocumentFragment();
    const identity = element('p', undefined, 'detail-identity');
    identity.append(icon(groupIcons[token.group] || 'tokens'),document.createTextNode(displayGroup(token.group) + ' / ' + (typeNames[token.type] || token.type)));
    const title = element('h3');
    title.append(element('code', token.css));
    fragment.append(identity, title, element('p',token.description,'detail-description'));
    const value = values.get(token.name) || token.fallback;
    const specimen = sample(token, value);
    if (specimen) fragment.append(specimen);
    const line = element('div', undefined, 'resolved-line');
    const resolved = element('div');
    resolved.append(element('h4','Resolved value'), element('output', value));
    const copy = element('button');
    const copyLabel = element('span','Copy CSS');
    copy.append(icon('copy'),copyLabel);
    copy.type = 'button';
    copy.title = 'Copy var(' + token.css + ')';
    copy.addEventListener('click', async () => {
      const text = 'var(' + token.css + ')';
      try {
        if (!navigator.clipboard?.writeText) throw new Error('Clipboard unavailable');
        await navigator.clipboard.writeText(text);
        copyLabel.textContent = 'Copied';
        pendingCopy = setTimeout(() => { copyLabel.textContent = 'Copy CSS'; },1600);
      } catch {
        const field = element('input');
        field.readOnly = true; field.value = text;
        field.setAttribute('aria-label','CSS reference to copy');
        copy.replaceWith(field); field.focus(); field.select();
      }
    });
    line.append(resolved,copy); fragment.append(line);
    const dl = element('dl',undefined,'token-facts');
    const current = activeModes();
    const chosenModeEntry = Object.entries(token.modes).find(([name]) => current.has(name));
    const fallback = chosenModeEntry ? chosenModeEntry[1] : token.fallback;
    fact(dl,'Profile fallback',element('code',fallback));
    const themeId = root.dataset.gui3Theme;
    const origin = token.profileSources?.[themeId];
    const theme = data.themeProfiles?.[themeId];
    if (theme && origin) {
      const source = element('a', theme.label);
      source.href = theme.source;
      source.target = '_blank';
      source.rel = 'noopener noreferrer';
      fact(dl,'Theme source',source);
      if (theme.licenseFile) {
        const notice = element('a',theme.license + ' · ' + theme.attribution);
        notice.href = theme.licenseFile.split('/').pop();
        fact(dl,'Theme license',notice);
      }
      fact(dl,'Upstream role',element('code',origin.sourceKey));
      if (origin.upstreamValue) fact(dl,'Source color',element('code',origin.upstreamValue));
      if (origin.note) fact(dl,'Mapping',origin.note);
    }
    if (token.host.length) {
      const hostList = element('div');
      const style = getComputedStyle(root);
      token.host.forEach(host => {
        const raw = style.getPropertyValue(host).trim();
        const item = element('span',undefined,'host-alias');
        item.append(element('code',host), document.createTextNode(raw ? ' = ' + raw : ' · unset'));
        hostList.append(item);
      });
      fact(dl,'Host aliases in order',hostList);
    } else fact(dl,'Host aliases','None');
    if (forced.matches && token.forcedColor) fact(dl,'System override',element('code',token.forcedColor));
    const source = data.sources[token.source];
    if (typeof source === 'string' && source.startsWith('https://')) {
      const link = element('a',sourceNames[token.source] || token.source);
      link.href = source; link.target = '_blank'; link.rel = 'noopener noreferrer';
      fact(dl,'Source',link);
    } else fact(dl,'Source',sourceNames[token.source] || token.source);
    if (token.atlasPath) fact(dl,'Atlas token path',element('code',token.atlasPath));
    if (token.atlasFixture) {
      const {file,id,field,excerpt} = token.atlasFixture;
      fact(dl,'Atlas fixture',element('code',file + ' · ' + id));
      fact(dl,field,excerpt);
    }
    if (token.previousAtlasPath) fact(dl,'Previous atlas path',element('code',token.previousAtlasPath));
    fragment.append(dl);
    const modes = Object.entries(token.modes);
    if (modes.length) {
      fragment.append(element('h4','Profile values'));
      const table = element('table',undefined,'profile-table');
      table.setAttribute('aria-label','Fallback values by profile');
      const tbody = element('tbody');
      const base = token.group === 'palette' ? GUI3Theme.labels.light : token.group === 'density' ? 'Compact' : 'Default';
      for (const [key, text, val, isCurrent] of [
        ['default',base,token.fallback,!chosenModeEntry],
        ...modes.map(([key,val]) => [key,modeNames[key] || key,val,current.has(key)]),
      ]) {
        const tr = element('tr');
        const th = element('th',text + (isCurrent ? ' · current' : ''));
        th.scope='row';
        if (isCurrent) tr.className='profile-current';
        if (data.modeProvenance[key]) th.title = data.modeProvenance[key];
        const td = element('td'); td.append(element('code',val));
        tr.append(th,td); tbody.append(tr);
      }
      table.append(tbody); fragment.append(table);
    }
    detail.replaceChildren(fragment);
    detail.scrollTop = 0;
  }

  list.addEventListener('click', event => {
    const row = event.target.closest('[data-token]');
    if (row) {
      select(visible.find(t => t.name === row.dataset.token), { open: true, focus: overlay('auxiliary') });
      if (!overlay('auxiliary')) list.focus({ preventScroll: true });
    }
  });
  list.addEventListener('keydown', event => {
    if (!visible.length) return;
    const index = visible.indexOf(selected);
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault(); select(selected, { open: true, focus: true }); return;
    }
    const destination = { ArrowUp:index-1, ArrowDown:index+1, Home:0, End:visible.length-1 }[event.key];
    if (destination === undefined) return;
    event.preventDefault();
    select(visible[Math.max(0,Math.min(visible.length-1,destination))], { scroll: true });
  });
  query.addEventListener('input', filterChanged);
  query.addEventListener('keydown', event => {
    if (event.key === 'ArrowDown' && visible.length) { event.preventDefault(); list.focus(); }
    if (event.key === 'Escape') { event.preventDefault(); query.value=''; filterChanged(); }
  });
  $('reset-query').addEventListener('click',() => { query.value=''; showGroup(''); query.focus(); });
  for (const id of ['token-density','compact-chrome','compact-tabs']) $(id).addEventListener('change',profile);
  window.addEventListener('gui3:theme',profile);
  reduced.addEventListener('change',profile);
  forced.addEventListener('change',profile);
  document.addEventListener('keydown', event => {
    if (event.key === '/' && !event.altKey && !event.ctrlKey && !event.metaKey && !event.target.closest('input,textarea,select,[contenteditable="true"]')) {
      event.preventDefault();
      for (const panel of ['primary','auxiliary']) if (overlay(panel)) workbench()?.showPanel(panel,false);
      query.focus(); query.select();
    }
  });
  window.addEventListener('pageshow', event => {
    if (event.persisted) {
      initSelect('token-density','density','compact');
      $('compact-chrome').checked = stored('rail','regular') === 'compact';
      $('compact-tabs').checked = stored('tabs','regular') === 'compact';
      profile();
    }
  });
  window.GUI3Icons?.mount(document.body);
  profile();
  async function loadRegistry() {
    try {
      data = await loadReviewData('registry.json');
      if (!Array.isArray(data.tokens) || !data.tokens.length) throw new Error('Invalid registry');
      buildGroups();
      $('token-status-label').textContent = data.package + ' · v' + data.version;
      const linked = getTokenFromUrl();
      selected = linked || data.tokens.find(t => t.name === 'activity-icon-size') || data.tokens[0];
      profile();
      if (linked) select(linked, { scroll:true, open:true, write:false });
    } catch {
      $('token-count').textContent='Unavailable';
      detail.replaceChildren(element('p','The token registry could not be loaded.'));
      const retry=element('button','Retry'); retry.type='button';
      retry.addEventListener('click',() => location.reload());
      $('token-empty').hidden=false;
      $('token-empty').replaceChildren(element('strong','Registry unavailable'), retry);
    }
  }
  loadRegistry();
})();
