import type {ReactElement, ReactNode} from "react";
import {cloneElement, useId} from "react";
import "./workflow.css";

export type WorkflowProps = {report: (message: string) => void};

export function Workflow({children}: {children: ReactNode}) {
  return <section className="atlas-workflow" aria-label="Interactive workflow">{children}</section>;
}

export function Field({label, children}: {label: string; children: ReactElement<{id?:string}>}) {
  const generatedId=useId();
  const id=children.props.id ?? generatedId;
  return <div className="atlas-workflow-field"><label htmlFor={id}>{label}</label>{cloneElement(children,{id})}</div>;
}

export function Readout({label, children}: {label: string; children: ReactNode}) {
  const id = useId();
  return <div className="atlas-workflow-readout"><span id={id}>{label}</span>
    <output aria-labelledby={id} aria-live="off">{children}</output></div>;
}

export function FieldRow({children}: {children: ReactNode}) {
  return <div className="atlas-workflow-row">{children}</div>;
}
