import type { HTMLAttributes, ReactNode } from "react";
import { Icon } from "../../../Icon";
import type { RenderProps } from "../../ContainerSpecimen";
import { DocumentCanvas } from "../../photo-workspace/DocumentCanvas";
import "../../photo-workspace/photo-workspace.css";
import "./photo-surfaces.css";

export const alpine = "Alpine study.psd";
export const cover = "Cover.psd";
export const baseColor = "#497A91";
export const editedColor = "#AA643D";
export interface PhotoTab { name: string; dirty?: boolean }

export function PhotoSurfaceFrame({ specimen, tabs = [{ name: alpine }], layer = "Foreground", status,
  tool = "Move", color = baseColor, children, tabPart }: {
  specimen: RenderProps; tabs?: PhotoTab[]; layer?: string; status?: string;
  tool?: string; color?: string; children?: ReactNode; tabPart?: HTMLAttributes<HTMLElement>;
}) {
  const styleTarget = specimen.node.id === "photocraft.layer-style" && specimen.state !== "stale-target";
  const stroke = ["confirmed", "preview-edited"].includes(specimen.state) ? 8 : 3;
  return <div className="photo-studio phx-workspace" data-stroke={styleTarget ? stroke : undefined}>
    <header className="phx-bar"><Icon name="file-media"/><b>PhotoCraft</b><span>File</span><span>Edit</span><span>Layer</span><span>View</span></header>
    <div className="phx-tabs">{tabs.map((tab,i) => <span key={tab.name} className={i===0 ? "is-current" : ""} {...(i===0 ? tabPart : undefined)}>
      <Icon name="file-media"/>{tab.name}{tab.dirty ? <i title="Unsaved changes" aria-label="Unsaved changes">●</i> : <Icon name="close"/>}
    </span>)}</div>
    <div className="phx-scene">
      <div className="phx-tools"><Icon name="move"/><Icon name="selection"/><Icon name="edit"/><Icon name="symbol-color"/><i style={{background:color}}/></div>
      <DocumentCanvas {...specimen}/>
    </div>
    {children}
    <footer className="phx-status"><span>{tool}</span><b>{status ?? layer}</b></footer>
  </div>;
}

export function Dialog({title, part, children, className=""}: {
  title:string; part?: HTMLAttributes<HTMLElement>; children:ReactNode; className?:string;
}) {
  return <div className={"phx-dialog "+className} role="dialog" aria-label={title} {...part}>
    <header><Icon name="window"/><b>{title}</b></header><div className="phx-content">{children}</div>
  </div>;
}

export function Action({children, part, primary, disabled}: {
  children:ReactNode; part?:HTMLAttributes<HTMLElement>; primary?:boolean; disabled?:boolean;
}) {
  return <span role="button" aria-disabled={disabled || undefined} className={"phx-action"+(primary ? " primary":"")} {...part}>{children}</span>;
}
