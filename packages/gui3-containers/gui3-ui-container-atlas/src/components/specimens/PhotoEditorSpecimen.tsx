import type { RenderProps } from "./ContainerSpecimen";
import { Icon } from "../Icon";
import { DocumentCanvas } from "./photo-workspace/DocumentCanvas";
import { InspectorPanels } from "./photo-workspace/InspectorPanels";
import "./photo-workspace/photo-workspace.css";

const tools = [
  ["move", "Move"],
  ["selection", "Marquee"],
  ["symbol-color", "Eyedropper"],
  ["edit", "Brush"],
  ["text-size", "Type"],
  ["zoom-in", "Zoom"],
];
const menuNames = ["File", "Edit", "Image", "Layer", "View", "Window"];

export function PhotoEditorSpecimen(props: RenderProps) {
  const { node, state, bind } = props;
  const toolStudy = node.id === "photocraft.tools";
  const menuStudy = node.id === "photocraft.menu";
  const panelStudy =
    !toolStudy && !menuStudy && node.id !== "photocraft.canvas";
  const brush = toolStudy && state === "selected";
  const flyout = toolStudy && state === "flyout-open";
  const menuOpen = menuStudy && ["disabled", "open"].includes(state);
  const activeMenu = state === "disabled" ? "Edit" : "File";
  return (
    <div
      className="photo-studio"
      data-inspector-study={panelStudy || undefined}
      data-narrow-dock={
        (node.id === "photocraft.dock" && state === "narrow") || undefined
      }
    >
      <div className="pc-appbar" {...bind(0, "photocraft.menu", 0)}>
        <Icon name="device-camera" />
        <strong>PhotoCraft</strong>
        {menuNames.map((label) => (
          <div
            key={label}
            className={
              "pc-menu-anchor " +
              (menuStudy && label === "File" && state === "focused"
                ? "pc-focus"
                : menuOpen && label === activeMenu
                  ? "pc-picked"
                  : "")
            }
            {...bind(
              1,
              "photocraft.menu",
              label === "File"
                ? 1
                : label === "Edit"
                  ? 2
                  : label === "Window"
                    ? 3
                    : 0,
            )}
          >
            {label}
            {menuOpen && label === activeMenu && (
              <div className="pc-popup pc-menu-commands">
                {(state === "disabled"
                  ? ["Undo", "Redo", "Copy", "Paste"]
                  : ["New…", "Open…", "Save", "Export image…"]
                ).map((name, i) => (
                  <span
                    key={name}
                    className={
                      state === "disabled" && i === 1 ? "pc-muted" : ""
                    }
                    aria-disabled={
                      (state === "disabled" && i === 1) || undefined
                    }
                  >
                    {name}
                  </span>
                ))}
              </div>
            )}
          </div>
        ))}
      </div>
      <div className="pc-options">
        <Icon name={brush ? "edit" : flyout ? "selection" : "move"} />
        <b>{brush ? "Brush" : flyout ? "Marquee" : "Move"}</b>
        {brush ? (
          <>
            <span>
              Size <strong>24 px</strong>
            </span>
            <span>
              Opacity <strong>100%</strong>
            </span>
          </>
        ) : (
          <>
            <span>
              {flyout ? "Feather" : "Target"}{" "}
              <strong>{flyout ? "0 px" : "Layer"}</strong>
            </span>
            <span>
              {flyout ? "Style" : "Transform controls"}{" "}
              <strong>{flyout ? "Normal" : "Off"}</strong>
            </span>
          </>
        )}
      </div>
      <div className="pc-body">
        <aside className="pc-rail" {...bind(0, "photocraft.tools", 0)}>
          {tools.map(([icon, name], i) => (
            <div
              key={name}
              className={
                "pc-tool " +
                (i === (brush ? 3 : flyout ? 1 : 0) ? "pc-tool-active" : "") +
                (toolStudy && state === "hover" && i === 3 ? " pc-hover" : "")
              }
              title={name}
              {...bind(1, "photocraft.tools", 1)}
            >
              <Icon name={icon} />
              {flyout && i === 1 && (
                <div className="pc-popup pc-tool-flyout" {...bind(2)}>
                  <span>
                    <Icon name="selection" />
                    Rectangular marquee
                  </span>
                  <span>
                    <Icon name="circle-outline" />
                    Elliptical marquee
                  </span>
                </div>
              )}
              {toolStudy && state === "hover" && i === 3 && (
                <div className="pc-tip">Brush tool · B</div>
              )}
            </div>
          ))}
          <span
            className="pc-rail-swatch"
            {...bind(3, "photocraft.tools", 3)}
          />
        </aside>
        <DocumentCanvas {...props} />
        <aside className="pc-inspector">
          <InspectorPanels {...props} />
        </aside>
      </div>
    </div>
  );
}
