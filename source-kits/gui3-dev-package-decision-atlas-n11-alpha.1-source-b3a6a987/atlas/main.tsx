import {createRoot} from "react-dom/client";
import "@gui3/tokens/tokens.css";
import "@gui3/primitives/styles.css";
import "@gui3/containers/styles.css";
import {AtlasApp} from "./src/shell/AtlasApp.js";

const selection = new URLSearchParams(location.search).get("atlas");
const isEmbedded = selection === "n07" || selection === "n07-review" || selection === "n13" || selection === "n08" || selection === "n09" || selection === "n08-n09" || selection === "n08-n09-review" || selection === "n10" || selection === "n11" || selection === "n10-n11";
if (isEmbedded) {
  const encoded = document.getElementById("embedded-" + selection)!.textContent!;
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
