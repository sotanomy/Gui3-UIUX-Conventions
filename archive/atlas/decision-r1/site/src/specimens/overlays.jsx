import React, {
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
} from 'react';
import { createPortal } from 'react-dom';
import { Portal } from '@gui3/ux-core';
import { createPortalHost, registerOverlay } from '@gui3/ux-core/dom';
import { Button, Glyph } from '../ui.jsx';
import './overlays.css';

function NativeDialog({ trigger, title, onDismiss, children }) {
  const element = useRef(null),
    handle = useRef(null),
    callback = useRef(onDismiss);
  callback.current = onDismiss;
  useLayoutEffect(() => {
    handle.current = registerOverlay({
      trigger,
      element: element.current,
      modal: true,
      onDismiss: (reason) => callback.current(reason),
    });
    return () => handle.current.dispose();
  }, [trigger]);
  return (
    <dialog ref={element} className="ov-dialog" aria-label={title}>
      {children(() => handle.current.dismiss())}
    </dialog>
  );
}

function StackLab({ emit, report }) {
  const outer = useRef(null),
    inner = useRef(null);
  const [depth, setDepth] = useState(0),
    [last, setLast] = useState('No dismissals'),
    [focus, setFocus] = useState('—');
  useEffect(() => {
    report({
      depth,
      top:
        depth === 2
          ? 'Confirm review'
          : depth === 1
            ? 'Capture inspector'
            : 'None',
      lastDismissal: last,
      focusAfterDismiss: focus,
    });
  }, [depth, last, focus, report]);
  const layerNames = ['Capture inspector', 'Confirm review'];
  function open(level) {
    setDepth(level);
    emit('overlay.open', layerNames[level - 1] + ' · depth ' + level);
  }
  function dismiss(level, reason) {
    const anchor = level === 1 ? outer.current : inner.current;
    const restored =
      anchor && anchor.ownerDocument.activeElement === anchor
        ? anchor.textContent.trim()
        : 'Focus moved';
    setLast(reason);
    setFocus(restored);
    setDepth(level - 1);
    emit(
      'overlay.dismiss',
      layerNames[level - 1] +
        ' · ' +
        reason +
        ' · synchronous focus: ' +
        restored
    );
    // A backdrop press can subsequently move browser focus during its native default action.
    if (reason === 'outside' && anchor)
      anchor.ownerDocument.defaultView.requestAnimationFrame(() => {
        if (!anchor.isConnected) return;
        const active = anchor.ownerDocument.activeElement;
        setFocus(
          active === anchor
            ? restored
            : active === anchor.ownerDocument.body
              ? 'Document body'
              : active?.getAttribute('aria-label') || active?.localName || '—'
        );
      });
  }
  return (
    <div className="lab ov-lab">
      <div className="lab-bar">
        <Button
          className="mini-btn"
          ref={outer}
          onClick={() => open(1)}
          aria-haspopup="dialog"
        >
          <Glyph name="inspect" />
          Open inspector
        </Button>
        <span className="ov-counter">
          {depth} active {depth === 1 ? 'layer' : 'layers'}
        </span>
      </div>
      <div className="specimen-board ov-stack-board" aria-label="Dismiss stack">
        {['Workbench', ...layerNames].map((name, i) => (
          <div className="ov-stack-row" data-active={i <= depth} key={name}>
            <span className="ov-level-index">{String(i).padStart(2, '0')}</span>
            <strong>{name}</strong>
            <span>
              {i === 0
                ? 'Focus origin'
                : i > depth
                  ? 'Closed'
                  : i === depth
                    ? 'Topmost'
                    : 'Open'}
            </span>
          </div>
        ))}
      </div>
      <div className="ov-foot">
        <span>
          Last dismissal <b>{last}</b>
        </span>
        <span>
          Focus after dismiss <b>{focus}</b>
        </span>
      </div>
      {depth > 0 && (
        <Portal trigger={outer.current}>
          <NativeDialog
            trigger={outer.current}
            title="Capture inspector"
            onDismiss={(reason) => dismiss(1, reason)}
          >
            {(close) => (
              <>
                <span className="ov-kicker">Overlay 01 / 02</span>
                <h3>Capture inspector</h3>
                <p>
                  Open a second layer to verify which dialog owns Escape and the
                  outside press.
                </p>
                <div className="ov-record">
                  <span>Object</span>
                  <code>capture/input</code>
                </div>
                <div className="ov-actions">
                  <Button
                    className="mini-btn"
                    ref={inner}
                    onClick={() => open(2)}
                    aria-haspopup="dialog"
                  >
                    Open confirmation
                  </Button>
                  <Button className="mini-btn" onClick={close}>
                    Close inspector
                  </Button>
                </div>
                {depth > 1 && (
                  <Portal trigger={inner.current}>
                    <NativeDialog
                      trigger={inner.current}
                      title="Confirm review"
                      onDismiss={(reason) => dismiss(2, reason)}
                    >
                      {(closeInner) => (
                        <>
                          <span className="ov-kicker">Overlay 02 / 02</span>
                          <h3>Confirm review</h3>
                          <p>
                            Escape or an outside press dismisses this layer.
                            Focus returns to Open confirmation.
                          </p>
                          <div className="ov-actions">
                            <Button className="mini-btn" onClick={closeInner}>
                              Close confirmation
                            </Button>
                          </div>
                        </>
                      )}
                    </NativeDialog>
                  </Portal>
                )}
              </>
            )}
          </NativeDialog>
        </Portal>
      )}
    </div>
  );
}

