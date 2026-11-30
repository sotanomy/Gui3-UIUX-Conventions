import React, { useEffect, useId, useState } from 'react';
import { BasePressable } from '@gui3/ux-core';
import './linked-inspection.css';

// Each projection resolves the same stable ID into this illustrative capture.
const events = [
  {
    id: 'E01',
    time: 0,
    signal: 'Request',
    title: 'Request issued',
    detail: 'The client submits one work item.',
  },
  {
    id: 'E02',
    time: 14,
    signal: 'Queue',
    title: 'Job queued',
    detail: 'The queue accepts the work item.',
  },
  {
    id: 'E03',
    time: 31,
    signal: 'Worker',
    title: 'Worker started',
    detail: 'The worker begins a processing cycle.',
  },
  {
    id: 'E04',
    time: 47,
    signal: 'Queue',
    title: 'Job dequeued',
    detail: 'The worker takes the item from the queue.',
  },
  {
    id: 'E05',
    time: 64,
    signal: 'Worker',
    title: 'Job finished',
    detail: 'Processing completes and the worker records its result.',
  },
  {
    id: 'E06',
    time: 80,
    signal: 'Request',
    title: 'Completion acknowledged',
    detail: 'The client receives the completion acknowledgement.',
  },
];
const signals = ['Request', 'Queue', 'Worker'];
const endTime = events[events.length - 1].time;
const axis = [0, 20, 40, 60, endTime];
const timeLabel = (time) => time + ' µs';
const position = (time) => (100 * time) / endTime + '%';
const signedTime = (value) => (value > 0 ? '+' : '') + timeLabel(value);

function Timeline({ selected, onSelect }) {
  const name = useId();
  return (
    <div
      className="linked-timeline"
      role="radiogroup"
      aria-label="Timeline events"
    >
      <div className="linked-axis-title" aria-hidden="true">
        Time (µs)
      </div>
      <div className="linked-axis" aria-hidden="true">
        <div className="linked-scale">
          {axis.map((t) => (
            <span key={t} style={{ '--at': position(t) }}>
              {t}
            </span>
          ))}
        </div>
      </div>
      <div className="linked-lanes" aria-hidden="true">
        {signals.map((signal) => (
          <span key={signal}>{signal}</span>
        ))}
      </div>
      <div className="linked-tracks">
        <div className="linked-geometry">
          {axis.map((t) => (
            <i
              aria-hidden="true"
              className="linked-tick"
              key={t}
              style={{ '--at': position(t) }}
            />
          ))}
          {signals.map((signal, lane) => (
            <i
              aria-hidden="true"
              className="linked-lane-line"
              key={signal}
              style={{ '--lane': lane }}
            />
          ))}
          <i
            aria-hidden="true"
            className="linked-cursor"
            style={{ '--at': position(selected.time) }}
          />
          {events.map((event) => (
            <label
              key={event.id}
              className="linked-marker"
              style={{
                '--at': position(event.time),
                '--lane': signals.indexOf(event.signal),
              }}
              title={
                event.id + ' · ' + event.title + ' · ' + timeLabel(event.time)
              }
            >
              <input
                type="radio"
                name={name}
                value={event.id}
                checked={event.id === selected.id}
                aria-label={
                  event.id + ' · ' + event.title + ' · ' + timeLabel(event.time)
                }
                onChange={() => onSelect(event.id, 'timeline')}
              />
              <span aria-hidden="true">{event.id.slice(1)}</span>
            </label>
          ))}
        </div>
      </div>
    </div>
  );
}

