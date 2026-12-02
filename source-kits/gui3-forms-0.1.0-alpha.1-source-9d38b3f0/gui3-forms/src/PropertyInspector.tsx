import {useId, type CSSProperties, type FormEvent, type ReactNode} from 'react';
import {CollapsibleSection} from '@gui3/containers';
import {Badge} from '@gui3/primitives';
import {ValidationSummary, type FocusFieldCommand} from './ValidationSummary.js';
import type {FieldValidationIssue} from './validation.js';

export interface InspectorSectionSpec {
  readonly id: string;
  readonly title: string;
  readonly defaultOpen?: boolean;
  readonly actions?: ReactNode;
  readonly children: ReactNode;
}

export type PropertyInspectorCommand =
  | FocusFieldCommand
  | {
      readonly type: 'submitInspector';
      readonly subjectId?: string | number;
      readonly entityId?: number;
    };

export interface PropertyInspectorProps {
  readonly title: string;
  readonly subjectId?: string | number;
  readonly subjectBadge?: string;
  readonly entityId?: number;
  readonly fluid?: boolean;
  readonly issues?: readonly FieldValidationIssue[];
  readonly summaryTitle?: string;
  readonly headerActions?: ReactNode;
  readonly sections?: readonly InspectorSectionSpec[];
  readonly footer?: ReactNode;
  readonly children?: ReactNode;
  readonly onCommand?: (command: PropertyInspectorCommand) => void;
  readonly className?: string;
  readonly style?: CSSProperties;
}

export function PropertyInspector({
  title,
  subjectId,
  subjectBadge,
  entityId,
  fluid = false,
  issues = [],
  summaryTitle,
  headerActions,
  sections,
  footer,
  children,
  onCommand,
  className,
  style
}: PropertyInspectorProps) {
  const headingId = useId();

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    onCommand?.({
      type: 'submitInspector',
      ...(subjectId === undefined ? {} : {subjectId}),
      ...(entityId === undefined ? {} : {entityId})
    });
  }

  return (
    <form
      noValidate
      aria-labelledby={headingId}
      data-subject-id={subjectId === undefined ? undefined : String(subjectId)}
      data-fluid={fluid ? 'true' : undefined}
      className={['g3-inspector', className].filter(Boolean).join(' ')}
      style={style}
      onSubmit={handleSubmit}
    >
      <header className="g3-inspector-header">
        <h2 id={headingId} className="g3-inspector-title" title={title}>
          {title}
        </h2>
        <div className="g3-inspector-meta">
          {subjectBadge !== undefined && subjectBadge !== '' && <Badge>{subjectBadge}</Badge>}
          {headerActions}
        </div>
      </header>
      <ValidationSummary
        issues={issues}
        title={summaryTitle}
        entityId={entityId}
        onCommand={cmd => onCommand?.(cmd)}
      />
      {sections && sections.length > 0 ? (
        sections.map(section => (
          <CollapsibleSection
            key={section.id}
            title={section.title}
            defaultOpen={section.defaultOpen ?? true}
            actions={section.actions}
          >
            <div className="g3-inspector-body">{section.children}</div>
          </CollapsibleSection>
        ))
      ) : (
        <div className="g3-inspector-body">{children}</div>
      )}
      {footer !== undefined && <footer className="g3-inspector-footer">{footer}</footer>}
    </form>
  );
}
