export const id = 'missing-container-id';
export const description = 'An atlas entry loses its ID.';
export function apply(inputs) { inputs.catalog[7] = {...inputs.catalog[7], id: ''}; }
