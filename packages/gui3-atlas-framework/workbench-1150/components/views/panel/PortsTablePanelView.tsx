import React, { useState } from 'react';
import { Codicon } from '../../../tokens';
import { VscButton, VscIconButton, ScrollableArea } from '../../primitives';

export const PortsTablePanelView: React.FC = () => {
  const [ports, setPorts] = useState([
    { port: '5173', label: 'Vite Web Dev', addr: 'https://localhost:5173', vis: 'Private' },
    { port: '9229', label: 'Extension Host', addr: 'https://localhost:9229', vis: 'Private' },
  ]);
  const [adding, setAdding] = useState(false);
  const [draftPort, setDraftPort] = useState('3000');

  return (
    <ScrollableArea>
      <div className="p-2.5 text-[12px] space-y-2">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="border-b text-[11px] opacity-70" style={{ borderColor: 'var(--gui3-wb-panel-border)' }}>
              <th className="py-1 px-2">Port</th>
              <th className="py-1 px-2">Label</th>
              <th className="py-1 px-2">Forwarded Address</th>
              <th className="py-1 px-2">Visibility</th>
            </tr>
          </thead>
          <tbody>
            {ports.map((p) => (
              <tr
                key={p.port}
                className="border-b hover:bg-[var(--gui3-wb-list-hoverBackground)]"
                style={{ borderColor: 'var(--gui3-wb-panel-border)' }}
              >
                <td className="py-1 px-2 monaco-monospace">{p.port}</td>
                <td className="py-1 px-2">{p.label}</td>
                <td className="py-1 px-2 monaco-monospace" style={{ color: '#3794ff' }}>{p.addr}</td>
                <td className="py-1 px-2">{p.vis}</td>
              </tr>
            ))}
          </tbody>
        </table>

        {adding ? (
          <div className="flex items-center gap-2">
            <input aria-label="Workbench input control"
              type="text"
              autoFocus
              value={draftPort}
              onChange={(e) => setDraftPort(e.target.value)}
              className="w-28 h-[24px] px-2 rounded-[2px] monaco-monospace outline-none"
              style={{
                backgroundColor: 'var(--gui3-wb-input-background)',
                border: '1px solid var(--gui3-wb-focusBorder)',
              }}
            />
            <VscButton
              onClick={() => {
                if (draftPort.trim()) {
                  setPorts((prev) => [
                    ...prev,
                    { port: draftPort.trim(), label: 'Forwarded Port', addr: `https://localhost:${draftPort.trim()}`, vis: 'Private' },
                  ]);
                }
                setAdding(false);
              }}
            >
              Forward
            </VscButton>
          </div>
        ) : (
          <VscButton secondary onClick={() => setAdding(true)}>
            Forward a Port
          </VscButton>
        )}
      </div>
    </ScrollableArea>
  );
};
