// Deterministic behavior models. Each mirrors what the cited package source implements.
// Focus targets are data-part names, or 'body' when nothing is focused.
import {createAdapter, pressCommand, menuCommand, changeCommand} from './commands.mjs';

// packages/gui3-primitives/src/IconButton.tsx (Button -> BasePressable native button)
export function iconButtonModel({label, commandId, disabled = false, entityId = 0}) {
  if (!label || !label.trim()) throw new TypeError('An icon button requires a nonblank label.');
  const adapter = createAdapter();
  const m = {
    adapter, focus: 'body',
    get name() { return label; }, get role() { return 'button'; }, get disabled() { return disabled; },
    press(key) {
      // A natively disabled button is neither focusable nor activatable.
      if (key === 'Tab') { if (!disabled) m.focus = 'icon-button'; return m; }
      const activates = key === 'Click' || ((key === 'Enter' || key === ' ') && m.focus === 'icon-button');
      if (activates && !disabled) adapter.emit(commandId, pressCommand(entityId));
      return m;
    },
  };
  return m;
}

// packages/gui3-primitives/src/ToggleButton.tsx (aria-pressed from a controlled `pressed`)
export function toggleButtonModel({label, commandId, pressed = false, entityId = 0}) {
  const adapter = createAdapter();
  const m = {
    adapter, focus: 'body', value: pressed, initial: pressed,
    get name() { return label; }, get role() { return 'button'; },
    get ariaPressed() { return String(m.value); },
    press(key) {
      if (key === 'Tab') { m.focus = 'toggle-button'; return m; }
      if (key === 'Click' || (key === ' ' && m.focus === 'toggle-button')) {
        adapter.emit(commandId, pressCommand(entityId));
        m.value = !m.value; // the host flips the controlled value on each press command
      }
      return m;
    },
  };
  return m;
}
