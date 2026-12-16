import { useCallback, useMemo, useRef, useState } from 'react';
import { Button } from '@gui3/primitives/Button';
import { DataGrid, queryRows } from '@gui3/table';
import type { DataSource, TableColumn, TableQuery, TableSlots } from '@gui3/table';
import '@gui3/tokens/tokens.css';
import '@gui3/table/styles.css';

export type RecipeChoice = { mode: 'local' | 'server'; intent: 'browse' | 'edit'; action: 'single' | 'bulk' };
export type PreviewState = 'ready' | 'loading' | 'empty' | 'error';

interface Register {
  id: number; name: string; bank: string; address: string; access: string;
  value: number; reset: number; width: number; samples: number[];
}

// Synthetic register map for offline demonstrations. All addresses and values are fixtures.
const banks = ['System', 'Clock', 'Link', 'Receiver', 'Transmitter', 'DMA', 'Monitor', 'Debug'];
const labels = ['CONTROL', 'STATUS', 'CONFIG', 'MASK', 'COUNT', 'LIMIT', 'MODE', 'EVENT',
  'OFFSET', 'LEVEL', 'WINDOW', 'SOURCE', 'TARGET', 'PERIOD', 'CYCLE', 'FLAGS'];
const prefixes = ['SYS','CLK','LNK','RX','TX','DMA','MON','DBG'];
const hex = (value: number) => '0x' + value.toString(16).toUpperCase().padStart(4, '0');

function makeRegisters(): Register[] {
  return banks.flatMap((bank, b) => labels.map((label, field) => {
    const id = b * labels.length + field;
    const samples = Array.from({ length: 8 }, (_, t) => (id * 13 + t * (5 + id % 7) + t * t) % 256);
    return { id, name: prefixes[b] + '_' + label, bank, address: hex(id * 4),
      access: field % 4 === 1 ? 'RO' : 'RW', value: samples[7], reset: 0,
      width: field % 3 ? 16 : 8, samples };
  }));
}
const rowId = (row: Register) => row.id;

function columnsFor(editable: boolean): TableColumn<Register>[] {
  return [
    { id: 'name', label: 'Register', value: r => r.name, width: 158, pin: 'start',
      format:r=><strong style={{fontFamily:'var(--gui3-font-mono)',fontSize:'0.94em'}}>{r.name}</strong> },
    { id: 'address', label: 'Address', value: r => r.address, width: 104,
      format:r=><span style={{fontFamily:'var(--gui3-font-mono)'}}>{r.address}</span> },
    { id: 'bank', label: 'Bank', value: r => r.bank, width: 108, facets: banks },
    { id: 'access', label: 'Access', value: r => r.access, width: 78, kind: 'status', facets: ['RO','RW'],
      format:r=><span style={{color:r.access === 'RW' ? 'var(--gui3-success-fg)' : 'var(--gui3-editor-fg)',fontFamily:'var(--gui3-font-mono)',fontWeight:600}}>{r.access}</span> },
    { id: 'value', label: 'Value', value: r => r.value, width: 94, kind: 'number', editable },
    { id: 'samples', label: 'History', value: r => r.samples.length, width: 92, kind: 'chart',
      format:r=><span aria-hidden="true" style={{display:'inline-flex',height:16,gap:2,alignItems:'end',color:'var(--gui3-link-fg)'}}>
        {r.samples.map((value,i)=><i key={i} style={{width:3, height:Math.max(2,16*value/Math.max(255,...r.samples)),background:'currentColor'}}/>)}
      </span> },
    { id: 'width', label: 'Bits', value: r => r.width, width: 72, kind: 'number' },
    { id: 'reset', label: 'Reset', value: r => r.reset, width: 80, kind: 'number' },
    { id: 'id', label: 'Row ID', value: r => r.id, width: 82, kind: 'number' },
  ];
}

function delay(signal: AbortSignal, time: number) {
  return new Promise<void>((resolve, reject) => {
    if (signal.aborted) { reject(new DOMException('Cancelled', 'AbortError')); return; }
    const stop = () => { clearTimeout(timer); reject(new DOMException('Cancelled', 'AbortError')); };
    const timer = setTimeout(() => { signal.removeEventListener('abort', stop); resolve(); }, time);
    signal.addEventListener('abort', stop, { once: true });
  });
}

