import { craftOrganization, part, record, state, windowsGuide } from "./record";
export const documentSidebar = record({
  id:"craft.document-sidebar",title:"Folder and document sidebars",group:"Navigation",pattern:"sidebar",
  description:"Web and Windows expose separate folder and document sidebars. One follows workspace hierarchy while the other provides context for the open document.",
  purpose:"Switch navigation scope while keeping the active reading surface nearby.",
  states:[
    state("folders","Folder scope","Choose the folder sidebar.","Research and Guides appear as branches around the open document.","The sidebar root names the workspace rather than the current document."),
    state("document","Document scope","Switch to the document sidebar.","The sidebar presents the open field guide and its page entries.","The center still shows the same document title."),
    state("nested","Child selected","Open Field kit in the illustrated document navigation.","The child entry is selected and its checklist is visible in the editor.","Sidebar selection and editor title both identify Field kit.")
  ],
  elements:[
    part("switcher","Navigation scope","tablist","At the head of the left navigation area.","A compact pair of named scopes in this fixture.","Switch the sidebar’s contents between folders and the current document."),
    part("folders","Folder hierarchy","tree","Below the folder scope control.","Indented rows joined by hierarchy rules.","Browse documents within their owning folders."),
    part("contents","Document navigation","tree","Inside the document sidebar.","A root title and nested entries.","Locate a named child in the open document."),
    part("selection","Selected entry","treeitem","Within the active sidebar.","Highlighted row occupying the navigation width.","Identify the currently open document or child."),
    part("body","Reading surface","document","Adjacent to the active sidebar.","Responsive text column.","Display the content belonging to the current selection.")
  ],
  placement:"Allocate a left navigation region next to a separate document viewport.",sizing:"Keep navigation rows one line where possible and allocate more width to the reading column.",overflow:"Scroll long navigation trees independently from document content.",keyboard:"Use the atlas state selector to compare scopes, then Tab to inspect the selected row.",implementation:"Craft documents the two sidebar scopes and folder hierarchy lines. Entry labels, selected examples and geometry are atlas choices.",
  sources:[windowsGuide,craftOrganization],related:["craft.nested-card","craft.window-tabs"]
});
