import type { ContainerNode, ElementSpec, Source, UIState } from "../../types";

export function part(id:string, name:string, role:string, placement:string, geometry:string, interaction:string): ElementSpec {
  return { id, name, role, placement, geometry, description:interaction, interaction,
    keyboard:"In the atlas, focus this part with Tab and press Enter to pin its description.",
    accessibility:`Give the ${name.toLowerCase()} an explicit name and expose its current context.` };
}
export function state(id:string,label:string,trigger:string,description:string,acceptance:string):UIState {
  return {id,label,trigger,description,acceptance};
}
export function source(title:string,url:string,note:string):Source { return { title,url,note }; }
export const pageGuide=source("AFFiNE · Page mode", "https://docs.affine.pro/core-concepts/elements-of-affine/page-mode", "The same document offers linear and spatial presentations. Numbers on notes preserve the reading order and the sidebar provides order controls.");
export const modeGuide=source("BlockSuite editor library · Edgeless data structure", "https://blocksuite.io/components/editors/edgeless-data-structure", "The library guide describes one shared block tree. Switching modes preserves its existing notes. Splitting a note into separate cards is an additional edit.");
export const windowsGuide=source("Craft 3.3.7 · Web & Windows / Windows Tabs (28 Jan 2026)", "https://www.craft.do/blog/craft-update-3-3-7", "Web and Windows support folder and document sidebars. The Windows tab strip supports dragging, overflow and a context menu for document and window commands.");
export const craftOrganization=source("Craft · Blocks, pages, spaces and folders", "https://www.craft.do/organize", "A space contains folders, and blocks within documents can hold structured content.");
export function affineSource(title:string,path:string,start:number,end:number,note:string) {
  return source(title,`https://github.com/toeverything/AFFiNE/blob/81da59d63d535d72ba677a097d9a0cc9a5871ade/${path}#L${start}-L${end}`,note);
}
type Definition = Omit<ContainerNode,"app"|"evidence"|"tokens"|"contract"> & { placement:string; sizing:string; overflow:string; keyboard:string; implementation:string };
export function record({placement,sizing,overflow,keyboard,implementation,...node}:Definition):ContainerNode {
  return { ...node, app:node.id.split(".")[0], evidence:"documented", tokens:["--dw-paper","--dw-ink","--dw-selected"],
    contract:{ placement,sizing,overflow,keyboard,implementation, accessibility:"Name the active view or selection. Atlas specimens expose their parts for pointer or keyboard inspection." } };
}
