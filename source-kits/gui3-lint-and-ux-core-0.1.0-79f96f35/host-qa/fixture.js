import {createPortalHost, registerOverlay} from '@gui3/ux-core/dom';

// A shared controller runs in the opener realm, even when its trigger was created in the auxiliary window.
function openInspector(trigger, name, modal) {
  const doc = trigger.ownerDocument;
  const host = createPortalHost(trigger, {tokensHref: './tokens.css'});
  const surface = doc.createElement(modal ? 'dialog' : 'section');
  surface.id = name;
  const action = doc.createElement('button');
  action.id = `${name}-action`;
  action.textContent = modal ? 'Inspect details' : 'Inspect again';
  action.addEventListener('click', () => openInspector(action, 'details', false));
  surface.append(action);
  host.element.append(surface);
  registerOverlay({element: surface, trigger, modal, onDismiss(reason) {
    doc.defaultView.dismissals.push({name, reason, focus: doc.activeElement?.id});
    host.dispose();
  }});
  if (!modal) action.focus({preventScroll: true});
}

window.dismissals = [];
window.openInspector = openInspector;
const owner = window.opener || window;
if (window.opener) {
  const root = document.getElementById('workbench');
  root.dataset.gui3Theme = 'hc-dark';
  root.dataset.gui3Density = 'touch';
  root.style.setProperty('--vscode-editor-background', 'rgb(11, 22, 33)');
}
document.getElementById('detach').onclick = () => window.open('/fixture.html', 'gui3-detached', 'width=600,height=400');
document.getElementById('open').onclick = event => owner.openInspector(event.currentTarget, 'inspector', Boolean(window.opener));
