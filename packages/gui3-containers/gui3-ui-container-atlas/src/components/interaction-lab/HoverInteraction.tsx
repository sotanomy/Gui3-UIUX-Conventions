import { useEffect, useRef, useState } from "react";
import { Icon } from "../Icon";
import type { LabProps } from "./types";

export function HoverInteraction({ node, onEvent }: LabProps) {
  const [open, setOpen] = useState(false),
    [pinned, setPinned] = useState(false);
  const anchor = useRef<HTMLDivElement>(null),
    trigger = useRef<HTMLButtonElement>(null);
  const showTimer = useRef<ReturnType<typeof setTimeout> | null>(null),
    hideTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const suppressFocus = useRef(false);
  const hoverId = `lab-hover-${node.id.replaceAll(".", "-")}`;
  function clearTimers() {
    if (showTimer.current) clearTimeout(showTimer.current);
    if (hideTimer.current) clearTimeout(hideTimer.current);
  }
  useEffect(() => () => clearTimers(), []);
  function reveal(origin: string) {
    clearTimers();
    setOpen(true);
    onEvent(`hidden → visible · ${origin}`);
  }
  function enter() {
    clearTimers();
    if (open) return;
    onEvent("hidden → waiting · pointer entered trigger");
    showTimer.current = setTimeout(
      () => reveal("400 ms fixture delay elapsed"),
      400,
    );
  }
  function leave() {
    if (showTimer.current) clearTimeout(showTimer.current);
    if (pinned) return;
    hideTimer.current = setTimeout(() => {
      setOpen(false);
      onEvent("visible → hidden · pointer left safe hover region");
    }, 120);
  }
  function close(restore = false) {
    clearTimers();
    setOpen(false);
    setPinned(false);
    onEvent("visible → hidden · Escape or close");
    if (restore) {
      suppressFocus.current = true;
      trigger.current?.focus();
      queueMicrotask(() => {
        suppressFocus.current = false;
      });
    }
  }
  return (
    <div className="lab-hover-demo">
      <div className="lab-instructions">
        <strong>Hover, focus, then move into the card.</strong>
        <span>
          Fixture timing: 400 ms open · 120 ms leave grace. Pin keeps the card
          visible.
        </span>
      </div>
      <div
        className="lab-hover-anchor"
        ref={anchor}
        onPointerEnter={enter}
        onPointerLeave={leave}
        onKeyDown={(e) => {
          if (e.key === "Escape" && open) {
            e.stopPropagation();
            e.preventDefault();
            close(true);
          }
        }}
        onBlur={(e) => {
          if (
            open &&
            !pinned &&
            !e.currentTarget.contains(e.relatedTarget as Node | null)
          )
            close();
        }}
      >
        <button
          className="subtle-button"
          ref={trigger}
          aria-describedby={open ? hoverId : undefined}
          aria-expanded={open}
          onFocus={() => {
            if (!suppressFocus.current) reveal("keyboard focus");
          }}
          onClick={() => (open ? close() : reveal("explicit activation"))}
        >
          <Icon name="symbol-method" />
          Hover for details
        </button>
        {open && (
          <div className="lab-hover-bridge" onPointerEnter={clearTimers}>
            <div
              id={hoverId}
              className="lab-hover-card"
              role="region"
              aria-label="Fixture hover details"
            >
              <div className="lab-hover-title">
                <Icon name="symbol-method" />
                <strong>openAnalyzer()</strong>
                <button
                  className={`icon-button ${pinned ? "active-tool" : ""}`}
                  aria-label={
                    pinned ? "Unpin fixture hover" : "Pin fixture hover"
                  }
                  onClick={() => {
                    setPinned((value) => !value);
                    onEvent(
                      pinned
                        ? "sticky → visible · hover unpinned"
                        : "visible → sticky · hover pinned",
                    );
                  }}
                >
                  <Icon name="pinned" />
                </button>
                <button
                  className="icon-button"
                  aria-label="Close fixture hover"
                  onClick={() => close(true)}
                >
                  <Icon name="close" />
                </button>
              </div>
              <div className="lab-hover-content">
                <code>openAnalyzer(viewId: string): void</code>
                <p>Open the analyzer in its owning View Container.</p>
                <p>
                  This hover has a focusable action row. Pointer travel through
                  the gap does not dismiss the card.
                </p>
              </div>
              <div className="lab-hover-actions">
                <button
                  onClick={() =>
                    onEvent(
                      "visible → action · Open definition invoked locally",
                    )
                  }
                >
                  <Icon name="go-to-file" />
                  Open definition
                </button>
                <span>{pinned ? "Pinned" : "Esc closes"}</span>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
