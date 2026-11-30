import type {RenderProps} from "../../ContainerSpecimen";
import type {InteractionRecord} from "../../../../catalog/workspaces/interactions/records";
export interface SceneProps {
  app:string;
  bind:RenderProps["bind"];
  scene:InteractionRecord["states"][number];
}
