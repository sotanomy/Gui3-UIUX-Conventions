// An overlay shares the trigger's document, including when the trigger lives in a shadow tree.
function ancestors(element) {
  const path = [];
  for (let node = element; node; node = node.assignedSlot || node.parentElement || node.getRootNode().host) {
    path.push(node);
  }
  return path;
}

const contextAttributes = ['data-gui3-theme', 'data-gui3-density', 'data-gui3-chrome', 'data-gui3-tabs', 'dir', 'lang'];
const themeClasses = ['vs', 'vs-dark', 'hc-black', 'hc-light', 'vscode-light', 'vscode-dark', 'vscode-high-contrast', 'vscode-high-contrast-light'];

// A document-wide sheet is retained for the host's lifetime, just as when imported by the application.
function installTokens(doc, href) {
  if (!href) return;
  const url = new URL(href, doc.baseURI).href;
  if ([...doc.querySelectorAll('link[rel~="stylesheet"]')].some(link => link.href === url)) return;
  const sheet = doc.createElement('link');
  sheet.rel = 'stylesheet';
  sheet.href = url;
  sheet.dataset.gui3Tokens = '';
  doc.head.append(sheet);
}

export function createPortalHost(trigger, {tokensHref} = {}) {
  const doc = trigger.ownerDocument;
  const view = doc.defaultView;
  if (!view || !doc.body || !trigger.isConnected) throw new Error('A connected trigger in a live document is required.');
  const path = ancestors(trigger);
  const element = doc.createElement('div');
  element.className = 'gui3-root';
  element.dataset.gui3Portal = '';
  // A descendant of a native modal must stay inside its top layer or the browser makes it inert.
  const parent = path.find(node => node.localName === 'dialog' && node.open) || doc.body;
  installTokens(doc, tokensHref);
  const copiedVariables = new Set();
  function syncContext() {
    for (const attr of contextAttributes) {
      const owner = path.find(node => node.hasAttribute(attr));
      if (owner) element.setAttribute(attr, owner.getAttribute(attr));
      else element.removeAttribute(attr);
    }
    const themed = path.find(node => themeClasses.some(name => node.classList.contains(name)));
    for (const name of themeClasses) element.classList.toggle(name, themed?.classList.contains(name) === true);
    const styles = view.getComputedStyle(trigger);
    // Copy scoped host variables including those supplied by a class inside a shadow root.
    const current = new Set();
    for (let i = 0; i < styles.length; i++) {
      const key = styles.item(i);
      if (key.startsWith('--vscode-')) {
        current.add(key);
        element.style.setProperty(key, styles.getPropertyValue(key));
      }
    }
    // Inline GUI3 overrides are intentional host choices. Inherit their resolved value at the trigger.
    for (const node of path) {
      for (let i = 0; i < (node.style?.length ?? 0); i++) {
        const key = node.style.item(i);
        if (key.startsWith('--gui3-') && !current.has(key)) {
          current.add(key);
          element.style.setProperty(key, styles.getPropertyValue(key));
        }
      }
    }
    for (const key of copiedVariables) if (!current.has(key)) element.style.removeProperty(key);
    copiedVariables.clear();
    for (const key of current) copiedVariables.add(key);
  }
  syncContext();
  parent.append(element);
  const observer = new view.MutationObserver(syncContext);
  for (const node of path) observer.observe(node, {attributes: true, attributeFilter: [...contextAttributes, 'class', 'style']});
  return {element, dispose() { observer.disconnect(); element.remove(); }};
}
