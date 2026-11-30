import type {ContainerNode} from "../../types";
import {part} from "../documents/record";
import {interactionRecords} from "./records";

export const interactionNodes: ContainerNode[] = interactionRecords.map(r => ({
  id: r.id + ".interaction", app:r.id, title:r.title, group:"Interaction studies", pattern:"panel",
  description:r.sequence, purpose:r.owner, evidence:"documented",
  states:r.states.map(s=>({id:s.id,label:s.label,description:s.description,trigger:s.trigger,acceptance:"Reconstructed state · "+s.context+". "+s.description})),
  elements:[
    part("context","Owning context","region",r.owner,"Workspace heading or view label.",r.entry),
    part("workspace","Working surface","region",r.owner,"The main working area within the specimen.",r.sequence),
    part("target","Interaction target","region",r.anchor,"Selection, control or transient surface in this state.",r.data)
  ],
  sources:r.links.map(url=>({title:decodeURIComponent(url.split("/").filter(Boolean).slice(-1)[0]).replaceAll("-"," "),url})),
  tokens:["--vscode-editor-background","--vscode-editor-foreground","--vscode-focusBorder"],
  contract:{placement:r.anchor,sizing:"Reconstructed specimen scales to the atlas viewport.",overflow:"The specimen is bounded by its workbench preview.",
    keyboard:r.focus+" Escape: "+r.escape,accessibility:"Tab to an inspectable region and press Enter to pin its description in the atlas.",implementation:r.evidence+" "+r.gaps}
}));
