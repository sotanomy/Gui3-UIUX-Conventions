import { createRoot } from "react-dom/client";
import "@gui3/tokens/tokens.css";
import "@gui3/primitives/styles.css";
import "@gui3/containers/styles.css";
import "./review.css";
import { Workbench } from "./Workbench.js";

createRoot(document.getElementById("root")!).render(<Workbench/>);
