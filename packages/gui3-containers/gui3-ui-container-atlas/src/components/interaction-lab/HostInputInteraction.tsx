import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { Icon } from "../Icon";
import type { LabProps } from "./types";

// Models two local host InputBox steps. It never connects or persists token text.
export function HostInputInteraction({ node, onEvent }: LabProps) {
  const [open, setOpen] = useState(false),
    [step, setStep] = useState<"url" | "token">("url"),
    [url, setUrl] = useState(""),
    [token, setToken] = useState(""),
    [error, setError] = useState("");
  const opener = useRef<HTMLButtonElement>(null),
    surface = useRef<HTMLDivElement>(null),
    input = useRef<HTMLInputElement>(null),
    restore = useRef(true);
  function dismiss(reason: string, returnFocus = true) {
    restore.current = returnFocus;
    setOpen(false);
    setToken("");
    onEvent(`host-input → closed · ${reason}`);
  }
  function show() {
    setStep("url");
    setUrl("");
    setToken("");
    setError("");
    restore.current = true;
    setOpen(true);
    onEvent("closed → URL input · host Quick Input fixture opened");
  }
  useEffect(() => {
    if (!open) return;
    input.current?.focus();
    const outside = (event: PointerEvent) => {
      if (
        !surface.current?.contains(event.target as Node) &&
        !opener.current?.contains(event.target as Node)
      )
        dismiss("outside pointer dismissed input", false);
    };
    document.addEventListener("pointerdown", outside);
    return () => {
      document.removeEventListener("pointerdown", outside);
      if (restore.current) opener.current?.focus({ preventScroll: true });
    };
  }, [open]);
  useEffect(() => {
    if (open) input.current?.focus();
  }, [step]);
  function advance() {
    if (step === "url") {
      try {
        const parsed = new URL(url);
        if (!["http:", "https:"].includes(parsed.protocol)) throw new Error();
      } catch {
        setError("Enter an http:// or https:// URL for this local fixture.");
        onEvent("URL input → invalid · URL validation failed");
        input.current?.focus();
        return;
      }
      setStep("token");
      setError("");
      onEvent("URL input → optional masked token · no request sent");
    } else {
      setToken("");
      setOpen(false);
      onEvent(
        "token input → complete · local fixture only; no connection or credential storage",
      );
    }
  }
  return (
    <div className="lab-host-input-demo">
      <div className="lab-instructions">
        <strong>Try the two-step host InputBox flow.</strong>
        <span>
          URL first, then an optional masked demo token. Escape dismisses; the
          page remains visible.
        </span>
      </div>
      <button className="subtle-button" ref={opener} onClick={show}>
        <Icon name="remote" />
        Open host InputBox fixture
      </button>
      {open &&
        createPortal(
          <div
            className="lab-host-input"
            ref={surface}
            role="dialog"
            aria-modal="false"
            aria-labelledby="lab-host-input-title"
            onKeyDown={(event) => {
              if (event.key === "Escape") {
                event.preventDefault();
                event.stopPropagation();
                dismiss("Escape cancelled");
              }
              if (event.key === "Enter") {
                event.preventDefault();
                advance();
              }
            }}
            onBlur={(event) => {
              if (
                event.relatedTarget &&
                !event.currentTarget.contains(event.relatedTarget as Node)
              )
                dismiss("focus left input", false);
            }}
          >
            <header>
              <Icon name="remote" />
              <strong id="lab-host-input-title">
                {step === "url"
                  ? "Remote source URL"
                  : "Optional authentication token"}
              </strong>
              <span>{step === "url" ? "1" : "2"} / 2</span>
              <button
                className="icon-button"
                aria-label="Close host InputBox fixture"
                onClick={() => dismiss("close button")}
              >
                <Icon name="close" />
              </button>
            </header>
            <label>
              {step === "url" ? "Fixture source URL" : "Demo token (optional)"}
              <input
                ref={input}
                aria-label={
                  step === "url"
                    ? "Fixture source URL"
                    : "Demo token (optional)"
                }
                aria-invalid={!!error}
                aria-describedby="lab-host-input-help"
                type={step === "url" ? "text" : "password"}
                value={step === "url" ? url : token}
                onChange={(event) => {
                  step === "url"
                    ? setUrl(event.target.value)
                    : setToken(event.target.value);
                  setError("");
                }}
                placeholder={
                  step === "url"
                    ? "http://localhost:1234/waveform"
                    : "Leave blank or enter demo text only"
                }
                autoComplete="off"
                spellCheck={false}
              />
            </label>
            {error && (
              <p className="lab-host-input-error" role="alert">
                <Icon name="error" />
                {error}
              </p>
            )}
            <p id="lab-host-input-help">
              {step === "url"
                ? "This atlas fixture sends no network request."
                : "Do not enter a real credential. Demo text is cleared when the fixture closes."}
            </p>
            <footer>
              <span>Host Quick Input · {node.app}</span>
              {step === "token" && (
                <button
                  className="subtle-button"
                  onClick={() => {
                    setStep("url");
                    setError("");
                    onEvent("token input → URL input · Back");
                  }}
                >
                  Back
                </button>
              )}
              <button
                className="subtle-button"
                onClick={() => dismiss("Cancel button")}
              >
                Cancel
              </button>
              <button className="primary-button" onClick={advance}>
                {step === "url"
                  ? "Next fixture step"
                  : "Complete local fixture"}
              </button>
            </footer>
          </div>,
          document.body,
        )}
    </div>
  );
}
