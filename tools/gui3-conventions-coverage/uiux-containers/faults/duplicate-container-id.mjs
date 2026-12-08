export const id = 'duplicate-container-id';
export const description = 'Two atlas entries share one ID.';
export function apply(inputs) { inputs.catalog[12] = {...inputs.catalog[12], id: inputs.catalog[11].id}; }
