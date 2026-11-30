import { Icon } from "../../../Icon";
import type { RenderProps } from "../../ContainerSpecimen";
import { Artwork, StudioFrame } from "../StudioFrame";

const actions: Record<string, [string, string][]> = {
  blank: [["pencil", "Draw"], ["file-media", "Place Image"]],
  path: [["git-merge", "Join Path"], ["edit", "Edit Path"]],
  group: [["ungroup-by-ref-type", "Ungroup"], ["inspect", "Isolate Group"], ["symbol-color", "Recolor"]],
  "linked-image": [["file-media", "Embed Image"], ["link", "Relink"], ["edit", "Edit Image"]],
};

function OpenPath() {
  return <svg className="ais-path" viewBox="0 0 220 120" aria-label="Open curved path with two visible endpoints">
    <path d="M18 94 C 64 94 46 14 110 28 S 142 110 204 62" fill="none" stroke="#fa7f35" strokeWidth="6"/>
    <path d="M18 94 C 64 94 46 14 110 28 S 142 110 204 62" fill="none" stroke="#526cff" strokeWidth="1"/>
    {[[18,94],[110,28],[204,62]].map(([x,y])=><rect key={x} x={x-3} y={y-3} width="6" height="6" fill="#fff" stroke="#485ae1"/>)}
  </svg>;
}

export function ContextualTaskBar({ state, bind }: RenderProps) {
  const mode = state === "options" ? "group" : state;
  const isBlank = mode === "blank";
  return <StudioFrame product="Illustrator" documentName={isBlank ? "Untitled-1.ai" : "Form study.ai"}>
    {isBlank || mode === "path" ? <div className="ais-blank-board" /> : <Artwork variant={mode === "linked-image" ? "photoshop" : "illustrator"}/>}
    {!isBlank && <div className={"ais-bounds " + (mode === "path" ? "is-path" : "is-object")} {...bind(0)}>
      {mode === "path" ? <OpenPath/> : <><i/><i/><i/><i/></>}
    </div>}
    <div className="ais-task-position">
      <div className="ais-taskbar" {...bind(1)}>
        <span className="ais-grip"><Icon name="gripper"/></span>
        {(actions[mode] ?? actions.group).map(([icon,label])=><span className="ais-action" key={label} {...bind(2)}><Icon name={icon}/>{label}</span>)}
        <span className={"ais-overflow " + (state === "options" ? "is-open" : "")} {...bind(3)}><Icon name="ellipsis"/></span>
      </div>
      {state === "options" && <div className="ais-placement-menu" {...bind(4)}>
        <span><Icon name="pin"/>Pin position</span><span><Icon name="discard"/>Reset position</span><span><Icon name="eye-closed"/>Hide bar</span>
      </div>}
    </div>
  </StudioFrame>;
}
