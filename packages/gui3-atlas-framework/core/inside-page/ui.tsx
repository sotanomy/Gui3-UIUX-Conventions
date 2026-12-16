// Small desktop primitives shared by every page. Each one sizes itself from
// the N03 token variables in styles.ts, never from literal pixel values.
import React, { useCallback, useEffect, useId, useRef, useState } from 'react';
import { Icon } from '../CoreIcon';
import { tokenValue } from './tokens';

export { Icon };

export const DensityContext = React.createContext<string>('dense');

export function Page(props: { children: React.ReactNode; label: string; onKeyDown?: React.KeyboardEventHandler }) {
  const density = React.useContext(DensityContext);
  return (
    <section className="ip-page" data-gui3-density={density === 'default' ? undefined : density} aria-label={props.label} onKeyDown={props.onKeyDown}>
      {props.children}
    </section>
  );
}

/** Page toolbar. The editor tab names the page, so the toolbar draws no title of its own. */
export function Toolbar(props: { label: string; title?: string; children: React.ReactNode; trailing?: React.ReactNode }) {
  // One line that never wraps: what does not fit moves, last first, into a More popup at the end (inside-pages.md, Page toolbar).
  const items = React.Children.toArray(props.children);
  const bar = useRef<HTMLDivElement | null>(null);
  const tail = useRef<HTMLSpanElement | null>(null);
  const moreBtn = useRef<HTMLButtonElement | null>(null);
  const widths = useRef<number[]>([]);
  const [shown, setShown] = useState(items.length);
  const [moreOpen, setMoreOpen] = useState(false);
  const fit = useCallback(() => {
    const el = bar.current;
    if (!el) return;
    el.querySelectorAll<HTMLElement>(':scope > [data-ip-titem]').forEach((c) => {
      widths.current[Number(c.dataset.ipTitem)] = c.getBoundingClientRect().width;
    });
    const cs = getComputedStyle(el);
    const gap = parseFloat(cs.columnGap) || 0;
    const room = el.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight) - (tail.current ? tail.current.getBoundingClientRect().width + gap : 0);
    const used = (n: number) => widths.current.slice(0, n).reduce((a, w) => a + (w ?? 0) + gap, 0);
    let n = items.length;
    if (used(n) - gap > room + 0.5) {
      const more = parseFloat(cs.getPropertyValue('--ip-density-action-target-size')) || 24;
      while (n > 0 && used(n) + more > room + 0.5) n -= 1;
    }
    setShown((prev) => (prev === n ? prev : n));
  }, [items.length]);
  useEffect(() => {
    const el = bar.current;
    if (!el || typeof ResizeObserver === 'undefined') return;
    const ro = new ResizeObserver(() => fit());
    ro.observe(el);
    fit();
    return () => ro.disconnect();
  }, [fit]);
  useEffect(() => {
    if (shown >= items.length) setMoreOpen(false);
  }, [shown, items.length]);
  const closeMore = useCallback(() => setMoreOpen(false), []);
  const pop = usePopover(closeMore, moreOpen, moreBtn);
  const hidden = items.slice(shown);
  return (
    <div className="ip-toolbar" role="toolbar" aria-label={props.label} ref={bar}>
      {items.slice(0, shown).map((c, i) => (
        <span key={i} className="ip-titem" data-ip-titem={i}>
          {c}
        </span>
      ))}
      {hidden.length > 0 && (
        <span className="ip-titem">
          <button
            ref={moreBtn}
            type="button"
            className="ip-ibtn"
            aria-label={`More actions, ${hidden.length} hidden`}
            title="More actions"
            aria-haspopup="dialog"
            aria-expanded={moreOpen}
            onClick={() => setMoreOpen((v) => !v)}
          >
            <Icon name="ellipsis" />
          </button>
          {moreOpen && (
            <div className="ip-pop ip-tmore" ref={pop.ref} onKeyDown={pop.onKeyDown} role="dialog" aria-label={`More ${props.label.toLowerCase()}`}>
              {hidden}
            </div>
          )}
        </span>
      )}
      {props.trailing && <span className="ip-grow" />}
      {props.trailing && <span className="ip-titem" ref={tail}>{props.trailing}</span>}
    </div>
  );
}

