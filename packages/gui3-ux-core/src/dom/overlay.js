const documents = new WeakMap();

function stackFor(doc) {
  let stack = documents.get(doc);
  if (stack) return stack;
  stack = [];
  function keydown(event) {
    if (event.key !== 'Escape' || event.isComposing || event.repeat || event.defaultPrevented) return;
    event.preventDefault();
    stack.at(-1)?.dismiss('escape');
  }
  function pointerdown(event) {
    if (event.button !== 0 || event.isPrimary === false || event.defaultPrevented) return;
    const top = stack.at(-1);
    if (!top) return;
    const path = event.composedPath();
    if (path.includes(top.trigger)) return;
    if (path.includes(top.element)) {
      if (!top.modal || event.target !== top.element) return;
      // Browsers retarget backdrop events to the dialog. Padding inside its border still belongs to it.
      const box = top.element.getBoundingClientRect();
      if (event.clientX >= box.left && event.clientX <= box.right && event.clientY >= box.top && event.clientY <= box.bottom) return;
    }
    top.dismiss('outside');
  }
  doc.addEventListener('keydown', keydown);
  doc.addEventListener('pointerdown', pointerdown, true);
  stack.release = () => {
    if (stack.length) return;
    doc.removeEventListener('keydown', keydown);
    doc.removeEventListener('pointerdown', pointerdown, true);
    documents.delete(doc);
  };
  documents.set(doc, stack);
  return stack;
}

export function registerOverlay({trigger, element, modal = false, onDismiss}) {
  const doc = trigger.ownerDocument;
  if (!trigger.isConnected || !element.isConnected || element.ownerDocument !== doc)
    throw new Error('Connect the trigger and overlay to the same document before registration.');
  if (documents.get(doc)?.some(entry => entry.element === element))
    throw new Error('The overlay is already registered.');
  if (modal && (element.localName !== 'dialog' || !element.showModal || element.open))
    throw new Error('A modal requires a connected, closed native dialog.');
  if (modal) element.showModal();
  const stack = stackFor(doc);
  let active = true;
  function cancel(event) {
    event.preventDefault();
    // The browser can send cancel to a parent dialog with a non-modal child above it.
    stack.at(-1)?.dismiss('escape');
  }
  function nativeClose() {
    if (!element.open) finish('programmatic', true);
  }
  function finish(reason, notify) {
    if (!active) return;
    active = false;
    const position = stack.indexOf(entry);
    const wasTop = position === stack.length - 1;
    stack.splice(position, 1);
    if (modal) {
      element.removeEventListener('cancel', cancel);
      element.removeEventListener('close', nativeClose);
      if (element.open) element.close();
    }
    stack.release();
    if (wasTop && trigger.isConnected && !trigger.matches(':disabled') && !trigger.closest('[inert]'))
      trigger.focus({preventScroll: true});
    if (notify) onDismiss?.(reason);
  }
  const entry = {trigger, element, modal, dismiss(reason = 'programmatic') { finish(reason, true); }};
  stack.push(entry);
  if (modal) {
    element.addEventListener('cancel', cancel);
    element.addEventListener('close', nativeClose);
  }
  return {dismiss: entry.dismiss, dispose() { finish('programmatic', false); }};
}
