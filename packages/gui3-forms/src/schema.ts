import {
  validateHexAddressDraft,
  validateNumericDraft,
  type FieldValidationIssue
} from './validation.js';

// shortcut: $ref/allOf/anyOf/oneOf and custom expression evaluators are omitted from @gui3/forms core, upgrade in a separate schema-compiler adapter when cross-document composition is required
// shortcut: regex pattern validation uses host RegExp without a backtracking AST analyzer, upgrade if untrusted user-authored schemas are accepted

export type JsonSchemaPrimitiveType = 'string' | 'number' | 'integer' | 'boolean' | 'array' | 'object';

export interface Gui3JsonSchema {
  readonly type: JsonSchemaPrimitiveType;
  readonly title?: string;
  readonly description?: string;
  readonly default?: unknown;
  readonly enum?: readonly (string | number)[];
  readonly enumLabels?: readonly string[];
  readonly minimum?: number;
  readonly maximum?: number;
  readonly exclusiveMinimum?: number;
  readonly exclusiveMaximum?: number;
  readonly multipleOf?: number;
  readonly minLength?: number;
  readonly maxLength?: number;
  readonly pattern?: string;
  readonly format?: 'hex-address' | 'email' | 'uri';
  readonly bitWidth?: 8 | 16 | 32 | 64;
  readonly alignBytes?: 1 | 2 | 4 | 8;
  readonly unit?: string;
  readonly uiWidget?: 'default' | 'combobox' | 'segmented';
  readonly readOnly?: boolean;
  readonly minItems?: number;
  readonly maxItems?: number;
  readonly uniqueItems?: boolean;
  readonly items?: Gui3JsonSchema;
  readonly required?: readonly string[];
  readonly properties?: Readonly<Record<string, Gui3JsonSchema>>;
}

export interface SchemaValidationContext {
  readonly schema: Gui3JsonSchema;
  readonly value: Readonly<Record<string, unknown>>;
  readonly drafts?: Readonly<Record<string, string>>;
  readonly controlIdForField: (fieldPath: string) => string;
  readonly entityId?: number;
}

export function validateStringField(
  raw: string,
  fieldSchema: Gui3JsonSchema,
  isRequired: boolean,
  label: string
): string | undefined {
  if (fieldSchema.format === 'hex-address') {
    const hex = validateHexAddressDraft(raw, {
      label,
      bitWidth: fieldSchema.bitWidth ?? 32,
      alignBytes: fieldSchema.alignBytes ?? 1
    });
    return hex.ok ? undefined : hex.message;
  }
  if (isRequired && raw.trim().length === 0) {
    return `${label} is required.`;
  }
  if (raw.length > 0 && fieldSchema.minLength !== undefined && raw.length < fieldSchema.minLength) {
    return `${label} must be at least ${fieldSchema.minLength} characters.`;
  }
  if (fieldSchema.maxLength !== undefined && raw.length > fieldSchema.maxLength) {
    return `${label} must be at most ${fieldSchema.maxLength} characters.`;
  }
  if (raw.length > 0 && fieldSchema.pattern !== undefined) {
    const regex = new RegExp(fieldSchema.pattern);
    if (!regex.test(raw)) {
      return `${label} does not match required format (${fieldSchema.pattern}).`;
    }
  }
  if (raw.length > 0 && fieldSchema.enum && !fieldSchema.enum.map(String).includes(raw)) {
    return `Choose a supported option for ${label}.`;
  }
  return undefined;
}

