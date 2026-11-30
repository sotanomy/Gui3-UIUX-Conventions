import {createRoot} from "react-dom/client";
import "@gui3/tokens/tokens.css";
import "@gui3/primitives/styles.css";
import "@gui3/containers/styles.css";
import {AtlasApp} from "./src/shell/AtlasApp.js";

const selection = new URLSearchParams(location.search).get("atlas");
const encoded = selection && document.getElementById("embedded-" + selection)?.textContent;
if (encoded) {
  const content = new TextDecoder().decode(Uint8Array.from(atob(encoded), byte => byte.charCodeAt(0)));
  const openEmbedded = () => {
    document.open();
    document.write(content);
    document.close();
  };
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", openEmbedded, {once: true});
  else openEmbedded();
} else {
  createRoot(document.getElementById("root")!).render(<AtlasApp/>);
}
