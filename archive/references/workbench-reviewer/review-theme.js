// One appearance preference for every workbench view. Keep the CSS profile concrete.
(() => {
  'use strict';
  const labels = {
    system: 'Follow system', light: 'GitHub Light Default', dark: 'One Dark Pro',
    'hc-light': 'High Contrast Light', 'hc-dark': 'High Contrast Dark',
  };
  const key = 'gui3.review.theme';
  const system = matchMedia('(prefers-color-scheme: dark)');
  const offline = location.protocol === 'file:';
  const controls = new Set();
  function read() {
    try { return localStorage.getItem(key) || sessionStorage.getItem(key); }
    catch { return null; }
  }
  let preference;
  function apply(value, save = false) {
    preference = Object.hasOwn(labels, value) ? value : 'system';
    const resolved = preference === 'system' ? (system.matches ? 'dark' : 'light') : preference;
    Object.assign(document.body.dataset, { gui3Theme: resolved, gui3ThemePreference: preference });
    for (const control of controls) control.value = preference;
    if (save) {
      try { localStorage.setItem(key, preference); } catch { /* Storage is optional in an offline viewer. */ }
      if (offline) {
        const page = new URL(location.href);
        page.searchParams.set('appearance', preference);
        try { history.replaceState(history.state, '', page); } catch {}
      }
    }
    window.dispatchEvent(new Event('gui3:theme'));
  }
  function urlFor(link) {
    if (!offline) return link;
    const url = new URL(link, location.href);
    if (url.protocol === 'file:' && url.pathname.endsWith('.html') &&
        url.pathname.slice(0,url.pathname.lastIndexOf('/')) === location.pathname.slice(0,location.pathname.lastIndexOf('/'))) {
      url.searchParams.set('appearance', preference);
      return url.href;
    }
    return link;
  }
  function initial() {
    return (offline && new URLSearchParams(location.search).get('appearance')) || read() || 'system';
  }
  window.GUI3Theme = {
    labels, urlFor,
    get label() { return labels[document.body.dataset.gui3Theme]; },
    bind(select) {
      select.replaceChildren(...Object.entries(labels).map(([id, label]) => new Option(label,id)));
      select.value = preference;
      controls.add(select);
      select.addEventListener('change', () => apply(select.value, true));
    }
  };
  apply(initial());
  system.addEventListener('change', () => { if (preference === 'system') apply('system'); });
  window.addEventListener('pageshow', e => { if (e.persisted) apply(initial()); });
  window.addEventListener('storage', e => { if (e.key === key) apply(initial()); });
  if (offline) {
    // File URLs can have separate storage areas. Carry the preference through local navigation.
    document.addEventListener('click', e => {
      const a = e.target.closest?.('a[href]');
      if (a && !a.getAttribute('href').startsWith('#')) a.href = urlFor(a.href);
    }, true);
  }
})();