export const Sep = () => <span className="ip-tsep" aria-hidden="true" />;

export function IconButton(props: {
  icon: string;
  label: string;
  shortcut?: string;
  pressed?: boolean;
  disabled?: boolean;
  onClick?: () => void;
  id?: string;
  'aria-haspopup'?: 'menu' | 'dialog' | 'true';
  'aria-expanded'?: boolean;
  'aria-controls'?: string;
}) {
  const { icon, label, shortcut, pressed, disabled, onClick, ...rest } = props;
  // The tooltip is the page's own Tip, so it opens on keyboard focus and follows the tooltip tokens.
  return (
    <Tip text={shortcut ? `${label} (${shortcut})` : label}>
      <button
        type="button"
        className="ip-ibtn"
        aria-label={label}
        aria-keyshortcuts={shortcut}
        aria-pressed={pressed === undefined ? undefined : pressed}
        disabled={disabled}
        onClick={onClick}
        {...rest}
      >
        <Icon name={icon} />
      </button>
    </Tip>
  );
}

export function Button(props: {
  children: React.ReactNode;
  primary?: boolean;
  dialog?: boolean;
  disabled?: boolean;
  onClick?: () => void;
  id?: string;
  title?: string;
  buttonRef?: React.Ref<HTMLButtonElement>;
}) {
  return (
    <button
      ref={props.buttonRef}
      type="button"
      id={props.id}
      title={props.title}
      className={`ip-btn${props.primary ? ' ip-primary' : ''}${props.dialog ? ' ip-dialog-btn' : ''}`}
      disabled={props.disabled}
      onClick={props.onClick}
    >
      {props.children}
    </button>
  );
}

export function Search(props: { label: string; value: string; onChange: (v: string) => void; placeholder?: string; width?: number | string }) {
  return (
    <span className="ip-search" style={{ width: props.width ?? 180 }}>
      <Icon name="search" />
      <input
        className="ip-input"
        type="search"
        aria-label={props.label}
        placeholder={props.placeholder ?? props.label}
        value={props.value}
        onChange={(e) => props.onChange(e.target.value)}
      />
    </span>
  );
}

/** Mutually exclusive options as a radiogroup: one Tab stop, arrows move. */
export function Segmented<T extends string>(props: {
  label: string;
  value: T;
  options: readonly { value: T; label: string; icon?: string }[];
  onChange: (v: T) => void;
  iconOnly?: boolean;
}) {
  const refs = useRef<(HTMLButtonElement | null)[]>([]);
  const idx = props.options.findIndex((o) => o.value === props.value);
  const move = (delta: number) => {
    const n = (idx + delta + props.options.length) % props.options.length;
    props.onChange(props.options[n].value);
    refs.current[n]?.focus();
  };
  return (
    <span className="ip-seg" role="radiogroup" aria-label={props.label}>
      {props.options.map((o, i) => (
        <button
          key={o.value}
          ref={(el) => {
            refs.current[i] = el;
          }}
          type="button"
          role="radio"
          aria-checked={o.value === props.value}
          aria-label={props.iconOnly ? o.label : undefined}
          title={props.iconOnly ? o.label : undefined}
          tabIndex={o.value === props.value ? 0 : -1}
          onClick={() => props.onChange(o.value)}
          onKeyDown={(e) => {
            if (e.key === 'ArrowRight' || e.key === 'ArrowDown') {
              e.preventDefault();
              move(1);
            } else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') {
              e.preventDefault();
              move(-1);
            }
          }}
        >
          {o.icon && <Icon name={o.icon} />}
          {!props.iconOnly && o.label}
        </button>
      ))}
    </span>
  );
}

export function Section(props: { title: string; children: React.ReactNode; defaultOpen?: boolean; actions?: React.ReactNode }) {
  const [open, setOpen] = useState(props.defaultOpen ?? true);
  const bodyId = useId();
  return (
    <div className="ip-section">
      <div className="ip-row" style={{ gap: 0 }}>
        <button type="button" className="ip-section-head" aria-expanded={open} aria-controls={bodyId} onClick={() => setOpen(!open)}>
          <Icon name={open ? 'chevron-down' : 'chevron-right'} />
          {props.title}
        </button>
        {props.actions && <span className="ip-section-actions">{props.actions}</span>}
      </div>
      {open && (
        <div className="ip-section-body" id={bodyId}>
          {props.children}
        </div>
      )}
    </div>
  );
}

