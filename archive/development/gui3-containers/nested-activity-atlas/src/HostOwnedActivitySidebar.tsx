import type {ReactNode} from "react";
import {NestedActivityBar, type ActivityGroup, type ActivityView, type NestedActivityState} from "@gui3/containers";

/** Mount inside the primary sidebar view that the host has activated. */
export function HostOwnedActivitySidebar(props: {
  activeContainerId: string;
  groups: readonly ActivityGroup[];
  preferences: NestedActivityState;
  onPreferencesChange: (state: NestedActivityState) => void;
  renderPanel: (group: ActivityGroup, view: ActivityView | undefined) => ReactNode;
}) {
  const {activeContainerId, groups, preferences, onPreferencesChange, renderPanel} = props;
  return <NestedActivityBar
    primaryRail="host"
    groups={groups}
    state={{...preferences, activeGroupId: activeContainerId}}
    onStateChange={onPreferencesChange}
    renderPanel={renderPanel}
  />;
}
