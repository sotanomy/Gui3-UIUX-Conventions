import { useId, useState, type ReactNode } from 'react';
import { Button } from '@gui3/primitives';

/** N07 Tier-2 Specialized Workspace Frames (v0.13.0): eight slot-based frames; hosts supply the live content. */

export interface BreadcrumbSegment { readonly id: string; readonly label: string; }
export interface BreadcrumbsBarProps {
  readonly label?: string;
  readonly segments: readonly BreadcrumbSegment[];
  readonly onNavigate?: (id: string) => void;
}
/** Path breadcrumbs: every segment is a button; the last one is the current location. */
export function BreadcrumbsBar({label = 'Breadcrumbs', segments, onNavigate}: BreadcrumbsBarProps) {
  return <nav className="g3-breadcrumbs" aria-label={label}>
    <ol className="g3-breadcrumbs-list">
      {segments.map((segment, index) => {
        const current = index === segments.length - 1;
        return <li key={segment.id} className="g3-breadcrumbs-item">
          <Button className="g3-breadcrumbs-segment" aria-current={current ? 'location' : undefined}
            onCommand={() => onNavigate?.(segment.id)}>{segment.label}</Button>
        </li>;
      })}
    </ol>
  </nav>;
}

export interface FloatingPaletteProps {
  readonly label: string;
  readonly dock?: 'start' | 'end' | 'float';
  readonly onDockChange?: (dock: 'start' | 'end' | 'float') => void;
  readonly children?: ReactNode;
}
/** Dockable tool or property palette: a labelled region with dock buttons (start, end, float). */
export function FloatingPalette({label, dock = 'float', onDockChange, children}: FloatingPaletteProps) {
  return <section className="g3-floating-palette" role="group" aria-label={label} data-dock={dock}>
    <header className="g3-floating-palette-header">
      <h3>{label}</h3>
      {(['start', 'float', 'end'] as const).map(target =>
        <Button key={target} className="g3-floating-palette-dock" aria-pressed={dock === target}
          onCommand={() => onDockChange?.(target)}>{target}</Button>)}
    </header>
    <div className="g3-floating-palette-body">{children}</div>
  </section>;
}

export interface FindWidgetProps {
  readonly label?: string;
  readonly query: string;
  readonly matchCount: number;
  readonly activeMatch?: number;
  readonly onQueryChange: (query: string) => void;
  readonly onNext?: () => void;
  readonly onPrevious?: () => void;
  readonly onClose?: () => void;
}
/** Find widget: query field, match counter and next/previous/close; Enter and Shift+Enter step, Escape closes. */
export function FindWidget({label = 'Find', query, matchCount, activeMatch = 0, onQueryChange, onNext, onPrevious, onClose}: FindWidgetProps) {
  const status = matchCount === 0 ? 'No results' : `${activeMatch + 1} of ${matchCount}`;
  return <div className="g3-find-widget" role="search" aria-label={label}>
    <input className="g3-find-input" type="text" aria-label={label} value={query}
      onChange={event => onQueryChange(event.target.value)}
      onKeyDown={event => {
        if (event.key === 'Enter') { event.preventDefault(); (event.shiftKey ? onPrevious : onNext)?.(); }
        else if (event.key === 'Escape') { event.preventDefault(); onClose?.(); }
      }}/>
    <span className="g3-find-status" role="status" aria-live="polite">{status}</span>
    <Button className="g3-find-action" aria-label="Previous match" onCommand={() => onPrevious?.()}>↑</Button>
    <Button className="g3-find-action" aria-label="Next match" onCommand={() => onNext?.()}>↓</Button>
    <Button className="g3-find-action" aria-label="Close find" onCommand={() => onClose?.()}>×</Button>
  </div>;
}

export interface NotificationItem {
  readonly id: string;
  readonly severity: 'info' | 'warning' | 'error';
  readonly message: string;
}
export interface NotificationCenterProps {
  readonly label?: string;
  readonly items: readonly NotificationItem[];
  readonly onDismiss?: (id: string) => void;
  readonly onClearAll?: () => void;
}
/** Notification stack: a polite live region; errors are announced assertively. */
export function NotificationCenter({label = 'Notifications', items, onDismiss, onClearAll}: NotificationCenterProps) {
  return <section className="g3-notification-center" aria-label={label}>
    <header className="g3-notification-header">
      <h3>{label} ({items.length})</h3>
      <Button className="g3-notification-clear" disabled={items.length === 0} onCommand={() => onClearAll?.()}>Clear all</Button>
    </header>
    <ul className="g3-notification-list" role="log" aria-live="polite">
      {items.map(item => <li key={item.id} className="g3-notification" data-severity={item.severity}
        role={item.severity === 'error' ? 'alert' : undefined}>
        <span className="g3-notification-message">{item.message}</span>
        <Button className="g3-notification-dismiss" aria-label={`Dismiss: ${item.message}`} onCommand={() => onDismiss?.(item.id)}>×</Button>
      </li>)}
    </ul>
  </section>;
}