/** Label column plus control. Pass a render function to get the input id. */
export function Field(props: {
  label: string;
  children: (id: string) => React.ReactNode;
  hint?: string;
  error?: string;
  right?: boolean;
}) {
  const id = useId();
  return (
    <div className={`ip-field${props.right ? ' ip-right' : ''}`}>
      <label htmlFor={id} title={props.label}>
        {props.right ? `${props.label}:` : props.label}
      </label>
      {props.children(id)}
      {props.error && (
        <span className="ip-error" id={`${id}-err`} role="alert">
          <Icon name="error" /> {props.error}
        </span>
      )}
      {!props.error && props.hint && <span className="ip-hint">{props.hint}</span>}
    </div>
  );
}

/** A read-only value: selectable mono text, not a disabled input. */
export function Fact(props: { label: string; value: React.ReactNode; unit?: string }) {
  return (
    <div className="ip-field">
      <span className="ip-label">{props.label}</span>
      <span className="ip-fact">
        {props.value}
        {props.unit && <span className="ip-unit">{props.unit}</span>}
      </span>
    </div>
  );
}

/**
 * The page's readout line. It is not announced by default, because streaming values (a line count, an age in
 * seconds) would talk over the user; pass `live` only for a readout whose changes are discrete events.
 */
export function Readout(props: { label: string; items: readonly [string, React.ReactNode][]; children?: React.ReactNode; live?: boolean }) {
  return (
    <div className="ip-readout" role="group" aria-label={props.label} aria-live={props.live ? 'polite' : undefined}>
      {props.items.map(([k, v]) => (
        <span key={k}>
          {k} <b>{v}</b>
        </span>
      ))}
      {props.children}
    </div>
  );
}

/** A focusable splitter: drag, or Arrow keys by 8, Shift+Arrow by 32, Home/End to limits. */
export function Splitter(props: {
  label: string;
  value: number;
  min: number;
  max: number;
  onChange: (v: number) => void;
  horizontal?: boolean;
  invert?: boolean;
}) {
  const start = useRef<{ pos: number; value: number } | null>(null);
  const clamp = (v: number) => Math.max(props.min, Math.min(props.max, Math.round(v)));
  const sign = props.invert ? -1 : 1;
  return (
    <div
      className={`ip-splitter${props.horizontal ? ' ip-h' : ''}`}
      role="separator"
      tabIndex={0}
      aria-label={props.label}
      aria-orientation={props.horizontal ? 'horizontal' : 'vertical'}
      aria-valuenow={props.value}
      aria-valuemin={props.min}
      aria-valuemax={props.max}
      onPointerDown={(e) => {
        (e.target as HTMLElement).setPointerCapture(e.pointerId);
        start.current = { pos: props.horizontal ? e.clientY : e.clientX, value: props.value };
      }}
      onPointerMove={(e) => {
        if (!start.current) return;
        const d = (props.horizontal ? e.clientY : e.clientX) - start.current.pos;
        props.onChange(clamp(start.current.value + sign * d));
      }}
      onPointerUp={() => {
        start.current = null;
      }}
      onDoubleClick={() => props.onChange(clamp((props.min + props.max) / 2))}
      onKeyDown={(e) => {
        const step = e.shiftKey ? 32 : 8;
        const grow = props.horizontal ? 'ArrowDown' : 'ArrowRight';
        const shrink = props.horizontal ? 'ArrowUp' : 'ArrowLeft';
        if (e.key === grow) props.onChange(clamp(props.value + sign * step));
        else if (e.key === shrink) props.onChange(clamp(props.value - sign * step));
        else if (e.key === 'Home') props.onChange(props.min);
        else if (e.key === 'End') props.onChange(props.max);
        else return;
        e.preventDefault();
      }}
    />
  );
}

