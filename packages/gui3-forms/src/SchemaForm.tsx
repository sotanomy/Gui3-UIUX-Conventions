import {useId, useState, type ReactNode} from 'react';
import {
  Button,
  Combobox,
  Input,
  SegmentedButton,
  Select,
  ToggleButton,
  type ComboboxOption,
  type CommandChoice
} from '@gui3/primitives';
import {ArrayField, type ArrayFieldCommand, type ArrayFieldItem} from './ArrayField.js';
import {HexAddressField, type HexFieldCommand} from './HexAddressField.js';
import {InspectorRow} from './InspectorRow.js';
import {NumericField, type NumericFieldCommand} from './NumericField.js';
import {PropertyInspector, type InspectorSectionSpec} from './PropertyInspector.js';
import {
  validateSchemaRecord,
  validateStringField,
  type Gui3JsonSchema
} from './schema.js';
import {
  fieldErrorId,
  fieldHintId,
  mergeDescribedBy,
  validateNumericDraft,
  type FieldValidationIssue
} from './validation.js';

export type SchemaFormCommand =
  | {
      readonly type: 'changeValue';
      readonly fieldPath: string;
      readonly value: Readonly<Record<string, unknown>>;
      readonly entityId?: number;
    }
  | {
      readonly type: 'draftChange';
      readonly fieldPath: string;
      readonly drafts: Readonly<Record<string, string>>;
      readonly issues: readonly FieldValidationIssue[];
      readonly entityId?: number;
    }
  | {
      readonly type: 'focusField';
      readonly fieldId: string;
      readonly controlId: string;
      readonly entityId?: number;
    }
  | {
      readonly type: 'discardDrafts';
      readonly entityId?: number;
    };

export interface SchemaFormProps {
  readonly title?: string;
  readonly subjectId?: string | number;
  readonly subjectBadge?: string;
  readonly entityId?: number;
  readonly fluid?: boolean;
  readonly schema: Gui3JsonSchema;
  readonly value: Readonly<Record<string, unknown>>;
  readonly onCommand: (command: SchemaFormCommand) => void;
  readonly headerActions?: ReactNode;
  readonly showDiscardFooter?: boolean;
  readonly className?: string;
}

function setNestedProperty(
  source: Readonly<Record<string, unknown>>,
  path: string,
  nextFieldValue: unknown
): Readonly<Record<string, unknown>> {
  const parts = path.split('.');
  if (parts.length === 1) {
    return {...source, [parts[0]]: nextFieldValue};
  }
  const [head, ...rest] = parts;
  const child =
    source[head] && typeof source[head] === 'object' && !Array.isArray(source[head])
      ? (source[head] as Readonly<Record<string, unknown>>)
      : {};
  return {
    ...source,
    [head]: setNestedProperty(child, rest.join('.'), nextFieldValue)
  };
}

function getNestedProperty(source: Readonly<Record<string, unknown>>, path: string): unknown {
  let cursor: unknown = source;
  for (const segment of path.split('.')) {
    if (!cursor || typeof cursor !== 'object') return undefined;
    cursor = (cursor as Readonly<Record<string, unknown>>)[segment];
  }
  return cursor;
}