function EventList({ selected, onSelect }) {
  return (
    <table className="linked-list" aria-label="Capture event list">
      <thead>
        <tr>
          <th scope="col">Time</th>
          <th scope="col">Signal</th>
          <th scope="col">Event</th>
        </tr>
      </thead>
      <tbody>
        {events.map((event) => (
          <tr key={event.id} data-current={event.id === selected.id}>
            <td>{timeLabel(event.time)}</td>
            <td>{event.signal}</td>
            <td>
              <BasePressable
                aria-pressed={event.id === selected.id}
                aria-label={'Select ' + event.id + ' · ' + event.title}
                onCommand={() => onSelect(event.id, 'event list')}
              >
                <code>{event.id}</code>
                <span>{event.title}</span>
              </BasePressable>
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}

export default function LinkedInspection({ navigate, emit, report }) {
  const [selectedId, setSelectedId] = useState(events[0].id);
  const [referenceId, setReferenceId] = useState(null);
  const [perspective, setPerspective] = useState('Timing');
  const selected = events.find((event) => event.id === selectedId);
  const reference = events.find((event) => event.id === referenceId);
  const next = events.find(
    (event) => event.signal === selected.signal && event.time > selected.time
  );

  useEffect(() => {
    report({
      Event: selected.id + ' · ' + selected.title,
      Signal: selected.signal,
      Time: timeLabel(selected.time),
      Perspective: perspective,
      Comparison: reference
        ? reference.id + ' · ' + signedTime(selected.time - reference.time)
        : 'None',
    });
  }, [selected, reference, perspective, report]);

  function select(id, surface) {
    if (id === selectedId) return;
    setSelectedId(id);
    emit('capture.select', id + ' · ' + surface);
  }

  function compare() {
    const id = reference ? null : selectedId;
    setReferenceId(id);
    emit('capture.reference', id ?? 'cleared');
  }

  function changeView(view) {
    if (view === perspective) return;
    setPerspective(view);
    emit('capture.perspective', view + ' · ' + selectedId);
  }

  return (
    <div className="linked-example">
      <section className="linked-surface" aria-label="Sample capture">
        <header className="linked-head">
          <div>
            <h2>Request capture</h2>
            <small>Sample · 6 events · 80 µs</small>
          </div>
          <div
            className="linked-switch"
            role="group"
            aria-label="Capture perspective"
          >
            {['Timing', 'Details'].map((view) => (
              <BasePressable
                key={view}
                aria-pressed={view === perspective}
                onCommand={() => changeView(view)}
              >
                {view}
              </BasePressable>
            ))}
          </div>
        </header>
        {perspective === 'Timing' ? (
          <Timeline selected={selected} onSelect={select} />
        ) : (
          <div className="linked-detail">
            <h3>
              <code>{selected.id}</code>
              {selected.title}
            </h3>
            <p>{selected.detail}</p>
            <dl>
              <dt>Signal</dt>
              <dd>{selected.signal}</dd>
              <dt>Time</dt>
              <dd>{timeLabel(selected.time)}</dd>
            </dl>
          </div>
        )}
        <div className="linked-context">
          <strong>
            {selected.id} · {selected.title}
          </strong>
          <div className="linked-actions">
            <BasePressable
              className="linked-action"
              disabled={!next}
              title={
                next
                  ? next.title + ' · ' + timeLabel(next.time)
                  : 'Last event on this signal'
              }
              onCommand={() => next && select(next.id, 'next on signal')}
            >
              Next on {selected.signal}
            </BasePressable>
            <BasePressable
              className="linked-action"
              onCommand={compare}
              aria-label={
                reference
                  ? 'Clear comparison reference'
                  : 'Set comparison reference'
              }
            >
              {reference ? 'Clear reference' : 'Set reference'}
            </BasePressable>
          </div>
        </div>
        {reference && (
          <section className="linked-comparison" aria-label="Event comparison">
            <span>
              Reference <b>{reference.id}</b> at {timeLabel(reference.time)}
            </span>
            <span>
              Selection <b>{selected.id}</b> at {timeLabel(selected.time)}
            </span>
            <strong>Δ {signedTime(selected.time - reference.time)}</strong>
          </section>
        )}
        <EventList selected={selected} onSelect={select} />
      </section>
      <p className="linked-foot">
        <span>
          Atlas owns the capture, selection and comparison. Commands use
        </span>{' '}
        <BasePressable onCommand={() => navigate('BasePressable')}>
          BasePressable
        </BasePressable>
        .
      </p>
    </div>
  );
}
