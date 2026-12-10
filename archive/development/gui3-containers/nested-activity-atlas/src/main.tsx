import {createRoot} from "react-dom/client";
import "@gui3/tokens/tokens.css";
import "@gui3/primitives/styles.css";
import "@gui3/containers/styles.css";
import "./atlas.css";
import {NestedActivityRecipe} from "./NestedActivityRecipe.js";

createRoot(document.getElementById("root")!).render(<NestedActivityRecipe/>);
