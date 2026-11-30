// The N03 stylesheet supplies every resolved metric. The specimen supplies its role and example.
const core = 'Code-OSS 1.140.0';
const atlas = 'GUI3 App Icon Atlas 6.5.0';
const gui = 'GUI3 studio';
const groups = [
  { id: 'shell', title: 'Workbench shell', icon: 'layout', items: ['activity','sidebar','tabs','status'] },
  { id: 'studio', title: 'Studio controls', icon: 'tools', items: ['tree','toolbar','table','fields','states'] },
  { id: 'color', title: 'Color roles', icon: 'symbol-color', items: ['surfaces','actions'] }
];
// A row is [role, token suffix, contract owner, CSS property used in an example, guidance].
const surfaces = {
  activity: {title: 'Activity Bar', icon: 'layout', desc: 'One destination per item. Size the symbol and its interactive target independently.', caption: 'Chip engineering uses the register-database glyph beside the register map. Atlas downloads occupies the next rail slot. Select a dimension to measure it.', rows: [
    ['Rail width','activity-bar-width',core,'inline-size','Allocate the full strip at the shell boundary. The vertical rail fills its docked height.'],
    ['Item height','activity-item-size',core,'block-size','Use the entire cell as the target, including the space around the symbol.'],
    ['Glyph size','activity-icon-size',core + ' / ' + atlas,'inline-size','Center a monochrome activity glyph within the item. A host compact rail has its own smaller icon size.']]},
  sidebar: {title:'Primary Side Bar',icon:'layout-sidebar-left',desc:'Parent-owned width keeps the editor and the outline independently resizable.',caption:'A width sample of the sidebar with a view title and collapsible section. Scroll the specimen on small screens.',rows:[
    ['Initial width','sidebar-width',gui,'inline-size','Use this value for the initial GUI3 split. Respect a saved width and the available viewport.'],
    ['Minimum width','sidebar-min-width',core,'min-inline-size','Let the parent collapse the area when it cannot honor the minimum width.'],
    ['View title','view-title-height',core,'block-size','Keep the view title outside the scrolling content.'],
    ['Section header','pane-header-height',core,'block-size','Use a compact expander header for a group of related rows.']]},
  tabs: {title:'Editor tabs',icon:'editor-layout',desc:'A stable tab strip preserves context when an engineer switches between open editors.',caption:'Tab anatomy includes a document glyph and compact close glyph. The editor tab height is independent of the Activity Bar preset.',rows:[
    ['Strip height','tab-height',core,'block-size','Honor the host tab setting. An embedded view inherits the editor area beneath the native strip.'],
    ['Document glyph','icon-size',atlas,'inline-size','Use the 16 px file or document-type slot. The register example uses the SystemRDL glyph.'],
    ['Close glyph','icon-compact-size',atlas,'inline-size','Use the optical close-compact drawing in a 12 px slot. A live close command owns its own pointer target and accessible name.']]},
  status: {title:'Status bar',icon:'layout-panel',desc:'Keep persistent workbench state legible at the bottom of the host.',caption:'A status strip combining a compact symbol with a text equivalent.',rows:[
    ['Bar height','status-bar-height',core,'block-size','Reserve a fixed shell strip. Extra details can open through the owning command.'],
    ['Status glyph','icon-status-size',atlas,'inline-size','Align a 14 px status symbol with the neighboring status label.']]},
  tree: {title:'Explorer rows',icon:'list-tree',desc:'Disclosure, item identity and selection remain aligned through every nesting level.',caption:'One branch and two children. The selected child uses the active list colors.',rows:[
    ['Row height','row-height',gui,'min-block-size','Compact uses a Code-OSS-like row density. Comfortable and Touch enlarge the row.'],
    ['Indent step','indent-size',gui,'padding-inline-start','Add one indent step per nesting level. Preserve hit targets for disclosure.'],
    ['Node glyph','icon-size',atlas,'inline-size','Use the canonical box for folders and leaf glyphs.']]},
  toolbar: {title:'Action toolbar',icon:'tools',desc:'Keep repeated actions close to their target. Reserve one predictable line for the command surface.',caption:'At 735 px the collection name shortens. At 530 px the commands show glyphs and active rule counts. In Compact, all five commands and search fit at 320 × 40 px.',rows:[
    ['Ribbon height','toolbar-height',atlas + ' / ' + gui,'min-block-size','The compact atlas ribbon is 40 px. Keep the ribbon still when search or a filter popover opens.'],
    ['Field height','control-height',atlas + ' / ' + gui,'min-block-size','Size the search field independently of the ribbon.'],
    ['Action minimum','action-target-size',gui,'min-inline-size','This is the general action minimum. The command ribbon uses the larger control box, 28 px in Compact, so the target aligns with the search field.'],
    ['Command glyph','icon-size',atlas,'inline-size','Use currentColor for states and theme inheritance.']]},
  table: {title:'Data table',icon:'table',desc:'A dense interactive table keeps selection and scan alignment across numeric columns.',caption:'Two sample rows share explicit row and header heights. The register below shows their current values.',rows:[
    ['Data row','table-row-height',gui,'block-size','Use the interactive table row scale. Compact rows follow the GUI3 React table convention.'],
    ['Header row','table-header-height',gui,'block-size','Allocate the column header separately from the data rows.'],
    ['Cell glyph','icon-size',atlas,'inline-size','Pair a cell glyph with its text label or an accessible button name.']]},
  fields: {title:'Inspector fields',icon:'symbol-property',desc:'Keep field labels aligned and use a mono face where values need character-by-character inspection.',caption:'A measured field illustration pairs a visible label with a sample value and adjacent action.',rows:[
    ['Field height','control-height',gui,'min-block-size','Use the same field height in a toolbar, filter popover and inspector at a given density.'],
    ['Action target','action-target-size',gui,'min-inline-size','Provide a separate, named target for an adjacent field action.'],
    ['Control glyph','icon-size',atlas,'inline-size','Keep the glyph box independent from the control’s target area.']]},
  states: {title:'Control states',icon:'inspect',register:'color',desc:'Select a capture channel and edit the sample count. Apply commits a valid draft to the current capture.',caption:'Tab moves focus. Enter or Space selects a channel. The current channel changes when you apply.',rows:[
    ['Selected channel','selection-bg',gui,'background-color','The Selected label and aria-pressed identify the draft channel. The Current label and aria-current identify the applied channel.'],
    ['Selection text','selection-fg',gui,'color','Use the paired foreground on the selected channel.'],
    ['Keyboard focus','focus-ring',gui,'outline-color','Tab to Channel B. Focus moves there while Channel A remains selected and current.'],
    ['Available action','button-bg',gui,'background-color','Select a different channel or change a valid sample count to enable Apply capture.'],
    ['Disabled action','disabled-fg',gui,'color','Apply capture is disabled when the draft matches the current capture or contains invalid input.'],
    ['Information','info-fg',gui,'color','On entry, the Information message explains what can be edited.'],
    ['Warning','warning-fg',gui,'color','Enter 32 samples. The short capture is valid and can be applied.'],
    ['Error','error-fg',gui,'color','Enter 2048 samples. The error explains the valid range and Apply capture is disabled.'],
    ['Success','success-fg',gui,'color','Apply 256 samples. Success confirms the channel and sample count committed.']]},
  surfaces: {title:'Surface colors',icon:'layout',desc:'Surface aliases adapt the workbench to the active host theme.',caption:'Each pair shows live foreground and background values from the active theme.',rows:[
    ['Editor surface','editor-bg',core + ' bridge','background-color','Pair with the editor foreground for document content.'],
    ['Editor text','editor-fg',core + ' bridge','color','Use for primary text on the editor surface.'],
    ['Sidebar surface','sidebar-bg',core + ' bridge','background-color','Use on the sidebar container.'],
    ['Sidebar text','sidebar-fg',core + ' bridge','color','Use for labels inside the sidebar.'],
    ['Activity surface','activity-bg',core + ' bridge','background-color','Apply to the navigation rail.'],
    ['Activity glyph','activity-fg',core + ' bridge','color','Use for the selected activity on the rail.']]},
  actions: {title:'Interactive colors',icon:'inspect',desc:'Keep focus, selection and action roles distinct as surfaces change.',caption:'Selection, action and keyboard-focus colors come from independent semantic aliases.',rows:[
    ['Selection fill','selection-bg',core + ' bridge','background-color','Pair with selection text to show the active item.'],
    ['Selection text','selection-fg',core + ' bridge','color','Use on the active selection fill.'],
    ['Action fill','button-bg',core + ' bridge','background-color','Use for a primary command surface.'],
    ['Action text','button-fg',core + ' bridge','color','Pair with an action fill.'],
    ['Keyboard focus','focus-ring',core + ' bridge','outline-color','Use an outline when keyboard focus lands on an enabled control.']]}
};
