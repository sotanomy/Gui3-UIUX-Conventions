import { createElement } from 'react';
import { atlasNames } from './icon-data/names.js';
import { workbenchPaths } from './icon-data/workbench-paths.js';

const slots = {
  compact: 'var(--gui3-icon-compact-size, 1em)',
  standard: 'var(--gui3-icon-size, 1em)',
  status: 'var(--gui3-icon-status-size, 1em)',
  activity: 'var(--gui3-activity-icon-size, 1em)'
};
const numericSizes = [12, 14, 16, 20, 24, 28, 36];

let knownNames;
export function isIconName(name) {
  knownNames ??= new Set(atlasNames);
  return typeof name === 'string' && knownNames.has(name);
}

export function iconNameById(id) {
  return Number.isInteger(id) && id >= 0 ? atlasNames[id] : undefined;
}

export function fromThemeIcon(themeIcon) {
  const name = themeIcon?.id;
  return isIconName(name) ? name : undefined;
}

export function toThemeIcon(name, create) {
  if (!isIconName(name)) throw new RangeError('Unknown GUI3 ThemeIcon ID: ' + String(name));
  return create ? create(name) : { id: name };
}

function renderIcon(paths, { name, size = 'standard', label, className }) {
  if (!Object.hasOwn(paths, name)) throw new RangeError('GUI3 icon has no vector in this adapter: ' + String(name));
  if (!Object.hasOwn(slots, size) && !numericSizes.includes(size)) {
    throw new RangeError('Unknown GUI3 icon size: ' + String(size));
  }
  if (label != null && (typeof label !== 'string' || !label.trim())) {
    throw new TypeError('Provide a nonblank icon label, or omit it for a decorative icon.');
  }
  const dimension = slots[size] ?? size;
  return createElement('svg', {
    viewBox: '0 0 1200 1200', width: dimension, height: dimension,
    'data-gui3-icon': name, className, focusable: 'false',
    ...(label == null ? { 'aria-hidden': true } : { role: 'img', 'aria-label': label.trim() })
  }, paths[name] ? createElement('path', { d: paths[name], fill: 'currentColor' }) : null);
}

export function Icon(props) {
  return renderIcon(workbenchPaths, props);
}

// Bind a subset once when loading the view. The copy isolates it from subsequent host mutations.
export function createIconAdapter(paths) {
  const vectors = Object.create(null);
  for (const [name, path] of Object.entries(paths)) {
    if (!isIconName(name)) throw new RangeError('Unknown GUI3 atlas name: ' + name);
    if (typeof path !== 'string' || (!path.trim() && name !== 'blank')) {
      throw new TypeError('Missing SVG path for GUI3 icon: ' + name);
    }
    vectors[name] = path;
  }
  return function BoundIcon(props) {
    return renderIcon(vectors, props);
  };
}
