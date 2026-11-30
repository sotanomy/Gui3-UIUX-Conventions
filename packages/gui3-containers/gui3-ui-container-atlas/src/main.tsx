import React from "react";
import { createRoot } from "react-dom/client";
import "@vscode/codicons/dist/codicon.css";
import { App } from "./App";
import "./styles/foundations.css";
import "./styles/workbench.css";
import "./styles/catalog-page.css";
import "./styles/specimens.css";
import "./styles/inspector.css";
import "./styles/themes/gui3-shell.css";
createRoot(document.getElementById("root")!).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
);
