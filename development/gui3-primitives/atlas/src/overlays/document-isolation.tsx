import {useEffect, useRef, useState} from "react";
import {createPortal} from "react-dom";
import {Button, Popover} from "@gui3/primitives";
import {Readout} from "./shared.js";
import type {SceneProps} from "./shared.js";

const frameMarkup = '<!doctype html><html lang="en"><head><meta charset="utf-8"><title>Auxiliary inspector</title></head><body><main id="aux"></main></body></html>';
function DocumentSurface({name, report}: SceneProps & {name: "Primary" | "Auxiliary"}) {
  const [value, setValue] = useState("—");
  return <div className="ov-scene"><Popover triggerLabel={name + " options"} label={name + " options"}>
    <div className="ov-pane"><strong>{name} capture view</strong><Button
      onCommand={() => {setValue("Pinned"); report("Pinned " + name.toLowerCase() + " capture view");}}>Pin {name.toLowerCase()} view</Button>
    </div></Popover><Readout label={name + " capture"}>{value}</Readout></div>;
}

export function DocumentsScene({report}: SceneProps) {
  const iframe = useRef<HTMLIFrameElement>(null);
  const [mount, setMount] = useState<HTMLElement | null>(null);
  useEffect(() => {
    const element = iframe.current;
    if (!mount || !element) return;
    const body = mount.ownerDocument.body;
    body.classList.add("gui3-root");
    const inherit = () => {
      for (const attr of ["data-gui3-theme", "data-gui3-density", "dir", "lang"]) {
        const value = element.closest("[" + attr + "]")?.getAttribute(attr);
        if (value) body.setAttribute(attr, value); else body.removeAttribute(attr);
      }
    };
    inherit();
    const observer = new MutationObserver(inherit);
    for (let node: Element | null = element; node; node = node.parentElement)
      observer.observe(node, {attributes: true, attributeFilter: ["data-gui3-theme","data-gui3-density","dir","lang"]});
    return () => observer.disconnect();
  }, [mount]);
  return <div className="ov-scene"><DocumentSurface name="Primary" report={report}/>
    <iframe ref={iframe} title="Auxiliary inspector" className="ov-aux-frame" srcDoc={frameMarkup} onLoad={event => {
      const frame = event.currentTarget;
      const doc = frame.contentDocument;
      if (!doc) return;
      for (const sheet of Array.from(frame.ownerDocument.querySelectorAll('style,link[rel="stylesheet"]')))
        doc.head.appendChild(doc.importNode(sheet, true));
      setMount(doc.getElementById("aux"));
    }}/>
    {mount && createPortal(<div className="ov-aux-surface"><h1>Auxiliary inspector</h1>
      <DocumentSurface name="Auxiliary" report={report}/></div>, mount)}
  </div>;
}
