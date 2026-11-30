import {forwardRef, useState, type FocusEvent, type KeyboardEvent} from 'react';
import {Input, type ChangeCommand} from '@gui3/primitives';
import {
  validateNumericDraft,
  type NumericConstraints
} from './validation.js';

export type NumericFieldCommand =
  | {
      readonly type: 'commitNumber';
      readonly fieldId: string;
      readonly value: number;
      readonly raw: string;
      readonly entityId?: number;
    }
  | {
      readonly type: 'draftNumber';
      readonly fieldId: string;
      readonly raw: string;
      readonly valid: boolean;
      readonly error?: string;
      readonly entityId?: number;
    }
  | {
      readonly type: 'revertDraft';
      readonly fieldId: string;
      readonly value: number;
      readonly entityId?: number;
    };

export interface NumericFieldProps extends NumericConstraints {
  readonly id: string;
  readonly fieldId: string;
  readonly value: number;
  readonly draft?: string | null;
  readonly entityId?: number;
  readonly disabled?: boolean;
  readonly readOnly?: boolean;
  readonly placeholder?: string;
  readonly name?: string;
  readonly 'aria-label'?: string;
  readonly 'aria-labelledby'?: string;
  readonly 'aria-describedby'?: string;
  readonly 'aria-invalid'?: boolean;
  readonly revertOnEscape?: boolean;
  readonly onCommand?: (command: NumericFieldCommand) => void;
  readonly className?: string;
}

export const NumericField = forwardRef<HTMLInputElement, NumericFieldProps>(function NumericField(
  {
    id,
    fieldId,
    value,
    draft,
    label,
    min,
    max,
    exclusiveMin,
    exclusiveMax,
    step,
    integer = false,
    required = true,
    unit,
    entityId,
    disabled,
    readOnly,
    placeholder,
    name,
    revertOnEscape = true,
    onCommand,
    className,
    ...ariaProps
  },
  ref
) {
  const [localDraft, setLocalDraft] = useState<string | null>(null);
  const [localError, setLocalError] = useState<string | undefined>(undefined);
  const controlledDraft = draft !== undefined;
  const activeDraft = controlledDraft ? draft : localDraft;
  const displayed = activeDraft !== null && activeDraft !== undefined ? activeDraft : String(value);

  const constraints: NumericConstraints = {
    label,
    min,
    max,
    exclusiveMin,
    exclusiveMax,
    step,
    integer,
    required,
    unit
  };

  function withEntity<T extends object>(payload: T): T & {readonly entityId?: number} {
    return entityId === undefined ? payload : {...payload, entityId};
  }

  function commitIfValid(candidateRaw: string) {
    const check = validateNumericDraft(candidateRaw, constraints);
    if (check.ok) {
      if (!controlledDraft) {
        setLocalDraft(null);
        setLocalError(undefined);
      }
      onCommand?.(withEntity({type: 'commitNumber', fieldId, value: check.value, raw: candidateRaw}));
    } else if (!controlledDraft) {
      setLocalError(check.message);
    }
  }

  function handleChange(command: ChangeCommand) {
    const nextRaw = command.value;
    const check = validateNumericDraft(nextRaw, constraints);
    if (!controlledDraft) {
      setLocalDraft(nextRaw);
      setLocalError(check.ok ? undefined : check.message);
    }
    if (check.ok) {
      onCommand?.(withEntity({type: 'draftNumber', fieldId, raw: nextRaw, valid: true}));
    } else {
      onCommand?.(withEntity({type: 'draftNumber', fieldId, raw: nextRaw, valid: false, error: check.message}));
    }
  }

  function handleBlur(_event: FocusEvent<HTMLInputElement>) {
    if (activeDraft === null || activeDraft === undefined) return;
    commitIfValid(activeDraft);
  }

  function handleKeyDown(event: KeyboardEvent<HTMLInputElement>) {
    if (event.nativeEvent.isComposing) return;
    if (event.key === 'Enter' && activeDraft !== null && activeDraft !== undefined) {
      event.preventDefault();
      commitIfValid(activeDraft);
      return;
    }
    if (revertOnEscape && event.key === 'Escape' && activeDraft !== null && activeDraft !== undefined) {
      event.preventDefault();
      event.stopPropagation();
      if (!controlledDraft) {
        setLocalDraft(null);
        setLocalError(undefined);
      }
      onCommand?.(withEntity({type: 'revertDraft', fieldId, value}));
    }
  }

  const isInvalid = ariaProps['aria-invalid'] ?? Boolean(localError);

  return (
    <Input
      ref={ref}
      id={id}
      name={name}
      type="text"
      inputMode={integer ? 'numeric' : 'decimal'}
      value={displayed}
      disabled={disabled}
      readOnly={readOnly}
      placeholder={placeholder}
      entityId={entityId}
      aria-label={ariaProps['aria-label']}
      aria-labelledby={ariaProps['aria-labelledby']}
      aria-describedby={ariaProps['aria-describedby']}
      aria-invalid={isInvalid || undefined}
      className={['g3-form-numeric', className].filter(Boolean).join(' ')}
      onCommand={handleChange}
      onBlur={handleBlur}
      onKeyDown={handleKeyDown}
    />
  );
});
