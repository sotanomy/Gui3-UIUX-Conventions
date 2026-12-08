// Realistic engineering fixtures for the 16 specimens. Entity ids are numbers; 0 is a real id.
export const ENTITIES: Record<string, string[]> = {
  "icon-button": ["Copy file path", "Find in file", "Filter problems"], "toggle-button": ["Word wrap", "Minimap", "Sticky scroll"],
  "split-button": ["Run active file", "Run without debugging", "Run task"], combobox: ["TypeScript", "SystemVerilog", "Rust"],
  tooltip: ["Problems", "Branch", "Encoding"], popover: ["Editor settings", "Workspace trust", "Notifications"],
  tabs: ["NumericField.tsx", "HexAddressField.tsx", "DataGrid.tsx"], "command-palette": ["Toggle sidebar", "Go back", "Next color theme"],
  tree: ["Hero", "Villain", "Sidekick"], "numeric-field": ["Classifier A", "Classifier B", "Classifier C"],
  "hex-address-field": ["CTRL", "STATUS", "IRQ_MASK"], "array-field": ["Alpha mask", "Luma mask", "Depth mask"],
  "property-inspector": ["Shot 12", "Shot 13", "Shot 14"], "data-grid": ["CLK_REF_100M", "SPI0_MOSI", "I2C1_SDA"],
  "line-chart": ["1V8_IO", "3V3_AUX", "5V0_USB"], heatmap: ["Core A", "Core B", "Core C"],
};
export const LANGUAGES = [["typescript", "TypeScript"], ["systemverilog", "SystemVerilog"], ["rust", "Rust"], ["python", "Python"], ["vhdl", "VHDL"], ["javascript", "JavaScript"], ["json", "JSON"]]
  .map(([value, label]) => ({ value, label }));
export const REGISTERS = [
  { id: "ctrl", name: "CTRL", offset: "0x00", reset: 0x01, note: "Enable, loopback, soft reset" },
  { id: "status", name: "STATUS", offset: "0x04", reset: 0x80, note: "PLL lock, TX idle" },
  { id: "irq-mask", name: "IRQ_MASK", offset: "0x08", reset: 0x0f, note: "Per-channel interrupt mask" },
  { id: "baud-div", name: "BAUD_DIV", offset: "0x0C", reset: 0x1a, note: "UART divider" },
];
export const LAYERS = [
  { id: 10, parentId: null, label: "Characters" }, { id: 0, parentId: 10, label: "Hero" }, { id: 1, parentId: 10, label: "Villain" },
  { id: 2, parentId: 10, label: "Sidekick" }, { id: 11, parentId: 10, label: "Crowd" }, { id: 20, parentId: null, label: "Set" },
  { id: 21, parentId: 20, label: "Backdrop" }, { id: 22, parentId: 20, label: "Foreground props" },
];
export interface Signal { id: number; name: string; source: string; sink: string; protocol: string; mhz: number; status: string }
export const SIGNALS: Signal[] = [
  { id: 0, name: "CLK_REF_100M", source: "PLL0", sink: "SERDES0", protocol: "LVDS", mhz: 100, status: "Locked" },
  { id: 1, name: "SPI0_MOSI", source: "MCU", sink: "FLASH0", protocol: "SPI", mhz: 50, status: "Active" },
  { id: 2, name: "I2C1_SDA", source: "MCU", sink: "PMIC", protocol: "I2C", mhz: 0.4, status: "Active" },
  { id: 3, name: "PCIE_TX0_P", source: "SOC", sink: "CONN_J4", protocol: "PCIe Gen3", mhz: 4000, status: "Training" },
  { id: 4, name: "DDR_DQS0_P", source: "SOC", sink: "DIMM0", protocol: "DDR4", mhz: 1600, status: "Calibrated" },
  { id: 5, name: "UART2_TX", source: "MCU", sink: "DEBUG_J2", protocol: "UART", mhz: 0.115, status: "Idle" },
  { id: 6, name: "ETH0_RGMII_TXC", source: "MAC0", sink: "PHY0", protocol: "RGMII", mhz: 125, status: "Active" },
  { id: 7, name: "SYNC_1PPS", source: "GNSS", sink: "FPGA0", protocol: "LVCMOS", mhz: 0.000001, status: "Locked" },
];
export const RAILS = [
  { id: "1v8-io", label: "1V8_IO", nominal: 1.8, ripple: 0.012, sag: 0.05, unit: "V" },
  { id: "3v3-aux", label: "3V3_AUX", nominal: 3.3, ripple: 0.02, sag: 0.18, unit: "V" },
  { id: "5v0-usb", label: "5V0_USB", nominal: 5.0, ripple: 0.03, sag: 0.3, unit: "V" },
];
export const TRACE_X = Array.from({ length: 48 }, (_, i) => i * 0.5);
export const railValues = (rail: (typeof RAILS)[number], phase = 0) => TRACE_X.map((t, i) => {
  const ramp = 1 - Math.exp(-t / 2.2), droop = i >= 26 && i < 32 ? rail.sag * Math.sin(((i - 26) / 6) * Math.PI) : 0;
  return +(rail.nominal * ramp + rail.ripple * Math.sin(t * 2.3 + phase) - droop).toFixed(4);
});
export const CORES = ["Core A", "Core B", "Core C", "Core D"];
export const LINKS = ["Link 1", "Link 2", "Link 3", "Link 4", "Link 5", "Link 6"];
export const LATENCY = CORES.map((_, r) => LINKS.map((__, c) => +(2 + ((r * 7 + c * 5) % 11) * 1.3 + (r === c ? 0.4 : 0)).toFixed(1)));
export const SPARSE = LATENCY.map((row, r) => row.map((v, c) => ((r + c) % 3 === 0 ? null : v)));
export const COMMANDS = [
  ["view.toggleSidebar", "View: Toggle Sidebar", ["explorer", "side"]], ["nav.back", "Go: Back", ["history"]],
  ["theme.next", "Preferences: Color Theme", ["dark", "light"]], ["debug.start", "Debug: Start Debugging", ["run", "launch"]],
  ["terminal.new", "Terminal: Create New Terminal", ["shell"]], ["problems.show", "View: Show Problems", ["errors"]],
] as const;
