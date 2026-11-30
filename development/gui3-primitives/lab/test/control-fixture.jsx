import React, {useState} from 'react';
import {createRoot} from 'react-dom/client';
import {createPortal} from 'react-dom';
import {
  Combobox, CopyButton, DropdownButton, HoverCard, Popover, SegmentedButton, SplitButton, Tooltip
} from '@gui3/primitives';
import '@gui3/tokens/tokens.css';
import '@gui3/primitives/styles.css';

const menuItems = [
  {id: 0, label: 'Open'},
  {id: 1, label: 'Unavailable', disabled: true},
  {id: 2, label: 'Export'}
];
const signalOptions = [
  {value: 'capture', label: 'Capture clock'},
  {value: 'locked', label: 'Capture reserved', disabled: true},
  {value: 'reset', label: 'Reset request'}
];

function OverlayTree({name}) {
  return <Popover triggerLabel={name + ' settings'} label={name + ' properties'}>
    <button type="button">{name} general</button>
    <Popover triggerLabel={name + ' details'} label={name + ' nested properties'}>
      <button type="button">{name} value</button>
    </Popover>
    <DropdownButton label={name + ' commands'} items={menuItems} onCommand={() => {}}/>
  </Popover>;
}

function ControlFixture() {
  const [selection, setSelection] = useState('capture');
  const [segment, setSegment] = useState(0);
  const [actions, setActions] = useState([]);
  const [frameBody, setFrameBody] = useState(null);
  function record(command) {
    const {type, value, itemId, entityId} = command;
    setActions(previous => [...previous, {type, value, itemId, entityId}]);
  }
  return <main className="gui3-root" data-gui3-theme="light" data-gui3-density="compact">
    <h1>Primitive interaction fixture</h1>
    <Combobox aria-label="Signal under test" entityId={0} options={signalOptions} value={selection}
      onCommand={command => { setSelection(command.value); record(command); }} emptyText="No test signals"/>
    <button type="button" onClick={() => setSelection('reset')}>Set external selection</button>
    <output aria-label="Committed signal">{selection}</output>
    <SegmentedButton aria-label="Scope" entityId={0} value={segment} options={menuItems}
      onCommand={command => { setSegment(command.itemId); record(command); }}/>
    <DropdownButton label="Source actions" entityId={0} items={menuItems} onCommand={record}/>
    <SplitButton label="Refresh source" menuLabel="Other refresh actions" entityId={0} items={menuItems} onCommand={record}/>
    <button type="button">After split</button>
    <CopyButton aria-label="Copy from browser" entityId={0} text="sig:0" onCommand={record}>Copy from browser</CopyButton>
    <CopyButton aria-label="Copy via host" text="sample" writeText={text => {
      if (text !== 'sample') throw new Error('Unexpected payload');
      return Promise.reject(new Error('Host clipboard denied'));
    }} onCommand={record}>Copy via host</CopyButton>
    <Tooltip triggerLabel="Explain inspection" onCommand={record}>Inspect a single signal.</Tooltip>
    <HoverCard triggerLabel="Open signal preview" label="Signal preview"><button type="button">Inspect preview</button></HoverCard>
    <OverlayTree name="Main"/>
    <button type="button" style={{alignSelf:"flex-end"}}>Outside layers</button>
    <pre id="actions">{JSON.stringify(actions)}</pre>
    <iframe title="Second workbench" srcDoc={'<!doctype html><html lang="en"><head><title>Second workbench</title><style>'+document.getElementById('fixture-css').textContent+'</style></head><body class="gui3-root" data-gui3-theme="dark" data-gui3-density="touch"></body></html>'}
      onLoad={e => setFrameBody(e.currentTarget.contentDocument.body)}/>
    {frameBody && createPortal(<main><h1>Nested workbench</h1><OverlayTree name="Frame"/><button type="button">Frame outside</button></main>, frameBody)}
  </main>;
}

createRoot(document.getElementById('root')).render(<ControlFixture/>);
