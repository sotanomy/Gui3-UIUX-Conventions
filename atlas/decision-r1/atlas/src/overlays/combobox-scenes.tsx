import {useState} from "react";
import {Button, Combobox} from "@gui3/primitives";
import {Readout} from "./shared.js";
import type {SceneProps} from "./shared.js";

const signals = [
  {value: "clk.capture", label: "Capture clock"},
  {value: "rx.valid", label: "Receive valid"},
  {value: "rx.ready", label: "Receive ready"}
];
const captureSources = [
  {value: "scope-a", label: "Scope A"}, {value: "scope-b", label: "Scope B — reserved", disabled: true},
  {value: "scope-c", label: "Scope C"}
];
const glossary = [
  {value: "clk", label: "Clock · クロック"}, {value: "rx", label: "Receive · 受信"}, {value: "tx", label: "Transmit · 送信"}
];
const addresses: Record<string, string> = {"clk.capture": "0x20", "rx.valid": "0x40", "rx.ready": "0x44"};
type PickerMode = "search" | "empty" | "availability" | "ime" | "aliases";

function SignalPicker({mode, report}: SceneProps & {mode: PickerMode}) {
  const options = mode === "availability" ? captureSources : mode === "ime" ? glossary : signals;
  const [value, setValue] = useState(options[0].value);
  const [commits, setCommits] = useState(0);
  const [query, setQuery] = useState("");
  const label = mode === "availability" ? "Capture source" : mode === "ime" ? "Signal glossary" :
    mode === "aliases" ? "Signal or register address" : "Signal";
  return <div className="ov-scene">
    <label className="ov-field">{label}<Combobox aria-label={label} value={value} options={options}
      emptyText="No signals match this search" onQueryChange={setQuery}
      filterOption={mode === "aliases" ? (option, q) =>
        (option.label + " " + addresses[option.value]).toLowerCase().includes(q.toLowerCase()) : undefined}
      onCommand={command => {setValue(command.value); setCommits(previous => previous + 1); report("Selected " + command.value);}}/></label>
    <Readout label="Committed identifier">{value}</Readout>
    {mode === "availability" && <Readout label="Reserved source">Scope B · acquisition in progress</Readout>}
    {mode === "ime" && <Readout label="Accepted selections">{commits}</Readout>}
    {mode === "empty" && <Readout label="Last query">{query || "—"}</Readout>}
    {mode === "aliases" && <Readout label="Register address">{addresses[value]}</Readout>}
  </div>;
}
export function SearchScene(props: SceneProps) { return <SignalPicker {...props} mode="search"/>; }
export function EmptyScene(props: SceneProps) { return <SignalPicker {...props} mode="empty"/>; }
export function AvailabilityScene(props: SceneProps) { return <SignalPicker {...props} mode="availability"/>; }
export function ImeScene(props: SceneProps) { return <SignalPicker {...props} mode="ime"/>; }
export function AliasScene(props: SceneProps) { return <SignalPicker {...props} mode="aliases"/>; }

export function FormScene({report}: SceneProps) {
  const [submission, setSubmission] = useState("Awaiting submission");
  return <form className="ov-scene" onSubmit={event => {
    event.preventDefault();
    const id = new FormData(event.currentTarget).get("source");
    const serialized = "source=" + String(id ?? "");
    setSubmission(serialized); report("Submitted " + serialized);
  }}><label className="ov-field">Export source<Combobox aria-label="Export source" name="source"
    defaultValue="clk.capture" options={signals}/></label>
    <Button type="submit" onCommand={() => {}}>Submit export</Button>
    <Readout label="Submitted form data">{submission}</Readout>
  </form>;
}