/** Roving selection for list-like widgets: one Tab stop, arrows, Home/End, type-ahead. */
export function useRovingList<T extends { id: string; label: string }>(items: readonly T[], initial?: string) {
  const [active, setActive] = useState<string>(initial ?? items[0]?.id ?? '');
  const typed = useRef<{ text: string; at: number }>({ text: '', at: 0 });
  useEffect(() => {
    if (items.length && !items.some((i) => i.id === active)) setActive(items[0].id);
  }, [items, active]);
  const onKeyDown = useCallback(
    (e: React.KeyboardEvent, onOpen?: (id: string) => void) => {
      const i = items.findIndex((x) => x.id === active);
      let n = i;
      if (e.key === 'ArrowDown') n = Math.min(items.length - 1, i + 1);
      else if (e.key === 'ArrowUp') n = Math.max(0, i - 1);
      else if (e.key === 'Home') n = 0;
      else if (e.key === 'End') n = items.length - 1;
      else if (e.key === 'Enter' && onOpen) {
        e.preventDefault();
        onOpen(active);
        return true;
      } else if (e.key.length === 1 && !e.ctrlKey && !e.metaKey && !e.altKey) {
        const now = Date.now();
        typed.current = { text: (now - typed.current.at < 700 ? typed.current.text : '') + e.key.toLowerCase(), at: now };
        const hit = items.findIndex((x) => x.label.toLowerCase().startsWith(typed.current.text));
        if (hit >= 0) n = hit;
        else return false;
      } else return false;
      e.preventDefault();
      if (items[n]) setActive(items[n].id);
      return true;
    },
    [items, active]
  );
  return { active, setActive, onKeyDown };
}

/** Closes a popover on Escape or an outside pointer press, and returns focus to its opener. */
export function usePopover(onClose: () => void, open: boolean, opener?: React.RefObject<HTMLElement | null>) {
  const ref = useRef<HTMLDivElement | null>(null);
  useEffect(() => {
    if (!open) return;
    const onDown = (e: PointerEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node) && !opener?.current?.contains(e.target as Node)) onClose();
    };
    const onEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !e.isComposing) {
        onClose();
        opener?.current?.focus();
      }
    };
    document.addEventListener('pointerdown', onDown, true);
    document.addEventListener('keydown', onEsc);
    return () => {
      document.removeEventListener('pointerdown', onDown, true);
      document.removeEventListener('keydown', onEsc);
    };
  }, [open, onClose, opener]);
  const onKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Escape') {
      e.stopPropagation();
      onClose();
      opener?.current?.focus();
    }
  };
  return { ref, onKeyDown };
}

export interface MenuEntry {
  id: string;
  label: string;
  icon?: string;
  shortcut?: string;
  disabled?: boolean;
  checked?: boolean;
  separatorBefore?: boolean;
}

/** A menu: arrows move, Enter runs, Escape closes, letters jump. */
export function Menu(props: {
  label: string;
  entries: readonly MenuEntry[];
  onRun: (id: string) => void;
  onClose: () => void;
  style?: React.CSSProperties;
  opener?: React.RefObject<HTMLElement | null>;
}) {
  const pop = usePopover(props.onClose, true, props.opener);
  const enabled = props.entries.filter((e) => !e.disabled);
  const [focus, setFocus] = useState(enabled[0]?.id);
  const itemRefs = useRef<Record<string, HTMLLIElement | null>>({});
  useEffect(() => {
    if (focus) itemRefs.current[focus]?.focus();
  }, [focus]);
  const move = (d: number) => {
    const i = enabled.findIndex((e) => e.id === focus);
    setFocus(enabled[(i + d + enabled.length) % enabled.length]?.id);
  };
  const run = (id: string) => {
    props.onRun(id);
    props.onClose();
    props.opener?.current?.focus();
  };
  return (
    <div className="ip-pop" ref={pop.ref} style={props.style} onKeyDown={pop.onKeyDown}>
      <ul className="ip-menu" role="menu" aria-label={props.label}>
        {props.entries.map((e) => (
          <React.Fragment key={e.id}>
            {e.separatorBefore && <li role="separator"><hr /></li>}
            <li
              ref={(el) => {
                itemRefs.current[e.id] = el;
              }}
              role={e.checked === undefined ? 'menuitem' : 'menuitemcheckbox'}
              aria-checked={e.checked}
              aria-disabled={e.disabled || undefined}
              tabIndex={e.id === focus ? 0 : -1}
              onClick={() => !e.disabled && run(e.id)}
              onKeyDown={(k) => {
                if (k.key === 'ArrowDown') move(1);
                else if (k.key === 'ArrowUp') move(-1);
                else if (k.key === 'Home') setFocus(enabled[0]?.id);
                else if (k.key === 'End') setFocus(enabled[enabled.length - 1]?.id);
                else if ((k.key === 'Enter' || k.key === ' ') && !e.disabled) run(e.id);
                else if (k.key === 'Tab') props.onClose();
                else if (k.key.length === 1) {
                  const hit = enabled.find((x) => x.label.toLowerCase().startsWith(k.key.toLowerCase()));
                  if (hit) setFocus(hit.id);
                  else return;
                } else return;
                if (k.key !== 'Tab') k.preventDefault();
              }}
            >
              <span aria-hidden="true">{e.checked ? <Icon name="check" /> : e.icon ? <Icon name={e.icon} /> : null}</span>
              <span>{e.label}</span>
              <span className="ip-kbd">{e.shortcut}</span>
            </li>
          </React.Fragment>
        ))}
      </ul>
    </div>
  );
}

