// Bind the hosted N01 metric to its downstream registry role and shell profile.
(() => {
  const link = byId('inspect-in-tokens');
  const consumers = byId('metric-consumers');
  const details = byId('details');
  let contract;
  function showReference() {
    const role = details.querySelector('.inspector-token')?.textContent.replace(/^--gui3-/,'') || '';
    link.href = 'tokens.html?token=' + encodeURIComponent(role);
    const usage = contract?.metricUsage?.[role];
    consumers.textContent = usage ? 'Consumers · ' + usage.consumers.map(id => contract.consumers[id]).join(', ') : '';
    consumers.hidden = !usage;
  }
  new MutationObserver(showReference).observe(details,{childList:true});
  loadReviewData('workbench.json').then(value => {contract=value;showReference()}).catch(showReference);

  const stored = key => {
    try {return sessionStorage.getItem('gui3.review.' + key)} catch {return null}
  };
  const store = (key,value) => {
    try {sessionStorage.setItem('gui3.review.' + key,value)} catch {}
  };
  for (const [key, attribute] of [['rail','gui3Chrome'],['tabs','gui3Tabs']]) {
    if (stored(key) === 'compact') root.dataset[attribute] = 'compact';
  }
  GUI3Theme.bind(byId('theme'));
  window.addEventListener('gui3:theme', () => {
    renderPage();
    byId('announce').textContent = GUI3Theme.label + ' applied';
  });
  for (const [id,attribute] of [['density','gui3Density']]) {
    const control = byId(id);
    const preferred = stored(id) || root.dataset[attribute];
    if ([...control.options].some(option => option.value === preferred)) control.value = preferred;
    root.dataset[attribute] = control.value;
    control.addEventListener('change',() => {
      root.dataset[attribute] = control.value;
      store(id,control.value);
      renderPage();
      byId('announce').textContent = control.selectedOptions[0].text + ' applied';
    });
  }
  byId('chrome').addEventListener('change',event => {
    const tabs = current.surface === 'tabs';
    root.dataset[tabs ? 'gui3Tabs' : 'gui3Chrome'] = event.target.value;
    store(tabs ? 'tabs' : 'rail',event.target.value);
    renderPage();
  });
  const params = new URLSearchParams(location.search);
  chooseSurface(Object.hasOwn(surfaces,params.get('surface')) ? params.get('surface') : 'activity');
  const requestedMetric = params.get('metric') || params.get('token');
  if (requestedMetric) {
    const index = surfaces[current.surface].rows.findIndex(row => row[1] === requestedMetric);
    if (index >= 0) chooseMetric(index,false);
  }
  GUI3Icons.mount(document);
  showReference();
})();
