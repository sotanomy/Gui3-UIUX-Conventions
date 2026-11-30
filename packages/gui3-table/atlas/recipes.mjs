import source from './recipe-source.mjs';

export function createRecipe({mode, intent, action, theme='light', density='compact'}) {
  if (!['local','server'].includes(mode) || !['browse','edit'].includes(intent) || !['single','bulk'].includes(action))
    throw new Error('Invalid recipe path');
  if (!['light','dark','hc-light','hc-dark','auto'].includes(theme) || !['compact','comfortable','touch'].includes(density))
    throw new Error('Invalid appearance');
  const bodyStarts = source.indexOf('export type RecipeChoice');
  return [
    '// Save as RegisterMap.tsx and mount <RegisterMap /> in a React workbench.',
    '// Install the locked @gui3/table candidate and its peers from the offline kit.',
    source.slice(0, bodyStarts),
    'export default function RegisterMap() {',
    '  return <section className="gui3-root" data-gui3-theme="'+theme+'" data-gui3-density="'+density+'"',
    '    style={{height:440, display:"flex", flexDirection:"column", minWidth:0}}>',
    '    <RegisterExample choice={{mode:"'+mode+'", intent:"'+intent+'", action:"'+action+'"}} />',
    '  </section>;',
    '}',
    '',
    source.slice(bodyStarts),
  ].join('\n');
}
