import type { TreeNode } from '@gui3/tree';
import type { RegisterAccess, RegisterClockSource, RegisterRecord } from './types.js';

export const SYNTHETIC_ROOT_NODE_ID = 900;
export const SYNTHETIC_BANK_BASE_ID = 1000;

export const REGISTER_BANKS = [
  { id: 1000, name: 'System', prefix: 'SYS' },
  { id: 1001, name: 'Clock', prefix: 'CLK' },
  { id: 1002, name: 'PCIe0', prefix: 'PCIE0' },
  { id: 1003, name: 'DDR_A', prefix: 'DDRA' },
  { id: 1004, name: 'NPU', prefix: 'NPU' },
  { id: 1005, name: 'DMA', prefix: 'DMA' },
  { id: 1006, name: 'SerDes', prefix: 'SRDS' },
  { id: 1007, name: 'Debug', prefix: 'DBG' },
] as const;

export const REGISTER_BANK_NAMES: readonly string[] = REGISTER_BANKS.map((b) => b.name);

export const DEFAULT_EXPANDED_BANK_IDS: readonly number[] = [
  SYNTHETIC_ROOT_NODE_ID,
  1000,
  1001,
  1002,
  1003,
  1004,
];

const REGISTER_ROLES = [
  'CORE_CLK_CTRL',
  'BUS_CLK_CTRL',
  'PLL_LOCK_CFG',
  'IRQ_MASK_VEC',
  'GUARD_THRESH',
  'DMA_RING_CSR',
  'ERR_INJ_CTRL',
  'MON_WIN_CFG',
] as const;

const CLOCK_SOURCES: readonly RegisterClockSource[] = [
  'pll_core',
  'pll_bus',
  'ref_xtal',
  'bypass',
];

function formatSyntheticHex32(byteOffset: number): string {
  const addr = (0x4000_0000 + byteOffset) >>> 0;
  const hex = addr.toString(16).toUpperCase().padStart(8, '0');
  return `0x${hex.slice(0, 4)}_${hex.slice(4)}`;
}

/**
 * Generates deterministic synthetic SoC register records (default: 64 registers, IDs 0..63).
 * IDs 0 and 1 carry the accepted two-row telemetry history fixture:
 * - Row 0 (ID 0): [0, 2, 4, null, 3, 1] (numeric zero at t0 and null gap at t3)
 * - Row 1 (ID 1): [1, 3, 2, 4, 3, 5]
 */
export function createSyntheticRegisters(registersPerBank = 8): RegisterRecord[] {
  const count = Math.max(2, Math.floor(registersPerBank));
  const records: RegisterRecord[] = [];

  for (let b = 0; b < REGISTER_BANKS.length; b++) {
    const bank = REGISTER_BANKS[b];
    for (let r = 0; r < count; r++) {
      const id = b * count + r;
      const role = REGISTER_ROLES[r % REGISTER_ROLES.length];
      const address = formatSyntheticHex32(id * 4);

      if (id === 0) {
        records.push({
          id: 0,
          name: 'SYS_CORE_CLK_CTRL',
          bank: bank.name,
          bankNodeId: bank.id,
          address: '0x4000_0000',
          access: 'RW',
          divider: 4,
          thresholdMv: 850,
          clockSource: 'pll_core',
          bits: 32,
          resetValue: 0,
          seriesLabel: 'Core clock',
          x: [0, 1, 2, 3, 4, 5],
          pointIds: [0, 1, 2, 3, 4, 5],
          samples: [0, 2, 4, null, 3, 1],
          description: 'Synthetic fixture ID 0: Core clock divider, guardband threshold, and capture history with zero and null gap.',
        });
        continue;
      }

      if (id === 1) {
        records.push({
          id: 1,
          name: 'SYS_BUS_CLK_CTRL',
          bank: bank.name,
          bankNodeId: bank.id,
          address: '0x4000_0004',
          access: 'RW',
          divider: 8,
          thresholdMv: 900,
          clockSource: 'pll_bus',
          bits: 32,
          resetValue: 1,
          seriesLabel: 'Bus clock',
          x: [0, 1, 2, 3, 4, 5],
          pointIds: [0, 1, 2, 3, 4, 5],
          samples: [1, 3, 2, 4, 3, 5],
          description: 'Synthetic fixture ID 1: Interconnect fabric bus clock divider, threshold, and contiguous capture history.',
        });
        continue;
      }

      const access: RegisterAccess = r === 3 ? 'RO' : 'RW';
      const divider = (id % 31) + 1;
      const thresholdMv = 700 + ((id * 37) % 500);
      const clockSource = CLOCK_SOURCES[id % CLOCK_SOURCES.length];
      const samples: readonly (number | null)[] = [
        (id * 3) % 12,
        ((id * 5) + 2) % 16,
        id % 4 === 0 ? 0 : ((id * 7) + 1) % 18,
        id % 5 === 0 ? null : ((id * 3) + 4) % 15,
        ((id * 2) + 3) % 14,
        ((id * 5) + 1) % 16,
      ];

      records.push({
        id,
        name: `${bank.prefix}_${role}`,
        bank: bank.name,
        bankNodeId: bank.id,
        address,
        access,
        divider,
        thresholdMv,
        clockSource,
        bits: r % 2 === 0 ? 32 : 16,
        resetValue: id % 8,
        seriesLabel: `${bank.prefix}_${role}`,
        x: [0, 1, 2, 3, 4, 5],
        pointIds: [0, 1, 2, 3, 4, 5],
        samples,
        description: `Synthetic fixture ID ${id} in ${bank.name} bank (${access}).`,
      });
    }
  }

  return records;
}

/**
 * Builds an N08 flat TreeNode snapshot preserving numeric register ID 0.
 */
export function buildRegisterTreeNodes(registers: readonly RegisterRecord[]): TreeNode[] {
  const nodes: TreeNode[] = [
    {
      id: SYNTHETIC_ROOT_NODE_ID,
      parentId: null,
      label: 'SoC Register Map (Synthetic)',
      description: `${registers.length} registers`,
    },
  ];

  const seenBanks = new Set<number>();
  for (const reg of registers) {
    if (!seenBanks.has(reg.bankNodeId)) {
      seenBanks.add(reg.bankNodeId);
      nodes.push({
        id: reg.bankNodeId,
        parentId: SYNTHETIC_ROOT_NODE_ID,
        label: `${reg.bank} Bank`,
        description: reg.bank,
      });
    }
  }

  for (const reg of registers) {
    nodes.push({
      id: reg.id,
      parentId: reg.bankNodeId,
      label: `${reg.name} · ${reg.address}`,
      description: `ID ${reg.id}`,
    });
  }

  return nodes;
}
