import type {RecipeChoice} from './RegisterExample';
import type {Glyph} from './Icon';
export const defaults: RecipeChoice = {mode:'local',intent:'browse',action:'single'};
export const groups: {key:keyof RecipeChoice;label:string;options: {id:string;label:string;detail:string;icon:Glyph}[]}[] = [
  {key:'mode',label:'Data source',options:[
    {id:'local',label:'Local',detail:'In-memory rows',icon:'database'},
    {id:'server',label:'Server',detail:'Paged endpoint',icon:'server'},
  ]},
  {key:'intent',label:'Interaction',options:[
    {id:'browse',label:'Browse',detail:'Inspect values',icon:'eye'},
    {id:'edit',label:'Edit',detail:'Change values',icon:'edit'},
  ]},
  {key:'action',label:'Action scope',options:[
    {id:'single',label:'Single row',detail:'One register',icon:'inspect'},
    {id:'bulk',label:'Bulk',detail:'Across pages',icon:'checklist'},
  ]},
];
export function recipeKey(choice:RecipeChoice) { return [choice.mode,choice.intent,choice.action].join('-'); }
export function readRoute():RecipeChoice {
  const [mode,intent,action] = window.location.hash.slice(1).split('-');
  if ((mode === 'local' || mode === 'server') && (intent === 'browse' || intent === 'edit') &&
      (action === 'single' || action === 'bulk')) return {mode,intent,action};
  return defaults;
}
export function describe(choice:RecipeChoice) {
  const bulk = choice.action === 'bulk', edit = choice.intent === 'edit', remote = choice.mode === 'server';
  const title = edit ? (bulk ? 'Editable register selection' : 'Register editor') : (bulk ? 'Register selection' : 'Register explorer');
  const mode = remote ? 'Server' : 'Local', intent = edit ? 'Edit' : 'Browse', action = bulk ? 'Bulk' : 'Single row';
  const summary = edit ? 'Edit a writable register and inspect its updated sample history.' :
    bulk ? 'Select a filtered register set across pages and export its values.' :
    'Inspect register addresses, access modes and sampled values across eight banks.';
  return {title,mode,intent,action,summary};
}
