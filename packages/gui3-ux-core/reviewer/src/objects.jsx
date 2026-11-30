import React from 'react';
import {Icon} from '@gui3/ux-core';

export const objects = [
  {id: 'source', title: 'Input channel', path: 'capture/input', icon: <Icon name="list-tree"/>, stage: 'Input', role: 'Provides the input stream for a capture.', input: 'Source stream', output: 'Channel frames'},
  {id: 'trigger', title: 'Trigger filter', path: 'capture/trigger', icon: <Icon name="filter"/>, stage: 'Condition', role: 'Chooses which frames may start a capture.', input: 'Channel frames', output: 'Trigger events'},
  {id: 'buffer', title: 'Capture buffer', path: 'capture/buffer', icon: <Icon name="inspect"/>, stage: 'Storage', role: 'Retains frames associated with each trigger event.', input: 'Trigger events', output: 'Capture records'},
  {id: 'export', title: 'Record output', path: 'capture/output', icon: <Icon name="copy"/>, stage: 'Output', role: 'Makes completed capture records available to readers.', input: 'Capture records', output: 'Export stream'}
];
