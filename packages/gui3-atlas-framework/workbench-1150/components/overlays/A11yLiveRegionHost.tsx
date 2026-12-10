import React from 'react';

export const A11yLiveRegionHost: React.FC<{
  politeSlotA: string;
  politeSlotB: string;
  alertMessage: string;
}> = ({ politeSlotA, politeSlotB, alertMessage }) => (
  <div className="monaco-aria-container" aria-hidden={false}>
    <div role="status" aria-live="polite" aria-atomic="true">
      {politeSlotA.slice(0, 20000)}
    </div>
    <div role="status" aria-live="polite" aria-atomic="true">
      {politeSlotB.slice(0, 20000)}
    </div>
    <div role="alert" aria-live="assertive" aria-atomic="true">
      {alertMessage.slice(0, 20000)}
    </div>
  </div>
);
