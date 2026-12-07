// ENG-CSS-001 · record TSX and any stylesheet in this cone use only var(--gui3-*) and
// var(--vscode-*) tokens, with no raw colors or pixel values.
import { registerCases } from './harness.mjs';

registerCases((_item, rule) => rule.id === 'ENG-CSS-001');
