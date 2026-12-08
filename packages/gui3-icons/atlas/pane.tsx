// @gui3/icons EditorPane specimen: Icons Atlas v6.5.2, 1,300 glyphs searchable by name, alias and tier. Icon IDs are
// branded u32 numbers and ID 0 (ADD) is selectable like any other.
import { useMemo, useState } from "react";
import { Badge, Button, Input } from "@gui3/primitives";
import { Gui3Icon, ICON_COUNT, COMMERCIAL_ICON_COUNT, codepointOf, glyphs } from "@gui3/icons";

const PAGE = 240;
const TIERS = ["all", "commercial-oss", "marvell"] as const;
export default function IconsPane() {
  const [query, setQuery] = useState("");
  const [tier, setTier] = useState<(typeof TIERS)[number]>("all");
  const [limit, setLimit] = useState(PAGE);
  const [selected, setSelected] = useState<number>(0);
  const q = query.trim().toLowerCase();
  const shown = useMemo(() => glyphs.filter(g => (tier === "all" || (tier === "marvell" ? g.tier !== "commercial-oss" : g.tier === tier)) && (!q || `${g.n} ${(g.a ?? []).join(" ")} ${g.g}`.toLowerCase().includes(q))), [q, tier]);
  const glyph = glyphs[selected];
  const code = codepointOf(selected as never);
  return (
    <section className="g3wb-pane" aria-label="Icons Atlas">
      <p className="g3wb-lede">Icons Atlas 6.5.2 · {ICON_COUNT} glyphs ({COMMERCIAL_ICON_COUNT} commercial OSS + {ICON_COUNT - COMMERCIAL_ICON_COUNT} Marvell U+F600–U+F647) · one font, one authority.</p>
      <div className="g3wb-row">
        <Input type="search" aria-label="Search icons" placeholder="Search 1,300 icons" value={query} onCommand={c => { setQuery(c.value); setLimit(PAGE); }} />
        <div role="toolbar" aria-label="Tier" className="g3wb-chips">
          {TIERS.map(t => <Button key={t} className="g3wb-chip" aria-pressed={t === tier} onCommand={() => setTier(t)}>{t}</Button>)}
        </div>
        <Badge>{shown.length} shown</Badge>
      </div>
      <div className="g3wb-icon-grid" role="group" aria-label="Glyphs">
        {shown.slice(0, limit).map(g => (
          <Button key={g.id} className="g3wb-icon-cell" aria-pressed={g.id === selected} aria-label={`${g.n} (ID ${g.id})`} title={g.n} data-icon-id={g.id} onCommand={() => setSelected(g.id)}>
            <Gui3Icon iconId={g.id as never} sizePx={20} />
          </Button>
        ))}
      </div>
      {shown.length > limit && <Button onCommand={() => setLimit(l => l + PAGE)}>Show {Math.min(PAGE, shown.length - limit)} more</Button>}
      {glyph !== undefined && (
        <dl className="g3wb-facts" data-selected-icon={glyph.id}>
          <dt>Glyph</dt><dd><Gui3Icon iconId={glyph.id as never} sizePx={28} /> <code>{glyph.n}</code></dd>
          <dt>ICON_ID</dt><dd><code>ICON_ID.{glyph.ci} === {glyph.id}</code></dd>
          <dt>Codepoint</dt><dd><code>U+{code === null ? "?" : code.toString(16).toUpperCase()}</code> · {glyph.tier}</dd>
          <dt>TSX</dt><dd><code>{`<Gui3Icon iconId={ICON_ID.${glyph.ci}} />`}</code></dd>
        </dl>
      )}
    </section>
  );
}