/** A modal over its page: focus moves in, Tab stays inside, Escape cancels, focus returns. */
/** Windows puts the accepting button first; macOS and Linux put it last. */
export const ACCEPT_FIRST =
  typeof navigator !== 'undefined' &&
  /win/i.test((navigator as Navigator & { userAgentData?: { platform?: string } }).userAgentData?.platform ?? navigator.platform ?? '');

/** Remembered dialog offsets, per title, for this session. */
const dialogPlaces = new Map<string, { x: number; y: number }>();

export function Dialog(props: {
  title: string;
  onCancel: () => void;
  onAccept?: () => void;
  acceptLabel?: string;
  cancelLabel?: string;
  acceptDisabled?: boolean;
  /** Destructive accept: first focus goes to Cancel, so Enter or Space can't delete by accident. */
  danger?: boolean;
  children: React.ReactNode;
  footerStart?: React.ReactNode;
}) {
  const titleId = useId();
  const ref = useRef<HTMLDivElement | null>(null);
  const cancelRef = useRef<HTMLButtonElement | null>(null);
  const acceptRef = useRef<HTMLButtonElement | null>(null);
  const returnTo = useRef<HTMLElement | null>(null);
  const [place, setPlace] = useState(() => dialogPlaces.get(props.title) ?? { x: 0, y: 0 });
  const drag = useRef<{ px: number; py: number; x: number; y: number } | null>(null);
  useEffect(() => {
    returnTo.current = document.activeElement as HTMLElement;
    // Danger dialogs start on Cancel; others start on the first field, else on the default button,
    // so Enter takes the default whatever the platform's button order.
    const first = props.danger
      ? cancelRef.current
      : ref.current?.querySelector<HTMLElement>('.ip-dialog-body input, .ip-dialog-body select, .ip-dialog-body textarea') ??
        (acceptRef.current && !acceptRef.current.disabled ? acceptRef.current : cancelRef.current);
    first?.focus();
    return () => returnTo.current?.focus();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  useEffect(() => {
    dialogPlaces.set(props.title, place);
  }, [props.title, place]);
  const onKeyDown = (e: React.KeyboardEvent) => {
    if (e.nativeEvent.isComposing || e.keyCode === 229) return;
    if (e.key === 'Escape') {
      e.stopPropagation();
      props.onCancel();
    } else if (e.key === 'Enter' && props.onAccept && !props.acceptDisabled && !/^(BUTTON|TEXTAREA|A)$/.test((e.target as HTMLElement).tagName)) {
      e.preventDefault();
      props.onAccept();
    } else if (e.key === 'Tab' && ref.current) {
      const f = Array.from(ref.current.querySelectorAll<HTMLElement>('button:not(:disabled), input, select, textarea, [tabindex="0"]'));
      if (!f.length) return;
      const first = f[0];
      const last = f[f.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    }
  };
  const accept = props.onAccept && (
    <Button key="accept" primary={!props.danger} dialog buttonRef={acceptRef} disabled={props.acceptDisabled} onClick={props.onAccept}>
      {props.acceptLabel ?? 'OK'}
    </Button>
  );
  const cancel = (
    <Button key="cancel" dialog buttonRef={cancelRef} onClick={props.onCancel}>
      {props.cancelLabel ?? 'Cancel'}
    </Button>
  );
  return (
    <div className="ip-scrim" onPointerDown={(e) => e.target === e.currentTarget && props.onCancel()}>
      <div
        className="ip-dialog"
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        ref={ref}
        onKeyDown={onKeyDown}
        style={{ transform: `translate(${place.x}px, ${place.y}px)` }}
      >
        <div
          className="ip-dialog-head"
          onPointerDown={(e) => {
            if ((e.target as HTMLElement).closest('button')) return;
            drag.current = { px: e.clientX, py: e.clientY, x: place.x, y: place.y };
            (e.currentTarget as HTMLElement).setPointerCapture?.(e.pointerId);
          }}
          onPointerMove={(e) => {
            const d = drag.current;
            if (d) setPlace({ x: d.x + e.clientX - d.px, y: d.y + e.clientY - d.py });
          }}
          onPointerUp={() => (drag.current = null)}
          onPointerCancel={() => (drag.current = null)}
        >
          <span id={titleId} className="ip-grow">
            {props.title}
          </span>
          <button type="button" className="ip-ibtn" data-close aria-label="Close" title="Close (Escape)" onClick={props.onCancel}>
            <Icon name="close" />
          </button>
        </div>
        <div className="ip-dialog-body">{props.children}</div>
        <div className="ip-dialog-foot">
          {props.footerStart && <span className="ip-grow ip-row">{props.footerStart}</span>}
          {ACCEPT_FIRST ? [accept, cancel] : [cancel, accept]}
        </div>
      </div>
    </div>
  );
}

/** Tooltip delay from the motion-tooltip-delay token (500ms). */
const TOOLTIP_DELAY_MS = parseInt(tokenValue('--ip-motion-tooltip-delay', 'default') || '500', 10);

/** Tooltip shown on hover and on keyboard focus, after the platform delay. */
const focusVisible = (el: HTMLElement) => {
  try {
    return el.matches(':focus-visible');
  } catch {
    return true;
  }
};

export function Tip(props: { text: string; children: React.ReactElement<any> }) {
  const [show, setShow] = useState(false);
  const timer = useRef<number | undefined>(undefined);
  const id = useId();
  const open = () => {
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setShow(true), TOOLTIP_DELAY_MS);
  };
  const close = () => {
    window.clearTimeout(timer.current);
    setShow(false);
  };
  useEffect(() => () => window.clearTimeout(timer.current), []);
  const own = props.children.props as Record<string, ((e: any) => void) | undefined>;
  const chain = (name: string, fn: (e: any) => void) => (e: any) => {
    fn(e);
    own[name]?.(e);
  };
  const child = React.cloneElement(props.children, {
    'aria-describedby': show ? id : undefined,
    onPointerEnter: chain('onPointerEnter', open),
    onPointerLeave: chain('onPointerLeave', close),
    onFocus: chain('onFocus', (e: React.FocusEvent) => focusVisible(e.target as HTMLElement) && open()),
    onBlur: chain('onBlur', close),
    onPointerDown: chain('onPointerDown', close),
    onKeyDown: chain('onKeyDown', (e: React.KeyboardEvent) => e.key === 'Escape' && close()),
  });
  return (
    <span style={{ position: 'relative', display: 'inline-flex', minWidth: 0, maxWidth: '100%' }}>
      {child}
      {show && (
        <span className="ip-tooltip" role="tooltip" id={id} style={{ top: 'calc(100% + var(--ip-layout-space-2))', insetInlineStart: 0 }}>
          {props.text}
        </span>
      )}
    </span>
  );
}

export function Severity(props: { sev: 'error' | 'warning' | 'info' }) {
  const icon = props.sev === 'error' ? 'error' : props.sev === 'warning' ? 'warning' : 'info';
  const word = props.sev === 'error' ? 'Error' : props.sev === 'warning' ? 'Warning' : 'Info';
  return (
    <span className={`ip-row ip-sev-${props.sev}`} style={{ gap: 'var(--ip-layout-space-2)' }}>
      <Icon name={icon} />
      <span>{word}</span>
    </span>
  );
}
