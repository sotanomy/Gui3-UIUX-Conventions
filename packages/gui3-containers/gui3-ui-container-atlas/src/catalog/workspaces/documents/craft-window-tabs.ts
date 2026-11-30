import { part, record, state, windowsGuide } from "./record";
export const windowTabs=record({
  id:"craft.window-tabs",title:"Windows document tab strip",group:"Window navigation",pattern:"tabs",
  description:"Document tabs in a Windows window can be reordered, accessed through overflow, and managed with a tab-specific context menu.",
  purpose:"Manage several open documents while retaining one editing target.",
  states:[
    state("two-tabs","Two documents","Open a second document in the window.","Two tabs sit above the active guide.","The active tab matches the title of the visible document."),
    state("reordered","Reordered tabs","Drag the guide tab to the other side of the log tab.","The document order changes and the same guide remains open.","The active title appears second."),
    state("overflow","Tab overflow","Open more documents and reveal the overflow list.","Further document names appear in the overflow surface.","Entries identify documents, rather than commands for a tab."),
    state("context-menu","Tab commands","Right-click the active guide tab.","The menu offers actions for that tab and window.","A document-management command such as Duplicate document is present.")
  ],
  elements:[
    part("strip","Window tab strip","tablist","Above the document viewport.","A horizontal band allocated by the window.","Keep open documents in an ordered strip."),
    part("active","Active document tab","tab","Among the tab strip’s named items.","A tab with distinct selection styling.","Retain editing context when the tab is moved."),
    part("overflow","Overflow list","menu","Below the overflow entry in the illustrated strip.","A compact vertical list of document titles.","Reach additional open documents."),
    part("actions","Tab context menu","menu","Anchored to the target tab.","A short list of window and document commands.","Manage the targeted document rather than the editor selection."),
    part("body","Active document","document","Below the window tab strip.","One main reading surface.","Expose the document named by the selected tab.")
  ],
  placement:"Place the strip in the window chrome and attach tab actions to their owner.",sizing:"Use a bounded horizontal strip and expose additional tabs through overflow.",overflow:"The overflow list names open documents. The context menu lists commands for the targeted tab.",keyboard:"The atlas provides keyboard inspection for each surface. Craft’s cited release documents the context menu’s pointer entry.",implementation:"These behaviors are documented for Craft on Windows. Example tab names, exact visual spacing and state transitions are authored here.",
  sources:[windowsGuide],related:["craft.document-sidebar"]
});
