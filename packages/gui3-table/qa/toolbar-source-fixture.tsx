import { createRoot } from 'react-dom/client';
import { useState } from 'react';
import { Toolbar } from '../src/Toolbar';
import type { TableQuery } from '../src/types';
import '@gui3/tokens/tokens.css';
import '@gui3/primitives/styles.css';
import '../src/toolbar.css';

function ToolbarFixture() {
  const [query, setQuery] = useState<TableQuery>({ search: '', filters: {}, sorting: [], pageIndex: 0, pageSize: 30 });
  const [pins, setPins] = useState<Record<string, 'start' | 'end' | undefined>>({ id: 'start' });
  return <main id="pane" className="gui3-root" data-gui3-theme="light" data-gui3-density="compact" style={{ width: 320 }}>
    <Toolbar label="Analog register catalog"
      columns={[{ id: 'id', label: 'Register ID', value: () => 0 },
        { id: 'status', label: 'Status', facets: ['OK', 'Warning'], value: () => 'OK' }]}
      query={query} setQuery={patch => setQuery(previous => ({ ...previous, ...patch }))}
      pins={pins} onPin={(id, side) => setPins(previous => ({ ...previous, [id]: side }))}
      facets={{ status: [{ value: 'OK', count: 17 }, { value: 'Warning', count: 21 }] }} />
    <div id="header">Register ID · Status</div><output>{JSON.stringify(query)}</output>
  </main>;
}

createRoot(document.getElementById('root')!).render(<ToolbarFixture />);
