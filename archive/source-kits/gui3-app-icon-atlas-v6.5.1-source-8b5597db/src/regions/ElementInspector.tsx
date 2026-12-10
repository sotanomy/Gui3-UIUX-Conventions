import { useState } from "react";
import { Icon } from "../components/Icon";
import { copyText } from "../lib/platform";
import type { GlyphSpec } from "../catalog/types";

export function ElementInspector({ glyph, pinned, overlay, onTogglePin }: {
  glyph: GlyphSpec | null; pinned: boolean; overlay: boolean; onTogglePin: () => void;
}) {
  const [copied, setCopied] = useState("");
  async function copy(text: string, name: string) {
    const success = await copyText(text);
    setCopied(success ? name + " copied." : "Copy unavailable.");
  }
  return (
    <aside className="element-inspector" id="atlas-inspector" aria-label="Element inspector" popover={overlay ? "auto" : undefined}>
      <div className="inspector-heading">
        <span>Element inspector</span>
        <button type="button" className="icon-button" aria-pressed={pinned} aria-label="Pin inspected icon" title="Pin inspected icon" onClick={onTogglePin}><Icon name="pinned" /></button>
        {overlay && <button type="button" className="icon-button" aria-label="Close inspector" popoverTarget="atlas-inspector" popoverTargetAction="hide"><Icon name="close-compact" slot="compact" /></button>}
      </div>
      {glyph && <div className="inspector-scroll">
        <div className="inspector-element-intro">
          <div className="inspector-element-name"><Icon name={glyph.n} slot="standard" /><h3>{glyph.n}</h3></div>
          <p>{glyph.d}</p>
          <dl className="atlas-glyph-meta">
            <dt>Codepoint</dt><dd><code>{glyph.h}</code></dd>
            <dt>Family</dt><dd>{glyph.f}</dd>
            <dt>Group</dt><dd>{glyph.g}</dd>
            <dt>License</dt><dd>{glyph.l}</dd>
            {glyph.a.length > 0 && <><dt>Aliases</dt><dd>{glyph.a.join(", ")}</dd></>}
          </dl>
          <figure className="atlas-size-preview">
            <figcaption>Actual-size preview</figcaption>
            <div>{[12,14,16,24].map(size => <span key={size}><Icon name={glyph.n} size={size}/><small>{size} px</small></span>)}</div>
          </figure>
          <code className="inspector-element-id">.codicon-{glyph.n}</code>
          <div className="atlas-copy">
            <button type="button" className="subtle-button" onClick={() => void copy(".codicon-" + glyph.n, "CSS class")}><Icon name="copy" />Copy class</button>
            <button type="button" className="subtle-button" onClick={() => void copy(`<Icon name="${glyph.n}" slot="standard" />`, "JSX")}><Icon name="code" />Copy JSX</button>
          </div>
          <output className="atlas-copy-status" aria-live="polite">{copied}</output>
        </div>
      </div>}
    </aside>
  );
}
