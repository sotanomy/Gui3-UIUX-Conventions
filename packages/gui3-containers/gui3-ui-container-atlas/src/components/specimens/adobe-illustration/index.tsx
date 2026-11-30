import type { RenderProps } from "../ContainerSpecimen";
import { IllustratorPages } from "./illustrator";
import { PhotoshopPages } from "./photoshop";

export function IllustrationSpecimen(props: RenderProps) {
  return props.node.app === "photoshop" ? <PhotoshopPages {...props}/> : <IllustratorPages {...props}/>;
}
