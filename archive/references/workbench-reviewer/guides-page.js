(async () => {
  const groups = document.getElementById('guide-groups');
  const sections = document.getElementById('guide-sections');
  const article = document.getElementById('guide-content');
  const scroller = document.getElementById('guide-scroll');
  const status = document.getElementById('guide-source');
  let docs;
  try {
    docs = (await loadReviewData('guides-data.json')).documents;
  } catch {
    article.textContent = 'The reference documents could not be loaded. Reload to try again.';
    return;
  }

  const docLinks = new Map();
  const containers = new Map();
  let activeId;
  let outline = [];
  let currentSection;
  let tracking = false;
  let checklist;

  for (const doc of docs) {
    if (!containers.has(doc.group)) {
      const group = document.createElement('details');
      group.open = true;
      const summary = document.createElement('summary');
      const twist = document.createElement('span');
      twist.className = 'guide-twist';
      twist.append(GUI3Icons.create('chevron-right', { slot: 'compact' }));
      const folder = document.createElement('span');
      folder.append(GUI3Icons.create('folder-opened', { slot: 'file' }));
      summary.append(twist, folder, doc.group);
      group.append(summary);
      group.addEventListener('toggle', () => {
        folder.replaceChildren(GUI3Icons.create(group.open ? 'folder-opened' : 'folder', { slot: 'file' }));
      });
      groups.append(group);
      containers.set(doc.group, group);
    }
    const link = document.createElement('a');
    link.href = 'guides.html?doc=' + encodeURIComponent(doc.id);
    link.append(GUI3Icons.create('file', { slot: 'file' }), doc.label);
    containers.get(doc.group).append(link);
    docLinks.set(doc.id, link);
  }

  function updateSection() {
    if (!outline.length) return;
    const threshold = scroller.getBoundingClientRect().top + 24;
    let selected = outline[0];
    for (const item of outline) {
      if (item.link.hidden) continue;
      if (item.heading.getBoundingClientRect().top > threshold) break;
      selected = item;
    }
    if (selected === currentSection) return;
    currentSection?.link.removeAttribute('aria-current');
    selected.link.setAttribute('aria-current', 'location');
    currentSection = selected;
  }

  function createChecklist() {
    const form = document.getElementById('desktop-review-controls').content.firstElementChild.cloneNode(true);
    const query = form.elements.q, area = form.elements.area;
    const clear = form.querySelector('[type="reset"]'), count = form.querySelector('output');
    const empty = document.createElement('p');
    empty.className = 'checklist-empty';
    empty.textContent = 'No rules match these filters.';
    article.querySelector('h1').after(empty);
    const references = article.querySelector('.checklist-references');
    const areas = [...article.querySelectorAll('.checklist-area')].map(el => {
      const title = el.querySelector('h2').textContent;
      area.add(new Option(title, el.dataset.area));
      const rows = [...el.querySelectorAll('details[data-rule]')].map(row => {
        const summary = row.querySelector('summary');
        summary.prepend(GUI3Icons.create('chevron-right', {slot:'compact'}));
        const parts = [summary, ...row.querySelectorAll('dd, .checklist-exception span')];
        const text = [el.dataset.area, title, row.dataset.rule, ...parts.map(part => part.textContent)].join(' ').toLowerCase();
        return {row, text};
      });
      return {el, rows};
    });
    const total = areas.reduce((sum, group) => sum + group.rows.length, 0);
    function filter() {
      const words = query.value.trim().toLowerCase().split(/\s+/).filter(Boolean);
      const active = Boolean(words.length || area.value);
      let shown = 0;
      for (const group of areas) {
        let matches = 0;
        for (const {row, text} of group.rows) {
          const match = (!area.value || area.value === group.el.dataset.area) && words.every(word => text.includes(word));
          row.hidden = !match;
          if (match) matches++;
        }
        group.el.hidden = !matches;
        shown += matches;
      }
      empty.hidden = shown !== 0;
      clear.hidden = !active;
      if (references) references.hidden = active;
      for (const {heading, link} of outline) link.hidden = !!heading.closest('[hidden]');
      count.textContent = active ? shown + ' of ' + total + ' rules' : total + ' rules';
      updateSection();
    }
    function change() {
      const url = new URL(location.href);
      for (const [name, value] of [['q', query.value.trim()], ['area', area.value]]) {
        if (value) url.searchParams.set(name, value); else url.searchParams.delete(name);
      }
      url.hash = '';
      article.querySelector('[data-guide-target]')?.removeAttribute('data-guide-target');
      history.replaceState(null, '', url);
      filter();
      scroller.scrollTop = 0;
    }
    form.addEventListener('submit', event => event.preventDefault());
    query.addEventListener('input', change);
    area.addEventListener('change', change);
    form.addEventListener('reset', event => {
      event.preventDefault();
      query.value = ''; area.value = ''; change(); query.focus();
    });
    scroller.before(form);
    return {form, restore(url) {
      query.value = url.searchParams.get('q') || '';
      area.value = url.searchParams.get('area') || '';
      if (area.selectedIndex < 0) area.value = '';
      filter();
    }};
  }

  function render(focus = false) {
    const url = new URL(window.location.href);
    const doc = docs.find(entry => entry.id === (url.searchParams.get('doc') || 'workbench-standard'));
    if (activeId !== doc?.id) {
      checklist?.form.remove();
      checklist = null;
      article.classList.toggle('desktop-checklist', doc?.id === 'desktop-checklist');
    }
    if (!doc) {
      for (const link of docLinks.values()) link.removeAttribute('aria-current');
      sections.replaceChildren();
      article.textContent = 'This reference document could not be found. Choose a document from the outline.';
      status.textContent = 'Reference';
      document.title = 'Document not found · GUI3 Workbench';
      window.GUI3Workbench?.setContext('Document not found', 'Reference');
      activeId = null;
      outline = [];
      return;
    }
    if (activeId !== doc.id) {
      for (const link of docLinks.values()) link.removeAttribute('aria-current');
      const docLink = docLinks.get(doc.id);
      docLink.setAttribute('aria-current', 'page');
      containers.get(doc.group).open = true;
      // build-guides.py converts release sources to an allowlist of elements, attributes and URLs.
      article.innerHTML = doc.html;
      for (const table of article.querySelectorAll('table')) {
        const wrapper = document.createElement('div');
        wrapper.className = 'guide-table';
        table.before(wrapper);
        wrapper.append(table);
      }
      const first = article.querySelector('h1');
      const headings = [first, ...doc.sections.map(section => document.getElementById(section.id))];
      sections.replaceChildren();
      outline = headings.map((heading, index) => {
        const link = document.createElement('a');
        link.href = docLink.getAttribute('href') + '#' + encodeURIComponent(heading.id);
        link.dataset.level = heading.tagName.slice(1);
        link.textContent = index ? heading.textContent : 'Overview';
        heading.tabIndex = -1;
        sections.append(link);
        return { heading, link };
      });
      currentSection = null;
      status.textContent = doc.source;
      document.title = doc.label + ' · GUI3 Workbench';
      window.GUI3Workbench?.setContext(doc.label, 'Reference');
      activeId = doc.id;
      if (doc.id === 'desktop-checklist') checklist = createChecklist();
    }
    checklist?.restore(url);
    let target = article.querySelector('h1');
    if (url.hash) {
      try {
        const element = document.getElementById(decodeURIComponent(url.hash.slice(1)));
        if (element && article.contains(element)) {
          if (checklist && element.matches('details[data-rule]') && element.closest('[hidden]')) {
            url.searchParams.delete('area'); url.searchParams.delete('q');
            history.replaceState(null, '', url);
            checklist.restore(url);
          }
          if (!element.closest('[hidden]')) target = element;
        }
      } catch { /* An incomplete percent escape leaves the document at its title. */ }
    }
    if (checklist) {
      article.querySelector('[data-guide-target]')?.removeAttribute('data-guide-target');
      if (target.matches('details[data-rule]')) {
        target.open = true;
        target.setAttribute('data-guide-target','');
      }
    }
    if (focus) (target.matches('details[data-rule]') ? target.querySelector('summary') : target).focus({ preventScroll: true });
    if (target.tagName === 'H1') scroller.scrollTop = 0;
    else target.scrollIntoView({ block: 'start', behavior: 'instant' });
    updateSection();
  }

  document.addEventListener('click', event => {
    if (event.defaultPrevented || event.button !== 0 || event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
    const link = event.target.closest('a');
    if (!link || ![groups, article, sections].some(parent => parent.contains(link)) || link.target === '_blank') return;
    const dest = new URL(link.href);
    if (dest.origin !== location.origin || dest.pathname !== location.pathname) return;
    event.preventDefault();
    // The outline moves within the current filtered checklist. A rule title is a direct permalink.
    if (checklist && sections.contains(link)) {
      for (const field of ['q','area']) {
        const value = checklist.form.elements[field].value.trim();
        if (value) dest.searchParams.set(field,value);
      }
    }
    const panel = groups.contains(link) ? 'primary' : sections.contains(link) ? 'auxiliary' : null;
    if (panel && window.GUI3Workbench?.isOverlay(panel)) window.GUI3Workbench.showPanel(panel, false);
    if (dest.href !== location.href) history.pushState(null, '', dest);
    render(true);
  });
  scroller.addEventListener('scroll', () => {
    if (tracking) return;
    tracking = true;
    requestAnimationFrame(() => { tracking = false; updateSection(); });
  }, { passive: true });
  window.addEventListener('popstate', () => render());
  render();
})();
