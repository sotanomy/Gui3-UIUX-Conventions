export const id = 'unmapped-pattern';
export const description = 'An atlas entry uses a structural pattern with no canonical shell.';
export function apply(inputs) {
  const index = inputs.catalog.findIndex(entry => entry.id === 'surfer.waveform');
  inputs.catalog[index] = {...inputs.catalog[index], pattern: 'hologram'};
}
