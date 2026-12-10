import React from 'react';
import { ScrollableArea } from '../../primitives';

export const OutputPanelView: React.FC<{ channel: string }> = ({ channel }) => (
  <ScrollableArea>
    <div className="p-2.5 monaco-monospace text-[11px] leading-5 opacity-85">
      <div>[2026-12-09 20:49:29.104] [{channel}] Workbench initialized (microsoft/vscode @ 9093b81)</div>
      <div>[2026-12-09 20:49:29.142] [{channel}] Mounted 8 shell parts into SerializableGrid</div>
      <div>[2026-12-09 20:49:29.188] [{channel}] Registered 149 --gui3-wb-* theme color tokens &amp; SVG Codicons</div>
    </div>
  </ScrollableArea>
);