// Follow the specimen slot, even when it scrolls inside a narrower workbench pane.
function MountedContent({ mount, onSnapshot }) {
  const content = useRef(null);
  useLayoutEffect(() => {
    const element = content.current,
      host = element.parentElement,
      doc = element.ownerDocument,
      win = doc.defaultView;
    function align() {
      const box = mount.slot.getBoundingClientRect();
      Object.assign(element.style, {
        left: box.left + 'px',
        top: box.top + 'px',
        width: box.width + 'px',
        height: box.height + 'px',
      });
    }
    const resize = new win.ResizeObserver(align);
    resize.observe(mount.slot);
    align();
    win.addEventListener('resize', align);
    doc.addEventListener('scroll', align, true);
    const visible = new win.IntersectionObserver(
      (entries) => {
        const {
          intersectionRect: clip,
          boundingClientRect: box,
          isIntersecting,
        } = entries[0];
        element.hidden = !isIntersecting;
        if (isIntersecting) {
          element.style.clipPath =
            'inset(' +
            [
              clip.top - box.top,
              box.right - clip.right,
              box.bottom - clip.bottom,
              clip.left - box.left,
            ]
              .map((n) => Math.max(0, n) + 'px')
              .join(' ') +
            ')';
        }
      },
      { threshold: [0, 1] }
    );
    visible.observe(mount.slot);
    function inspect() {
      onSnapshot({
        document:
          doc === mount.trigger.ownerDocument
            ? mount.location
            : 'Document mismatch',
        parent:
          host.parentElement === doc.body
            ? 'body'
            : host.parentElement.localName,
        theme: host.getAttribute('data-gui3-theme') || 'Inherited',
        density: host.getAttribute('data-gui3-density') || 'Inherited',
        target:
          win
            .getComputedStyle(element)
            .getPropertyValue('--gui3-action-target-size')
            .trim() || 'Unset',
      });
    }
    inspect();
    const changes = new win.MutationObserver(inspect);
    changes.observe(host, { attributes: true });
    return () => {
      resize.disconnect();
      visible.disconnect();
      changes.disconnect();
      win.removeEventListener('resize', align);
      doc.removeEventListener('scroll', align, true);
    };
  }, [mount, onSnapshot]);
  return (
    <div ref={content} data-atlas-host-content="" className="ov-mounted">
      <Glyph name="inspect" />
      <strong>Mounted content</strong>
      <code>.gui3-root[data-gui3-portal]</code>
    </div>
  );
}

function ImperativeHost({ mount, children }) {
  const [element, setElement] = useState(null);
  useLayoutEffect(() => {
    const handle = createPortalHost(
      mount.trigger,
      mount.tokensHref ? { tokensHref: mount.tokensHref } : undefined
    );
    setElement(handle.element);
    return () => handle.dispose();
  }, [mount]);
  return element && createPortal(children, element);
}

function MountStation({
  imperative,
  location,
  theme,
  density,
  mount,
  onMount,
  onUnmount,
  openAux,
  closeAux,
}) {
  const trigger = useRef(null),
    slot = useRef(null);
  const active = mount?.location === location;
  const secondary = location === 'Auxiliary window';
  const action = secondary
    ? imperative
      ? 'Create in this window'
      : 'Mount in this window'
    : imperative
      ? 'Create host'
      : 'Mount portal';
  function activate() {
    const doc = trigger.current.ownerDocument;
    const tokensHref = doc.querySelector(
      'link[data-gui3-tokens][rel~=stylesheet]'
    )?.href;
    onMount({
      location,
      trigger: trigger.current,
      slot: slot.current,
      tokensHref,
    });
  }
  return (
    <div
      className="gui3-root ov-station"
      data-gui3-theme={theme}
      data-gui3-density={density}
    >
      <div className="lab-bar">
        <Button
          className="mini-btn"
          ref={trigger}
          onClick={activate}
          disabled={active}
        >
          {action}
        </Button>
        <Button className="mini-btn" onClick={onUnmount} disabled={!active}>
          {imperative ? 'Dispose host' : 'Unmount portal'}
        </Button>
        <Button className="mini-btn" onClick={secondary ? closeAux : openAux}>
          {secondary ? 'Close window' : 'Open auxiliary window'}
        </Button>
      </div>
      <div className="specimen-board ov-station-board">
        <div className="ov-source">
          <span className="ov-kicker">Trigger</span>
          <strong>{location}</strong>
          <code>trigger.ownerDocument</code>
        </div>
        <div className="ov-link" aria-hidden="true">
          →
        </div>
        <div ref={slot} className="ov-destination">
          <span className="ov-kicker">Destination</span>
          <strong>{active ? 'Portal surface' : 'Awaiting mount'}</strong>
          <code>document.body</code>
        </div>
      </div>
    </div>
  );
}

