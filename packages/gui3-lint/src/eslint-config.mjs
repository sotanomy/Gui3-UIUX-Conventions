import * as parser from '@typescript-eslint/parser';
import plugin from './eslint.mjs';

export default [
  { files: ['**/*.{js,jsx,mjs,cjs,ts,tsx,mts,cts}'], ...plugin.configs.recommended },
  { name: 'gui3/typescript', files: ['**/*.{ts,tsx,mts,cts}'], languageOptions: { parser } }
];
