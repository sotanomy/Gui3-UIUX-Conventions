import type { LineChartProps } from './types.js';
import { CartesianChart } from './CartesianChart.js';

export function LineChart(props: LineChartProps) {
  return <CartesianChart {...props} kind="line" />;
}
