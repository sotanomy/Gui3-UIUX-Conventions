import { Icon } from "../../components/Icon";
import type { UIState } from "../../catalog/types";

interface Props {
  states: UIState[];
  current: string;
  onChange: (id: string) => void;
}
export function StateSelector({ states, current, onChange }: Props) {
  const index = states.findIndex((s) => s.id === current);
  return (
    <div className="state-selector">
      <button
        type="button"
        className="icon-button"
        aria-label="Previous preview state"
        title="Previous state"
        disabled={index <= 0}
        onClick={() => onChange(states[index - 1].id)}
      >
        <Icon name="chevron-left" />
      </button>
      <label className="state-select">
        <select
          aria-label="Preview state"
          value={current}
          onChange={(e) => onChange(e.target.value)}
        >
          {states.map((s) => (
            <option key={s.id} value={s.id}>
              {s.label}
            </option>
          ))}
        </select>
        <Icon name="chevron-down" />
      </label>
      <button
        type="button"
        className="icon-button"
        aria-label="Next preview state"
        title="Next state"
        disabled={index === states.length - 1}
        onClick={() => onChange(states[index + 1].id)}
      >
        <Icon name="chevron-right" />
      </button>
    </div>
  );
}
