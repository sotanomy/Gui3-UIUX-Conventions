import type { RenderProps } from "../../ContainerSpecimen";
import { Icon } from "../../../Icon";
import { Fields, Item, Plot, Scene, Tile } from "./primitives";

export function PanelLayout({ state, bind }: RenderProps) {
  const expanded = state === "expanded";
  const settings = state === "settings";
  const menuOpen = state === "split";
  const actions = <div className={`tg-panel-actions ${menuOpen ? "is-open" : ""}`}>
    {expanded
      ? <span className="tg-restore"><Icon name="screen-normal" /> Restore</span>
      : <Icon name="ellipsis" />}
    {menuOpen && <div className="tg-menu tg-panel-menu" {...bind(1)}>
      <Item icon="split-horizontal">Split horizontal</Item>
      <Item icon="split-vertical">Split vertical</Item>
      <Item icon="screen-full">Expand panel</Item>
    </div>}
  </div>;
  return <div className={`tg-flow tg-panel-layout ${settings ? "with-settings" : ""}`}>
    {settings && <aside className="tg-side" {...bind(2)}>
      <b>Panel settings</b><h4>Plot</h4>
      <Fields rows={[["X axis","Timestamp"],["Series","Velocity"],["Units","m/s"]]} />
    </aside>}
    <div className="tg-cols">
      <Tile icon="graph-line" title="Plot" header={bind(0)} headerAction={actions} accent={settings}>
        <div className="tg-fill" {...bind(3)}><small>Velocity · m/s</small><Plot /></div>
      </Tile>
      {!expanded && <Tile icon="symbol-namespace" title="3D">
        <div className="tg-fill" {...bind(4)}><small>World · /cloud</small><Scene /></div>
      </Tile>}
    </div>
  </div>;
}
