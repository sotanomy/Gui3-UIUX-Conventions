import { createRoot } from "react-dom/client";
import { App } from "./src/App.js";
import "@gui3/tokens/tokens.css";
import "@gui3/primitives/styles.css";
import "./lab.css";

createRoot(document.getElementById("app")!).render(<App/>);
