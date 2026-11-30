import { Icon } from "../../../Icon";
import type { RenderProps } from "../../ContainerSpecimen";
import { Artwork, StudioFrame } from "../StudioFrame";

const shapes = [
  {shape:"rectangle",name:"Rectangle Tool",key:"M"},
  {shape:"rounded",name:"Rounded Rectangle Tool",key:""},
  {shape:"ellipse",name:"Ellipse Tool",key:"L"},
  {shape:"polygon",name:"Polygon Tool",key:""},
  {shape:"star",name:"Star Tool",key:""},
];

export function GroupedToolFlyout({state,bind}:RenderProps) {
  const current = state === "selected" ? shapes[2] : shapes[0];
  const toolbar = <div className="ais-toolstrip">
    <Icon name="inspect"/><Icon name="pencil"/>
    <span className="ais-tool-group" {...bind(0)}>
      <span className="ais-tool-hot" {...bind(4)}><i className={"ais-shape " + current.shape}/></span>
      <span className="ais-triangle" {...bind(1)}/>
    </span>
    <Icon name="text-size"/><Icon name="symbol-color"/><Icon name="move"/>
  </div>;
  return <StudioFrame product="Illustrator" documentName="Form study.ai" toolbar={toolbar}>
    <Artwork variant="illustrator"/>
    {state === "tooltip" && <div className="ais-tool-tip" {...bind(2)}>Rectangle Tool <kbd>M</kbd></div>}
    {state === "flyout" && <div className="ais-tool-menu">
      {shapes.map((shape,index)=><div className={index === 0 ? "is-current" : ""} {...bind(3)} key={shape.name}>
        <i className={"ais-shape " + shape.shape}/><span>{shape.name}</span><kbd>{shape.key}</kbd>
      </div>)}
    </div>}
    {state === "selected" && <div className="ais-new-ellipse" aria-label="Ellipse tool drawing on the artboard"><i/></div>}
  </StudioFrame>;
}
