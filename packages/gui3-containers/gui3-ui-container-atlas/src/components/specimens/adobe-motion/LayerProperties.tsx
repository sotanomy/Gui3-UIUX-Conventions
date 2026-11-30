import { Chip, Field, Frame, Glyph, Group, type MotionProps } from "./WorkspaceParts";
import { CompositionSelection, CompositionLayerTimeline } from "./CompositionSelection";

export function LayerProperties({ state, bind }: MotionProps) {
  const text = state === "text";
  const menu = state === "menu";
  const anchor = state === "anchor";
  const layer = text ? "Title" : "Shape layer 1";
  return <Frame title="Properties" app="Ae">
    <div className="mo-split-ui">
      <div className="mo-source-area">
        <div className="mo-subhead">Composition · Title assembly</div>
        <CompositionSelection layer={layer} />
        <CompositionLayerTimeline layer={layer} />
      </div>
      <div className="mo-side">
        <div className="mo-subhead"><Glyph name={text ? "symbol-text" : "symbol-misc"} />{layer}</div>
        <Group title="Layer Transform" hit={bind(0)}>
          <div className="mo-owner-field">
            <div className="mo-field"><span>Anchor Point</span><Chip name="target" active={anchor} hit={bind(4)} /></div>
            {anchor && <div className="mo-float mo-anchor">
              <div className="mo-subhead">Quick Set Anchor</div>
              <div className="mo-anchor-grid" {...bind(4)}>{Array.from({ length: 9 }, (_, i) =>
                <span key={i} className={i === 4 ? "selected" : ""} />)}</div>
            </div>}
          </div>
          <div className={`mo-owner-field ${menu ? "is-invoking" : ""}`}>
            <Field label="Position">960, 540</Field>
            {menu && <div className="mo-menu mo-prop-menu">
              <div className="mo-picked" {...bind(3)}><Glyph name="go-to-file" /> Reveal in Timeline</div>
            </div>}
          </div>
          <Field label="Scale">100 %</Field>
        </Group>
        {text ? <Group title="Text and Paragraph" hit={bind(1)}>
          <Field label="Font">Source Sans 3</Field>
          <Field label="Size">72 px</Field>
        </Group> : <Group title="Shape Properties" hit={bind(2)}>
          <Field label="Fill"><i className="mo-fill" /></Field>
          <Field label="Stroke">2 px</Field>
        </Group>}
      </div>
    </div>
  </Frame>;
}
