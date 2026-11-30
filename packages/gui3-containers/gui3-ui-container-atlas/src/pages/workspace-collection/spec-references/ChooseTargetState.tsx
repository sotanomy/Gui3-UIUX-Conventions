import { useState } from "react";
import { applications, containers } from "../../../catalog";
import { Icon } from "../../../components/Icon";

export type OpenReferenceSpec = (
  containerId: string,
  stateId: string,
  referenceId?: string,
) => void;

interface Props {
  referenceId: string;
  onDesignSpec: OpenReferenceSpec;
}

export function ChooseTargetState({ referenceId, onDesignSpec }: Props) {
  const initial =
    containers.find((node) => node.id === "codeoss.activity-bar") ??
    containers[0];
  const [app, setApp] = useState(initial.app);
  const [containerId, setContainerId] = useState(initial.id);
  const [stateId, setStateId] = useState(initial.states[0].id);
  const available = containers.filter((node) => node.app === app);
  const selected =
    available.find((node) => node.id === containerId) ?? available[0];
  const selectedState =
    selected.states.find((state) => state.id === stateId) ?? selected.states[0];

  function chooseApp(id: string) {
    const first = containers.find((node) => node.app === id);
    if (!first) return;
    setApp(id);
    setContainerId(first.id);
    setStateId(first.states[0].id);
  }
  function chooseContainer(id: string) {
    const next = available.find((node) => node.id === id);
    if (!next) return;
    setContainerId(next.id);
    setStateId(next.states[0].id);
  }

  return (
    <fieldset className="ref-target">
      <legend>Target design spec</legend>
      <div className="ref-target-fields">
        <label>
          Application
          <select
            value={app}
            onChange={(event) => chooseApp(event.target.value)}
          >
            {applications
              .filter((item) => containers.some((node) => node.app === item.id))
              .map((item) => (
                <option key={item.id} value={item.id}>
                  {item.name}
                </option>
              ))}
          </select>
        </label>
        <label>
          Container
          <select
            value={selected.id}
            onChange={(event) => chooseContainer(event.target.value)}
          >
            {available.map((node) => (
              <option key={node.id} value={node.id}>
                {node.title}
              </option>
            ))}
          </select>
        </label>
        <label>
          State
          <select
            value={selectedState.id}
            onChange={(event) => setStateId(event.target.value)}
          >
            {selected.states.map((state) => (
              <option key={state.id} value={state.id}>
                {state.label}
              </option>
            ))}
          </select>
        </label>
      </div>
      <button
        type="button"
        className="primary-button"
        onClick={() => onDesignSpec(selected.id, selectedState.id, referenceId)}
      >
        <Icon name="edit" />
        Open target spec
      </button>
    </fieldset>
  );
}
