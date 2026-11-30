import { cloneElement, isValidElement, type ReactNode } from "react";

export interface AtlasFrameProps {
  titlebar: ReactNode;
  activitybar: ReactNode;
  explorer?: ReactNode;
  editor: ReactNode;
  inspector?: ReactNode;
  statusbar: ReactNode;
  theme?: string;
  density?: string;
  className?: string;
  bodyClassName?: string;
  explorerOpen?: boolean;
  inspectorOpen?: boolean;
  children?: ReactNode;
}

function region(name: string, content: ReactNode, hidden = false) {
  if (content == null || content === false) return null;
  const regionClass = "g3af-" + name;
  if (
    isValidElement<{ className?: string; hidden?: boolean }>(content) &&
    typeof content.type === "string"
  ) {
    return cloneElement(content, {
      className: [regionClass, content.props.className]
        .filter(Boolean)
        .join(" "),
      hidden: hidden || content.props.hidden,
    });
  }
  return (
    <div className={regionClass} hidden={hidden}>
      {content}
    </div>
  );
}

export function AtlasFrame(props: AtlasFrameProps) {
  const explorerOpen = props.explorerOpen ?? Boolean(props.explorer);
  const inspectorOpen = props.inspectorOpen ?? Boolean(props.inspector);
  return (
    <main
      className={["gui3-root", "g3af-frame", props.className]
        .filter(Boolean)
        .join(" ")}
      data-gui3-theme={props.theme ?? "light"}
      data-gui3-density={props.density ?? "compact"}
    >
      {region("titlebar", props.titlebar)}
      <div
        className={["g3af-body", props.bodyClassName].filter(Boolean).join(" ")}
        data-explorer={explorerOpen}
        data-details={inspectorOpen}
      >
        {region("activitybar", props.activitybar)}
        {region("explorer", props.explorer, !explorerOpen)}
        {region("editor", props.editor)}
        {region("inspector", props.inspector, !inspectorOpen)}
      </div>
      {region("statusbar", props.statusbar)}
      {props.children}
    </main>
  );
}
