import {createElement, forwardRef} from 'react';

// Delegate pointer, Enter, Space, repeat and form semantics to a native button.
// This host adapter is the implementation boundary below the N06 controls.
export const BasePressable = forwardRef(function BasePressable({
  onCommand, entityId, pending = false, disabled = false, children, type = 'button', ...attributes
}, ref) {
  return createElement('button', {
    ...attributes, ref, type, disabled,
    'aria-disabled': pending || attributes['aria-disabled'],
    'aria-busy': pending || undefined,
    onClick(event) {
      if (pending || disabled || attributes['aria-disabled'] === true || attributes['aria-disabled'] === 'true') {
        event.preventDefault();
        event.stopPropagation();
        return;
      }
      onCommand(entityId === undefined ? {type:'press'} : {type:'press', entityId});
    }
  }, children);
});
