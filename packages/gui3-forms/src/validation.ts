export interface FieldValidationIssue {
  readonly fieldId: string;
  readonly controlId: string;
  readonly label: string;
  readonly message: string;
  readonly entityId?: number;
}

export interface NumericConstraints {
  readonly label?: string;
  readonly min?: number;
  readonly max?: number;
  readonly exclusiveMin?: number;
  readonly exclusiveMax?: number;
  readonly step?: number;
  readonly integer?: boolean;
  readonly required?: boolean;
  readonly unit?: string;
}

export type NumericValidationResult =
  | {
      readonly ok: true;
      readonly value: number;
      readonly normalized: string;
    }
  | {
      readonly ok: false;
      readonly raw: string;
      readonly message: string;
    };

export interface HexAddressConstraints {
  readonly label?: string;
  readonly bitWidth?: 8 | 16 | 32 | 64;
  readonly alignBytes?: 1 | 2 | 4 | 8;
  readonly minAddress?: bigint | number;
  readonly maxAddress?: bigint | number;
  readonly requirePrefix?: boolean;
  readonly groupNibbles?: boolean;
}

export type HexValidationResult =
  | {
      readonly ok: true;
      readonly address: bigint;
      readonly formatted: string;
    }
  | {
      readonly ok: false;
      readonly raw: string;
      readonly message: string;
    };

const NUMERIC_PATTERN = /^[+-]?(?:\d+(?:\.\d+)?|\.\d+)$/;
const INTEGER_PATTERN = /^[+-]?\d+$/;

function decimalPlaces(num: number): number {
  const text = String(num);
  const dot = text.indexOf('.');
  return dot < 0 ? 0 : text.length - dot - 1;
}

function alignsWithStep(value: number, base: number, step: number): boolean {
  if (!(step > 0) || !Number.isFinite(step)) return true;
  const scale = Math.pow(10, Math.min(9, Math.max(decimalPlaces(value), decimalPlaces(base), decimalPlaces(step))));
  const scaledValue = Math.round((value - base) * scale);
  const scaledStep = Math.round(step * scale);
  if (scaledStep === 0) return true;
  const remainder = Math.abs(scaledValue % scaledStep);
  return remainder === 0;
}

export function validateNumericDraft(raw: string, constraints: NumericConstraints = {}): NumericValidationResult {
  const trimmed = raw.trim();
  const suffix = constraints.unit ? ` ${constraints.unit}` : '';
  const subject = constraints.label ?? 'Value';
  if (trimmed.length === 0) {
    return {
      ok: false,
      raw,
      message: constraints.required === false ? `Enter a complete number for ${subject}.` : `${subject} is required.`
    };
  }
  if (constraints.integer) {
    if (!INTEGER_PATTERN.test(trimmed)) {
      return {ok: false, raw, message: `Enter a whole integer${suffix}.`};
    }
  } else if (!NUMERIC_PATTERN.test(trimmed)) {
    return {ok: false, raw, message: `Enter a valid number${suffix}.`};
  }
  const parsed = Number(trimmed);
  if (!Number.isFinite(parsed) || (constraints.integer && !Number.isSafeInteger(parsed))) {
    return {ok: false, raw, message: `${subject} is outside representable numeric bounds.`};
  }
  const normalizedValue = Object.is(parsed, -0) ? 0 : parsed;
  if (constraints.min !== undefined && normalizedValue < constraints.min) {
    const range = constraints.max !== undefined ? `${constraints.min}–${constraints.max}${suffix}` : `at least ${constraints.min}${suffix}`;
    return {ok: false, raw, message: `Use ${range}.`};
  }
  if (constraints.max !== undefined && normalizedValue > constraints.max) {
    const range = constraints.min !== undefined ? `${constraints.min}–${constraints.max}${suffix}` : `at most ${constraints.max}${suffix}`;
    return {ok: false, raw, message: `Use ${range}.`};
  }
  if (constraints.exclusiveMin !== undefined && normalizedValue <= constraints.exclusiveMin) {
    return {ok: false, raw, message: `Enter a value greater than ${constraints.exclusiveMin}${suffix}.`};
  }
  if (constraints.exclusiveMax !== undefined && normalizedValue >= constraints.exclusiveMax) {
    return {ok: false, raw, message: `Enter a value less than ${constraints.exclusiveMax}${suffix}.`};
  }
  if (constraints.step !== undefined && !alignsWithStep(normalizedValue, constraints.min ?? 0, constraints.step)) {
    return {ok: false, raw, message: `Use increments of ${constraints.step}${suffix}.`};
  }
  return {ok: true, value: normalizedValue, normalized: String(normalizedValue)};
}

