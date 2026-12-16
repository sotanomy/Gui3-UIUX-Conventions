import React, { useState } from 'react';
import { copyTextSafe } from '../../../../../packages/gui3-atlas-framework/core/CoreIcon';
import { Button, Fact, Field, IconButton, Section } from '../../../../../packages/gui3-atlas-framework/core/inside-page';
import type { GlyphRecord } from '../data/icons1300Data';
import { Gui3Icon, type Gui3IconTone } from './Gui3Icon';

export const TONES: readonly Gui3IconTone[] = ['inherit', 'accent', 'marvell', 'success', 'warning', 'muted'];
const SIZES = [12, 14, 16, 20, 24, 36];

const tierLabel = (g: GlyphRecord) =>
  g.tier === 'internal-marvell' ? 'Internal Marvell' : g.isChip64 ? 'Chip engineering, MIT' : 'Commercial OSS';

export function ElementInspectorPane(props: {
  glyph: GlyphRecord;
  pinned: boolean;
  onTogglePin: () => void;
  inSubsetBag: boolean;
  onToggleSubsetBag: (id: number) => void;
  onSelectAliasSlug: (slug: string) => void;
  notify: (msg: string) => void;
}) {
  const { glyph } = props;
  const [guides, setGuides] = useState(true);
  const [tone, setTone] = useState<Gui3IconTone>('inherit');
  const [hoverCell, setHoverCell] = useState<{ x: number; y: number } | null>(null);

  const copy = (payload: string, what: string) => {
    copyTextSafe(payload);
    props.notify(`Copied ${what}`);
  };

  return (
    <>
      <Section
        title={props.pinned ? 'Glyph (pinned)' : 'Glyph'}
        actions={
          <span className="ip-row" style={{ gap: 'var(--ip-layout-space-2)' }}>
            <IconButton
              icon={props.inSubsetBag ? 'star-full' : 'star-empty'}
              label={props.inSubsetBag ? 'Remove from subset' : 'Add to subset'}
              pressed={props.inSubsetBag}
              onClick={() => props.onToggleSubsetBag(glyph.id)}
            />
            <IconButton icon={props.pinned ? 'pinned' : 'pin'} label="Pin glyph in inspector" pressed={props.pinned} onClick={props.onTogglePin} />
          </span>
        }
      >
        <span className="ip-row">
          <Gui3Icon iconId={glyph.id} tone={tone} />
          <span className="ip-mono ip-ellipsis">{glyph.n}</span>
        </span>
        <span className="ip-small ip-muted">{glyph.d}</span>
        <Fact label="ICON_ID" value={`${glyph.ci} (${glyph.id})`} />
        <Fact label="Codepoint" value={glyph.h} />
        <Fact label="CSS class" value={`.codicon-${glyph.n}`} />
        <Fact label="Tier" value={tierLabel(glyph)} />
        <Fact label="Family" value={glyph.f} />
        <Fact label="Group" value={glyph.g} />
        <Fact label="License" value={glyph.l} />
        <Fact label="Fill" value={(glyph.k * 100).toFixed(1)} unit="%" />
      </Section>

      <Section title="Pixel grid">
        <label className="ip-check">
          <input type="checkbox" checked={guides} onChange={(e) => setGuides(e.target.checked)} />
          Safe-area guides
        </label>
        <div
          className="a01-loupe"
          onMouseMove={(e) => {
            const r = e.currentTarget.getBoundingClientRect();
            const cell = (v: number) => Math.min(15, Math.max(0, Math.floor(v * 16)));
            setHoverCell({ x: cell((e.clientX - r.left) / r.width), y: cell((e.clientY - r.top) / r.height) });
          }}
          onMouseLeave={() => setHoverCell(null)}
        >
          <svg viewBox="0 0 16 16" aria-hidden="true">
            {Array.from({ length: 17 }, (_, i) => (
              <React.Fragment key={i}>
                <line x1={i} y1={0} x2={i} y2={16} stroke="currentColor" strokeOpacity={i === 8 ? 0.3 : 0.11} strokeWidth={0.06} />
                <line x1={0} y1={i} x2={16} y2={i} stroke="currentColor" strokeOpacity={i === 8 ? 0.3 : 0.11} strokeWidth={0.06} />
              </React.Fragment>
            ))}
            {guides && (
              <rect className="a01-guide" x={1} y={1} width={14} height={14} fill="none" strokeOpacity={0.55} strokeWidth={0.09} strokeDasharray="0.35 0.25" />
            )}
            {hoverCell && <rect className="a01-hover" x={hoverCell.x} y={hoverCell.y} width={1} height={1} fillOpacity={0.25} strokeWidth={0.09} />}
          </svg>
          <Gui3Icon iconId={glyph.id} tone={tone} />
        </div>
        <span className="ip-small ip-mono ip-muted">
          {hoverCell
            ? `px ${hoverCell.x}, ${hoverCell.y} · UPM ${hoverCell.x * 75}–${(hoverCell.x + 1) * 75}, ${(15 - hoverCell.y) * 75}`
            : '16 × 16 grid, 1200 UPM, 1 px = 75 UPM'}
        </span>
      </Section>

      <Section title="Sizes and tone">
        <Field label="Tone">
          {(id) => (
            <select id={id} className="ip-select ip-w-fill" value={tone} onChange={(e) => setTone(e.target.value as Gui3IconTone)}>
              {TONES.map((t) => (
                <option key={t} value={t}>
                  {t}
                </option>
              ))}
            </select>
          )}
        </Field>
        <table className="ip-table" aria-label="Glyph at each size">
          <thead>
            <tr>
              {SIZES.map((sz) => (
                <th key={sz} scope="col" className="ip-num">
                  {sz}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            <tr>
              {SIZES.map((sz) => (
                <td key={sz} className="ip-num">
                  <Gui3Icon iconId={glyph.id} sizePx={sz} tone={tone} />
                </td>
              ))}
            </tr>
          </tbody>
        </table>
      </Section>

      <Section title="Copy">
        <span className="ip-row" style={{ flexWrap: 'wrap' }}>
          <Button onClick={() => copy(`<Gui3Icon iconId={ICON_ID.${glyph.ci}} slot="standard" />`, 'the JSX')}>JSX</Button>
          <Button onClick={() => copy(`codicon codicon-${glyph.n}`, 'the CSS class')}>CSS class</Button>
          <Button onClick={() => copy(`ICON_ID.${glyph.ci} /* ${glyph.id} (${glyph.h}) */`, 'the ICON_ID')}>ICON_ID</Button>
          <Button onClick={() => copy(`pub const ${glyph.ci}: IconId = IconId(${glyph.id}); // ${glyph.h}`, 'the Rust constant')}>Rust</Button>
        </span>
      </Section>

      {glyph.a.length > 1 && (
        <Section title={`Aliases (${glyph.a.length})`}>
          <div className="ip-col" role="group" aria-label="CSS selector aliases">
            {glyph.a.map((al) => (
              <button key={al} type="button" className="ip-xrow ip-mono" onClick={() => props.onSelectAliasSlug(al)}>
                .{al}
              </button>
            ))}
          </div>
        </Section>
      )}
    </>
  );
}
