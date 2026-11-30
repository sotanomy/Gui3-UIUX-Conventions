import { createRoot } from "react-dom/client";
import { ClientExample, ServerExample } from "./grid/demo";
createRoot(document.getElementById("root")!).render(
  <main className="gui3-root ta-example" data-gui3-theme="auto" data-gui3-density="compact" data-density="compact">
    <h1>Foundation starter</h1>
    <h2>Client table</h2>
    <ClientExample />
    <h2>Manual server table</h2>
    <ServerExample />
  </main>,
);
