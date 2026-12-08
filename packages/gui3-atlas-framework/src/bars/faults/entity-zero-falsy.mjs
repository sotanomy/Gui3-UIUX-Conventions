// Deliberate fault: the selection text tests the entity id for truthiness, so entity 0 reads as "No selection".
export const rule = "BAR-ID0-001";
export function edit({ bars }) {
  const status = bars.find(bar => bar.id === "statusbar");
  const base = status.statusText;
  status.statusText = (item, state) => item.id === "selection" ? (state.selection ? `Selected ${state.selection}` : "No selection") : base(item, state);
}
