(async function () {
  'use strict';
  const el = id => document.getElementById(id);
  const node = (tag, text, className) => {
    const element = document.createElement(tag);
    if (text != null) element.textContent = text;
    if (className) element.className = className;
    return element;
  };
  const url = new URL(location.href);
  const chip = url.searchParams.get('collection') === 'chip';
  const title = chip ? 'Chip engineering' : 'Icon Atlas';
  document.body.dataset.atlasCollection = chip ? 'chip' : 'all';
  document.title = title + ' · GUI3 Workbench';
  el('atlas-title').textContent = title;
  el(chip ? 'atlas-chip-link' : 'atlas-all-link').setAttribute('aria-current', 'page');
  const facetsTitle = chip ? 'Engineering teams' : 'Categories';
  const allGroups = chip ? 'All teams' : 'All categories';
  el('atlas-section-title').textContent = facetsTitle;
  const input = el('atlas-query-input');
  const resultBox = el('atlas-results');
  const pageSize = 64;
  let catalog;
  let glyphs;
  try {
    const data = await loadReviewData('atlas-catalog.json');
    catalog = new Map(data.glyphs.map(glyph => [glyph.n, glyph]));
    glyphs = chip ? data.glyphs.filter(g => g.team) : data.glyphs;
    const count = data.glyphs.length - data.glyphs.filter(g => !g.p).length;
    el('atlas-summary').textContent = chip ? glyphs.length + ' icons · ' + new Set(glyphs.map(glyph => glyph.team)).size + ' teams · Artwork ' + data.version
      : data.glyphs.length.toLocaleString('en-US') + ' entries · ' + count.toLocaleString('en-US') + ' drawings · Artwork ' + data.version;
  } catch (error) {
    el('atlas-range').textContent = 'Catalog unavailable';
    el('atlas-empty').hidden = false;
    el('atlas-empty').replaceChildren(node('strong','The catalog could not be loaded.'),node('p',String(error.message || error)));
    return;
  }

  const groupOf = glyph => chip ? glyph.team : glyph.g;
  const choice = new URLSearchParams(location.search).get('glyph');
  let selected = glyphs.find(g => g.n === choice) || glyphs[0];
  let group = url.searchParams.get('group') || '';
  input.value = url.searchParams.get('q') || '';
  let page = 0;
  let filtered = glyphs;
  let listView = (url.searchParams.get('view') || (chip ? 'list' : 'gallery')) === 'list';
  const groupCounts = new Map();
  const searchIndex = new Map();
  for (const g of glyphs) {
    const key = groupOf(g);
    groupCounts.set(key, (groupCounts.get(key) || 0) + 1);
    searchIndex.set(g.id, [g.n, g.d, g.g, g.f, g.h, g.h.replace('0x','U+'), ...g.a, g.t, g.team, g.l, g.tier].join(' ').toLowerCase());
  }

  function drawing(glyph, slot) {
    if (!glyph.p) {
      const blank = node('span', null, 'atlas-no-ink');
      blank.dataset.artSlot = slot;
      blank.setAttribute('aria-hidden','true');
      return blank;
    }
    const ns = 'http://www.w3.org/2000/svg';
    const svg = document.createElementNS(ns, 'svg');
    svg.classList.add('atlas-glyph');
    svg.dataset.artSlot = slot;
    svg.setAttribute('focusable', 'false');
    svg.setAttribute('viewBox','0 0 1200 1200');
    svg.setAttribute('aria-hidden','true');
    const path = document.createElementNS(ns, 'path');
    path.setAttribute('d',glyph.p);
    path.setAttribute('fill','currentColor');
    svg.append(path);
    return svg;
  }

  // Use real destination, resource, status and compact artwork in the appropriate slot.
  const placementGuide = node('section', null, 'atlas-placement');
  placementGuide.setAttribute('aria-label', 'Workbench placements');
  placementGuide.append(node('h3', 'Workbench placements'));
  const placementSizes = new Map();
  const observePlacement = new ResizeObserver(entries => {
    for (const {target} of entries) {
      const {mark, output, passive} = placementSizes.get(target);
      const box = target.getBoundingClientRect();
      const size = Math.round(mark.getBoundingClientRect().width);
      if (size && box.width) {
        output.textContent = size + ' px glyph · ' + (passive ? Math.round(box.height) + ' px bar'
          : Math.round(box.width) + ' × ' + Math.round(box.height) + ' px target');
      }
    }
  });
  for (const [slot, name, slug] of [
    ['rail', 'Activity Bar', chip ? 'register-database' : 'cloud-download'],
    ['normal', 'Resource row', chip ? 'systemrdl-spec' : 'file-code'],
    ['status', 'Ready status', 'pass'],
    ['compact', 'Tab close', 'close-compact']
  ]) {
    const glyph = catalog.get(slug);
    const sample = node('div', null, 'atlas-placement-row');
    const caption = node('div', null, 'atlas-placement-caption');
    const link = node('a', slug);
    const itemUrl = new URL('icons.html', location.href);
    if (chip && glyph.team) itemUrl.searchParams.set('collection', 'chip');
    itemUrl.searchParams.set('glyph', slug);
    link.href = itemUrl.href;
    link.setAttribute('aria-label','Inspect ' + name + ' artwork, ' + slug);
    const passive = slot === 'status';
    const surface = node(passive ? 'span' : 'a', null, 'atlas-slot-surface');
    surface.dataset.slot = slot;
    if (!passive) {
      surface.href = link.href;
      surface.setAttribute('aria-label', link.getAttribute('aria-label'));
      // The label link below is an equivalent keyboard destination.
      surface.tabIndex = -1;
    }
    const mark = drawing(glyph, slot);
    surface.append(mark);
    if (slot === 'normal') surface.append(node('span', chip ? 'CSR.rdl' : 'view.ts'));
    if (passive) surface.append(node('span', 'Ready'));
    const metrics = node('small', '');
    caption.append(node('strong', name), link, metrics);
    sample.append(surface, caption);
    placementGuide.append(sample);
    placementSizes.set(surface, {mark, output:metrics, passive});
    observePlacement.observe(surface);
  }

  function setSelection(glyph) {
    selected = glyph;
    const fragment = glyph ? '#' + new URLSearchParams({
      container: 'ecosystem.all-glyphs', glyph: glyph.n
    }) : '';
    for (const link of document.querySelectorAll('.atlas-launch, .atlas-workbench-source-link')) {
      link.setAttribute('href', 'atlas-workbench.html' + fragment);
    }
    for (const option of resultBox.children) {
      const active = glyph && Number(option.dataset.id) === glyph.id;
      option.setAttribute('aria-selected', String(Boolean(active)));
      option.tabIndex = active ? 0 : -1;
    }
    const detail = el('atlas-detail');
    detail.replaceChildren();
    el('atlas-open-detail').disabled = !glyph;
    el('atlas-status-context').textContent = glyph ? 'IconId ' + glyph.id + ' · ' + glyph.n : title;
    window.GUI3Workbench?.setContext?.(glyph?.n || title, group || undefined);
    const nextUrl = new URL(location.href);
    for (const [key,value] of [['glyph',glyph?.n],['q',input.value],['group',group],['view',listView ? 'list' : (chip ? 'gallery' : '')]]) {
      if (value) nextUrl.searchParams.set(key,value);
      else nextUrl.searchParams.delete(key);
    }
    if (location.href !== nextUrl.href) {
      try {history.replaceState(history.state,'',nextUrl.href);} catch { /* Some local-file viewers keep their original URL. */ }
    }
    if (!glyph) {
      detail.append(node('p','Select a glyph to inspect its artwork and source.'));
      return;
    }
    const art = node('div', null, 'atlas-art-board');
    if (glyph.p) {
      const original = node('div', null, 'atlas-art-sample');
      original.append(drawing(glyph, 'normal'), node('small', 'Actual size'));
      const enlarged = node('div', null, 'atlas-art-sample');
      enlarged.append(drawing(glyph, 'detail'), node('small', '3× detail'));
      art.append(original, enlarged);
    } else {
      art.append(node('span','Intentionally empty glyph'));
    }
    detail.append(node('h2',glyph.n), node('p',glyph.d), art, placementGuide);
    if (!glyph.p) detail.append(node('p','The blank registry entry has no drawing. Its numeric ID and CSS selector remain available.'));
    const meta = node('dl', null, 'atlas-meta');
    const rows = [['IconId',String(glyph.id)],['Code point',glyph.h.replace('0x','U+')],['Family',glyph.f],['Category',glyph.g]];
    if (glyph.team) rows.push(['Team',glyph.team]);
    rows.push(['Optical ink',(glyph.k * 100).toFixed(1) + '%'], ['License',glyph.l]);
    rows.push(['Distribution',glyph.tier === 'internal-marvell' ? 'Internal Marvell · authorized workbench surfaces' : 'Commercial subset · governed by the listed license']);
    for (const [name,value] of rows) meta.append(node('dt',name),node('dd',value));
    const aliases = glyph.a.filter(a => a !== glyph.n);
    if (aliases.length) meta.append(node('dt','Aliases'),node('dd',aliases.join(', ')));
    if (glyph.r && /^https:\/\//i.test(glyph.r)) {
      const link = node('a',new URL(glyph.r).hostname.replace(/^www\./,''));
      link.href = glyph.r;
      link.rel = 'noopener noreferrer';
      link.target = '_blank';
      const value = node('dd');
      value.append(link);
      meta.append(node('dt','Reference'),value);
    }
    detail.append(meta);
    const css = '.codicon.codicon-' + glyph.n;
    const actions = node('div',null,'atlas-detail-actions');
    const code = node('input',null,'atlas-code');
    code.readOnly = true;
    code.value = css;
    code.setAttribute('aria-label','Atlas CSS selector');
    const buttons = node('div',null,'atlas-copy');
    const feedback = node('span');
    feedback.setAttribute('role','status');
    const manual = node('input'); manual.readOnly = true; manual.hidden = true;
    manual.setAttribute('aria-label','Select and copy the requested value');
    for (const [label,value] of [['ID',String(glyph.id)],['CSS',css]]) {
      const copy = node('button','Copy ' + label); copy.type = 'button';
      copy.addEventListener('click', async () => {
        try {
          await navigator.clipboard.writeText(value);
          manual.hidden = true;
          feedback.textContent = label + ' copied.';
        } catch {
          manual.hidden = false; manual.value = value; manual.focus(); manual.select();
          feedback.textContent = 'Use your system copy command.';
        }
      });
      buttons.append(copy);
    }
    actions.append(code,buttons,manual,feedback); detail.append(actions);
  }

  function revealInspector() {
    window.GUI3Workbench?.showPanel?.('auxiliary', true);
    el('atlas-glyph-detail-pane').focus({preventScroll:true});
  }

  function renderPage() {
    const pages = Math.ceil(filtered.length / pageSize);
    page = Math.min(Math.max(page,0), Math.max(0,pages-1));
    const start = page * pageSize;
    const slice = filtered.slice(start,start+pageSize);
    const fragment = document.createDocumentFragment();
    resultBox.className = listView ? 'atlas-result-list' : 'atlas-gallery';
    for (const glyph of slice) {
      const item = node('button');
      item.type = 'button'; item.dataset.id = glyph.id; item.setAttribute('role','option');
      item.setAttribute('aria-label',glyph.n + ', ' + glyph.d + ', ID ' + glyph.id);
      item.setAttribute('aria-setsize',filtered.length);
      item.setAttribute('aria-posinset',start + fragment.childElementCount + 1);
      item.title = glyph.n + ' · ' + glyph.d;
      item.append(drawing(glyph,'normal'),node('span',glyph.n,'atlas-slug'));
      if (listView) item.append(node('small',glyph.id));
      item.addEventListener('click',() => {
        setSelection(glyph);
        if (window.GUI3Workbench?.isOverlay?.('auxiliary')) revealInspector();
      });
      fragment.append(item);
    }
    resultBox.replaceChildren(fragment);
    el('atlas-active-group').textContent = group || allGroups;
    el('atlas-range').textContent = filtered.length ? (start+1) + '–' + (start+slice.length) + ' of ' + filtered.length.toLocaleString('en-US') : '0 results';
    el('atlas-page').textContent = pages ? 'Page ' + (page+1) + ' / ' + pages : 'No pages';
    el('atlas-prev').disabled = page === 0;
    el('atlas-next').disabled = page + 1 >= pages;
    el('atlas-empty').hidden = Boolean(slice.length);
    el('atlas-scroll').scrollTop = 0;
    setSelection(slice.includes(selected) ? selected : slice[0] || null);
  }

  function updateFilters(keepInitial=false) {
    const search = input.value.trim().toLowerCase().replace(/^\.?codicon(?:\.codicon-|-)/,'');
    const numeric = search.match(/^(?:id\s*[:#]?\s*|#)?(\d+)$/);
    const terms = search.split(/\s+/).filter(Boolean);
    filtered = glyphs.filter(g => (!group || groupOf(g) === group) && (numeric ? g.id===Number(numeric[1]) : terms.every(term => searchIndex.get(g.id).includes(term))));
    page = keepInitial && selected ? Math.max(0,Math.floor(filtered.indexOf(selected)/pageSize)) : 0;
    for (const button of el('atlas-groups').children) button.setAttribute('aria-pressed',String(button.dataset.group === group));
    renderPage();
  }

  const groups = [...groupCounts];
  if (!chip) groups.sort(([a],[b]) => a.localeCompare(b, 'en'));
  for (const [name,count] of [['',glyphs.length],...groups]) {
    const b = node('button'); b.type = 'button'; b.dataset.group = name;
    b.append(node('span', name || allGroups), node('small',count.toLocaleString('en-US')));
    b.title = name || allGroups;
    b.addEventListener('click',() => {group=name;updateFilters();if (window.GUI3Workbench?.isOverlay?.('primary')) window.GUI3Workbench?.showPanel?.('primary',false);});
    el('atlas-groups').append(b);
  }
  el('atlas-prev').addEventListener('click',() => {page--;renderPage();});
  el('atlas-next').addEventListener('click',() => {page++;renderPage();});
  for (const [id,mode] of [['atlas-grid',false],['atlas-list',true]]) {
    el(id).addEventListener('click',() => {
      listView=mode;
      el('atlas-grid').setAttribute('aria-pressed',String(!mode));
      el('atlas-list').setAttribute('aria-pressed',String(mode));
      renderPage();
    });
  }
  input.addEventListener('input',() => updateFilters());
  el('atlas-reset').addEventListener('click',() => {input.value='';group='';updateFilters();input.focus();});
  el('atlas-open-detail').addEventListener('click',revealInspector);
  resultBox.addEventListener('keydown',e => {
    if (e.isComposing || e.keyCode === 229 || !selected) return;
    if (e.key === 'Enter') { e.preventDefault();revealInspector();return; }
    const columns = listView ? 1 : getComputedStyle(resultBox).gridTemplateColumns.split(' ').length;
    const current = filtered.indexOf(selected);
    const target = {ArrowRight:current+1, ArrowLeft:current-1, ArrowUp:current-columns, ArrowDown:current+columns, Home:0, End:filtered.length-1}[e.key];
    if (target === undefined) return;
    e.preventDefault();
    const next = Math.min(Math.max(0,target),filtered.length-1);
    const newPage = Math.floor(next/pageSize);
    selected = filtered[next];
    if (newPage !== page) {page=newPage;renderPage();} else setSelection(selected);
    resultBox.querySelector('[aria-selected=true]').focus();
  });
  document.addEventListener('keydown',e => {
    if (e.key === '/' && !e.ctrlKey && !e.metaKey && !e.altKey && !e.isComposing && !e.target.closest('input, select, textarea, [contenteditable=true]')) {
      e.preventDefault();input.focus();
    }
  });
  if (!groupCounts.has(group)) group='';
  el('atlas-grid').setAttribute('aria-pressed', String(!listView));
  el('atlas-list').setAttribute('aria-pressed', String(listView));
  updateFilters(true);
})();
