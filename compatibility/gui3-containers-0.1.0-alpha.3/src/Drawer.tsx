import {DialogSurface} from './DialogSurface.js';
import type {DialogProps} from './DialogSurface.js';

export interface DrawerProps extends DialogProps {readonly side?: 'start' | 'end'}
export function Drawer({side = 'end', ...props}: DrawerProps) {
  return <DialogSurface {...props} kind="drawer" side={side} />;
}