export interface ViewportFrameProps {
  readonly label: string;
  readonly toolbar?: ReactNode;
  readonly children?: ReactNode;
}
function ViewportFrame({label, toolbar, children, kind}: ViewportFrameProps & {kind: string}) {
  const id = useId();
  return <section className={`g3-viewport-frame g3-${kind}`} aria-labelledby={id} data-kind={kind}>
    <header className="g3-viewport-header"><h3 id={id}>{label}</h3>{toolbar}</header>
    <div className="g3-viewport-body" tabIndex={0}>{children}</div>
  </section>;
}
export interface CanvasViewportFrameProps extends ViewportFrameProps {
  readonly zoom?: number;
  readonly onZoomChange?: (zoom: number) => void;
}
/** Pannable, zoomable canvas frame: +/- keys and the zoom buttons step by 10%, bounded 10%..400%. */
export function CanvasViewportFrame({zoom = 1, onZoomChange, ...rest}: CanvasViewportFrameProps) {
  const step = (delta: number) => onZoomChange?.(Math.min(4, Math.max(0.1, Math.round((zoom + delta) * 100) / 100)));
  return <ViewportFrame kind="canvas-viewport" {...rest} toolbar={<>
    <Button className="g3-viewport-action" aria-label="Zoom out" onCommand={() => step(-0.1)}>−</Button>
    <span className="g3-viewport-zoom" role="status">{Math.round(zoom * 100)}%</span>
    <Button className="g3-viewport-action" aria-label="Zoom in" onCommand={() => step(0.1)}>+</Button>
    {rest.toolbar}
  </>}/>;
}
/** Time-axis viewport with lanes supplied by the host (waveform, DAW ruler). */
export function TimelineViewportFrame(props: ViewportFrameProps) { return <ViewportFrame kind="timeline-viewport" {...props}/>; }

export interface TerminalChannel { readonly id: string; readonly title: string; }
export interface TerminalOutputFrameProps extends ViewportFrameProps {
  readonly channels: readonly TerminalChannel[];
  readonly activeChannel: string;
  readonly onChannelChange?: (id: string) => void;
}
/** Terminal / output host: channel tabs above a scrollback region the host fills. */
export function TerminalOutputFrame({channels, activeChannel, onChannelChange, ...rest}: TerminalOutputFrameProps) {
  return <ViewportFrame kind="terminal-output" {...rest} toolbar={<div role="tablist" aria-label="Output channels" className="g3-terminal-channels">
    {channels.map(channel => <Button key={channel.id} role="tab" aria-selected={channel.id === activeChannel}
      className="g3-terminal-channel" onCommand={() => onChannelChange?.(channel.id)}>{channel.title}</Button>)}
  </div>}/>;
}

export interface ConversationMessage { readonly id: string; readonly author: string; readonly text: string; }
export interface ConversationThreadFrameProps {
  readonly label?: string;
  readonly messages: readonly ConversationMessage[];
  readonly onSend: (text: string) => void;
}
/** Message viewport with a composer: Enter sends, Shift+Enter inserts a newline. */
export function ConversationThreadFrame({label = 'Conversation', messages, onSend}: ConversationThreadFrameProps) {
  const [draft, setDraft] = useState('');
  const send = () => { const text = draft.trim(); if (text) { onSend(text); setDraft(''); } };
  return <section className="g3-conversation" aria-label={label}>
    <ol className="g3-conversation-messages" role="log" aria-live="polite" tabIndex={0}>
      {messages.map(message => <li key={message.id} className="g3-conversation-message">
        <strong className="g3-conversation-author">{message.author}</strong> <span>{message.text}</span>
      </li>)}
    </ol>
    <div className="g3-conversation-composer">
      <textarea className="g3-conversation-input" aria-label="Message" value={draft} rows={2}
        onChange={event => setDraft(event.target.value)}
        onKeyDown={event => { if (event.key === 'Enter' && !event.shiftKey) { event.preventDefault(); send(); } }}/>
      <Button className="g3-conversation-send" disabled={!draft.trim()} onCommand={send}>Send</Button>
    </div>
  </section>;
}
