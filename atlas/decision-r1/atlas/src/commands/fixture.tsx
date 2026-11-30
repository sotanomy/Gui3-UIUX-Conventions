import {useState} from "react";
import type {ReactNode} from "react";
import "./fixture.css";

import type {DemoProps} from "../scenario-types.js";
export type {DemoProps} from "../scenario-types.js";

export function useReceipt(initial: string, report: DemoProps["report"]) {
  const [result, setResult] = useState(initial);
  function record(message: string) {
    setResult(message);
    report(message);
  }
  return {result, record};
}

export function Fixture({result, children}: {result: string; children: ReactNode}) {
  return <div className="command-demo">
    <div className="command-surface">{children}</div>
    <output aria-label="Command readout" className="command-readout">{result}</output>
  </div>;
}
