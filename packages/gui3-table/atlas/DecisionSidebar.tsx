import {Button} from '@gui3/primitives/Button';
import {groups} from './decisions';
import {isIconName} from '@gui3/ux-core';
import type {Glyph} from './Icon';

import {Icon} from './Icon';
import type {RecipeChoice} from './RegisterExample';

function ChoiceGlyph({name}:{name:Glyph}) {
  return isIconName(name) ? <Icon name={name}/> : null;
}

export function DecisionSidebar({value,setValue,open}:{
  value:RecipeChoice;setValue:(value:RecipeChoice)=>void;open:()=>void;
}) {
  return <aside aria-label="Recipe builder" className="atlas-sidebar">
    <div className="atlas-side-title"><Icon name="list-tree"/><h2>Recipe builder</h2></div>
    <form onSubmit={e=>{e.preventDefault();open();}}>
      {groups.map(group=><fieldset key={group.key}><legend>{group.label}</legend>
        <div className="atlas-picks">{group.options.map(opt=><label key={opt.id} className="atlas-pick" data-active={value[group.key] === opt.id}>
          <input type="radio" name={group.key} value={opt.id} aria-label={opt.label} checked={value[group.key] === opt.id}
            onChange={()=>setValue({...value,[group.key]:opt.id})}/>
          <ChoiceGlyph name={opt.icon}/><span><b>{opt.label}</b><small>{opt.detail}</small></span>
          <span aria-hidden="true" className="atlas-pick-indicator">{value[group.key]===opt.id && <Icon name="check" size={12}/>}</span>
        </label>)}</div>
      </fieldset>)}
      <Button type="button" onCommand={open} className="atlas-open">Open example <Icon name="arrow-right" /></Button>
    </form>
    <div className="atlas-side-note"><Icon name="circuit-board"/><div><strong>Register fixture</strong><small>128 registers · 8 banks</small></div></div>
  </aside>;
}
