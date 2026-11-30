import React, { forwardRef, useCallback, useRef } from 'react';
import { BasePressable } from '@gui3/ux-core';
import { CommercialIcon } from '@gui3/ux-core/icons/commercial';

const aliases = {
  input: 'symbol-key',
  pointer: 'cursor',
  icons: 'symbol-misc',
  keyboard: 'symbol-key',
  grid: 'layout',
  overlays: 'layers',
};
export function Glyph({ name, size = 16, className = '' }) {
  return (
    <span
      aria-hidden="true"
      className={'glyph ' + className}
      style={{ width: size, height: size }}
    >
      <CommercialIcon name={aliases[name] ?? name} />
    </span>
  );
}
export const Button = forwardRef(function Button(
  { onClick, children, ...props },
  ref
) {
  const el = useRef(null);
  const assign = useCallback(
    (node) => {
      el.current = node;
      if (typeof ref === 'function') ref(node);
      else if (ref) ref.current = node;
    },
    [ref]
  );
  return (
    <BasePressable
      {...props}
      ref={assign}
      onCommand={() =>
        onClick?.({ currentTarget: el.current, target: el.current })
      }
    >
      {children}
    </BasePressable>
  );
});
export function IconButton({ icon, label, ...props }) {
  return (
    <Button
      {...props}
      title={props.title ?? label}
      aria-label={label}
      className={'icon-btn ' + (props.className ?? '')}
    >
      <Glyph name={icon} />
    </Button>
  );
}
export function saveFile(name, contents) {
  const url = URL.createObjectURL(
    new Blob([contents], { type: 'application/json' })
  );
  const link = document.createElement('a');
  link.download = name;
  link.href = url;
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 1200);
}
export async function copyText(text) {
  if (navigator.clipboard?.writeText) {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch {
      /* Local files can deny the clipboard API. */
    }
  }
  const area = document.createElement('textarea');
  area.value = text;
  area.setAttribute('aria-label', 'Copy source');
  area.style.position = 'fixed';
  area.style.opacity = '0';
  const origin = document.activeElement;
  document.body.append(area);
  area.select();
  let copied = false;
  try {
    copied = document.execCommand('copy');
  } finally {
    area.remove();
    origin?.focus?.({ preventScroll: true });
  }
  return copied;
}
