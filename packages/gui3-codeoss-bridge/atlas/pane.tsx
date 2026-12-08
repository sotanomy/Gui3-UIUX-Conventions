// @gui3/codeoss-bridge EditorPane specimen: mountReactRoot into a mock Code-OSS host, with the theme service and the
// keybinding firewall observable.
import { useEffect, useRef, useState } from "react";
import { Badge, Button } from "@gui3/primitives";
import { createMockHost, mountReactRoot, useCommandService, useThemeService, type ColorThemeKind } from "@gui3/codeoss-bridge";

function Inner() {
  const { theme } = useThemeService();
  const commands = useCommandService();
  return <div className="g3wb-row"><Badge>{theme.label}</Badge><Button onCommand={() => void commands.executeCommand("gui3.hello", 0)}>Run gui3.hello</Button></div>;
}
const KINDS: ColorThemeKind[] = ["light", "dark", "hcLight", "hcDark"];
export default function BridgePane() {
  const host = useRef<HTMLDivElement>(null);
  const [mock] = useState(() => createMockHost());
  const [log, setLog] = useState<string[]>([]);
  useEffect(() => {
    const cmd = mock.registerCommand("gui3.hello", (...args) => setLog(l => [`gui3.hello(${args.join(", ")})`, ...l].slice(0, 6)));
    const root = mountReactRoot(host.current!, <Inner />, mock);
    return () => { root.dispose(); cmd.dispose(); };
  }, [mock]);
  return (
    <section className="g3wb-pane" aria-label="Code-OSS bridge">
      <p className="g3wb-lede">A React root mounted by <code>mountReactRoot()</code> into a mock host; the returned IDisposable unmounts it.</p>
      <div role="toolbar" aria-label="Host theme" className="g3wb-chips">{KINDS.map(k => <Button key={k} className="g3wb-chip" onCommand={() => mock.setTheme(k)}>{k}</Button>)}</div>
      <div ref={host} className="g3wb-stage" />
      <ol className="g3wb-log" aria-label="Executed commands">{log.map((l, i) => <li key={i}><code>{l}</code></li>)}</ol>
    </section>
  );
}
