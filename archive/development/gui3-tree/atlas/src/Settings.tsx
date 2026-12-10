import {Select} from '@gui3/primitives';
import {scenarios, type ScenarioId} from './scenarios.js';
import {DATASETS, type DatasetId} from './fixtures.js';

export function Picker({label, value, options, onChange}: {
  label: string; value: string; options: readonly (readonly [string, string])[]; onChange: (value: string) => void;
}) {
  return <label className="n8-picker"><span>{label}</span><Select aria-label={label} value={value} onCommand={command => onChange(command.value)}>
    {options.map(([id, name]) => <option key={id} value={id}>{name}</option>)}
  </Select></label>;
}
interface SettingsProps {
  scenario: ScenarioId; dataset: DatasetId; theme: string; density: string; width: number;
  changeScenario: (value: string) => void; changeDataset: (value: DatasetId) => void;
  changeTheme: (value: string) => void; changeDensity: (value: string) => void; changeWidth: (value: number) => void;
}
export function Settings(props: SettingsProps) {
  const widthChoices: [string,string][] = [320,360,520].map(n => [String(n),n+' px']);
  if (!widthChoices.some(([id])=>id === String(props.width))) widthChoices.push([String(props.width),props.width+' px']);
  return <div className="n8-settings" role="group" aria-label="Atlas settings">
    <Picker label="Scenario" value={props.scenario} onChange={props.changeScenario} options={scenarios.map(s => [s.id,s.title])}/>
    <Picker label="Dataset" value={props.dataset} onChange={x=>props.changeDataset(x as DatasetId)} options={Object.values(DATASETS).map(d=>[d.id,d.name])}/>
    <Picker label="Theme" value={props.theme} onChange={props.changeTheme} options={themes}/>
    <Picker label="Density" value={props.density} onChange={props.changeDensity} options={densities}/>
    <Picker label="Pane width" value={String(props.width)} onChange={x=>props.changeWidth(Number(x))} options={widthChoices}/>
  </div>;
}
const themes = [['light','GitHub Light Default'],['dark','One Dark Pro'],['hc-light','High Contrast Light'],['hc-dark','High Contrast Dark']] as const;
const densities = [['compact','Compact'],['comfortable','Comfortable'],['touch','Touch']] as const;
