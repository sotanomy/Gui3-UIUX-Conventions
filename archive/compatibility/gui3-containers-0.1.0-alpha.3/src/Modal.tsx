import {DialogSurface} from './DialogSurface.js';
import type {DialogProps} from './DialogSurface.js';

export type ModalProps = DialogProps;
export function Modal(props: ModalProps) {
  return <DialogSurface {...props} kind="modal" />;
}
