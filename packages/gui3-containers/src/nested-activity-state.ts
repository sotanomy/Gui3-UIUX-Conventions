import type { ReactNode } from 'react';

export interface ActivityView {
  readonly id: string;
  readonly label: string;
  readonly icon?: ReactNode;
  readonly shortcut?: string;
  readonly defaultPinned?: boolean;
}

export interface ActivityGroup {
  readonly id: string;
  readonly label: string;
  readonly icon?: ReactNode;
  readonly views: readonly ActivityView[];
}

/** Store in the consuming workspace. Child IDs are local to each group. */
export interface NestedActivityState {
  readonly activeGroupId: string;
  readonly activeViewByGroup: Readonly<Record<string, string>>;
  readonly pinnedViewIdsByGroup: Readonly<Record<string, readonly string[]>>;
}

function ownValue<T>(record: Readonly<Record<string, T>> | undefined, id: string): T | undefined {
  return record && Object.hasOwn(record, id) ? record[id] : undefined;
}

export function normalizeActivities(groups: readonly ActivityGroup[], stored?: Partial<NestedActivityState>): NestedActivityState {
  const active: Record<string, string> = Object.create(null);
  const pinned: Record<string, string[]> = Object.create(null);
  for (const group of groups) {
    if (!group.id || Object.hasOwn(pinned, group.id)) throw new Error('Activity groups require unique, nonempty IDs.');
    const ids = group.views.map(view => view.id);
    if (ids.includes('') || new Set(ids).size !== ids.length) {
      throw new Error('Activity views require unique, nonempty IDs within ' + group.id + '.');
    }
    const previous = ownValue(stored?.activeViewByGroup, group.id);
    if (ids.length) active[group.id] = previous !== undefined && ids.includes(previous) ? previous : ids[0];
    const pins = ownValue(stored?.pinnedViewIdsByGroup, group.id);
    pinned[group.id] = group.views.filter(view => Array.isArray(pins) ? pins.includes(view.id) : view.defaultPinned !== false).map(view => view.id);
  }
  return {
    activeGroupId: groups.some(group => group.id === stored?.activeGroupId) ? stored!.activeGroupId! : groups[0]?.id ?? '',
    activeViewByGroup: active,
    pinnedViewIdsByGroup: pinned
  };
}

/** Always keep the current child reachable in the strip when one or more icons fit. */
export function visibleActivities(group: ActivityGroup, pins: readonly string[], active: string | undefined, capacity: number) {
  if (capacity <= 0) return [];
  const wanted = group.views.filter(view => pins.includes(view.id) || view.id === active);
  const visible = wanted.slice(0, capacity);
  const current = wanted.find(view => view.id === active);
  if (current && !visible.includes(current)) visible[visible.length - 1] = current;
  return visible;
}
