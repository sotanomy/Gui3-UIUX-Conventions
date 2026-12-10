import { IconButton, Select } from "@gui3/primitives";

interface InspectSelectionProps {
  selectedId: number | null;
  onSelect: (id: number | null) => void;
  onInspect: (id: number) => void;
}

export function InspectSelection({ selectedId, onSelect, onInspect }: InspectSelectionProps) {
  return (
    <div className="inspect-selection">
      <label htmlFor="selected-register">Register</label>
      <Select id="selected-register" value={selectedId ?? ""}
        onCommand={({ value }) => onSelect(value === "" ? null : Number(value))}>
        <option value="">Choose a register</option>
        <option value="0">Control · 0</option>
        <option value="1">Status · 1</option>
      </Select>
      <IconButton icon="inspect" aria-label="Inspect selected register"
        entityId={selectedId ?? undefined} disabled={selectedId === null}
        onCommand={({ entityId }) => {
          if (entityId !== undefined) onInspect(entityId);
        }} />
    </div>
  );
}
