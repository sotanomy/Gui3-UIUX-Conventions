import {forwardRef, useState, type FocusEvent, type KeyboardEvent} from 'react';
import {Input, type ChangeCommand} from '@gui3/primitives';
import {
  formatHexAddress,
  validateHexAddressDraft,
  type HexAddressConstraints
} from './validation.js';

export type HexFieldCommand =
  | {
      readonly type: 'commitHex';
      readonly fieldId: string;
      readonly address: bigint;
      readonly formatted: string;
      readonly raw: string;
      readonly entityId?: number;
    }
  | {
      readonly type: 'draftHex';
      readonly fieldId: string;
      readonly raw: string;
      readonly valid: boolean;
      readonly error?: string;
      readonly entityId?: number;
    }
  | {
      readonly type: 'revertHexDraft';
      readonly fieldId: string;
      readonly formatted: string;
      readonly entityId?: number;
    };

export interface HexAddressFieldProps extends HexAddressConstraints {
  readonly id: string;
  readonly fieldId: string;
  readonly value: bigint | number | string;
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
  readonly onCommand?: (command: HexFieldCommand) => void;
  readonly className?: string;
}

function normalizeCommittedHex(
  value: bigint | number | string,
  bitWidth: 8 | 16 | 32 | 64,
  groupNibbles: boolean
): string {
  if (typeof value === 'string') {
    const parsed = validateHexAddressDraft(value, {bitWidth, requirePrefix: false, groupNibbles});
    return parsed.ok ? parsed.formatted : value;
  }
  return formatHexAddress(value, bitWidth, groupNibbles);
}

export const HexAddressField = forwardRef<HTMLInputElement, HexAddressFieldProps>(function HexAddressField(
  {
    id,
    fieldId,
    value,
    draft,
    label,
    bitWidth = 32,
    alignBytes = 1,
    minAddress,
    maxAddress,
    requirePrefix = true,
    groupNibbles = true,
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
  const committedFormatted = normalizeCommittedHex(value, bitWidth, groupNibbles);
  const activeDraft = controlledDraft ? draft : localDraft;
  const displayed = activeDraft !== null && activeDraft !== undefined ? activeDraft : committedFormatted;

  const constraints: HexAddressConstraints = {
    label,
    bitWidth,
    alignBytes,
    minAddress,
    maxAddress,
    requirePrefix,
    groupNibbles
  };

  function withEntity<T extends object>(payload: T): T & {readonly entityId?: number} {
    return entityId === undefined ? payload : {...payload, entityId};
  }

  function commitHexIfValid(candidateRaw: string) {
    const check = validateHexAddressDraft(candidateRaw, constraints);
    if (check.ok) {
      if (!controlledDraft) {
        setLocalDraft(null);
        setLocalError(undefined);
      }
      onCommand?.(
        withEntity({
          type: 'commitHex',
          fieldId,
          address: check.address,
          formatted: check.formatted,
          raw: candidateRaw
        })
      );
    } else if (!controlledDraft) {
      setLocalError(check.message);
    }
  }

  function handleChange(command: ChangeCommand) {
    const nextRaw = command.value;
    const check = validateHexAddressDraft(nextRaw, constraints);
    if (!controlledDraft) {
      setLocalDraft(nextRaw);
      setLocalError(check.ok ? undefined : check.message);
    }
    if (check.ok) {
      onCommand?.(withEntity({type: 'draftHex', fieldId, raw: nextRaw, valid: true}));
    } else {
      onCommand?.(withEntity({type: 'draftHex', fieldId, raw: nextRaw, valid: false, error: check.message}));
    }
  }

  function handleBlur(_event: FocusEvent<HTMLInputElement>) {
    if (activeDraft === null || activeDraft === undefined) return;
    commitHexIfValid(activeDraft);
  }

  function handleKeyDown(event: KeyboardEvent<HTMLInputElement>) {
    if (event.nativeEvent.isComposing) return;
    if (event.key === 'Enter' && activeDraft !== null && activeDraft !== undefined) {
      event.preventDefault();
      commitHexIfValid(activeDraft);
      return;
    }
    if (revertOnEscape && event.key === 'Escape' && activeDraft !== null && activeDraft !== undefined) {
      event.preventDefault();
      event.stopPropagation();
      if (!controlledDraft) {
        setLocalDraft(null);
        setLocalError(undefined);
      }
      onCommand?.(withEntity({type: 'revertHexDraft', fieldId, formatted: committedFormatted}));
    }
  }

  const isInvalid = ariaProps['aria-invalid'] ?? Boolean(localError);

  return (
    <Input
      ref={ref}
      id={id}
      name={name}
      type="text"
      spellCheck={false}
      autoComplete="off"
      value={displayed}
      disabled={disabled}
      readOnly={readOnly}
      placeholder={placeholder ?? formatHexAddress(0, bitWidth, groupNibbles)}
      entityId={entityId}
      aria-label={ariaProps['aria-label']}
      aria-labelledby={ariaProps['aria-labelledby']}
      aria-describedby={ariaProps['aria-describedby']}
      aria-invalid={isInvalid || undefined}
      className={['g3-form-hex', className].filter(Boolean).join(' ')}
      onCommand={handleChange}
      onBlur={handleBlur}
      onKeyDown={handleKeyDown}
    />
  );
});
