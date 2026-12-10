import { useState } from "react";
import { createRoot } from "react-dom/client";
import "@gui3/tokens/tokens.css";
import "@gui3/primitives/styles.css";
import "./inspect-selection.css";
import { InspectSelection } from "./InspectSelection";

function RegisterInspector() {
  const [selectedId, select] = useState<number | null>(null);
  const [inspectedId, inspect] = useState<number | null>(null);
  return (
    <main className="register-inspector">
      <h1>Register inspector</h1>
      <InspectSelection selectedId={selectedId} onSelect={select} onInspect={inspect} />
      <output aria-live="polite">
        {inspectedId === null ? "Choose a register to inspect." : "Last inspected register: " + inspectedId}
      </output>
    </main>
  );
}

const mount = document.getElementById("root");
if (!mount) throw new Error("The preview requires a root element.");
createRoot(mount).render(<RegisterInspector />);
