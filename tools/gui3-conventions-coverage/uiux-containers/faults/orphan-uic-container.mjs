export const id = 'orphan-uic-container';
export const description = 'An adopted UIC-* container names a parent that is neither a container nor a virtual root.';
export function apply(inputs) { inputs.adopted.containers[20] = {...inputs.adopted.containers[20], parentId: 'UIC-ZZZ-999'}; }
