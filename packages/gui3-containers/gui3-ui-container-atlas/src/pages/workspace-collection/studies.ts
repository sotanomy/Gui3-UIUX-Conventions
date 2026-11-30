import type { Study } from "../adobe-collection/collection-model";
export const workspaceStudies: Study[] = [
  { id: "layout-rules", title: "Responsive containers", description: "Compare axis allocation with a breakpoint override.", left: {nodeId:"rive.layout-inspector",stateId:"fill"}, right: {nodeId:"framer.breakpoint-canvas",stateId:"override"} },
  { id: "properties", title: "Selection scope", description: "Compare inspecting a transition with inspecting a page element.", left: {nodeId:"rive.state-machine-graph",stateId:"transition"}, right: {nodeId:"open-design.manual-inspector",stateId:"target"} },
  { id: "telemetry-tabs", title: "Telemetry layouts", description: "Compare the active tab and its sibling panels.", left: {nodeId:"foxglove.tab-panel",stateId:"grouped"}, right: {nodeId:"rerun.viewport-container",stateId:"tabs"} },
  { id: "document-views", title: "Documents on canvas", description: "Compare changing a document view with opening a nested page.", left: {nodeId:"affine.document-mode",stateId:"edgeless"}, right: {nodeId:"craft.nested-card",stateId:"opened"} },
  { id: "camera-scope", title: "Canvas & viewport", description: "Compare fitting selected artwork with resizing the preview viewport.", left: {nodeId:"tldraw.camera",stateId:"selection"}, right: {nodeId:"framer.responsive-preview",stateId:"phone"} },
  { id: "editor-area", title: "Editor allocation", description: "Compare a split editor and a tabbed engineering viewport.", left: {nodeId:"zed.pane-group",stateId:"split"}, right: {nodeId:"rerun.viewport-container",stateId:"tabs"} },
];
