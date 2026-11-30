import {useRef} from 'react';
import {Badge, Button} from '@gui3/primitives';
import {focusFieldById, type FieldValidationIssue} from './validation.js';

export interface FocusFieldCommand {
  readonly type: 'focusField';
  readonly fieldId: string;
  readonly controlId: string;
  readonly entityId?: number;
}

export interface ValidationSummaryProps {
  readonly issues: readonly FieldValidationIssue[];
  readonly title?: string;
  readonly entityId?: number;
  readonly onCommand?: (command: FocusFieldCommand) => void;
  readonly className?: string;
}

export function ValidationSummary({
  issues,
  title = 'Validation issues',
  entityId,
  onCommand,
  className
}: ValidationSummaryProps) {
  const liveRef = useRef<HTMLDivElement>(null);

  function activateIssue(issue: FieldValidationIssue) {
    const doc = liveRef.current?.ownerDocument;
    focusFieldById(doc, issue.controlId);
    const resolvedEntity = issue.entityId ?? entityId;
    onCommand?.(
      resolvedEntity === undefined
        ? {type: 'focusField', fieldId: issue.fieldId, controlId: issue.controlId}
        : {type: 'focusField', fieldId: issue.fieldId, controlId: issue.controlId, entityId: resolvedEntity}
    );
  }

  return (
    <div
      ref={liveRef}
      className={['g3-form-summary-live', className].filter(Boolean).join(' ')}
      aria-live="polite"
      aria-atomic="false"
    >
      {issues.length > 0 && (
        <section className="g3-form-summary" role="region" aria-label={title}>
          <div className="g3-form-summary-header">
            <h3 className="g3-form-summary-heading">{title}</h3>
            <Badge>{issues.length}</Badge>
          </div>
          <ul className="g3-form-summary-list">
            {issues.map(issue => (
              <li key={issue.fieldId + ':' + issue.controlId} className="g3-form-summary-item">
                <Button
                  className="g3-form-summary-link"
                  aria-label={`${issue.label}: ${issue.message}`}
                  onCommand={() => activateIssue(issue)}
                >
                  <span className="g3-form-summary-field">{issue.label}:</span>
                  <span>{issue.message}</span>
                </Button>
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}