export function SchemaForm({
  title,
  subjectId,
  subjectBadge,
  entityId,
  fluid = false,
  schema,
  value,
  onCommand,
  headerActions,
  showDiscardFooter = true,
  className
}: SchemaFormProps) {
  const prefixId = useId();
  const scopeKey = subjectId === undefined ? '__default__' : String(subjectId);
  const [draftMapBySubject, setDraftMapBySubject] = useState<Readonly<Record<string, Readonly<Record<string, string>>>>>({});
  const drafts = draftMapBySubject[scopeKey] ?? {};

  function controlIdForField(fieldPath: string): string {
    return `${prefixId}-sf-${fieldPath.replace(/[^a-zA-Z0-9_-]/g, '-')}`;
  }

  function withEntity<T extends object>(payload: T): T & {readonly entityId?: number} {
    return entityId === undefined ? payload : {...payload, entityId};
  }

  function updateDrafts(nextDrafts: Readonly<Record<string, string>>, fieldPath: string, nextValue = value) {
    setDraftMapBySubject(prev => ({...prev, [scopeKey]: nextDrafts}));
    const nextIssues = validateSchemaRecord({
      schema,
      value: nextValue,
      drafts: nextDrafts,
      controlIdForField,
      entityId
    });
    onCommand(withEntity({type: 'draftChange', fieldPath, drafts: nextDrafts, issues: nextIssues}));
  }

  function clearFieldDraft(fieldPath: string): Readonly<Record<string, string>> {
    if (!Object.prototype.hasOwnProperty.call(drafts, fieldPath)) return drafts;
    const copy: Record<string, string> = {...drafts};
    delete copy[fieldPath];
    return copy;
  }

  const issues = validateSchemaRecord({
    schema,
    value,
    drafts,
    controlIdForField,
    entityId
  });
  const issueByField = new Map<string, FieldValidationIssue>();
  for (const issue of issues) {
    if (!issueByField.has(issue.fieldId)) issueByField.set(issue.fieldId, issue);
  }

  function commitField(fieldPath: string, fieldVal: unknown) {
    const nextRecord = setNestedProperty(value, fieldPath, fieldVal);
    const cleanedDrafts = clearFieldDraft(fieldPath);
    setDraftMapBySubject(prev => ({...prev, [scopeKey]: cleanedDrafts}));
    onCommand(withEntity({type: 'changeValue', fieldPath, value: nextRecord}));
  }

  function renderPrimitiveRow(fieldPath: string, propSchema: Gui3JsonSchema, isRequired: boolean): ReactNode {
    const label = propSchema.title ?? fieldPath.split('.').at(-1) ?? fieldPath;
    const cid = controlIdForField(fieldPath);
    const issue = issueByField.get(fieldPath);
    const errText = issue?.message;
    const describedBy = mergeDescribedBy(
      propSchema.unit ? fieldHintId(cid) : undefined,
      errText ? fieldErrorId(cid) : undefined
    );
    const currentVal = getNestedProperty(value, fieldPath);
    const hasDraft = Object.prototype.hasOwnProperty.call(drafts, fieldPath);
    const fieldDraft = hasDraft ? drafts[fieldPath] : null;

    if (propSchema.enum && propSchema.enum.length > 0) {
      const enumValues = propSchema.enum;
      const labels = propSchema.enumLabels ?? enumValues.map(String);
      if (propSchema.uiWidget === 'segmented') {
        const segOptions: CommandChoice[] = enumValues.map((opt, idx) => ({
          id: idx,
          label: labels[idx] ?? String(opt)
        }));
        const selectedIdx = enumValues.findIndex(opt => String(opt) === String(currentVal));
        return (
          <InspectorRow
            key={fieldPath}
            controlId={cid}
            label={label}
            description={propSchema.description}
            error={errText}
            required={isRequired}
          >
            <SegmentedButton
              id={cid}
              aria-label={label}
              options={segOptions}
              value={selectedIdx >= 0 ? selectedIdx : 0}
              disabled={propSchema.readOnly}
              onCommand={seg => commitField(fieldPath, enumValues[seg.itemId])}
            />
          </InspectorRow>
        );
      }
      if (propSchema.uiWidget === 'combobox' || enumValues.length > 6) {
        const comboOptions: ComboboxOption[] = enumValues.map((opt, idx) => ({
          value: String(opt),
          label: labels[idx] ?? String(opt)
        }));
        return (
          <InspectorRow
            key={fieldPath}
            controlId={cid}
            label={label}
            description={propSchema.description}
            error={errText}
            required={isRequired}
          >
            <Combobox
              id={cid}
              options={comboOptions}
              value={String(currentVal ?? '')}
              disabled={propSchema.readOnly}
              aria-describedby={describedBy}
              aria-invalid={Boolean(errText) || undefined}
              onCommand={change => {
                const matched = enumValues.find(item => String(item) === change.value) ?? change.value;
                commitField(fieldPath, matched);
              }}
            />
          </InspectorRow>
        );
      }
      return (
        <InspectorRow
          key={fieldPath}
          controlId={cid}
          label={label}
          description={propSchema.description}
          error={errText}
          required={isRequired}
        >
          <Select
            id={cid}
            value={String(currentVal ?? enumValues[0])}
            disabled={propSchema.readOnly}
            aria-describedby={describedBy}
            aria-invalid={Boolean(errText) || undefined}
            onCommand={change => {
              const matched = enumValues.find(item => String(item) === change.value) ?? change.value;
              commitField(fieldPath, matched);
            }}
          >
            {enumValues.map((opt, idx) => (
              <option key={String(opt)} value={String(opt)}>
                {labels[idx] ?? String(opt)}
              </option>
            ))}
          </Select>
        </InspectorRow>
      );
    }

    if (propSchema.type === 'boolean') {
      const active = Boolean(currentVal);
      return (
        <InspectorRow
          key={fieldPath}
          controlId={cid}
          label={label}
          description={propSchema.description}
          error={errText}
        >
          <ToggleButton
            id={cid}
            pressed={active}
            disabled={propSchema.readOnly}
            aria-label={label}
            onCommand={() => commitField(fieldPath, !active)}
          >
            {active ? 'Enabled' : 'Disabled'}
          </ToggleButton>
        </InspectorRow>
      );
    }

    if (propSchema.type === 'number' || propSchema.type === 'integer') {
      const numericVal = typeof currentVal === 'number' && Number.isFinite(currentVal) ? currentVal : Number(propSchema.default ?? 0);
      function onNumericCommand(cmd: NumericFieldCommand) {
        if (cmd.type === 'commitNumber') {
          commitField(fieldPath, cmd.value);
        } else if (cmd.type === 'draftNumber') {
          updateDrafts({...drafts, [fieldPath]: cmd.raw}, fieldPath);
        } else if (cmd.type === 'revertDraft') {
          updateDrafts(clearFieldDraft(fieldPath), fieldPath);
        }
      }
      return (
        <InspectorRow
          key={fieldPath}
          controlId={cid}
          label={label}
          description={propSchema.description}
          unit={propSchema.unit}
          error={errText}
          dirty={hasDraft}
          required={isRequired}
        >
          <NumericField
            id={cid}
            fieldId={fieldPath}
            label={label}
            value={numericVal}
            draft={fieldDraft}
            min={propSchema.minimum}
            max={propSchema.maximum}
            exclusiveMin={propSchema.exclusiveMinimum}
            exclusiveMax={propSchema.exclusiveMaximum}
            step={propSchema.multipleOf}
            integer={propSchema.type === 'integer'}
            required={isRequired}
            unit={propSchema.unit}
            readOnly={propSchema.readOnly}
            aria-describedby={describedBy}
            aria-invalid={Boolean(errText) || undefined}
            onCommand={onNumericCommand}
          />
        </InspectorRow>
      );
    }

    if (propSchema.type === 'string' && propSchema.format === 'hex-address') {
      const hexStr = typeof currentVal === 'string' ? currentVal : String(propSchema.default ?? '0x0000_0000');
      function onHexCommand(cmd: HexFieldCommand) {
        if (cmd.type === 'commitHex') {
          commitField(fieldPath, cmd.formatted);
        } else if (cmd.type === 'draftHex') {
          updateDrafts({...drafts, [fieldPath]: cmd.raw}, fieldPath);
        } else if (cmd.type === 'revertHexDraft') {
          updateDrafts(clearFieldDraft(fieldPath), fieldPath);
        }
      }
      return (
        <InspectorRow
          key={fieldPath}
          controlId={cid}
          label={label}
          description={propSchema.description}
          error={errText}
          dirty={hasDraft}
          required={isRequired}
        >
          <HexAddressField
            id={cid}
            fieldId={fieldPath}
            label={label}
            value={hexStr}
            draft={fieldDraft}
            bitWidth={propSchema.bitWidth ?? 32}
            alignBytes={propSchema.alignBytes ?? 1}
            readOnly={propSchema.readOnly}
            aria-describedby={describedBy}
            aria-invalid={Boolean(errText) || undefined}
            onCommand={onHexCommand}
          />
        </InspectorRow>
      );
    }

    if (propSchema.type === 'array') {
      const rawArray: readonly unknown[] = Array.isArray(currentVal) ? currentVal : [];
      const itemSchema = propSchema.items ?? {type: 'string' as const};
      const items: ArrayFieldItem<string>[] = rawArray.map((entry, idx) => {
        const itemPath = `${fieldPath}.${idx}`;
        const itemDraft = Object.prototype.hasOwnProperty.call(drafts, itemPath) ? drafts[itemPath] : String(entry ?? '');
        return {
          id: `item-${idx}`,
          value: itemDraft,
          error: issueByField.get(itemPath)?.message
        };
      });
      function onArrayCommand(cmd: ArrayFieldCommand<string>) {
        if (cmd.type === 'addItem') {
          const fallback =
            itemSchema.default !== undefined
              ? itemSchema.default
              : itemSchema.type === 'number' || itemSchema.type === 'integer'
                ? itemSchema.minimum ?? 0
                : '';
          commitField(fieldPath, [...rawArray, fallback]);
        } else if (cmd.type === 'removeItem') {
          const nextArr = rawArray.filter((_, idx) => idx !== cmd.index);
          const cleaned: Record<string, string> = {};
          for (const [dk, dv] of Object.entries(drafts)) {
            if (!dk.startsWith(fieldPath + '.')) cleaned[dk] = dv;
          }
          setDraftMapBySubject(prev => ({...prev, [scopeKey]: cleaned}));
          onCommand(withEntity({type: 'changeValue', fieldPath, value: setNestedProperty(value, fieldPath, nextArr)}));
        } else if (cmd.type === 'moveItem') {
          const copy = [...rawArray];
          const [moved] = copy.splice(cmd.fromIndex, 1);
          copy.splice(cmd.toIndex, 0, moved);
          commitField(fieldPath, copy);
        } else if (cmd.type === 'changeItem') {
          const itemPath = `${fieldPath}.${cmd.index}`;
          const itemLabel = `${label} #${cmd.index + 1}`;
          if (itemSchema.type === 'number' || itemSchema.type === 'integer') {
            const check = validateNumericDraft(cmd.value, {
              label: itemLabel,
              min: itemSchema.minimum,
              max: itemSchema.maximum,
              step: itemSchema.multipleOf,
              integer: itemSchema.type === 'integer',
              unit: itemSchema.unit
            });
            if (check.ok) {
              const copy = [...rawArray];
              copy[cmd.index] = check.value;
              const nextRec = setNestedProperty(value, fieldPath, copy);
              const cleaned = clearFieldDraft(itemPath);
              setDraftMapBySubject(prev => ({...prev, [scopeKey]: cleaned}));
              onCommand(withEntity({type: 'changeValue', fieldPath: itemPath, value: nextRec}));
            } else {
              updateDrafts({...drafts, [itemPath]: cmd.value}, itemPath);
            }
          } else {
            const strErr = validateStringField(cmd.value, itemSchema, true, itemLabel);
            if (!strErr) {
              const copy = [...rawArray];
              copy[cmd.index] = cmd.value;
              const nextRec = setNestedProperty(value, fieldPath, copy);
              const cleaned = clearFieldDraft(itemPath);
              setDraftMapBySubject(prev => ({...prev, [scopeKey]: cleaned}));
              onCommand(withEntity({type: 'changeValue', fieldPath: itemPath, value: nextRec}));
            } else {
              updateDrafts({...drafts, [itemPath]: cmd.value}, itemPath);
            }
          }
        }
      }
      return (
        <div key={fieldPath} id={cid} tabIndex={-1}>
          <ArrayField
            fieldId={fieldPath}
            label={label}
            itemLabel={itemSchema.title ?? label}
            items={items}
            minItems={propSchema.minItems}
            maxItems={propSchema.maxItems}
            disabled={propSchema.readOnly}
            entityId={entityId}
            onCommand={onArrayCommand}
          />
          {errText !== undefined && (
            <p id={fieldErrorId(cid)} className="g3-form-feedback g3-form-error">
              {errText}
            </p>
          )}
        </div>
      );
    }

    // Default string field
    const strVal = hasDraft ? drafts[fieldPath] : String(currentVal ?? '');
    return (
      <InspectorRow
        key={fieldPath}
        controlId={cid}
        label={label}
        description={propSchema.description}
        unit={propSchema.unit}
        error={errText}
        dirty={hasDraft}
        required={isRequired}
      >
        <Input
          id={cid}
          value={strVal}
          readOnly={propSchema.readOnly}
          maxLength={propSchema.maxLength}
          aria-describedby={describedBy}
          aria-invalid={Boolean(errText) || undefined}
          onCommand={change => {
            const err = validateStringField(change.value, propSchema, isRequired, label);
            if (!err) {
              commitField(fieldPath, change.value);
            } else {
              updateDrafts({...drafts, [fieldPath]: change.value}, fieldPath);
            }
          }}
        />
      </InspectorRow>
    );
  }

  const rootProperties = schema.properties ?? {};
  const rootRequired = new Set(schema.required ?? []);
  const flatRows: ReactNode[] = [];
  const sections: InspectorSectionSpec[] = [];

  for (const [key, propSchema] of Object.entries(rootProperties)) {
    if (propSchema.type === 'object' && propSchema.properties) {
      const subRequired = new Set(propSchema.required ?? []);
      sections.push({
        id: key,
        title: propSchema.title ?? key,
        defaultOpen: true,
        children: (
          <div className="g3-inspector-rows">
            {Object.entries(propSchema.properties).map(([subKey, subSchema]) =>
              renderPrimitiveRow(`${key}.${subKey}`, subSchema, subRequired.has(subKey))
            )}
          </div>
        )
      });
    } else {
      flatRows.push(renderPrimitiveRow(key, propSchema, rootRequired.has(key)));
    }
  }

  const allSections: InspectorSectionSpec[] =
    sections.length > 0 && flatRows.length > 0
      ? [{id: '__general__', title: 'General', defaultOpen: true, children: <div className="g3-inspector-rows">{flatRows}</div>}, ...sections]
      : sections;

  const hasDrafts = Object.keys(drafts).length > 0;
  const footerNode =
    showDiscardFooter && hasDrafts ? (
      <Button
        onCommand={() => {
          setDraftMapBySubject(prev => ({...prev, [scopeKey]: {}}));
          onCommand(withEntity({type: 'discardDrafts'}));
        }}
      >
        Discard invalid drafts
      </Button>
    ) : undefined;

  return (
    <PropertyInspector
      title={title ?? schema.title ?? 'Properties'}
      subjectId={subjectId}
      subjectBadge={subjectBadge}
      entityId={entityId}
      fluid={fluid}
      issues={issues}
      headerActions={headerActions}
      sections={allSections.length > 0 ? allSections : undefined}
      footer={footerNode}
      className={className}
      onCommand={cmd => {
        if (cmd.type === 'focusField') {
          onCommand(cmd);
        }
      }}
    >
      {allSections.length === 0 && <div className="g3-inspector-rows">{flatRows}</div>}
    </PropertyInspector>
  );
}
