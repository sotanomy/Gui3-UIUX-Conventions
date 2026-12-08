// @gui3/qa EditorPane specimen: registry contrast evaluation across the four modes (the 256-pair gate) and the profile matrix.
import { useMemo } from "react";
import { Badge } from "@gui3/primitives";
import { evaluateRegistryContrast } from "@gui3/qa/contrast";
import tokens from "@gui3/tokens/registry/tokens.registry.json";

export default function QaPane() {
  const result = useMemo(() => evaluateRegistryContrast(tokens as never) as unknown as { results?: { status: string }[]; summary?: Record<string, number> }, []);
  const rows = result.results ?? [];
  const count = (s: string) => rows.filter(r => r.status === s).length;
  return (
    <section className="g3wb-pane" aria-label="QA conformance">
      <p className="g3wb-lede">Two-engine (Chromium + Firefox) receipts, axe scans and contrast gates feed this conformance view.</p>
      <div className="g3wb-row"><Badge>{rows.length} pairs</Badge><Badge>{count("pass")} pass</Badge><Badge>{count("watch")} watch</Badge><Badge>{count("fail")} fail</Badge></div>
      <pre className="g3wb-code">{JSON.stringify(result.summary ?? {}, null, 2)}</pre>
    </section>
  );
}
