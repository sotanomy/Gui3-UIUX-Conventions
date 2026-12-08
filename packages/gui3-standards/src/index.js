// @gui3/standards · N01 contracts as modules: the workbench geometry contract and the pro-desktop review checklist.
import workbench from '../contracts/workbench.json' with { type: 'json' };
import checklist from '../contracts/pro-desktop-checklist.json' with { type: 'json' };

export { workbench, checklist };
/** Default value of one N01 metric (px), or null when the contract has no such metric. */
export function metric(name, mode = 'default') {
  const entry = workbench.metrics[name];
  return entry === undefined ? null : entry[mode] ?? entry.default;
}
