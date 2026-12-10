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
