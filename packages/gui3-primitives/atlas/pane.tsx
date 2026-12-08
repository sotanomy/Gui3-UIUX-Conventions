// @gui3/primitives EditorPane specimen: Component Atlas specimens plus the base controls every pane uses.
import { useState } from "react";
import { Badge, Button, Input, Kbd } from "@gui3/primitives";
import { SpecimenPane } from "@gui3/atlas-framework/specimen-pane";

export default function PrimitivesPane() {
  const [count, setCount] = useState(0);
  const [text, setText] = useState("");
  return (
    <section className="g3wb-pane" aria-label="Primitives">
      <div className="g3wb-row">
        <Button variant="primary" onCommand={() => setCount(c => c + 1)}>Run</Button>
        <Button onCommand={() => setCount(0)}>Reset</Button>
        <Badge>{count} runs</Badge>
        <Input aria-label="Name" placeholder="Name" value={text} onCommand={c => setText(c.value)} />
        <Kbd>Ctrl+Shift+P</Kbd>
      </div>
      <SpecimenPane packageName="@gui3/primitives" />
    </section>
  );
}
