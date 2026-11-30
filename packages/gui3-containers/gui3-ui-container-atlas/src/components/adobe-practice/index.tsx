import { useState } from "react";
import type { ContainerNode } from "../../catalog/types";
import { Icon } from "../Icon";
import { CanvasLayerPicker } from "./CanvasLayerPicker";
import { GroupedTools } from "./GroupedTools";
import { MixedClipVolume } from "./MixedClipVolume";
import "./adobe-practice.css";

const practices = {
  "photoshop.canvas-layer-menu": {
    title: "Pick a layer beneath the pointer",
    Component: CanvasLayerPicker,
    guide: "Select layers",
    url: "https://helpx.adobe.com/photoshop/desktop/create-manage-layers/transform-manipulate-layers/select-layers.html",
    scope: "This browser exercise adds a marked overlap and a button for touch and keyboard access.",
  },
  "illustrator.tool-flyout": {
    title: "Switch the active shape tool",
    Component: GroupedTools,
    guide: "Select and use tools in the toolbar",
    url: "https://helpx.adobe.com/illustrator/desktop/get-started/learn-the-basics/select-and-use-tools-in-the-toolbar.html",
    scope: "The practice tool group opens after a 350 ms hold. The button and sample stamp are atlas controls.",
  },
  "premiere.properties": {
    title: "Edit clips with mixed volume",
    Component: MixedClipVolume,
    guide: "Edit audio using the Properties panel",
    url: "https://helpx.adobe.com/premiere/desktop/add-audio-effects/basic-audio-editing/edit-audio-using-the-properties-panel.html",
    scope: "Clip values are local examples. The step buttons provide a keyboard and touch alternative to dragging.",
  },
};

export function hasAdobePractice(node: ContainerNode) {
  return Object.hasOwn(practices, node.id);
}

export function AdobePractice({ node }: { node: ContainerNode }) {
  const [revision, setRevision] = useState(0);
  if (!hasAdobePractice(node)) return null;
  const { title, guide, url, scope, Component } = practices[node.id as keyof typeof practices];
  return (
    <section className="adobe-practice" aria-label={title}>
      <header>
        <div><span className="ap-kicker"><Icon name="debug-start" /> Practice</span><h3>{title}</h3></div>
        <button type="button" className="subtle-button" onClick={() => setRevision((current) => current + 1)}>
          <Icon name="discard" /> Reset
        </button>
      </header>
      <Component key={node.id + revision} />
      <footer><span>{scope}</span><a href={url} target="_blank" rel="noreferrer">{guide} <Icon name="link-external" /></a></footer>
    </section>
  );
}
