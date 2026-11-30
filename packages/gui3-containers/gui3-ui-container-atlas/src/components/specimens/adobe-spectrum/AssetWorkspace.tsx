import type { HTMLAttributes, ReactNode } from "react";
import { Icon } from "../../Icon";

export const assets = [
  { name: "Signal paths", type: "Vector artwork", ext: "SVG", tone: "cobalt" },
  { name: "Grid study", type: "Pattern", ext: "AI", tone: "coral" },
  { name: "Color field", type: "Color study", ext: "PNG", tone: "lime" },
];

interface WorkspaceProps {
  children?: ReactNode;
  selected?: number;
  endControl?: ReactNode;
  firstRowControl?: ReactNode;
  collectionProps?: HTMLAttributes<HTMLElement>;
  bottomAnchor?: boolean;
  backgroundInert?: boolean;
}

export function AssetWorkspace({ children, selected = 0, endControl, firstRowControl, collectionProps, bottomAnchor, backgroundInert }: WorkspaceProps) {
  return (
    <div className={`spc-workspace ${bottomAnchor ? "spc-lower-anchor" : ""}`}>
      <div className="spc-breadcrumb" inert={backgroundInert || undefined}><Icon name="library" /> Library <span>/</span> Visual studies</div>
      <div className="spc-catalog" inert={backgroundInert || undefined} {...collectionProps}>
        <div className="spc-collection-heading">
          <div><span className="spc-folder-title">Project assets</span><span className="spc-asset-count">3 items</span></div>
          {endControl}
        </div>
        {assets.map((asset, i) => (
          <div key={asset.name} className={`spc-asset ${i < selected ? "spc-selected" : ""}`}>
            <span className="spc-check">{i < selected && <Icon name="check" />}</span>
            <span className={`spc-art ${asset.tone}`} aria-hidden="true"><i/><b/></span>
            <span className="spc-asset-name"><b>{asset.name}</b><small>{asset.type}</small></span>
            <span className="spc-extension">{asset.ext}</span>
            {i === 0 && firstRowControl}
          </div>
        ))}
      </div>
      {children}
    </div>
  );
}

export function Action({ children, ...props }: HTMLAttributes<HTMLElement> & {children:ReactNode}) {
  return <span role="button" {...props} className={`spc-action ${props.className ?? ""}`}>{children}</span>;
}
