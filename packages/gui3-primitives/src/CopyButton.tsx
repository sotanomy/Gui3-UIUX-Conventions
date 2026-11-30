import {forwardRef, useEffect, useImperativeHandle, useRef, useState} from "react";
import {Button} from "./Button.js";
import type {ButtonProps} from "./Button.js";
import {copyResult} from "./copyResult.js";
import type {ClipboardWriter, CopyCommand} from "./copyResult.js";

export type {ClipboardWriter, CopyCommand} from "./copyResult.js";
type CopyState = "idle" | "pending" | "copied" | "error";

export interface CopyButtonProps extends Omit<ButtonProps, "onCommand"> {
  readonly text: string;
  readonly writeText?: ClipboardWriter;
  readonly onCommand?: (command: CopyCommand) => void;
  readonly feedbackLabels?: Readonly<{pending: string; copied: string; error: string}>;
}

const defaultLabels = {pending: "Copying…", copied: "Copied", error: "Copy failed"};

export const CopyButton = forwardRef<HTMLButtonElement, CopyButtonProps>(function CopyButton(
  {text, writeText, onCommand, entityId, pending, children = "Copy", feedbackLabels = defaultLabels, ...props}, ref
) {
  const button = useRef<HTMLButtonElement>(null);
  useImperativeHandle(ref, () => button.current!);
  const inFlight = useRef(false);
  const [feedback, setFeedback] = useState<{text: string; entityId?: number; state: CopyState} | null>(null);
  const state = feedback?.state === "pending" ? "pending" :
    feedback?.text === text && feedback.entityId === entityId ? feedback.state : "idle";

  useEffect(() => {
    if (feedback === null || feedback.state === "pending") return;
    const view = button.current?.ownerDocument.defaultView;
    const timeout = view?.setTimeout(() => setFeedback(null), 1800);
    return () => view?.clearTimeout(timeout);
  }, [feedback]);

  async function copy() {
    const subject = button.current;
    if (!subject || inFlight.current) return;
    inFlight.current = true;
    setFeedback({text, entityId, state: "pending"});
    const result = await copyResult(text, entityId, subject.ownerDocument, writeText);
    inFlight.current = false;
    if (button.current) setFeedback({text, entityId, state: result.type === "copied" ? "copied" : "error"});
    onCommand?.(result);
  }

  return <>
    <Button {...props} ref={button} entityId={entityId} pending={pending || state === "pending"}
      data-copy-state={state} onCommand={copy}>{state === "idle" ? children : feedbackLabels[state]}</Button>
    <span className="gui3-command-announcement" role="status">{state === "idle" ? "" : feedbackLabels[state]}</span>
  </>;
});
