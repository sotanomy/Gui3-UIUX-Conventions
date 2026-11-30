import {useId, useRef, type ReactNode} from 'react';
import {Badge, Button, Input} from '@gui3/primitives';
import {useHostLayoutEffect} from './useHostLayoutEffect.js';
import {fieldErrorId} from './validation.js';

export interface ArrayFieldItem<T = string> {
  readonly id: string;
  readonly value: T;
  readonly error?: string;
}

export type ArrayFieldCommand<T = string> =
  | {
      readonly type: 'addItem';
      readonly fieldId: string;
      readonly entityId?: number;
    }
  | {
      readonly type: 'removeItem';
      readonly fieldId: string;
      readonly itemId: string;
      readonly index: number;
      readonly entityId?: number;
    }
  | {
      readonly type: 'moveItem';
      readonly fieldId: string;
      readonly itemId: string;
      readonly fromIndex: number;
      readonly toIndex: number;
      readonly entityId?: number;
    }
  | {
      readonly type: 'changeItem';
      readonly fieldId: string;
      readonly itemId: string;
      readonly index: number;
      readonly value: T;
      readonly entityId?: number;
    };

export interface ArrayItemRenderContext<T = string> {
  readonly controlId: string;
  readonly item: ArrayFieldItem<T>;
  readonly index: number;
  readonly ariaDescribedBy?: string;
  readonly onChange: (nextValue: T) => void;
}

export interface ArrayFieldProps<T = string> {
  readonly fieldId: string;
  readonly label: string;
  readonly itemLabel?: string;
  readonly items: readonly ArrayFieldItem<T>[];
  readonly minItems?: number;
  readonly maxItems?: number;
  readonly addLabel?: string;
  readonly emptyText?: string;
  readonly disabled?: boolean;
  readonly entityId?: number;
  readonly onCommand: (command: ArrayFieldCommand<T>) => void;
  readonly renderItem?: (context: ArrayItemRenderContext<T>) => ReactNode;
  readonly className?: string;
}

export function ArrayField<T = string>({
  fieldId,
  label,
  itemLabel = 'Item',
  items,
  minItems = 0,
  maxItems,
  addLabel = 'Add item',
  emptyText = 'No entries configured.',
  disabled = false,
  entityId,
  onCommand,
  renderItem,
  className
}: ArrayFieldProps<T>) {
  const baseId = useId();
  const rootRef = useRef<HTMLFieldSetElement>(null);
  const addBtnRef = useRef<HTMLButtonElement>(null);
  const pendingFocusIndex = useRef<number | null>(null);

  const canAdd = !disabled && (maxItems === undefined || items.length < maxItems);
  const canRemove = !disabled && items.length > minItems;

  function itemControlId(itemId: string): string {
    return `${baseId}-${fieldId}-${encodeURIComponent(itemId)}`;
  }

  useHostLayoutEffect(() => {
    if (pendingFocusIndex.current === null || !rootRef.current) return;
    const targetIdx = pendingFocusIndex.current;
    pendingFocusIndex.current = null;
    const doc = rootRef.current.ownerDocument;
    if (items.length === 0) {
      addBtnRef.current?.focus({preventScroll: true});
      return;
    }
    const clamped = Math.min(items.length - 1, Math.max(0, targetIdx));
    const targetItem = items[clamped];
    const targetEl = doc.getElementById(itemControlId(targetItem.id));
    if (targetEl) {
      targetEl.focus({preventScroll: true});
    } else {
      addBtnRef.current?.focus({preventScroll: true});
    }
  }, [items]);

  function withEntity<C extends object>(payload: C): C & {readonly entityId?: number} {
    return entityId === undefined ? payload : {...payload, entityId};
  }

  return (
    <fieldset
      ref={rootRef}
      className={['g3-form-array', className].filter(Boolean).join(' ')}
      disabled={disabled}
    >
      <legend className="g3-form-array-legend">{label}</legend>
      <div className="g3-form-array-header">
        <Badge>{items.length}</Badge>
        <Button
          ref={addBtnRef}
          disabled={!canAdd}
          aria-label={`${addLabel} to ${label}`}
          onCommand={() => onCommand(withEntity({type: 'addItem', fieldId}))}
        >
          {addLabel}
        </Button>
      </div>
      {items.length === 0 ? (
        <p className="g3-form-array-empty">{emptyText}</p>
      ) : (
        <ol className="g3-form-array-list" aria-label={label}>
          {items.map((item, index) => {
            const cid = itemControlId(item.id);
            const errId = item.error ? fieldErrorId(cid) : undefined;
            const humanName = `${itemLabel} ${index + 1}`;
            return (
              <li key={item.id} className="g3-form-array-item">
                <div className="g3-form-array-item-main">
                  <div className="g3-form-control-slot">
                    {renderItem ? (
                      renderItem({
                        controlId: cid,
                        item,
                        index,
                        ariaDescribedBy: errId,
                        onChange: nextValue =>
                          onCommand(withEntity({type: 'changeItem', fieldId, itemId: item.id, index, value: nextValue}))
                      })
                    ) : (
                      <Input
                        id={cid}
                        aria-label={humanName}
                        value={String(item.value ?? '')}
                        aria-invalid={Boolean(item.error) || undefined}
                        aria-describedby={errId}
                        disabled={disabled}
                        onCommand={change =>
                          onCommand(
                            withEntity({
                              type: 'changeItem',
                              fieldId,
                              itemId: item.id,
                              index,
                              value: change.value as unknown as T
                            })
                          )
                        }
                      />
                    )}
                  </div>
                  <div className="g3-form-array-item-controls" role="group" aria-label={`${humanName} actions`}>
                    <Button
                      disabled={disabled || index === 0}
                      aria-label={`Move ${humanName} up`}
                      onCommand={() =>
                        onCommand(
                          withEntity({
                            type: 'moveItem',
                            fieldId,
                            itemId: item.id,
                            fromIndex: index,
                            toIndex: index - 1
                          })
                        )
                      }
                    >
                      ↑
                    </Button>
                    <Button
                      disabled={disabled || index === items.length - 1}
                      aria-label={`Move ${humanName} down`}
                      onCommand={() =>
                        onCommand(
                          withEntity({
                            type: 'moveItem',
                            fieldId,
                            itemId: item.id,
                            fromIndex: index,
                            toIndex: index + 1
                          })
                        )
                      }
                    >
                      ↓
                    </Button>
                    <Button
                      disabled={!canRemove}
                      aria-label={`Remove ${humanName}`}
                      onCommand={() => {
                        pendingFocusIndex.current = index;
                        onCommand(withEntity({type: 'removeItem', fieldId, itemId: item.id, index}));
                      }}
                    >
                      Remove
                    </Button>
                  </div>
                </div>
                {item.error !== undefined && item.error !== '' && (
                  <p id={errId} className="g3-form-feedback g3-form-error">
                    {item.error}
                  </p>
                )}
              </li>
            );
          })}
        </ol>
      )}
    </fieldset>
  );
}
