import {CopyButton} from '@gui3/primitives/CopyButton';
import {Icon} from './Icon';
import type {RecipeChoice} from './RegisterExample';

// Same offline clipboard fallback as Table Atlas 2.7.3. Keep keyboard focus on the invoking control.
async function writeText(text:string) {
  try { await navigator.clipboard.writeText(text); return; } catch {}
  const previous=document.activeElement as HTMLElement|null;
  const area=document.createElement('textarea');
  area.value=text;area.style.cssText='position:fixed;left:-10000px;top:0';document.body.append(area);
  try {area.select();if(!document.execCommand('copy')) throw Error('Clipboard unavailable');}
  finally {area.remove();previous?.focus({preventScroll:true});}
}

export function CodePanel({code}:{code:string}) {
  return <section className="atlas-code-box" aria-label="Runnable React source">
    <div className="atlas-code-head"><span><Icon name="file-code"/>RegisterMap.tsx</span>
      <CopyButton writeText={writeText} text={code} className="atlas-copy"><Icon name="copy"/>Copy code</CopyButton></div>
    <pre tabIndex={0} aria-label="RegisterMap.tsx contents"><code>{code}</code></pre>
  </section>;
}
export function Capabilities() {
  return <section className="atlas-capabilities"><h2>Package capabilities</h2>
    <dl><div><dt>Tier 1 <small>Included</small></dt>
      <dd>Local and server queries, exact-value facets, multi-sort, cross-page selection, two-axis virtualization, resizing, pinning, typed cells and keyboard navigation.</dd></div>
    <div><dt>Tier 2 <small>Extension points</small></dt>
      <dd>Grouping, aggregation, tree data and a faceted sidebar can be supplied by host plugins.</dd></div>
    <div><dt>Tier 3 <small>Extension points</small></dt>
      <dd>Cell ranges, batch editing and asynchronous cell lifecycles have typed host contracts.</dd></div></dl>
    <h3>Chart detail</h3><p>The <code>chartDetail</code> slot receives a row, column and close callback. This Atlas supplies a local sample readout. A host can supply its own N11 chart.</p>
  </section>;
}

export function Workflow({choice}:{choice:RecipeChoice}) {
  return <div className="atlas-workflow"><section>
    <h3>Try this example</h3>
    <p>{choice.action === 'bulk' ? 'Filter Access to RW, select all matching rows, then move to another page. Export the selection to check its stable IDs.' :
       choice.intent === 'edit' ? 'Focus a Value cell in an RW row and press Enter. Change the value, commit it, then open History to inspect the latest sample.' :
       'Open History on SYS_CONTROL. Close the detail and continue from the same cell. Drag a header divider to change the column width.'}</p>
    </section><section><h3>Grid shortcuts</h3><div className="atlas-keys"><span><kbd>J</kbd><kbd>K</kbd> Move</span><span><kbd>X</kbd> Select</span><span><kbd>/</kbd> Search</span><span><kbd>F</kbd> Filter</span></div></section>
  </div>;
}
