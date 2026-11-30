import {createRoot} from "react-dom/client";
import "@gui3/tokens/tokens.css";
import "@gui3/primitives/styles.css";
import "@gui3/containers/styles.css";
import {AtlasApp} from "./src/shell/AtlasApp.js";

createRoot(document.getElementById("root")!).render(<AtlasApp/>);
