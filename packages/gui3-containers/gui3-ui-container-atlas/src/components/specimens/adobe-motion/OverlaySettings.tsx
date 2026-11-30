import { Chip, Film, Frame, Glyph, type MotionProps } from "./WorkspaceParts";

export function OverlaySettings({ state, bind }: MotionProps) {
  const menu = state === "menu", mapping = state === "positions", edit = state === "edit-point";
  return <Frame title="Program Monitor">
    <div className="mo-overlay-view">
      <Film cool={edit} />
      {!menu && !mapping && <>
        <span className="mo-shot-data">V1 &nbsp; 00:00:04:12</span>{edit && <span className="mo-edit-point" {...bind(4)}>⌜</span>}</>}
    </div>
    <div className="mo-commandbar">
      <span className="mo-time">00:00:04:12</span>
      <Chip name={state === "playback" ? "debug-pause" : "play"} />
      <Chip name="settings-gear" active={menu} hit={bind(0)}>Settings</Chip>
    </div>
    {menu && <div className="mo-menu mo-overlay-menu">
      <div>Safe Margins</div>
      <div className="mo-picked">Overlay Settings <Glyph name="chevron-right" />
      </div>
      <div className="mo-submenu">Settings…</div>
    </div>}
    {mapping && <div className="mo-float mo-map">
      <div className="mo-subhead">Overlay Settings</div>
      <div className="mo-map-layout" {...bind(1)}>
        <span>Top middle</span>
        <span {...bind(2)}>Source timecode ▾</span>
        <span>Right</span>
        <span>Bottom middle</span>
      </div>
      <div className="mo-checkrow" {...bind(3)}>
        <i className="mo-check" />Enable overlays during playback</div>
    </div>}
    {state === "playback" && <div className="mo-playback-strip" {...bind(3)}>
      <Glyph name="check" /> Overlays during playback</div>}
  </Frame>;
}
