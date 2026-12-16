// Sample data shared by the pages: a small control/status register map.
export interface Register {
  id: string;
  label: string;
  block: string;
  offset: number;
  width: number;
  access: 'RW' | 'RO' | 'W1C';
  reset: number;
  value: number;
  note: string;
}

const R = (
  block: string,
  name: string,
  offset: number,
  width: number,
  access: Register['access'],
  reset: number,
  value: number,
  note: string
): Register => ({ id: `${block}.${name}`, label: name, block, offset, width, access, reset, value, note });

export const REGISTERS: Register[] = [
  R('pcie', 'LINK_CTRL', 0x0000, 32, 'RW', 0x00000040, 0x00000041, 'Link enable and retrain request'),
  R('pcie', 'LINK_STATUS', 0x0004, 32, 'RO', 0x00000000, 0x00031014, 'Negotiated speed and width'),
  R('pcie', 'LANE_EQ', 0x0010, 16, 'RW', 0x0007, 0x0005, 'Transmitter equalization preset'),
  R('pcie', 'ERR_STATUS', 0x0020, 32, 'W1C', 0x00000000, 0x00000004, 'Correctable error flags'),
  R('ddr', 'DRAM_TIMING0', 0x0100, 32, 'RW', 0x0c0a0a16, 0x0c0a0a18, 'tRCD, tRP and tRAS in clock cycles'),
  R('ddr', 'DRAM_TIMING1', 0x0104, 32, 'RW', 0x00180c06, 0x00180c06, 'tWR, tRTP and tWTR in clock cycles'),
  R('ddr', 'REFRESH_CTRL', 0x0110, 16, 'RW', 0x0618, 0x0618, 'Refresh interval in cycles'),
  R('ddr', 'ECC_COUNT', 0x0120, 16, 'RO', 0x0000, 0x0002, 'Corrected ECC events since reset'),
  R('clk', 'PLL_CFG', 0x0200, 32, 'RW', 0x00320104, 0x00320104, 'Feedback divider and post divider'),
  R('clk', 'PLL_LOCK', 0x0204, 8, 'RO', 0x00, 0x01, 'Lock status'),
  R('clk', 'CLK_GATE', 0x0210, 32, 'RW', 0xffffffff, 0xfffffbff, 'Per-block clock gate enables'),
  R('pmu', 'VOLT_TARGET', 0x0300, 16, 'RW', 0x0320, 0x0316, 'Core rail target in millivolts'),
  R('pmu', 'TEMP_SENSE', 0x0304, 16, 'RO', 0x0000, 0x02c5, 'Die temperature in tenths of a degree'),
  R('pmu', 'IRQ_MASK', 0x0310, 32, 'RW', 0x00000000, 0x00000010, 'Interrupt mask'),
];

export const BLOCKS = ['pcie', 'ddr', 'clk', 'pmu'] as const;

export const hex = (v: number, width: number) => `0x${v.toString(16).toUpperCase().padStart(Math.ceil(width / 4), '0')}`;
