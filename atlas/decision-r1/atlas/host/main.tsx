import {createRoot} from 'react-dom/client';
import {DataGrid} from '@gui3/table';
import {LineChart} from '@gui3/charts';
import '@gui3/tokens/tokens.css';
import '@gui3/table/styles.css';
import '@gui3/charts/styles.css';

const rows = [
  {id: 0, name: 'Core clock', samples: [0, 2, 3, null, 2]},
  {id: 1, name: 'Bus clock', samples: [1, 2, 2, 3, 4]},
];
const columns = [
  {id: 'name', label: 'Signal', value: row => row.name, width: 160},
  {id: 'samples', label: 'History', kind: 'chart', value: row => row.samples.length, width: 120},
];
function chartDetail({row}) {
  return <LineChart title={row.name + ' samples'} renderer="svg" x={[0,1,2,3,4]}
    pointIds={[0,1,2,3,4]} series={[{id: row.id, label: row.name, values: row.samples}]} />;
}
createRoot(document.getElementById('root')!).render(<main>
  <h1>Signal history</h1><p>Open a History cell to inspect synthetic samples. Escape returns to the grid.</p>
  <DataGrid label="Signals" source={{mode:'client', rows}} columns={columns} getRowId={row => row.id} slots={{chartDetail}} />
  <p>N10 Table alpha.2 · N11 Charts alpha.1 · offline ECharts bridge</p>
</main>);