function SampleHistory({row}: {row: Register}) {
  const maximum = Math.max(255, ...row.samples);
  return <section aria-label="Register samples">
    <p><strong>{row.name}</strong> · {row.address} · {row.samples.length} synthetic samples</p>
    <ol aria-label="Sample values" style={{listStyle:'none', margin:0, padding:0}}>
      {row.samples.map((value, i) => <li key={i} style={{display:'flex', alignItems:'center', gap:12, padding:'4px 0'}}>
        <span style={{fontFamily:'var(--gui3-font-mono)'}}>t{i}</span>
        <span aria-hidden="true" style={{flex:1, background:'var(--gui3-selection-inactive-bg)'}}>
          <span style={{display:'block', width:(100 * value / maximum) + '%', height:8, background:'var(--gui3-link-fg)'}} />
        </span><strong style={{minWidth:'3ch', textAlign:'right', fontVariantNumeric:'tabular-nums'}}>{value}</strong>
      </li>)}
    </ol>
  </section>;
}

function InspectRegister({row}: {row: Register}) {
  return <section aria-label="Register properties">
    <h3>{row.name}</h3>
    <dl>{Object.entries({Address:row.address, Bank:row.bank, Access:row.access, Value:row.value,
      'Stable row ID':row.id}).map(([key,val]) => <div key={key} style={{display:'flex',justifyContent:'space-between',gap:24}}>
      <dt>{key}</dt><dd>{val}</dd>
    </div>)}</dl>
  </section>;
}

function saveCsv(rows: Register[]) {
  const csv = ['id,name,bank,address,value', ...rows.map(r => [r.id,r.name,r.bank,r.address,r.value].join(','))].join('\r\n');
  const url = URL.createObjectURL(new Blob([csv], { type:'text/csv;charset=utf-8' }));
  const link = document.createElement('a');
  link.href = url; link.download = 'selected-registers.csv'; link.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export function RegisterExample({choice, phase = 'ready', recover}: {
  choice: RecipeChoice; phase?: PreviewState; recover?: () => void;
}) {
  const [rows,setRows] = useState(makeRegisters);
  const [message,setMessage] = useState('');
  const [localRetry,setLocalRetry] = useState(false);
  const failed = useRef(false);
  const columns = useMemo(() => columnsFor(choice.intent === 'edit'), [choice.intent]);
  const source = useMemo<DataSource<Register>>(() => {
    if (choice.mode === 'local') return {mode:'client', rows:phase === 'empty' ? [] : rows};
    return {mode:'server', async load(query: TableQuery, signal: AbortSignal) {
      // This offline endpoint receives the same page, filter, and sort request a remote service would.
      await delay(signal, phase === 'loading' ? 1600 : 90);
      if (phase === 'error' && !failed.current) {
        failed.current = true; throw new Error('The simulated register endpoint is unavailable.');
      }
      if (phase === 'error' || phase === 'loading') recover?.();
      return queryRows(phase === 'empty' ? [] : rows, columns, query);
    }};
  }, [choice.mode,columns,rows,phase,recover]);
  const edit = useCallback((row: Register, _column: TableColumn<Register>, input: string|number|boolean) => {
    const value = Number(input);
    if (row.access === 'RO') { setMessage(row.name + ' is read only.'); return; }
    if (!Number.isInteger(value) || value < 0 || value >= 2 ** row.width) {
      setMessage('Enter an unsigned ' + row.width + '-bit integer.'); return;
    }
    setRows(old => old.map(r => r.id === row.id ? {...r,value,samples:[...r.samples.slice(1),value]} : r));
    setMessage(row.name + ' updated to ' + value + '.');
  },[]);
  const slots = useMemo<TableSlots<Register>>(() => ({
    toolbarActions: <Button onCommand={() => {saveCsv(rows);setMessage(rows.length + ' registers exported.');}}>Export full register map</Button>,
    chartDetail: ({ row }) => <SampleHistory row={row} />,
    inspector: row => <InspectRegister row={row} />,
    bulkActions: choice.action === 'bulk' ? (selection, count) => <Button onCommand={() => {
      const selected = selection.mode === 'explicit' ? rows.filter(r => selection.ids.has(r.id)) :
        queryRows(rows, columns, {...selection.query, sorting:[], pageSize:rows.length || 1, pageIndex:0}).rows
          .filter(r => !selection.excluded.has(r.id));
      saveCsv(selected);
      setMessage(selected.length + ' registers exported.');
    }}>Export {count} selected</Button> : undefined,
  }),[choice.action,columns,rows]);

  if (choice.mode === 'local' && phase === 'loading')
    return <p role="status">Loading the local register map…</p>;
  if (choice.mode === 'local' && phase === 'error' && !localRetry)
    return <section aria-label="Load failure"><h3>Register map unavailable</h3><p role="alert">The simulated local import failed.</p>
      <Button onCommand={() => { setLocalRetry(true); recover?.(); }}>Retry</Button></section>;
  return <>
    <DataGrid label="Register map" source={source} columns={columns} getRowId={rowId}
      initialQuery={{pageSize:32}} selectionMode={choice.action}
      slots={slots} onEdit={choice.intent === 'edit' ? edit : undefined} />
    <span role="status" aria-live="polite">{message}</span>
  </>;
}
