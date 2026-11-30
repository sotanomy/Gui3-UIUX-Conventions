import { craftOrganization, part, record, source, state } from "./record";
export const nestedCard = record({
  id:"craft.nested-card",title:"Nested page and card",group:"Document blocks",pattern:"editor",
  description:"A nested page can appear as a compact title or a visual card inside its parent. Opening it reveals its own editable blocks.",
  purpose:"Offer a visual entry to deeper material while keeping the parent document readable.",
  states:[
    state("page-link","Inline page","Display a subpage inside the parent document.","Field kit occupies a single titled entry.","The parent’s narrative remains visible around the entry."),
    state("card","Card preview","Apply a card layout to the nested page.","The entry grows into a distinct surface with title and preview text.","The card still points to Field kit."),
    state("opened","Child page","Open the Field kit card.","The child title, paragraph and checklist replace the parent body.","The parent path remains identifiable above the new content.")
  ],
  elements:[
    part("parent","Parent document","document","In the center of the workspace.","Readable column containing the subpage entry.","Keep top-level narrative with its nested content."),
    part("entry","Nested page entry","link","Between blocks in the parent.","One compact title row.","Open the child document context."),
    part("card","Visual page card","link","In place of the compact entry.","A wider card with preview and title.","Expose the same nested page through a styled surface."),
    part("child","Child page body","document","In the document viewport after opening.","Independent column of editable blocks.","Read and edit the nested checklist."),
    part("path","Parent path","navigation","Above the open child page.","A short line with the parent and child names.","Preserve orientation while moving one level deeper.")
  ],
  placement:"Keep the card inside its parent’s block flow.",sizing:"A card owns its preview treatment and the surrounding document sets the available width.",overflow:"The opened page owns its own content area. Long card captions should fit the parent column.",keyboard:"In the atlas, focus the compact entry, card or child body to inspect its design contract.",implementation:"Craft’s editor guide defines Card as a page style. The API documents a serialized page with child content; the proprietary editor handler and focus destination remain unverified.",
  sources:[source("Craft Help Center · Cards / Preview styles","https://support.craft.do/en/write-and-edit/styling/cards#preview-styles","Standard displays the title and a text snippet. Gallery instead draws from up to three images inside the card."),source("Craft API · Page structure","https://connect.craft.do/api-docs/space/","The page representation owns a title and content. A card is a page with card textStyle."),source("Craft Docs · Organize better with subpages","https://www.youtube.com/watch?v=o3hjkdvpnak","Craft’s own walkthrough shows grouping blocks into a subpage and applying a card presentation."),craftOrganization],related:["craft.document-sidebar","affine.document-mode"]
});
