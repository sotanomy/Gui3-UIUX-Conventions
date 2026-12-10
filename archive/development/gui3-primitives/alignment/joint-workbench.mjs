import {createElement as h, useState} from 'react';
import {createRoot} from 'react-dom/client';
import {SidebarViewFrame} from '@gui3/containers';
import {ToggleButton} from '@gui3/primitives';
import {Icon} from '@gui3/ux-core';
import Table from '@table-atlas/configured-table';
// This recipe stylesheet begins with the complete N03 stylesheet.
import '@table-atlas/configured-table/styles.css';
import '@gui3/primitives/styles.css';
import '@gui3/containers/styles.css';
import './joint-workbench.css';

const rows = [
  {id:'CAP-01', site:'Clock lane', region:'Lab', sensor:'Clock', status:'Ready', coverage:25, cloud:0, day:'2026-11-28', owner:'Operator'},
  ...Array.from({length:9}, (_, index) => ({
    id:'CAP-' + String(index + 2).padStart(2,'0'), site:'Data lane ' + (index + 1),
    region:'Lab', sensor:'Data', status:'Ready', coverage:50, cloud:0, day:'2026-11-28', owner:'Operator',
  })),
];

function JointWorkbench() {
  const [touch, setTouch] = useState(false);
  const density = touch ? 'touch' : 'compact';
  const action = h(ToggleButton, {pressed:touch, onCommand:() => setTouch(value => !value)},
    h(Icon, {name:'settings'}), 'Touch targets');
  return h('main', {className:'gui3-root alignment-demo', 'data-gui3-theme':'light', 'data-gui3-density':density},
    h(SidebarViewFrame, {title:'Capture review', actions:action},
      h('section', {className:'alignment-task'},
        h('h1', null, 'Keep a selection while changing density'),
        h('p', null, 'Filter the ten example records by “Clock”, select CAP-01, then toggle Touch targets. The selected record and filter stay in place.'),
        h('output', {'aria-label':'Current density'}, touch ? 'Touch density' : 'Compact density')),
      h(Table, {defaultRows:rows, injectStyles:false, theme:'light', density, peekQueryKey:false})));
}

createRoot(document.getElementById('root')).render(h(JointWorkbench));