const emptySnapshot = {
  document: '—',
  parent: '—',
  theme: '—',
  density: '—',
  target: '—',
};
function PortalLab({ id, emit, report, theme, density }) {
  const imperative = id === 'createPortalHost';
  const [mount, setMount] = useState(null),
    [snapshot, setSnapshot] = useState(emptySnapshot);
  const [aux, setAux] = useState(null),
    [notice, setNotice] = useState('');
  const container = useRef(null),
    auxRef = useRef(null);
  const onSnapshot = useCallback((value) => setSnapshot(value), []);
  useEffect(() => {
    report({
      mounted: !!mount,
      ownerDocument: snapshot.document,
      parent: snapshot.parent,
      theme: snapshot.theme,
      density: snapshot.density,
      actionTarget: snapshot.target,
    });
  }, [mount, snapshot, report]);
  useEffect(
    () => () => {
      auxRef.current?.close();
    },
    []
  );
  function unmount() {
    if (!mount) return;
    setMount(null);
    setSnapshot(emptySnapshot);
    emit(
      imperative ? 'host.dispose' : 'portal.unmount',
      mount.location + ' · portal root removed'
    );
  }
  function activate(next) {
    if (mount) unmount();
    setNotice('');
    setMount(next);
    emit(
      imperative ? 'host.create' : 'portal.mount',
      next.location + ' · ' + next.trigger.localName
    );
  }
  function openAux() {
    if (aux && !aux.win.closed) {
      aux.win.focus();
      return;
    }
    const origin = container.current.ownerDocument,
      win = origin.defaultView.open('', '', 'popup,width=630,height=390');
    if (!win) {
      setNotice(
        'The browser blocked the auxiliary window. Allow pop-ups for this page and try again.'
      );
      return;
    }
    const doc = win.document;
    doc.documentElement.lang = origin.documentElement.lang || 'en';
    doc.title = 'Auxiliary window · ' + id;
    for (const asset of origin.head.querySelectorAll(
      'style,link[rel~=stylesheet]'
    )) {
      const copy = asset.cloneNode(true);
      if (asset.localName === 'link') copy.href = asset.href;
      doc.head.append(copy);
    }
    const target = doc.createElement('div');
    doc.body.append(target);
    setNotice('');
    auxRef.current = win;
    setAux({ win, target });
    emit('window.open', id + ' · Auxiliary window');
  }
  useEffect(() => {
    if (!aux) return;
    const close = () => {
      setMount((prev) => (prev?.location === 'Auxiliary window' ? null : prev));
      if (mount?.location === 'Auxiliary window') setSnapshot(emptySnapshot);
      auxRef.current = null;
      setAux(null);
      emit('window.close', id + ' · Auxiliary window');
    };
    aux.win.addEventListener('pagehide', close);
    return () => aux.win.removeEventListener('pagehide', close);
  }, [aux, mount, id, emit]);
  const common = {
    imperative,
    theme,
    density,
    mount,
    onMount: activate,
    onUnmount: unmount,
    openAux,
    closeAux: () => aux?.win.close(),
  };
  const child = mount && (
    <MountedContent mount={mount} onSnapshot={onSnapshot} />
  );
  return (
    <div className="lab ov-lab" ref={container}>
      <MountStation {...common} location="Main window" />
      <div className="ov-foot">
        <span>
          Owner document <b>{snapshot.document}</b>
        </span>
        <span>
          Root parent <code>{snapshot.parent}</code>
        </span>
        <span>
          Theme <b>{snapshot.theme}</b>
        </span>
        <span>
          Density / target{' '}
          <b>
            {snapshot.density} / {snapshot.target}
          </b>
        </span>
      </div>
      {notice && <p role="status">{notice}</p>}
      {mount &&
        (imperative ? (
          <ImperativeHost key={mount.location} mount={mount}>
            {child}
          </ImperativeHost>
        ) : (
          <Portal trigger={mount.trigger} tokensHref={mount.tokensHref}>
            {child}
          </Portal>
        ))}
      {aux &&
        !aux.win.closed &&
        createPortal(
          <main
            className="gui3-root ov-aux"
            data-gui3-theme={theme}
            data-gui3-density={density}
          >
            <header>
              <span className="ov-kicker">Auxiliary window</span>
              <h1>{id}</h1>
            </header>
            <MountStation {...common} location="Auxiliary window" />
          </main>,
          aux.target
        )}
    </div>
  );
}

export default function OverlayLab(props) {
  return props.id === 'registerOverlay' ? (
    <StackLab {...props} />
  ) : (
    <PortalLab key={props.id} {...props} />
  );
}
