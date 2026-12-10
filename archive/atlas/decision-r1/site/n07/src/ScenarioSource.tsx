import { useLayoutEffect, useRef, useState } from "react";
import { Button } from "@gui3/primitives";
import inspectorSource from "atlas-text:CaptureInspector.tsx";
import workbenchSource from "atlas-text:Workbench.tsx";
import type { Scenario } from "./scenarios.js";
import "./source.css";

const examples = {
  preview: ["CaptureInspector.tsx", inspectorSource, "<PreviewModal"],
  panes: ["Workbench.tsx", workbenchSource, "<SplitPane"],
  tabs: ["CaptureInspector.tsx", inspectorSource, "<Tabs"],
  commands: ["Workbench.tsx", workbenchSource, "<CommandPalette"],
  layers: ["Workbench.tsx", workbenchSource, "<Drawer"],
  windows: ["Workbench.tsx", workbenchSource, "window.open("],
} as const;

function highlight(line: string) {
  const tokens = line.split(/(\/\/.*$|"(?:[^"\\]|\\.)*"|'(?:[^'\\]|\\.)*'|\b(?:import|from|export|const|let|return|function|interface|if|else|type|as|new)\b|\b[A-Z][A-Za-z0-9_]*\b)/g);
  return tokens.map((token, i) => {
    if (i % 2 === 0) return token;
    const kind = token.startsWith("//") ? "comment" : /^["']/.test(token) ? "string" : /^[A-Z]/.test(token) ? "name" : "keyword";
    return <span key={i} className={"src-" + kind}>{token}</span>;
  });
}

export function ScenarioSource({ scenario }: { scenario: Scenario }) {
  const [filename, source, marker] = examples[scenario.id as keyof typeof examples];
  const lines = source.trimEnd().split("\n");
  const hit = lines.findIndex(line => line.includes(marker));
  const viewport = useRef<HTMLDivElement>(null);
  const activeRow = useRef<HTMLDivElement>(null);
  const [copied, setCopied] = useState("");
  useLayoutEffect(() => {
    if (viewport.current && activeRow.current) viewport.current.scrollTop = Math.max(0, activeRow.current.offsetTop - 65);
    setCopied("");
  }, [scenario.id]);
  async function copy() {
    try {
      await navigator.clipboard.writeText(source);
      setCopied("Copied");
    } catch {
      const field = document.createElement("textarea");
      field.value = source;
      field.style.cssText = "position:fixed;inset:0 auto auto -9999px";
      const active = document.activeElement as HTMLElement | null;
      document.body.append(field);
      field.select();
      const ok = document.execCommand("copy");
      field.remove();
      active?.focus();
      setCopied(ok ? "Copied" : "Select and copy the source below");
    }
  }
  return <section className="source-pane" aria-label="React source">
    <div className="source-tools"><span className="source-file">{filename}</span><Button onCommand={copy}>Copy source</Button></div>
    <div role="status" className="source-feedback">{copied}</div>
    <div ref={viewport} className="source-listing" tabIndex={0} role="region" aria-label={filename + " source code"}>
      {lines.map((line, index) => <div key={index} ref={index === hit ? activeRow : undefined} className={index === hit ? "src-row src-active" : "src-row"}><span aria-hidden="true" className="src-number">{index + 1}</span><code>{highlight(line) || " "}</code></div>)}
    </div>
  </section>;
}
