import { useState } from "react";
import { Icon } from "../components/Icon";
import { AtlasDisplaySettings } from "../theme/AtlasDisplaySettings";
import { copyText } from "../lib/platform";
import type { GlyphSpec } from "../catalog/types";

export function ElementInspector({ glyph, pinned, overlay, onTogglePin }: {
  glyph: GlyphSpec; pinned: boolean; overlay: boolean; onTogglePin: () => void;
}) {
  const [copied, setCopied] = useState<{ slug: string; message: string } | null>(null);
  async function copy(text: string, name: string) {
    const success = await copyText(text);
    setCopied({ slug: glyph.n, message: success ? name + " copied." : "Copy unavailable." });
  }
  return (
    <aside data-atlas-dock="inspector" className="element-inspector" id="atlas-inspector" aria-label="Element inspector" popover={overlay ? "auto" : undefined}>
      <div className="inspector-heading">
        <span>{pinned ? "Pinned inspector" : "Element inspector"}</span>
        <button type="button" className="icon-button" aria-pressed={pinned} aria-label={pinned ? "Unpin inspected icon" : "Pin inspected icon"} title={pinned ? "Unpin inspected icon" : "Pin inspected icon"} onClick={onTogglePin}><Icon name="pinned" /></button>
        {overlay && <button type="button" className="icon-button" aria-label="Close inspector" popoverTarget="atlas-inspector" popoverTargetAction="hide"><Icon name="close-compact" slot="compact" /></button>}
      </div>
      <div className="inspector-scroll">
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
          <output className="atlas-copy-status" aria-live="polite">{copied?.slug === glyph.n ? copied.message : ""}</output>
        </div>
        <AtlasDisplaySettings />
      </div>
    </aside>
  );
}
