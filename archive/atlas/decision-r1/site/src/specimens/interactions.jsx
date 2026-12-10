import React from 'react';
import { PressLab } from './press-lab.jsx';
import { RovingLab } from './roving-lab.jsx';
import { HoverLab } from './hover-lab.jsx';
import { TriangleLab } from './triangle-lab.jsx';
import './interactions.css';

const labs = {
  BasePressable: PressLab,
  attachRovingFocus: RovingLab,
  attachHoverIntent: HoverLab,
  inSafeTriangle: TriangleLab,
};

export default function InteractionLab({ id, emit, report }) {
  const Lab = labs[id];
  return Lab ? <Lab key={id} emit={emit} report={report} /> : null;
}
