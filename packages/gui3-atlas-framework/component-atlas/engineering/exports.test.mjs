// ENG-EXP-001 · every exportName resolves from its package's public src/index.ts through
// export *, export { X } and export { X as Y } chains; a fake name does not.
import { registerCases } from './harness.mjs';

registerCases((_item, rule) => rule.id === 'ENG-EXP-001');
