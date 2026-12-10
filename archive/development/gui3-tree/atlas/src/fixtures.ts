import type {TreeNode} from '@gui3/tree';

export type DatasetId = 'registers' | 'files' | 'states';
export interface Dataset {
  id: DatasetId;
  name: string;
  treeLabel: string;
  nodes: readonly TreeNode[];
  byId: ReadonlyMap<number, TreeNode>;
  branches: readonly number[];
  firstOpen: readonly number[];
  first: number;
  last: number;
}

function dataset(id: DatasetId, name: string, treeLabel: string, nodes: TreeNode[], firstOpen: number[], first: number, last: number): Dataset {
  const branches = new Set<number>();
  const byId = new Map<number, TreeNode>();
  for (const node of nodes) {
    byId.set(node.id, node);
    if (node.parentId !== null) branches.add(node.parentId);
  }
  return {id, name, treeLabel, nodes, byId, branches: [...branches], firstOpen, first, last};
}

const firstLabels = ['CONTROL', 'STATUS', 'MODE', 'CLOCK_DIV', 'IRQ_MASK', 'IRQ_STATUS', 'DEBUG_SELECT', 'VERSION'];
const bankNames = ['Control','Clocks','Reset','Interrupts','Telemetry','Capture','Transport','Timing'];
const nodes: TreeNode[] = [{id: 50000, parentId: null, label: 'Register map'}];
let address = 0;
for (let bank = 0; bank < 100; bank++) {
  const bankId = 51000 + bank;
  const name = bank === 99 ? 'Reserve' : bankNames[bank % bankNames.length];
  nodes.push({id: bankId, parentId: 50000, label: 'Bank ' + String(bank).padStart(2, '0') + ' · ' + name});
  const size = bank === 99 ? 498 : 499;
  for (let offset = 0; offset < size; offset++) {
    const id = address++;
    const label = id === 49898 ? 'LAST_REGISTER' : bank === 0 && firstLabels[offset] ? firstLabels[offset] : 'REG_' + String(id).padStart(5, '0');
    nodes.push({id, parentId: bankId, label});
  }
}

export const DATASETS: Readonly<Record<DatasetId, Dataset>> = {
  registers: dataset('registers', 'Register map', 'Register explorer', nodes, [50000,51000], 0, 49898),
  files: dataset('files', 'Workspace files', 'File explorer', [
    {id: 10, parentId: null, label: 'controller'},
    {id: 11, parentId: 10, label: 'src'},
    {id: 0, parentId: 11, label: 'controller.ts'},
    {id: 1, parentId: 11, label: 'clock.ts'},
    {id: 2, parentId: 11, label: 'telemetry.ts'},
    {id: 12, parentId: 10, label: 'tests'},
    {id: 3, parentId: 12, label: 'controller.test.ts'},
    {id: 4, parentId: 10, label: 'README.md'},
  ], [10,11], 0, 4),
  states: dataset('states', 'System states', 'State explorer', [
    {id: 10, parentId: null, label: 'Acquisition'},
    {id: 11, parentId: 10, label: 'Idle'},
    {id: 0, parentId: 11, label: 'Standby'},
    {id: 1, parentId: 11, label: 'Arming'},
    {id: 12, parentId: 10, label: 'Running'},
    {id: 2, parentId: 12, label: 'Capturing'},
    {id: 3, parentId: 12, label: 'Draining'},
    {id: 4, parentId: 10, label: 'Stopped'},
  ], [10,11], 0, 4)
};

export function lineage(dataset: Dataset, id: number): TreeNode[] {
  const result: TreeNode[] = [];
  for (let node = dataset.byId.get(id); node; node = node.parentId === null ? undefined : dataset.byId.get(node.parentId)) result.unshift(node);
  return result;
}

export const fmt = (value: number) => new Intl.NumberFormat('en-US').format(value);