export function formatHexAddress(address: bigint | number, bitWidth: 8 | 16 | 32 | 64 = 32, groupNibbles = false): string {
  const big = typeof address === 'bigint' ? address : BigInt(Math.trunc(address));
  const digits = Math.max(2, bitWidth / 4);
  const hex = (big < 0n ? 0n : big).toString(16).toUpperCase().padStart(digits, '0');
  if (!groupNibbles || hex.length <= 4) return '0x' + hex;
  const groups: string[] = [];
  for (let index = 0; index < hex.length; index += 4) {
    groups.push(hex.slice(index, index + 4));
  }
  return '0x' + groups.join('_');
}

export function validateHexAddressDraft(raw: string, constraints: HexAddressConstraints = {}): HexValidationResult {
  const trimmed = raw.trim();
  const bitWidth = constraints.bitWidth ?? 32;
  const requirePrefix = constraints.requirePrefix ?? true;
  const subject = constraints.label ?? 'Address';
  if (trimmed.length === 0) {
    return {ok: false, raw, message: `${subject} requires a hexadecimal address (for example 0x4000_0000).`};
  }
  const hasPrefix = /^0[xX]/.test(trimmed);
  if (requirePrefix && !hasPrefix) {
    return {ok: false, raw, message: `Prefix ${subject} with 0x (for example 0x4000_0000).`};
  }
  const body = (hasPrefix ? trimmed.slice(2) : trimmed).replaceAll('_', '');
  if (body.length === 0 || !/^[0-9a-fA-F]+$/.test(body)) {
    return {ok: false, raw, message: `Use hexadecimal digits 0–9 and A–F for ${subject}.`};
  }
  const maxValue = (1n << BigInt(bitWidth)) - 1n;
  const address = BigInt('0x' + body);
  if (address < 0n || address > maxValue) {
    return {ok: false, raw, message: `${subject} exceeds ${bitWidth}-bit range (max ${formatHexAddress(maxValue, bitWidth)}).`};
  }
  if (constraints.minAddress !== undefined && address < BigInt(constraints.minAddress)) {
    return {ok: false, raw, message: `${subject} must be at least ${formatHexAddress(constraints.minAddress, bitWidth)}.`};
  }
  if (constraints.maxAddress !== undefined && address > BigInt(constraints.maxAddress)) {
    return {ok: false, raw, message: `${subject} must not exceed ${formatHexAddress(constraints.maxAddress, bitWidth)}.`};
  }
  const align = BigInt(constraints.alignBytes ?? 1);
  if (align > 1n && address % align !== 0n) {
    return {ok: false, raw, message: `${subject} must align to ${String(align)}-byte boundary.`};
  }
  return {
    ok: true,
    address,
    formatted: formatHexAddress(address, bitWidth, constraints.groupNibbles ?? false)
  };
}

export function fieldErrorId(controlId: string): string {
  return `${controlId}-error`;
}

export function fieldHintId(controlId: string): string {
  return `${controlId}-hint`;
}

export function mergeDescribedBy(...ids: ReadonlyArray<string | undefined | false>): string | undefined {
  const joined = ids.filter((item): item is string => typeof item === 'string' && item.trim().length > 0).join(' ');
  return joined.length > 0 ? joined : undefined;
}

export function focusFieldById(ownerDoc: Document | null | undefined, controlId: string): boolean {
  if (!ownerDoc || !controlId) return false;
  const element = ownerDoc.getElementById(controlId);
  if (!element || !element.isConnected) return false;
  if (typeof element.scrollIntoView === 'function') {
    element.scrollIntoView({block: 'nearest'});
  }
  element.focus({preventScroll: true});
  if ('select' in element && typeof (element as HTMLInputElement).select === 'function') {
    try {
      (element as HTMLInputElement).select();
    } catch {
      /* Non-selectable input types still retain focus. */
    }
  }
  return ownerDoc.activeElement === element;
}
