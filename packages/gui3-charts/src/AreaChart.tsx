import type { AreaChartProps } from './types.js';
import { CartesianChart } from './CartesianChart.js';

export function AreaChart(props: AreaChartProps) {
  return <CartesianChart {...props} kind="area" />;
}
