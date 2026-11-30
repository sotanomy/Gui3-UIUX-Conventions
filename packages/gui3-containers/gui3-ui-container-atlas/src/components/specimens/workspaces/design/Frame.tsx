import type { ReactNode } from "react";
import { Icon } from "../../../Icon";

type FrameProps = {
  product: "Motiff" | "Penpot";
  file: string;
  panel: ReactNode;
  children: ReactNode;
  tool?: ReactNode;
};

export function Frame({ product, file, panel, children, tool }: FrameProps) {
  return <div className={`wd-workbench wd-${product.toLowerCase()}`}>
    <div className="wd-top"><span className="wd-brand">{product}</span><span>{file}</span>
      <span className="wd-tool">{tool ?? <><Icon name="edit" /> Design</>}</span></div>
    <div className="wd-main"><div className="wd-stage">{children}</div>
      <aside className="wd-panel">{panel}</aside></div>
  </div>;
}

export function Field({ label, value }: { label: string; value: ReactNode }) {
  return <div className="wd-field"><span>{label}</span><b>{value}</b></div>;
}

export function ArtTitle({ children }: { children: ReactNode }) {
  return <div className="wd-art-title">{children}</div>;
}
