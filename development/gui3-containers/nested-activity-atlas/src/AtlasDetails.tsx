import {useRef} from "react";
import {Icon} from "./Icons.js";

declare const PACKAGE_SHA256: string;
export function AtlasDetails() {
  const dialog=useRef<HTMLDialogElement>(null);
  return <><button type="button" className="atlas-details-trigger" title="Atlas details" onClick={()=>dialog.current?.showModal()}><Icon name="info" size={15}/><span>Atlas details</span></button>
  <dialog ref={dialog} className="atlas-details" aria-labelledby="details-title"><div className="atlas-details-title"><h2 id="details-title">Nested activity bars</h2><button type="button" autoFocus aria-label="Close Atlas details" onClick={()=>dialog.current?.close()}><Icon name="close"/></button></div>
    <p>Switch between Workspace and Analysis on the vertical rail. The horizontal row controls the sidebar for that group.</p>
    <h3>Try the chooser</h3><p>Use the chevron to open any view and pin favorites. Switch groups and return to see the remembered view. Try a narrow sidebar to reveal overflow. Edit notes.md to verify the editor draft survives navigation.</p>
    <h3>Package</h3><dl><dt>Identity</dt><dd><code>@gui3/containers@0.1.0-alpha.5</code></dd><dt>Fixture</dt><dd>trace-workbench</dd><dt>Archive</dt><dd><code>gui3-containers-0.1.0-alpha.5.tgz</code></dd><dt>SHA-256</dt><dd><code>{PACKAGE_SHA256}</code></dd></dl>
    <p>Standalone React host. Command hints in the chooser document host bindings. Native Code-OSS registration, auxiliary windows and manual assistive-technology checks remain open.</p>
    <p><a href="https://drive.google.com/file/d/1OfdfUx3x3a1sc5GdiiFvoqSkkFsCz6Rz/view" target="_blank" rel="noreferrer">Earlier container scenarios in the alpha.4 Atlas</a></p>
  </dialog></>;
}
