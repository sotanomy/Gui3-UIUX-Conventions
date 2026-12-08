export const id = 'n07-registry-drift';
export const description = 'The N07 registry drops a Tier-1 container while the package still exports it.';
export function apply(inputs) {
  inputs.registry = {...inputs.registry, entries: inputs.registry.entries.filter(entry => entry.name !== 'DockPanel')};
}
