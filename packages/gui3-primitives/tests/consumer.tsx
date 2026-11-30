import {createRef} from "react";
import {Button, CloseButton, IconButton, Input, Select, ButtonGroup, ToggleButton} from "@gui3/primitives";
import {IconButton as ImportedButton} from "@gui3/primitives/IconButton";
const ref = createRef<HTMLButtonElement>();
<Button ref={ref} onCommand={c => console.log(c.type, c.entityId)}>Read</Button>;
<IconButton icon="copy" aria-label="Copy address" onCommand={() => {}} />;
<ImportedButton icon="search" aria-label="Find" onCommand={() => {}} />;
<CloseButton aria-label="Close inspector" onCommand={() => {}} />;
<ToggleButton pressed={true} onCommand={() => {}}>Watch</ToggleButton>;
<ButtonGroup aria-label="Inspector actions"><Button onCommand={() => {}}>Apply</Button></ButtonGroup>;
<Input aria-label="Name" entityId={0} onCommand={c => c.value.toUpperCase()} />;
<Select aria-label="Mode" value="hex" onCommand={c => c.value.toUpperCase()}><option value="hex">Hex</option></Select>;
// @ts-expect-error an icon-only control requires its own accessible name
<IconButton icon="copy" onCommand={() => {}} />;
// @ts-expect-error close requires a context-specific accessible name
<CloseButton onCommand={() => {}} />;
// @ts-expect-error the default N05 adapter renders the eight named workbench commands
<IconButton icon="foobar" aria-label="Unknown" onCommand={() => {}} />;
// @ts-expect-error native click cannot bypass the disabled/pending command boundary
<Button onClick={() => {}}>Read</Button>;
// @ts-expect-error named groups provide a programmatic label
<ButtonGroup />;
// @ts-expect-error native file inputs have a different value contract
<Input type="file" />;
// @ts-expect-error multiple selection requires a different command payload
<Select multiple />;

import {Combobox, CopyButton, DropdownButton, HoverCard, Popover, SegmentedButton, SplitButton, Tooltip} from "@gui3/primitives";
import {Combobox as LocalCombobox, type ComboboxOption} from "@gui3/primitives/Combobox";
const signals: readonly ComboboxOption[] = [{value: "rx", label: "Receive"}];
const actions = [{id: 0, label: "Inspect"}] as const;
<CopyButton text="rx" writeText={async (text: string) => {void text;}} onCommand={c => {if(c.type === "copyError") console.log(c.error);}} />;
<SegmentedButton aria-label="Scope" options={actions} value={0} onCommand={c => c.itemId.toFixed()} />;
<DropdownButton label="Mode" items={actions} onCommand={c => c.itemId.toFixed()} />;
<SplitButton label="Inspect" menuLabel="Other inspections" items={actions} onCommand={c => {if(c.type === "menu") c.itemId.toFixed();}} />;
<LocalCombobox aria-label="Signals" value="rx" options={signals} onCommand={c => c.value.toUpperCase()}/>;
<Popover label="Actions" triggerLabel="Show actions"><Button onCommand={()=>{}}>Inspect</Button></Popover>;
<HoverCard label="Details" triggerLabel="Signal details"><p>Receive signal</p></HoverCard>;
<Tooltip triggerLabel="Inspect">Show signal details</Tooltip>;
// @ts-expect-error selectable IDs are stable numbers
<SegmentedButton aria-label="Scope" options={actions} value="0" onCommand={()=>{}} />;
// @ts-expect-error the secondary zone has its own accessible name
<SplitButton label="Inspect" items={actions} onCommand={()=>{}} />;
// @ts-expect-error search options use string values for native form transport
<Combobox options={[{value:0,label:"Receive"}]} />;
// @ts-expect-error an interactive child must have a disclosure surface
<Tooltip triggerLabel="Inspect"><button>Apply</button></Tooltip>;
// @ts-expect-error trigger and panel must both have names
<Popover triggerLabel="Open">Settings</Popover>;
