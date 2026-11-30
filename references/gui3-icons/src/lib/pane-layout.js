// Both preview entry points use the same persisted N01 geometry.
export function installPaneLayout(root) {
  const keys = ['explorer', 'inspector'];
  const prefKey = 'gui3.atlas.pane-widths';
  const sashes = Object.fromEntries(keys.map(side => [side, root.querySelector('[data-atlas-sash="' + side + '"]')]));
  const inputs = Object.fromEntries(keys.map(side => [side, root.querySelector('[data-atlas-width="' + side + '"]')]));
  const cleanup = new AbortController();
  const listen = (target, type, callback) => target?.addEventListener(type, callback, {signal: cleanup.signal});
  let preferred = {};
  try {
    const saved = JSON.parse(localStorage.getItem(prefKey));
    if (saved) for (const side of keys) if (Number.isFinite(saved[side])) preferred[side] = saved[side];
  } catch {}
  let current = {};
  function sync() {
    const css = getComputedStyle(root);
    const tokens = (role, fallback) => parseFloat(css.getPropertyValue('--gui3-' + role)) || fallback;
    const minimum = tokens('sidebar-min-width', 170);
    const available = root.clientWidth - tokens('activity-bar-width', 48) - 320;
    const defaults = {explorer: tokens('sidebar-width', 320), inspector: tokens('inspector-width', 280)};
    const active = keys.filter(side => sashes[side]?.getClientRects().length);
    const requested = {};
    for (const side of active) requested[side] = Math.max(minimum, preferred[side] ?? defaults[side]);
    const excess = active.reduce((total, side) => total + requested[side] - minimum, 0);
    const fraction = excess ? Math.max(0, Math.min(1, (available - minimum * active.length) / excess)) : 1;
    const widths = {};
    for (const side of active) widths[side] = minimum + Math.floor((requested[side] - minimum) * fraction);
    current = {};
    for (const side of keys) {
      if (inputs[side]) inputs[side].disabled = !active.includes(side);
      if (widths[side] === undefined) continue;
      const other = side === 'explorer' ? 'inspector' : 'explorer';
      const max = Math.max(minimum, Math.floor(available - (widths[other] ?? 0)));
      current[side] = {width:widths[side], min:minimum, max, normal:defaults[side]};
      root.style.setProperty('--atlas-' + side + '-width', widths[side] + 'px');
      const sash = sashes[side];
      sash.setAttribute('aria-valuemin', minimum);
      sash.setAttribute('aria-valuemax', max);
      sash.setAttribute('aria-valuenow', widths[side]);
      sash.setAttribute('aria-valuetext', widths[side] + ' CSS pixels');
      const input = inputs[side];
      if (input) {
        input.min = minimum; input.max = max;
        if (input !== document.activeElement) input.value = widths[side];
      }
    }
  }
  function set(side, value) {
    if (!current[side] || !Number.isFinite(value)) return;
    const other = side === 'explorer' ? 'inspector' : 'explorer';
    if (current[other] && preferred[other] > current[other].width) preferred[other] = current[other].width;
    preferred[side] = Math.max(current[side].min, Math.min(current[side].max, Math.round(value)));
    sync();
  }
  const persist = () => { try { localStorage.setItem(prefKey,JSON.stringify(preferred)); } catch {} };
  for (const side of keys) {
    const sash = sashes[side], input = inputs[side];
    let drag;
    const sign = () => (side === 'explorer' ? 1 : -1) * (getComputedStyle(root).direction === 'rtl' ? -1 : 1);
    listen(sash,'pointerdown', e => {
      if (e.button !== 0 || !current[side]) return;
      drag = {id:e.pointerId,x:e.clientX,width:current[side].width};
      sash.setPointerCapture(e.pointerId);
      sash.focus({preventScroll:true});
      e.preventDefault();
    });
    listen(sash,'pointermove',e => { if (drag?.id === e.pointerId) set(side,drag.width + (e.clientX-drag.x)*sign()); });
    listen(sash,'lostpointercapture', () => {if (drag) persist(); drag=undefined;});
    listen(sash,'keydown',e => {
      const range = current[side];
      if (!range || e.isComposing) return;
      const step = e.shiftKey ? 16 : 1;
      const values = {ArrowLeft:range.width-sign()*step, ArrowRight:range.width+sign()*step, Home:range.min,End:range.max,'0':range.normal};
      if (Object.hasOwn(values,e.key)) {e.preventDefault();set(side,values[e.key]);persist();}
    });
    listen(input,'change',() => {set(side,input.valueAsNumber); if (current[side]) input.value=current[side].width; persist();});
    listen(input,'keydown',e => { if(e.key==='Enter' && !e.isComposing){e.preventDefault();input.blur();} });
    listen(input,'focus',() => { if (current[side]) input.value=current[side].width; });
  }
  listen(root.querySelector('[data-atlas-reset-widths]'),'click',() => {preferred={};sync();persist();});
  const observer = new ResizeObserver(sync);
  observer.observe(root);
  const visibility = new MutationObserver(sync);
  visibility.observe(root,{attributes:true,attributeFilter:['class']});
  listen(root.ownerDocument.defaultView,'resize',sync);
  sync();
  return () => {cleanup.abort();observer.disconnect();visibility.disconnect();};
}
