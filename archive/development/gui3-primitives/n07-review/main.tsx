import { createRoot } from "react-dom/client";
import { Review } from "./app.js";
import "@gui3/tokens/tokens.css";
import "@gui3/primitives/styles.css";
import "@gui3/containers/styles.css";
import "./review.css";
createRoot(document.getElementById("review")!).render(<Review />);
