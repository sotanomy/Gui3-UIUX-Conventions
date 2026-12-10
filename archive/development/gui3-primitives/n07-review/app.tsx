import { useState } from "react";
import { Badge, ButtonGroup, IconButton, Input, Kbd, Select, ToggleButton } from "@gui3/primitives";
import { SidebarViewFrame, SplitPane, Toolbar } from "@gui3/containers";

const signals = [
  { id: "capture", name: "Capture clock", group: "Clocking", signal: "clk_capture" },
  { id: "stream", name: "Stream ready", group: "Transport", signal: "stream_ready" },
  { id: "reset", name: "Reset request", group: "Control", signal: "reset_request" },
  { id: "sample", name: "Sample valid", group: "Sampling", signal: "sample_valid" },
] as const;

export function Review() {
  const [theme, setTheme] = useState("light");
  const [density, setDensity] = useState("compact");
  const [query, setQuery] = useState("");
  const [selected, setSelected] = useState<string>("capture");
  const [pinned, setPinned] = useState<string>();
  const [message, setMessage] = useState("Ready");
  const viewed = signals.find(item => item.id === (pinned ?? selected))!;
  const filtered = signals.filter(item => item.name.toLowerCase().includes(query.toLowerCase()));
  const selectNext = () => {
    const next = (signals.findIndex(item => item.id === selected) + 1) % signals.length;
    setSelected(signals[next].id);
    setMessage("Selected " + signals[next].name);
  };

  return <main className="gui3-root review" data-gui3-theme={theme} data-gui3-density={density}>
    <header className="page-head">
      <div><p className="eyebrow">GUI3 / Package review</p><h1>Signal inspector</h1></div>
      <div className="preferences">
        <label>Theme<Select value={theme} onCommand={c => setTheme(c.value)}>
          <option value="light">GitHub Light Default</option><option value="dark">One Dark Pro</option>
          <option value="hc-light">High Contrast Light</option><option value="hc-dark">High Contrast Dark</option>
        </Select></label>
        <label>Density<Select value={density} onCommand={c => setDensity(c.value)}>
          <option value="compact">Compact</option><option value="comfortable">Comfortable</option><option value="touch">Touch</option>
        </Select></label>
      </div>
    </header>
    <section className="workspace" aria-label="Signal workspace">
      <Toolbar label="Signal actions" actions={[
        { id: "next", label: "Inspect next signal", shortLabel: "Next", icon: "inspect" },
        { id: "clear", label: "Clear signal filter", shortLabel: "Clear", icon: "filter", disabled: !query },
      ]} onCommand={command => {
        if (command.id === "next") selectNext();
        if (command.id === "clear") {setQuery("");setMessage("Filter cleared");}
      }}/>
      <SplitPane primaryLabel="Signals pane width" defaultSize={252} minSize={170} minSecondarySize={124} storageKey="gui3.package-review.signals"
        onCommand={c => setMessage("Pane width " + Math.round(c.size))}
        primary={<SidebarViewFrame title="Signals">
          <div className="filter-field"><label>Filter signals<Input type="search" value={query} onCommand={c => setQuery(c.value)} /></label></div>
          <div className="signal-list" aria-label="Signal list">
            {filtered.map(item => <ToggleButton key={item.id} pressed={item.id === selected} onCommand={() => {
              setSelected(item.id);setMessage("Selected " + item.name);
            }}>{item.name}</ToggleButton>)}
            {!filtered.length && <p>No matching signals.</p>}
          </div>
        </SidebarViewFrame>}>
        <article className="detail" aria-label="Signal properties">
          <p className="eyebrow">Properties</p>
          <h2>{viewed.name}</h2>
          <dl><dt>Identifier</dt><dd><code>{viewed.signal}</code></dd><dt>Group</dt><dd>{viewed.group}</dd></dl>
          <ButtonGroup aria-label="Inspector actions">
            <ToggleButton pressed={!!pinned} onCommand={() => setPinned(pinned ? undefined : selected)}>Pin subject</ToggleButton>
            <IconButton aria-label="Locate inspected signal" title="Locate inspected signal" icon="list-tree"
              disabled={!query && selected === viewed.id}
              onCommand={() => {setSelected(viewed.id);setQuery("");setMessage("Located " + viewed.name);}} />
          </ButtonGroup>
          <div className="selection"><Badge>{pinned ? "Pinned" : "Follows selection"}</Badge></div>
        </article>
      </SplitPane>
    </section>
    <footer>
      <div role="status">{message}</div>
      <div className="keyboard-tip">Resize the focused separator with <Kbd>←</Kbd> <Kbd>→</Kbd></div>
    </footer>
    <details className="about"><summary>Package details</summary><p>Development candidates <code>@gui3/primitives</code> and <code>@gui3/containers</code> 0.1.0-alpha.1 with UX Core 0.1.0 and tokens 0.4.0. The app uses UX Core’s built-in command icons.</p></details>
  </main>;
}
