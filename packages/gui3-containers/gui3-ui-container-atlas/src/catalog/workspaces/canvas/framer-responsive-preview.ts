import { page, part, source, state } from "./contracts";
export const preview = page({
  id:"framer.responsive-preview",title:"Responsive preview viewport",group:"Responsive canvas",pattern:"canvas",description:"Selecting a breakpoint and clicking Preview opens its width. The atlas reconstructs an editorial page at three example widths.",purpose:"Test whether navigation and content still fit as the available width changes.",
  placement:"Preview replaces the editing context with the page at the selected viewport width.",sizing:"The atlas scales a 320–1280 CSS-pixel preview into the allocated stage. The example explicitly defines its two breakpoints.",overflow:"The sample viewport clips at its edge and reflows its content as it narrows.",keyboard:"Framer documents Command/Ctrl+P to open preview and Escape or Close to leave it. Product focus after closing is unverified. The atlas practice also accepts arrow keys on its width slider.",
  states:[
    state("desktop","Wide preview","Open the desktop breakpoint in Preview.","The example uses full text navigation and a horizontal feature at 1200 px.","All full navigation labels fit beside the project title."),
    state("tablet","Intermediate width","Resize the sample viewport to 840 px.","A compact text navigation keeps the feature in two columns.","The intermediate frame keeps the image and article together."),
    state("phone","Narrow preview","Resize the example viewport to 390 px.","The page uses a menu affordance and places the article below the image.","The headline remains visible inside the narrow frame.")
  ],elements:[
    part("viewport","Preview viewport","region","At the center of preview mode.","A frame whose width determines the current page layout.","Test content at selected and intermediate sizes."),
    part("navigation","Responsive header","navigation","Top of the example page.","A compact masthead with text links or a menu icon.","Show the navigation treatment configured for this width."),
    part("feature","Feature layout","group","Below the masthead.","Artwork and editorial copy flow into one or two columns.","Reflow the feature at the example's authored breakpoint."),
    part("width","Current viewport width","status","Above the page frame.","Numeric width readout in this specimen.","Make the width used for the review unambiguous.")
  ],sources:[source("Framer Help · Previewing your site","https://www.framer.com/help/articles/how-to-preview-your-site/","Open preview mode, Test responsiveness and Preview a specific breakpoint. Code entered through Settings is visible only after publication."),source("Framer Academy · Create responsive breakpoints","https://www.framer.com/academy/lessons/framer-fundamentals-breakpoints","Breakpoint ranges and visibility overrides.")],related:["framer.breakpoint-canvas","framer.layout-guides"]
});
