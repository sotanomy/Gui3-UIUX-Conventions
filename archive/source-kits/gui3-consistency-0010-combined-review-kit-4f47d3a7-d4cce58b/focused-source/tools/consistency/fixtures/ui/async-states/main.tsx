import "@gui3/tokens/tokens.css";
import "@gui3/primitives/styles.css";
import "./async-states.css";
import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { AsyncCaptureView } from "./AsyncCaptureView.js";

const container = document.getElementById("root");
if (!container) {
  throw new Error("Missing #root mount element for AsyncCaptureView.");
}
createRoot(container).render(
  <StrictMode>
    <AsyncCaptureView />
  </StrictMode>
);
