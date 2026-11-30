import {useState} from "react";
import {createRoot} from "react-dom/client";
import {
  Badge, Button, ButtonGroup, CloseButton, Combobox, CopyButton, DropdownButton, HoverCard, IconButton,
  Input, Kbd, Popover, SegmentedButton, Select, Skeleton, SplitButton, ToggleButton, Tooltip
} from "@gui3/primitives";
import "@gui3/tokens/tokens.css";
import "@gui3/primitives/styles.css";
import "./primitive-matrix.css";

const choices = [{id:0,label:"Local"}, {id:1,label:"Shared"}];
const signals = [{value:"rx",label:"Receive"}, {value:"tx",label:"Transmit"}];
const commands = [{id:0,label:"By name"}, {id:1,label:"By address"}];
const noop = () => {};

function Matrix() {
  const [value, setValue] = useState("rx");
  const [id, setId] = useState(0);
  const [pin, setPin] = useState(false);
  const params = new URLSearchParams(window.location.search);
  return <main className="gui3-root matrix" data-gui3-theme={params.get("theme") ?? "light"}
    data-gui3-density={params.get("density") ?? "compact"}>
    <h1>Control states</h1>
    <section aria-label="Commands">
      <ButtonGroup aria-label="Actions">
        <Button onCommand={noop}>Inspect</Button>
        <Button variant="primary" onCommand={noop}>Apply</Button>
        <Button disabled onCommand={noop}>Undo</Button>
        <Button pending onCommand={noop}>Saving</Button>
        <IconButton aria-label="Search" icon="search" onCommand={noop}/>
        <CloseButton aria-label="Close properties" onCommand={noop}/>
        <ToggleButton pressed={pin} onCommand={() => setPin(!pin)}>Pin</ToggleButton>
        <CopyButton text="rx">Copy ID</CopyButton>
      </ButtonGroup>
      <p>Undo becomes available after the first edit.</p>
    </section>
    <section aria-label="Values">
      <label>Alias <Input aria-label="Alias" defaultValue="Capture clock"/></label>
      <label>Bus <Select aria-label="Bus" defaultValue="A"><option>A</option><option>B</option></Select></label>
      <label>Signal <Combobox aria-label="Signal" value={value} options={signals} onCommand={c => setValue(c.value)}/></label>
    </section>
    <section aria-label="Selection">
      <SegmentedButton aria-label="Scope" options={choices} value={id} onCommand={c => setId(c.itemId)}/>
      <DropdownButton label="Sort" items={commands} onCommand={noop}/>
      <SplitButton label="Inspect signal" menuLabel="Other inspections" items={commands} onCommand={noop}/>
    </section>
    <section aria-label="Disclosure">
      <Tooltip triggerLabel="Find" onCommand={noop}>Find a signal by name</Tooltip>
      <HoverCard triggerLabel="Details" label="Signal details"><p>Receive channel</p></HoverCard>
      <Popover triggerLabel="Options" label="View options"><Button onCommand={noop}>Reset filters</Button></Popover>
    </section>
    <section aria-label="Reading order">
      <Badge>Connected</Badge> <Kbd>Esc</Kbd> <div aria-label="Loading samples" aria-busy="true"><Skeleton /></div>
    </section>
  </main>;
}

createRoot(document.getElementById("root")!).render(<Matrix/>);