export function validateSchemaRecord({
  schema,
  value,
  drafts = {},
  controlIdForField,
  entityId
}: SchemaValidationContext): readonly FieldValidationIssue[] {
  const issues: FieldValidationIssue[] = [];

  function pushIssue(fieldId: string, label: string, message: string) {
    issues.push({
      fieldId,
      controlId: controlIdForField(fieldId),
      label,
      message,
      ...(entityId === undefined ? {} : {entityId})
    });
  }

  function visitObject(
    objSchema: Gui3JsonSchema,
    objValue: Readonly<Record<string, unknown>>,
    prefix: string
  ) {
    const properties = objSchema.properties ?? {};
    const requiredSet = new Set(objSchema.required ?? []);
    for (const [key, propSchema] of Object.entries(properties)) {
      const path = prefix ? `${prefix}.${key}` : key;
      const label = propSchema.title ?? key;
      const isReq = requiredSet.has(key);
      const rawCurrent = objValue[key];
      const hasDraft = Object.prototype.hasOwnProperty.call(drafts, path);

      if (propSchema.type === 'object' && propSchema.properties) {
        const childObj =
          rawCurrent && typeof rawCurrent === 'object' && !Array.isArray(rawCurrent)
            ? (rawCurrent as Readonly<Record<string, unknown>>)
            : {};
        visitObject(propSchema, childObj, path);
        continue;
      }

      if (propSchema.type === 'number' || propSchema.type === 'integer') {
        const candidate = hasDraft ? drafts[path] : rawCurrent === undefined || rawCurrent === null ? '' : String(rawCurrent);
        if (!hasDraft && !isReq && candidate === '') continue;
        const result = validateNumericDraft(candidate, {
          label,
          min: propSchema.minimum,
          max: propSchema.maximum,
          exclusiveMin: propSchema.exclusiveMinimum,
          exclusiveMax: propSchema.exclusiveMaximum,
          step: propSchema.multipleOf,
          integer: propSchema.type === 'integer',
          required: isReq,
          unit: propSchema.unit
        });
        if (!result.ok) pushIssue(path, label, result.message);
        continue;
      }

      if (propSchema.type === 'string') {
        const candidate = hasDraft ? drafts[path] : rawCurrent === undefined || rawCurrent === null ? '' : String(rawCurrent);
        if (!hasDraft && !isReq && candidate === '') continue;
        const err = validateStringField(candidate, propSchema, isReq, label);
        if (err) pushIssue(path, label, err);
        continue;
      }

      if (propSchema.type === 'array') {
        const list = Array.isArray(rawCurrent) ? rawCurrent : [];
        if (propSchema.minItems !== undefined && list.length < propSchema.minItems) {
          pushIssue(path, label, `Add at least ${propSchema.minItems} item(s) to ${label}.`);
        }
        if (propSchema.maxItems !== undefined && list.length > propSchema.maxItems) {
          pushIssue(path, label, `Keep at most ${propSchema.maxItems} item(s) in ${label}.`);
        }
        if (propSchema.uniqueItems) {
          const seen = new Set<string>();
          for (let index = 0; index < list.length; index += 1) {
            const keyStr = String(list[index]);
            if (seen.has(keyStr)) {
              pushIssue(`${path}.${index}`, `${label} #${index + 1}`, `Duplicate value "${keyStr}" is not allowed.`);
            }
            seen.add(keyStr);
          }
        }
        if (propSchema.items) {
          for (let index = 0; index < list.length; index += 1) {
            const itemPath = `${path}.${index}`;
            const itemLabel = `${label} #${index + 1}`;
            const itemDraft = Object.prototype.hasOwnProperty.call(drafts, itemPath)
              ? drafts[itemPath]
              : String(list[index] ?? '');
            if (propSchema.items.type === 'number' || propSchema.items.type === 'integer') {
              const res = validateNumericDraft(itemDraft, {
                label: itemLabel,
                min: propSchema.items.minimum,
                max: propSchema.items.maximum,
                step: propSchema.items.multipleOf,
                integer: propSchema.items.type === 'integer',
                unit: propSchema.items.unit
              });
              if (!res.ok) pushIssue(itemPath, itemLabel, res.message);
            } else if (propSchema.items.type === 'string') {
              const err = validateStringField(itemDraft, propSchema.items, true, itemLabel);
              if (err) pushIssue(itemPath, itemLabel, err);
            }
          }
        }
      }
    }
  }

  visitObject(schema, value, '');
  return issues;
}
