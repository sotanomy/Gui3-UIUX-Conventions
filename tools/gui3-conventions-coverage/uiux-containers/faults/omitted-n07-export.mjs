export const id = 'omitted-n07-export';
export const description = 'A registered Tier-1 container is no longer exported by @gui3/containers.';
export function apply(inputs) { inputs.exports = inputs.exports.filter(name => name !== 'QuickPick'); }
