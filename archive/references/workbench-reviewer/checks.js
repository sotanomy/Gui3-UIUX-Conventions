(() => {
  'use strict';
  const byId = id => document.getElementById(id);
  const densities = ['compact','comfortable','touch'];
  const shellModes = [['regular','regular'],['compact','regular'],['regular','compact'],['compact','compact']];
  const table = byId('matrix'), command = byId('run');
  let contract, themes, profiles = [], selected = 0;

  function statusIcon(passes, slot) {
    const icon = GUI3Icons.create(passes ? 'pass' : 'error', {slot});
    icon.classList.add('result-icon');
    return icon;
  }
  function renderInspector() {
    const profile = profiles[selected];
    if (!profile) return;
    byId('current-profile').textContent = themes[profile.theme] + ' · ' + profile.density;
    byId('profile-shell').textContent = 'Rail: ' + profile.rail + ' · Tabs: ' + profile.tabs;
    const passed = profile.matches === profile.values.length;
    const outcome = byId('profile-count');
    outcome.dataset.state = passed ? 'pass' : 'fail';
    outcome.className = 'inspection-result';
    outcome.replaceChildren(statusIcon(passed,'status'), passed ? 'All ' + profile.matches + ' match' : (profile.values.length - profile.matches) + ' failed');
    const fragment = document.createDocumentFragment();
    for (const {name, expected, actual} of profile.values) {
      const row = document.createElement('tr');
      const key = document.createElement('a');
      key.href = 'tokens.html?token=' + encodeURIComponent(name);
      key.textContent = name;
      row.insertCell().append(key);
      row.insertCell().textContent = expected;
      row.insertCell().textContent = actual || 'Missing';
      if (actual !== expected) row.dataset.state = 'fail';
      fragment.append(row);
    }
    byId('inspection-values').replaceChildren(fragment);
  }
  function select(index, focus) {
    if (!profiles[index]) return;
    selected = index;
    for (const button of table.querySelectorAll('.check-result')) {
      const active = Number(button.dataset.profile) === index;
      button.setAttribute('aria-pressed', String(active));
      button.tabIndex = active ? 0 : -1;
      if (active && focus) button.focus();
    }
    renderInspector();
    const p = profiles[index];
    window.GUI3Workbench?.setContext(themes[p.theme] + ' · ' + p.density,'Geometry');
  }
  function run() {
    const readings = [];
    const container = document.createElement('div');
    container.className = 'check-probes';
    container.setAttribute('aria-hidden','true');
    for (const theme of Object.keys(themes)) {
      for (const density of densities) {
        for (const [rail,tabs] of shellModes) {
          const probe = document.createElement('div');
          probe.className = 'gui3-root';
          Object.assign(probe.dataset, {gui3Theme:theme, gui3Density:density, gui3Chrome:rail, gui3Tabs:tabs});
          container.append(probe);
          readings.push({theme,density,rail,tabs,probe});
        }
      }
    }
    const metrics = Object.entries(contract.metrics);
    document.body.append(container);
    try {
      profiles = readings.map(({theme,density,rail,tabs,probe}) => {
        const style = getComputedStyle(probe);
        const values = metrics.map(([name, spec]) => {
          const px = (rail === 'compact' ? spec.chromeCompact : undefined) ??
            (tabs === 'compact' ? spec.tabsCompact : undefined) ?? spec[density] ?? spec.default;
          return {name, expected:px + 'px', actual:style.getPropertyValue('--gui3-' + name).trim()};
        });
        return {theme,density,rail,tabs,values,matches:values.filter(v => v.actual === v.expected).length};
      });
    } finally { container.remove(); }

    const rows = document.createDocumentFragment(), failures = document.createDocumentFragment();
    let row, matched = 0;
    profiles.forEach((profile, index) => {
      const {theme,density,rail,tabs,matches,values} = profile;
      if (index % shellModes.length === 0) {
        row = document.createElement('tr');
        const label = document.createElement('th');
        label.scope = 'row'; label.textContent = themes[theme]; row.append(label);
        row.insertCell().textContent = density;
        rows.append(row);
      }
      const passed = matches === values.length;
      const button = document.createElement('button');
      button.type = 'button'; button.dataset.profile = String(index);
      button.className = 'check-result'; button.dataset.state = passed ? 'pass' : 'fail';
      const name = themes[theme] + ', ' + density + ', ' + rail + ' rail, ' + tabs + ' tabs';
      button.setAttribute('aria-label', name + ', ' + matches + ' of ' + values.length + ' measurements pass. Inspect profile');
      button.append(statusIcon(passed,'status'), (passed ? '' : 'Fail · ') + matches + ' / ' + values.length);
      row.insertCell().append(button);
      matched += matches;
      for (const value of values.filter(v => v.actual !== v.expected)) {
        const issue = document.createElement('li');
        issue.textContent = name + ' · ' + value.name + ': ' + (value.actual || 'missing') + ' (expected ' + value.expected + ')';
        failures.append(issue);
      }
    });
    table.replaceChildren(rows);
    const details = byId('mismatches');
    details.hidden = failures.childElementCount === 0;
    details.open = !details.hidden;
    details.querySelector('ul').replaceChildren(failures);
    const total = profiles.length * metrics.length;
    const outcome = byId('out');
    outcome.dataset.state = matched === total ? 'pass' : 'fail';
    outcome.replaceChildren(statusIcon(matched === total,'status'), matched + ' / ' + total + ' values match across ' + profiles.length + ' profiles.');
    byId('check-summary').replaceChildren(statusIcon(matched === total,'status'), matched === total ? 'Geometry passed' : (total - matched) + ' failed');
    select(selected,false);
  }
  table.addEventListener('click', event => {
    const button = event.target.closest('button[data-profile]');
    if (button) {
      select(Number(button.dataset.profile),true);
      window.GUI3Workbench?.showPanel('auxiliary',true);
    }
  });
  table.addEventListener('keydown', event => {
    const button = event.target.closest('button[data-profile]');
    if (!button) return;
    const steps = {ArrowRight:1, ArrowLeft:-1, ArrowDown:shellModes.length, ArrowUp:-shellModes.length};
    if (!Object.hasOwn(steps,event.key)) return;
    event.preventDefault();
    select(Math.min(profiles.length-1, Math.max(0, selected + steps[event.key])),true);
  });
  async function init() {
    command.disabled = true;
    try {
      const [c,e,registry] = await Promise.all(['workbench.json','release-evidence.json','registry.json'].map(loadReviewData));
      themes = Object.fromEntries(['light','dark','hc-light','hc-dark'].map(key => [key,registry.themeProfiles[key].label]));
      contract = c;
      byId('payload').textContent = 'Standards ' + c.version + ' · Tokens ' + registry.version + ' · ' + e.tokenCount + ' roles. The stylesheet uses ' +
        e.cssBytes.toLocaleString() + ' of 20,000 bytes raw and ' + e.gzipBytes.toLocaleString() + ' of 4,000 bytes with gzip level 9.';
      run();
      command.disabled = false;
      command.onclick = run;
    } catch {
      const outcome=byId('out');
      outcome.dataset.state='fail';
      outcome.replaceChildren(statusIcon(false,'status'),'Geometry data unavailable.');
      byId('current-profile').textContent = 'No measurements available';
      byId('check-summary').textContent = 'Geometry unavailable';
      command.disabled = false;
      command.onclick = init;
    }
  }
  init();
})();
