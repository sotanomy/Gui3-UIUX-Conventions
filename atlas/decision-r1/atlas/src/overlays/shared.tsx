import type {ReactNode} from "react";
export type {DemoProps as SceneProps} from "../scenario-types.js";

export function Readout({label, children}: {label: string; children: ReactNode}) {
  return <dl className="ov-readout"><dt>{label}</dt><dd data-ov-result={label}>{children}</dd></dl>;
}
