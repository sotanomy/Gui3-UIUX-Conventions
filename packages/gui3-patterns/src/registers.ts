import type { TreeNode } from '@gui3/tree';

/** One supply rail sampled over time. `null` is a missing sample; `0` is a real measurement. */
export interface RailSeries {
  readonly id: string;
  readonly label: string;
  readonly samples: readonly (number | null)[];
}

export interface RegisterRecord {
  /** Numeric entity ID. 0 is valid: compare with `!== null`, never by truthiness. */
  readonly id: number;
  readonly name: string;
  readonly bank: string;
  readonly bankNodeId: number;
  readonly address: string;
  readonly access: 'RW' | 'RO';
  readonly divider: number;
  readonly rails: readonly RailSeries[];
}

export const TREE_ROOT_ID = 9000;
export const SAMPLE_TIMES_MS: readonly number[] = Array.from({ length: 24 }, (_, i) => i * 5);

export const REGISTER_BANKS = [
  { id: 9001, name: 'System', prefix: 'SYS', registers: ['CORE_CLK_CTRL', 'BUS_CLK_CTRL', 'RESET_CTRL', 'BOOT_STATUS', 'PWR_DOMAIN_EN', 'THERM_LIMIT', 'WDT_RELOAD', 'IRQ_MASK'] },
  { id: 9002, name: 'Clock', prefix: 'CLK', registers: ['PLL0_CFG', 'PLL0_STATUS', 'PLL1_CFG', 'DIV_CORE', 'DIV_PERIPH', 'MUX_REF', 'GATE_EN', 'SPREAD_CTRL'] },
  { id: 9003, name: 'PCIe0', prefix: 'PCIE0', registers: ['LINK_CTRL', 'LINK_STATUS', 'LANE_EQ0', 'LANE_EQ1', 'AER_MASK', 'BAR0_SIZE', 'MSI_ADDR', 'PHY_TUNE'] },
  { id: 9004, name: 'DMA', prefix: 'DMA', registers: ['CH0_SRC', 'CH0_DST', 'CH0_LEN', 'CH0_CTRL', 'CH1_SRC', 'CH1_DST', 'CH1_LEN', 'CH1_CTRL'] },
  { id: 9005, name: 'UART0', prefix: 'UART0', registers: ['DATA', 'STATUS', 'BAUD_DIV', 'LINE_CTRL', 'FIFO_CTRL', 'IRQ_EN', 'IRQ_STATUS', 'MODEM_CTRL'] },
  { id: 9006, name: 'GPIO', prefix: 'GPIO', registers: ['DIR', 'OUT', 'IN', 'PULL_UP', 'INT_TYPE', 'INT_EN', 'INT_STATUS', 'ALT_FUNC'] },
  { id: 9007, name: 'I2C0', prefix: 'I2C0', registers: ['CTRL', 'STATUS', 'CLK_DIV', 'ADDR', 'TX_DATA', 'RX_DATA', 'IRQ_EN', 'TIMEOUT'] },
  { id: 9008, name: 'SPI0', prefix: 'SPI0', registers: ['CTRL', 'STATUS', 'CLK_DIV', 'CS_CTRL', 'TX_DATA', 'RX_DATA', 'DMA_EN', 'IRQ_EN'] },
] as const;

const RAILS = [
  { id: 'vdd-core', label: 'VDD_CORE (V)', nominal: 0.85, ripple: 0.012 },
  { id: 'vdd-io', label: 'VDD_IO (V)', nominal: 1.8, ripple: 0.02 },
  { id: 'vdd-pll', label: 'VDD_PLL (V)', nominal: 1.0, ripple: 0.008 },
] as const;

function railSamples(id: number, rail: number): (number | null)[] {
  const { nominal, ripple } = RAILS[rail];
  const out: (number | null)[] = SAMPLE_TIMES_MS.map((_, i) => {
    const wave = Math.sin((i + id) * 0.9 + rail) * ripple + Math.cos((i * 3 + id) * 0.4) * ripple * 0.4;
    return Math.round((nominal + wave) * 1000) / 1000;
  });
  out[0] = 0; // power-on sample: a measured zero, not a gap
  const gap = 4 + ((id * 3 + rail * 5) % 14);
  out[gap] = null;
  out[gap + 2] = null; // leaves out[gap + 1] as an isolated valid sample
  if (id % 4 === rail) out[SAMPLE_TIMES_MS.length - 2] = null; // isolated terminal sample
  return out;
}

/** 64 deterministic registers over 8 banks. ID 0 is `SYS_CORE_CLK_CTRL` at 0x4000_0000. */
export function createSyntheticRegisters(): RegisterRecord[] {
  const out: RegisterRecord[] = [];
  REGISTER_BANKS.forEach((bank, b) => {
    bank.registers.forEach((suffix, i) => {
      const id = b * 8 + i;
      const hex = ((0x4000_0000 + b * 0x1000 + i * 4) >>> 0).toString(16).toUpperCase().padStart(8, '0');
      out.push({
        id,
        name: `${bank.prefix}_${suffix}`,
        bank: bank.name,
        bankNodeId: bank.id,
        address: `0x${hex.slice(0, 4)}_${hex.slice(4)}`,
        access: suffix.includes('STATUS') || suffix === 'IN' || suffix === 'RX_DATA' ? 'RO' : 'RW',
        divider: ((id * 5) % 16) + 1,
        rails: RAILS.map((rail, r) => ({ id: rail.id, label: rail.label, samples: railSamples(id, r) })),
      });
    });
  });
  return out;
}

export function createRegisterTreeNodes(registers: readonly RegisterRecord[]): TreeNode[] {
  return [
    { id: TREE_ROOT_ID, parentId: null, label: 'SoC register map' },
    ...REGISTER_BANKS.map(b => ({ id: b.id, parentId: TREE_ROOT_ID, label: `${b.name} bank` })),
    ...registers.map(r => ({ id: r.id, parentId: r.bankNodeId, label: `${r.name} · ${r.address}` })),
  ];
}
