#!/usr/bin/env node
import { mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync, existsSync } from 'node:fs';
import { createRequire } from 'node:module';
import { dirname, extname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { spawnSync } from 'node:child_process';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const srcDir = join(root, 'src');
const distDir = join(root, 'dist');

rmSync(distDir, { recursive: true, force: true });
mkdirSync(distDir, { recursive: true });

const localTsc = join(root, 'node_modules', '.bin', process.platform === 'win32' ? 'tsc.cmd' : 'tsc');
let builtWithTsc = false;
if (existsSync(localTsc)) {
  const res = spawnSync(localTsc, ['-p', join(root, 'tsconfig.json')], { cwd: root, stdio: 'inherit' });
  if (res.status === 0) builtWithTsc = true;
}

if (!builtWithTsc) {
  const req = createRequire(import.meta.url);
  const resolveCompilerPkg = (name) => {
    for (const base of [root, '/usr/share/nodejs']) {
      try {
        return createRequire(join(base, 'package.json')).resolve(name);
      } catch {
        // try next
      }
    }
    return req.resolve(name);
  };

  const babel = req(resolveCompilerPkg('@babel/core'));
  const presetTs = resolveCompilerPkg('@babel/preset-typescript');
  const presetReact = resolveCompilerPkg('@babel/preset-react');

  const sourceFiles = readdirSync(srcDir)
    .filter((f) => f.endsWith('.ts') || f.endsWith('.tsx'))
    .sort();

  for (const file of sourceFiles) {
    const abs = join(srcDir, file);
    const code = readFileSync(abs, 'utf8');
    const out = babel.transformSync(code, {
      filename: abs,
      babelrc: false,
      configFile: false,
      comments: false,
      presets: [
        [presetReact, { runtime: 'automatic' }],
        [presetTs, { isTSX: file.endsWith('.tsx'), allExtensions: true }],
      ],
    });
    const base = file.slice(0, -extname(file).length);
    writeFileSync(join(distDir, `${base}.js`), (out.code || '') + '\n', 'utf8');
  }

  writeFileSync(join(distDir, 'types.d.ts'), readFileSync(join(srcDir, 'types.ts'), 'utf8'), 'utf8');

  const dtsMap = {
    'fixtures.d.ts': `import type { TreeNode } from '@gui3/tree';
import type { RegisterRecord } from './types.js';
export declare const SYNTHETIC_ROOT_NODE_ID = 900;
export declare const SYNTHETIC_BANK_BASE_ID = 1000;
export declare const REGISTER_BANKS: readonly [
  { readonly id: 1000; readonly name: 'System'; readonly prefix: 'SYS' },
  { readonly id: 1001; readonly name: 'Clock'; readonly prefix: 'CLK' },
  { readonly id: 1002; readonly name: 'PCIe0'; readonly prefix: 'PCIE0' },
  { readonly id: 1003; readonly name: 'DDR_A'; readonly prefix: 'DDRA' },
  { readonly id: 1004; readonly name: 'NPU'; readonly prefix: 'NPU' },
  { readonly id: 1005; readonly name: 'DMA'; readonly prefix: 'DMA' },
  { readonly id: 1006; readonly name: 'SerDes'; readonly prefix: 'SRDS' },
  { readonly id: 1007; readonly name: 'Debug'; readonly prefix: 'DBG' }
];
export declare const REGISTER_BANK_NAMES: readonly string[];
export declare const DEFAULT_EXPANDED_BANK_IDS: readonly number[];
export declare function createSyntheticRegisters(registersPerBank?: number): RegisterRecord[];
export declare function buildRegisterTreeNodes(registers: readonly RegisterRecord[]): TreeNode[];
`,
    'state.d.ts': `import type { TableColumn, TableQuery } from '@gui3/table';
import type {
  MasterDetailDockMode,
  MasterDetailEffectiveLayout,
  RegisterFieldDrafts,
  RegisterRecord,
} from './types.js';
export declare function isValidRegisterId(
  id: number | null | undefined,
  registersById: ReadonlyMap<number, RegisterRecord>
): id is number;
export declare function resolveEffectiveLayout(
  dockMode: MasterDetailDockMode,
  containerWidthPx: number,
  narrowBreakpointPx?: number
): MasterDetailEffectiveLayout;
export declare function hasActiveFieldDraft(drafts: RegisterFieldDrafts | undefined): boolean;
export declare function ensureSubjectAncestorsExpanded(
  expandedIds: readonly number[],
  register: RegisterRecord
): number[];
export declare function checkSelectedVisibility(
  selectedId: number | null,
  registers: readonly RegisterRecord[],
  columns: readonly TableColumn<RegisterRecord>[],
  expandedIds: readonly number[],
  treeFilter: string,
  gridQuery: TableQuery
): {
  readonly hiddenInTree: boolean;
  readonly hiddenInGrid: boolean;
  readonly hiddenByFilter: boolean;
};
`,
    'MasterDetail.d.ts': `import type { JSX } from 'react';
import type { MasterDetailProps } from './types.js';
export declare function MasterDetail(props: MasterDetailProps): JSX.Element;
`,
    'index.d.ts': readFileSync(join(srcDir, 'index.ts'), 'utf8'),
  };

  for (const [name, content] of Object.entries(dtsMap)) {
    writeFileSync(join(distDir, name), content, 'utf8');
  }
}

console.log('Built @gui3/patterns ESM dist/ and TypeScript declarations cleanly.');
