import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { Icon } from "../Icon";
import type { LabProps } from "./types";

export function ModalInteraction({ node, onEvent }: LabProps) {
  const [open, setOpen] = useState(false),
    [value, setValue] = useState(""),
    [checked, setChecked] = useState(false),
    [error, setError] = useState("");
  const dialog = useRef<HTMLDivElement>(null),
    nameInput = useRef<HTMLInputElement>(null),
    primary = useRef<HTMLButtonElement>(null),
    cancel = useRef<HTMLButtonElement>(null),
    opener = useRef<HTMLButtonElement>(null);
  const withInput = node.details?.kind === "input-dialog";
  const titleId = `lab-dialog-title-${node.id.replaceAll(".", "-")}`,
    descriptionId = `${titleId}-description`,
    errorId = `${titleId}-error`;
  useEffect(() => {
    if (!open) return;
    const previous =
      document.activeElement instanceof HTMLElement
        ? document.activeElement
        : opener.current;
    const initial = withInput
      ? nameInput.current
      : node.id.includes("confirm")
        ? cancel.current
        : primary.current;
    initial?.focus();
    onEvent(
      `closed → open · focus moved to ${withInput ? "input" : node.id.includes("confirm") ? "Cancel" : "primary action"}`,
    );
    return () => {
      previous?.focus({ preventScroll: true });
    };
  }, [open]);
  function close(reason: string) {
    setOpen(false);
    onEvent(`open → closed · ${reason}; focus returns to opener`);
  }
  function show() {
    setValue("");
    setChecked(false);
    setError("");
    setOpen(true);
  }
  function confirm() {
    if (withInput && !value.trim()) {
      setError("Enter a name for this local fixture.");
      nameInput.current?.focus();
      onEvent("open → invalid · empty required field");
      return;
    }
    setOpen(false);
    onEvent(
      `open → confirmed · ${withInput ? `name “${value.trim()}”` : "sample action"}${checked ? "; fixture checkbox selected" : ""}; no external change`,
    );
  }
  function trap(e: React.KeyboardEvent) {
    if (e.key === "Escape") {
      e.preventDefault();
      e.stopPropagation();
      close("Escape cancelled fixture");
      return;
    }
    if (e.key !== "Tab") return;
    const items = Array.from(
      dialog.current?.querySelectorAll<HTMLElement>(
        'button:not([disabled]),input:not([disabled]),a[href],textarea:not([disabled]),select:not([disabled]),[tabindex="0"]',
      ) || [],
    );
    if (!items.length) {
      e.preventDefault();
      dialog.current?.focus();
      return;
    }
    const current = items.indexOf(document.activeElement as HTMLElement);
    if (
      (e.shiftKey && current <= 0) ||
      (!e.shiftKey && current === items.length - 1)
    ) {
      e.preventDefault();
      items[e.shiftKey ? items.length - 1 : 0]?.focus();
      onEvent("open → focused · Tab wrapped inside modal");
    }
  }
  return (
    <div className="lab-modal-demo">
      <div className="lab-instructions">
        <strong>Open a modal and test its focus boundary.</strong>
        <span>
          Tab stays inside · Escape cancels · Backdrop click refocuses without
          dismissing.
        </span>
      </div>
      <button className="subtle-button" ref={opener} onClick={show}>
        <Icon name="window" />
        Open modal fixture
      </button>
      {open &&
        createPortal(
          <div
            className={`lab-modal-backdrop ${node.app === "photocraft" ? "lab-modal-transparent" : ""}`}
            onPointerDown={(e) => {
              if (e.target === e.currentTarget) {
                e.preventDefault();
                dialog.current?.focus();
                onEvent("open → refocused · backdrop click kept modal open");
              }
            }}
          >
            <div
              className="lab-modal"
              ref={dialog}
              role="dialog"
              aria-modal="true"
              aria-labelledby={titleId}
              aria-describedby={descriptionId}
              tabIndex={-1}
              onKeyDown={trap}
            >
              <header className="lab-modal-heading">
                <Icon name={withInput ? "edit" : "info"} />
                <h2 id={titleId}>{node.title} · fixture</h2>
                <button
                  className="icon-button"
                  aria-label="Close modal fixture"
                  onClick={() => close("close button")}
                >
                  <Icon name="close" />
                </button>
              </header>
              <div className="lab-modal-body">
                <p id={descriptionId}>
                  Review this transient surface before applying the sample
                  action. The fixture records transitions locally and changes no
                  application data.
                </p>
                <div className="lab-modal-detail">
                  <Icon name="symbol-class" />
                  <div>
                    <strong>Analyzer view container</strong>
                    <span>Workspace / Chip-X / Analysis</span>
                  </div>
                  <code>fixture</code>
                </div>
                {withInput && (
                  <label className="lab-modal-label">
                    Fixture name
                    <input
                      ref={nameInput}
                      aria-label="Fixture name"
                      aria-invalid={!!error}
                      aria-describedby={error ? errorId : undefined}
                      value={value}
                      onChange={(e) => {
                        setValue(e.target.value);
                        if (error) setError("");
                      }}
                      placeholder="For example, Timing analyzer"
                      onKeyDown={(e) => {
                        if (e.key === "Enter") {
                          e.preventDefault();
                          confirm();
                        }
                      }}
                    />
                  </label>
                )}
                {error && (
                  <p id={errorId} role="alert" className="lab-modal-error">
                    <Icon name="error" />
                    {error}
                  </p>
                )}
                <label className="lab-modal-checkbox">
                  <input
                    type="checkbox"
                    checked={checked}
                    onChange={(e) => {
                      setChecked(e.target.checked);
                      onEvent(
                        `open → ${e.target.checked ? "checked" : "unchecked"} · fixture choice`,
                      );
                    }}
                  />
                  Remember this choice for this fixture
                </label>
                <p className="lab-modal-hint">
                  This browser fixture uses a protected modal focus boundary.
                  Read the source trace for native platform differences.
                </p>
              </div>
              <footer className="lab-modal-actions">
                <span>Esc cancels</span>
                <button
                  className="subtle-button"
                  ref={cancel}
                  onClick={() => close("Cancel button")}
                >
                  Cancel fixture
                </button>
                <button
                  className="primary-button"
                  ref={primary}
                  onClick={confirm}
                >
                  Confirm fixture
                </button>
              </footer>
            </div>
          </div>,
          document.body,
        )}
    </div>
  );
}
