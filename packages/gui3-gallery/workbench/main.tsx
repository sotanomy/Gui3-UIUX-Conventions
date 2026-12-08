import "@gui3/tokens/tokens.css";
import "@gui3/primitives/styles.css";
import "@gui3/containers/styles.css";
import "@gui3/tree/styles.css";
import "@gui3/forms/styles.css";
import "@gui3/table/styles.css";
import "@gui3/charts/styles.css";
import "@gui3/patterns/styles.css";
import "@gui3/icons/icon.css";
import "@gui3/atlas-framework/styles.css";
import "../../gui3-atlas-framework/component-atlas/react/workbench.css";
import "./workbench.css";
import { createRoot } from "react-dom/client";
import { App } from "./App";

// The static page marks its mount point as the workbench frame (so every route is verifiably the single shell before
// scripts run); AtlasFrame then renders the one live .gui3-root.g3af-frame inside it.
const host = document.getElementById("gui3-workbench")!;
host.classList.remove("gui3-root", "g3af-frame");
host.dataset.mounted = "true";
createRoot(host).render(<App />);
