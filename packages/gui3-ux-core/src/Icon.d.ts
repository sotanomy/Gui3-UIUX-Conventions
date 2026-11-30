import type { ReactElement } from 'react';
import type { IconName, WorkbenchIconName } from './icon-data/names.js';
export type { IconName, WorkbenchIconName } from './icon-data/names.js';

export type IconSize = 'compact' | 'standard' | 'status' | 'activity' | 12 | 14 | 16 | 20 | 24 | 28 | 36;
export interface IconProps<Name extends IconName = WorkbenchIconName> {
  readonly name: Name;
  readonly size?: IconSize;
  readonly label?: string | null;
  readonly className?: string;
}
export interface ThemeIconLike {
  readonly id: string;
}
export declare function Icon(props: IconProps): ReactElement;
export declare function isIconName(name: unknown): name is IconName;
export declare function iconNameById(id: number): IconName | undefined;
export declare function fromThemeIcon(themeIcon: ThemeIconLike | null | undefined): IconName | undefined;
export declare function toThemeIcon<Name extends IconName>(name: Name): { readonly id: Name };
export declare function toThemeIcon<Name extends IconName, Result>(name: Name, create: (id: Name) => Result): Result;
export declare function createIconAdapter<Name extends IconName>(paths: Readonly<Record<Name, string>>):
  (props: IconProps<Name>) => ReactElement;
