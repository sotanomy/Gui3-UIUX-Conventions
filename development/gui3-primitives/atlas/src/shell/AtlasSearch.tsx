import { Input } from "@gui3/primitives";
import { Icon } from "@gui3/ux-core/icons";

export function AtlasSearch({label, value, onChange}: {label:string; value:string; onChange:(value:string)=>void}) {
  return <label className="atlas-search"><Icon name="search" size="status"/>
    <Input type="search" aria-label={label} placeholder={label} value={value} onCommand={command => onChange(command.value)}/>
  </label>;
}
