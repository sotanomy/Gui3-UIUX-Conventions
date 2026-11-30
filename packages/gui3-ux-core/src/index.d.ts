import type {ButtonHTMLAttributes, ForwardRefExoticComponent, ReactNode, ReactPortal, RefAttributes} from 'react';
export * from './Icon.js';
export * from './dom/index.js';
export interface PressCommand { readonly type:'press'; readonly entityId?:number }
export interface BasePressableProps extends Omit<ButtonHTMLAttributes<HTMLButtonElement>,'onClick'|'onClickCapture'|'onCommand'> {
  readonly onCommand: (command:PressCommand) => void;
  readonly entityId?: number;
  readonly pending?: boolean;
}
export const BasePressable: ForwardRefExoticComponent<BasePressableProps & RefAttributes<HTMLButtonElement>>;
export interface PortalProps { readonly trigger: Element | null; readonly tokensHref?: string; readonly children?: ReactNode }
export function Portal(props: PortalProps): ReactPortal | null;
