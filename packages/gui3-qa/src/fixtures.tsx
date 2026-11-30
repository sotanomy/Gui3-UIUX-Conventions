import type { ReactElement } from 'react';
import { Icon } from '@gui3/ux-core';
import {
  Badge,
  Button,
  IconButton,
  Input,
  Popover,
  ToggleButton
} from '@gui3/primitives';
import type { Gui3Theme, Gui3Density, Gui3RailMode, Gui3TabMode } from './matrix.js';

export interface QaSubjectRecord {
  readonly id: number;
  readonly code: string;
  readonly label: string;
  readonly status: 'pass' | 'watch' | 'fail';
}

export type QaHarnessCommand =
  | { readonly type: 'select'; readonly targetId: number }
  | { readonly type: 'pin'; readonly targetId: number; readonly pressed: boolean }
  | { readonly type: 'filter'; readonly query: string }
  | { readonly type: 'reset-filter'; readonly targetId: number }
  | { readonly type: 'copy'; readonly targetId: number };

export interface QaHarnessFixtureProps {
  readonly theme?: Gui3Theme;
  readonly density?: Gui3Density;
  readonly rail?: Gui3RailMode;
  readonly tabs?: Gui3TabMode;
  readonly selectedId?: number;
  readonly pinned?: boolean;
  readonly filterQuery?: string;
  readonly subjects?: readonly QaSubjectRecord[];
  readonly onCommand?: (command: QaHarnessCommand) => void;
}

export const DEFAULT_QA_SUBJECTS: readonly QaSubjectRecord[] = Object.freeze([
  Object.freeze({ id: 0, code: 'SIG-00', label: 'Clock lane A', status: 'pass' }),
  Object.freeze({ id: 1, code: 'SIG-01', label: 'Reset bridge', status: 'watch' }),
  Object.freeze({ id: 2, code: 'SIG-02', label: 'Aux bus sync', status: 'pass' })
]);

export function QaHarnessFixture(props: QaHarnessFixtureProps): ReactElement {
  const {
    theme = 'light',
    density = 'compact',
    rail = 'regular',
    tabs = 'regular',
    selectedId = 0,
    pinned = false,
    filterQuery = '',
    subjects = DEFAULT_QA_SUBJECTS,
    onCommand
  } = props;

  const emit = (command: QaHarnessCommand): void => {
    if (onCommand !== undefined) onCommand(command);
  };

  return (
    <section
      className="gui3-root"
      data-gui3-theme={theme}
      data-gui3-density={density}
      data-gui3-chrome={rail}
      data-gui3-tabs={tabs}
      aria-label="GUI3 QA Conformance Subject"
    >
      <div className="gui3-qa-harness">
        <div className="gui3-qa-ribbon" role="toolbar" aria-label="QA conformance commands">
          <Input
            aria-label="Search signals"
            value={filterQuery}
            placeholder="Filter…"
            onChange={(event) => emit({ type: 'filter', query: event.currentTarget.value })}
          />
          <div className="gui3-qa-actions">
            <ToggleButton
              pressed={pinned}
              aria-label="Pin subject"
              onPressedChange={(next) => emit({ type: 'pin', targetId: selectedId, pressed: next })}
            >
              <Icon name="inspect" size="standard" />
              Pin
            </ToggleButton>
            <Popover
              label="Filter rules"
              trigger={
                <Button aria-label="Filter">
                  <Icon name="filter" size="standard" />
                  Filter
                </Button>
              }
            >
              <p>Zero-shift anchored filter rules.</p>
              <Button onCommand={() => emit({ type: 'reset-filter', targetId: selectedId })}>
                Reset rules
              </Button>
            </Popover>
            <IconButton
              icon="copy"
              label="Copy row"
              onCommand={() => emit({ type: 'copy', targetId: selectedId })}
            />
          </div>
        </div>
        <div className="gui3-qa-header">
          <span>Inspected signal</span>
          <Badge>{`${subjects.length} rows`}</Badge>
        </div>
        <div className="gui3-qa-actions" role="group" aria-label="Signal rows">
          {subjects.map((item) => (
            <ToggleButton
              key={item.id}
              pressed={item.id === selectedId}
              aria-label={`Select ${item.code}`}
              onPressedChange={() => emit({ type: 'select', targetId: item.id })}
            >
              {item.code}
            </ToggleButton>
          ))}
        </div>
        <div className="gui3-qa-status" role="status" aria-live="polite">
          <span className="gui3-qa-mono">{`Active ID: ${selectedId}`}</span>
          <span>{`${theme} · ${density}`}</span>
        </div>
      </div>
    </section>
  );
}
