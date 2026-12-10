export const id = 'duplicate-uic-id';
export const description = 'Two adopted UIC-* containers share one ID (the 727 registry must have unique IDs).';
export function apply(inputs) { inputs.adopted.containers[12] = {...inputs.adopted.containers[12], id: inputs.adopted.containers[11].id}; }
