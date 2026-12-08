import "@gui3/tokens/tokens.css";
import "@gui3/primitives/styles.css";
import "@gui3/containers/styles.css";
import "@gui3/tree/styles.css";
import "@gui3/forms/styles.css";
import "@gui3/table/styles.css";
import "@gui3/charts/styles.css";
import "../../src/styles.css";
import "./workbench.css";
import { createRoot } from "react-dom/client";
import { App } from "./App";

createRoot(document.getElementById("atlas-root")!).render(<App />);
