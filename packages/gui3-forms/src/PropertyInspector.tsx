import {useId, useRef, useState, type CSSProperties, type FormEvent, type ReactNode} from 'react';
import {flushSync} from 'react-dom';
import {CollapsibleSection} from '@gui3/containers';
import {Badge} from '@gui3/primitives';
import {ValidationSummary, type FocusFieldCommand} from './ValidationSummary.js';
import {focusFieldById, type FieldValidationIssue} from './validation.js';
import {useHostLayoutEffect} from './useHostLayoutEffect.js';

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

type ClosedSections = Map<HTMLDivElement, () => void>;

function InspectorSection({section, closed}: {section: InspectorSectionSpec; closed: ClosedSections}) {
  const [open, setOpen] = useState(section.defaultOpen ?? true);
  const content = useRef<HTMLDivElement>(null);

  useHostLayoutEffect(() => {
    const body = content.current;
    if (!body || open) return;
    closed.set(body, () => setOpen(true));
    return () => { closed.delete(body); };
  }, [open, closed]);

  return <CollapsibleSection title={section.title} open={open} onOpenChange={setOpen} actions={section.actions}>
    <div ref={content} className="g3-inspector-body">{section.children}</div>
  </CollapsibleSection>;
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
  const closed = useRef<ClosedSections>(new Map());
  const form = useRef<HTMLFormElement>(null);

  function focusIssue(command: FocusFieldCommand) {
    const owner = form.current?.ownerDocument;
    const field = owner?.getElementById(command.controlId);
    if (field && owner?.activeElement !== field) {
      for (const [body, reveal] of closed.current) {
        if (body.contains(field)) {
          // Finish the owning section's React update before focusing the previously hidden field.
          flushSync(reveal);
          focusFieldById(owner, command.controlId);
          break;
        }
      }
    }
    onCommand?.(command);
  }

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
      ref={form}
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
        onCommand={focusIssue}
      />
      {sections && sections.length > 0 ? (
        sections.map(section => (
          <InspectorSection key={section.id} section={section} closed={closed.current}/>
        ))
      ) : (
        <div className="g3-inspector-body">{children}</div>
      )}
      {footer !== undefined && <footer className="g3-inspector-footer">{footer}</footer>}
    </form>
  );
}
